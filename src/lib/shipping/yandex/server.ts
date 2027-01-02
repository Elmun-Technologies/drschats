import "server-only";

import { randomUUID } from "node:crypto";
import { sql, type SQL } from "drizzle-orm";
import { SITE_URL } from "@/lib/config/site";
import { getDb } from "@/lib/db/client";
import type { OrderStatus } from "@/lib/db/schema";
import { getRuntimeIntegrationSettings } from "@/lib/integrations/settings";
import { notifyOperator } from "@/lib/notifications/operator";
import { claimOnce } from "@/lib/ops/state";
import { applyOrderStatus } from "@/lib/orders/status";
import { carrierOf } from "@/lib/shipping/carrier";
import { formatMoney } from "@/lib/utils";
import { YandexClient, YandexError } from "./client";
import { readYandexConfig } from "./config";
import {
  HOLD_VERDICTS,
  PRICE_CHECK_POINT,
  buildClaim,
  buildPriceCheck,
  missingYandexSettings,
  nextOpening,
  orderStatusFor,
  parseClaim,
  parsePrice,
  parseTrackingLink,
  yandexStateOf,
  yandexStatusName,
  yandexVerdict,
  type YandexClaim,
  type YandexConfig,
  type YandexOrder,
  type YandexState,
  type YandexVerdict,
} from "./protocol";

/*
  Yandex Delivery inside Tashkent, end to end:
    a paid order (or the operator's button) → a row in yandex_deliveries;
    the worker, every minute (runYandexTick), creates the claim, accepts the
    price when it is within the limit and then follows the courier: «Yoʻlda»
    and «Yetkazildi» go through applyOrderStatus, so the customer's message,
    points and referral follow as if the admin had clicked.

  Two couriers for one order cannot happen: the row is one per order; a call
  that timed out is repeated with the same request_id, for which Yandex
  returns the same claim; and every write names the request_id it belongs to,
  so a claim the row no longer knows is never accepted, or is cancelled.
  The payment callback only writes the row — the gateway never waits for Yandex.
*/

async function context(): Promise<{ config: YandexConfig; client: YandexClient | null; missing: string[] }> {
  const [config, settings] = await Promise.all([readYandexConfig(), getRuntimeIntegrationSettings()]);
  const { token } = settings.yandexDelivery;
  return { config, client: token ? new YandexClient(token) : null, missing: missingYandexSettings(config, token) };
}

/* ---------- rows ---------- */

export interface YandexDelivery {
  id: number;
  orderNumber: string;
  state: YandexState;
  requestId: string;
  claimId: string | null;
  claimStatus: string | null;
  price: number | null;
  maxPrice: number | null;
  trackingUrl: string | null;
  courier: string | null;
  sourcePointId: number | null;
  manual: boolean;
  sendAfter: Date | null;
  attempts: number;
  lastError: string | null;
}

type Raw = {
  id: string | number;
  order_number: string;
  state: YandexState;
  request_id: string;
  claim_id: string | null;
  claim_status: string | null;
  price: number | null;
  max_price: number | null;
  tracking_url: string | null;
  courier: string | null;
  source_point_id: string | number | null;
  manual: boolean;
  send_after: string | Date | null;
  attempts: number;
  last_error: string | null;
};

const toRow = (r: Raw): YandexDelivery => ({
  id: Number(r.id),
  orderNumber: r.order_number,
  state: r.state,
  requestId: r.request_id,
  claimId: r.claim_id,
  claimStatus: r.claim_status,
  price: r.price,
  maxPrice: r.max_price,
  trackingUrl: r.tracking_url,
  courier: r.courier,
  sourcePointId: r.source_point_id == null ? null : Number(r.source_point_id),
  manual: r.manual,
  sendAfter: r.send_after ? new Date(r.send_after) : null,
  attempts: Number(r.attempts),
  lastError: r.last_error,
});

const query = async (q: SQL) => ((await getDb().execute(q)) as unknown as Raw[]).map(toRow);

export async function yandexDeliveryOf(orderNumber: string): Promise<YandexDelivery | null> {
  return (await query(sql`select * from yandex_deliveries where order_number = ${orderNumber}`))[0] ?? null;
}

/** Writes to the row only while it still belongs to the same request; false — it was cancelled or sent anew meanwhile. */
async function update(row: YandexDelivery, set: SQL): Promise<boolean> {
  const rows = await query(sql`update yandex_deliveries set ${set}, updated_at = now() where id = ${row.id} and request_id = ${row.requestId} returning *`);
  if (rows[0]) Object.assign(row, rows[0]);
  return rows.length > 0;
}

async function loadOrder(orderNumber: string): Promise<YandexOrder | null> {
  const [r] = (await getDb().execute(sql`
    select number, status, total, payment_status, payment, customer, delivery, items from orders where number = ${orderNumber}`)) as unknown as (Omit<YandexOrder, "paymentStatus"> & {
    payment_status: YandexOrder["paymentStatus"];
  })[];
  return r ? { number: r.number, status: r.status, total: Number(r.total), paymentStatus: r.payment_status, payment: r.payment, customer: r.customer, delivery: r.delivery, items: r.items ?? [] } : null;
}

/* ---------- messages to the shop ---------- */

const orderLink = (number: string) => `${SITE_URL}/admin/orders/${number}`;
const tell = (number: string, text: string) => notifyOperator(`${text}\n${orderLink(number)}`).catch(() => false);
const tashkentTime = (at: Date) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(at);

const VERDICT_TEXT: Record<Exclude<YandexVerdict, "ok">, string> = {
  disabled: "Yandex integratsiyasi oʻchiq",
  not_ours: "Yandex faqat Toshkent shahridagi kuryer buyurtmalarini olib boradi",
  closed: "Buyurtma yopilgan yoki allaqachon yoʻlda",
  not_paid: "Buyurtma hali toʻlanmagan",
  refunded: "Toʻlov qaytarilgan",
  no_point: "Xaritadagi aniq nuqta yoʻq — buyurtma sahifasida nuqtani kiriting",
  too_heavy: "Yuk 20 kg dan ogʻir — Yandex kuryeri olmaydi",
  bad_phone: "Mijoz telefoni Oʻzbekiston raqami emas",
};

/* ---------- sending ---------- */

export type SendResult = { ok: true; delivery: YandexDelivery } | { ok: false; reason: string };

/** Why the order cannot go now, or null. `hold` — the operator can fix it. */
async function refusal(order: YandexOrder, config: YandexConfig, missing: string[], manual: boolean): Promise<{ reason: string; hold: boolean } | null> {
  const verdict = yandexVerdict(order, config, manual);
  if (verdict !== "ok") return { reason: VERDICT_TEXT[verdict], hold: HOLD_VERDICTS.includes(verdict) };
  if (missing.length) return { reason: `Yandex sozlamalari toʻliq emas: ${missing.join(", ")}`, hold: true };
  return null;
}

/**
 * The automatic way in: writes the row the worker will act on. An order that
 * already has a row is left alone — whatever happened to it, the next step is
 * the operator's.
 */
async function enqueue(orderNumber: string): Promise<void> {
  const { config, missing } = await context();
  const order = await loadOrder(orderNumber);
  if (!order || (await carrierOf(orderNumber))) return;
  const no = await refusal(order, config, missing, false);
  if (no && !no.hold) return;
  const opening = no ? null : nextOpening(config, new Date());
  const rows = await query(sql`
    insert into yandex_deliveries (order_number, state, request_id, send_after, last_error)
    values (${orderNumber}, ${no ? "hold" : "waiting"}, ${randomUUID()}, ${(opening ?? new Date()).toISOString()}::timestamptz, ${no?.reason ?? null})
    on conflict (order_number) do nothing returning *`);
  if (!rows.length) return;
  if (no) await tell(orderNumber, `⚠️ #${orderNumber}: toʻlangan, lekin Yandex kuryeri chaqirilmadi — ${no.reason}.`);
  else if (opening) await tell(orderNumber, `🕘 #${orderNumber}: toʻlangan. Ombor yopiq — Yandex kuryeri ${tashkentTime(opening)} da chaqiriladi.`);
}

/** The operator's button: now, whatever the hour, and up to `maxPrice` when they agreed to a higher price. */
export async function sendToYandex(orderNumber: string, options: { maxPrice?: number } = {}): Promise<SendResult> {
  const { config, missing } = await context();
  const order = await loadOrder(orderNumber);
  if (!order) return { ok: false, reason: "Buyurtma topilmadi" };
  const no = await refusal(order, config, missing, true);
  if (no) return { ok: false, reason: no.reason };
  if ((await carrierOf(orderNumber)) === "bts") return { ok: false, reason: "Bu buyurtma BTSʼda — avval BTSʼda bekor qiling" };
  const [row] = await query(sql`
    insert into yandex_deliveries (order_number, state, request_id, manual, max_price, send_after)
    values (${orderNumber}, 'waiting', ${randomUUID()}, true, ${options.maxPrice ?? null}, now())
    on conflict (order_number) do update set
      state = 'waiting', request_id = excluded.request_id, manual = true, max_price = excluded.max_price, send_after = now(),
      claim_id = null, claim_status = null, claim_version = 1, price = null, tracking_url = null, courier = null, source_point_id = null,
      attempts = 0, last_error = null, last_synced_at = null, updated_at = now()
    where yandex_deliveries.state in ('waiting', 'hold', 'returned', 'cancelled', 'failed')
    returning *`);
  if (!row) return { ok: false, reason: "Yandex bu buyurtmani allaqachon olgan" };
  await advance(row, { quiet: true });
  if (row.state === "hold" || row.state === "failed") return { ok: false, reason: row.lastError ?? "" };
  return { ok: true, delivery: row };
}

const MAX_ATTEMPTS = 5;
const POLLS = 6;
const POLL_MS = 1_500;

/** `quiet` — the operator is looking at the answer; they need no Telegram message about it. */
interface StepOptions {
  quiet?: boolean;
}

async function stop(row: YandexDelivery, state: "hold" | "failed" | "cancelled", reason: string, options: StepOptions, icon = "⚠️"): Promise<void> {
  if (!(await update(row, sql`state = ${state}, last_error = ${reason.slice(0, 500)}`))) return;
  if (!options.quiet && state !== "cancelled") await tell(row.orderNumber, `${icon} #${row.orderNumber}: Yandex kuryeri chaqirilmadi — ${reason}.`);
}

/** Creates the claim and waits the few seconds its price takes; a slower one is picked up by the next tick. */
async function advance(row: YandexDelivery, options: StepOptions = {}): Promise<void> {
  const { config, client, missing } = await context();
  const order = await loadOrder(row.orderNumber);
  if (!order) return;
  const no = await refusal(order, config, missing, row.manual);
  if (no) return stop(row, no.hold ? "hold" : "cancelled", no.reason, options);
  if (!client) return;
  try {
    const claim = parseClaim(await client.create(row.requestId, buildClaim(order, config)));
    if (!claim) throw new YandexError("Yandex javobi tushunarsiz", 0, "");
    if (!(await update(row, sql`state = 'estimating', claim_id = ${claim.id}, claim_status = ${claim.status}, claim_version = ${claim.version}, last_error = null, last_synced_at = now()`))) return;
  } catch (err) {
    const attempts = row.attempts + 1;
    if (err instanceof YandexError && err.temporary && attempts < MAX_ATTEMPTS) {
      await update(row, sql`attempts = ${attempts}, last_error = ${err.message.slice(0, 500)}, send_after = now() + ${attempts * 2}::int * interval '1 minute'`);
      return;
    }
    if (!(err instanceof YandexError)) throw err;
    return stop(row, "failed", err.message, options);
  }
  for (let i = 0; i < POLLS && row.state === "estimating"; i++) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    await sync(row, client, config, options);
  }
}

/** Priced: accept it, or leave the decision to the operator. True — accepted, the courier is being looked for. */
async function decide(row: YandexDelivery, claim: YandexClaim, client: YandexClient, config: YandexConfig, options: StepOptions): Promise<boolean> {
  const order = await loadOrder(row.orderNumber);
  const no = order ? await refusal(order, config, [], row.manual) : { reason: "Buyurtma topilmadi", hold: false };
  if (no) {
    await stop(row, no.hold ? "hold" : "cancelled", no.reason, options);
    return false;
  }
  if (claim.price === null || claim.currency !== "UZS") {
    await stop(row, "hold", "Yandex narxni soʻmda bermadi", options);
    return false;
  }
  if (claim.price > Math.max(config.maxPrice, row.maxPrice ?? 0)) {
    await update(row, sql`price = ${claim.price}`);
    await stop(row, "hold", `narx ${formatMoney(claim.price, "uz")}, chegara ${formatMoney(config.maxPrice, "uz")}. Rozi boʻlsangiz, buyurtma sahifasida tasdiqlang`, options, "💰");
    return false;
  }
  try {
    await client.accept(claim.id, claim.version);
    return true;
  } catch (err) {
    if (!(err instanceof YandexError)) throw err;
    if (err.code === "offer_expired") {
      const attempts = row.attempts + 1;
      if (attempts >= MAX_ATTEMPTS) await stop(row, "failed", err.message, options);
      else await update(row, sql`state = 'waiting', request_id = ${randomUUID()}, claim_id = null, claim_status = null, attempts = ${attempts}, send_after = now()`);
    } else if (!err.temporary && err.httpStatus !== 409) {
      await stop(row, "failed", err.message, options);
    }
    // No answer, or 409 (already accepted, or an older version): the next look at the claim tells.
    return false;
  }
}

/** Asks Yandex where the claim is and brings the row and the order in line. */
async function sync(row: YandexDelivery, client: YandexClient, config: YandexConfig, options: StepOptions = {}): Promise<void> {
  if (!row.claimId) return;
  const claim = parseClaim(await client.info(row.claimId));
  if (!claim) throw new YandexError("Yandex javobi tushunarsiz", 0, "");
  const accepting = claim.status === "ready_for_approval" && row.state === "estimating";
  if (accepting) {
    if (!(await decide(row, claim, client, config, options))) return;
    claim.status = "accepted";
  }
  const state = yandexStateOf(claim.status) ?? row.state;
  const number = row.orderNumber;

  // The order first: if this throws, the row still says «not done» and the next tick repeats it.
  const [order] = (await getDb().execute(sql`select status from orders where number = ${number}`)) as unknown as { status: OrderStatus }[];
  const target = order ? orderStatusFor(state, order.status) : null;
  if (target) await applyOrderStatus(number, target, ["new", "confirmed", "shipped"]);

  const before = { state: row.state, courier: row.courier };
  const error = state === "failed" ? [yandexStatusName(claim.status), ...claim.errors].join(": ").slice(0, 500) : null;
  const kept = await update(
    row,
    sql`state = ${state}, claim_status = ${claim.status}, claim_version = ${claim.version}, price = coalesce(${claim.price}, price),
      courier = coalesce(${claim.courier}, courier), source_point_id = coalesce(${claim.sourcePointId}::bigint, source_point_id), last_error = ${error}, last_synced_at = now()`,
  );
  if (!kept) {
    // Cancelled or sent anew while Yandex was accepting: this courier must not come.
    if (accepting) {
      const gone = await client.info(claim.id).then((b) => client.cancel(claim.id, parseClaim(b)?.version ?? claim.version, "free")).then(() => true, () => false);
      if (!gone) await tell(number, `🚨 #${number}: Yandexda ortiqcha buyurtma qoldi (${claim.id}). Yandex kabinetida bekor qiling.`);
    }
    return;
  }
  if (order?.status === "cancelled" && before.state === "estimating" && state === "active") {
    const result = await cancelYandexDelivery(number);
    if (!result.ok) await tell(number, `⚠️ #${number} bekor qilingan, lekin Yandex kuryeri kelyapti: ${result.message}.`);
    return;
  }

  if (!row.trackingUrl && row.courier && (state === "active" || state === "in_transit")) {
    const link = parseTrackingLink(await client.trackingLinks(claim.id).catch(() => null));
    if (link) await update(row, sql`tracking_url = ${link}`);
  }
  await report(before, row, order?.status === "cancelled", options);
}

async function report(before: { state: YandexState; courier: string | null }, row: YandexDelivery, orderCancelled: boolean, options: StepOptions): Promise<void> {
  const number = row.orderNumber;
  const status = yandexStatusName(row.claimStatus);
  if (before.state === "estimating" && (row.state === "active" || row.state === "in_transit") && !options.quiet) {
    await tell(number, `🚕 #${number}: Yandex kuryeri chaqirildi${row.price ? `, narxi ${formatMoney(row.price, "uz")}` : ""}. Buyurtmani yigʻib qoʻying.`);
  }
  if (!before.courier && row.courier && row.state === "active") await tell(number, `🛵 #${number}: kuryer omborga kelmoqda — ${row.courier}.`);
  if (before.state === row.state) return;
  if (row.state === "failed") await tell(number, `⚠️ #${number}: Yandex — ${row.lastError}. Kuryerni buyurtma sahifasidan qayta chaqiring.`);
  if (row.state === "returning") await tell(number, `↩️ #${number}: mijoz buyurtmani olmadi, Yandex kuryeri uni omborga qaytarmoqda (qaytarish pullik). Mijozga qoʻngʻiroq qiling.`);
  if (row.state === "returned") await tell(number, `📦 #${number}: buyurtma omborga qaytdi. Mijoz bilan kelishib, qayta yuboring yoki bekor qiling.`);
  if (row.state === "cancelled" && !orderCancelled && !options.quiet) await tell(number, `⚠️ #${number}: Yandexda «${status}». Kerak boʻlsa, kuryerni qayta chaqiring.`);
}

/* ---------- cancelling ---------- */

/** Free until the courier reaches the warehouse, paid after that (only with `paid`), and not at all once the parcel is with them. */
export async function cancelYandexDelivery(orderNumber: string, options: { paid?: boolean } = {}): Promise<{ ok: boolean; message: string }> {
  const row = await yandexDeliveryOf(orderNumber);
  if (!row || row.state === "cancelled" || row.state === "failed" || row.state === "returned") return { ok: true, message: "Yandexda faol kuryer yoʻq" };
  const local = () => query(sql`update yandex_deliveries set state = 'cancelled', request_id = ${randomUUID()}, last_error = null, updated_at = now() where id = ${row.id}`);
  if (row.state === "waiting" || row.state === "hold" || (row.state === "estimating" && !row.claimId)) {
    await local();
    return { ok: true, message: "Bekor qilindi" };
  }
  if ((row.state !== "active" && row.state !== "estimating") || !row.claimId) return { ok: false, message: "tovar kuryerda — Yandex yordam xizmatiga yozing" };
  const { client } = await context();
  if (!client) return { ok: false, message: "Yandex tokeni kiritilmagan" };
  try {
    const claim = parseClaim(await client.info(row.claimId));
    if (claim && yandexStateOf(claim.status) === "estimating") {
      // Not accepted: nobody is coming, and the claim lapses. One being accepted this second finds a new request_id and cancels itself.
      await local();
      return { ok: true, message: "Bekor qilindi" };
    }
    const info = (await client.cancelInfo(row.claimId)) as { cancel_state?: unknown; price_with_vat?: unknown; price?: unknown };
    const terms = info?.cancel_state;
    if (terms === "paid" && !options.paid) {
      const price = Number(info.price_with_vat ?? info.price);
      return { ok: false, message: `kuryer yetib kelgan, endi bekor qilish pullik${price > 0 ? `: ${formatMoney(Math.round(price), "uz")}` : ""}` };
    }
    if (!claim || (terms !== "free" && terms !== "paid")) return { ok: false, message: "Yandex endi bekor qilishga ruxsat bermaydi — yordam xizmatiga yozing" };
    await client.cancel(row.claimId, claim.version, terms);
  } catch (err) {
    return { ok: false, message: (err as Error).message };
  }
  await local();
  return { ok: true, message: "Yandexda bekor qilindi" };
}

/* ---------- the admin's other buttons ---------- */

export async function refreshYandexDelivery(orderNumber: string): Promise<YandexDelivery | null> {
  const row = await yandexDeliveryOf(orderNumber);
  const { client, config } = await context();
  if (row?.claimId && client) await sync(row, client, config, { quiet: true });
  return row;
}

/** The courier's number for the next minutes; Yandex hands out a relay number, not their own. */
export async function yandexCourierPhone(orderNumber: string): Promise<string> {
  const row = await yandexDeliveryOf(orderNumber);
  const { client } = await context();
  if (!row?.claimId || !row.sourcePointId || !client) throw new YandexError("kuryer hali topilmagan", 0, "");
  const body = (await client.courierPhone(row.claimId, row.sourcePointId)) as { phone?: unknown; ext?: unknown };
  if (typeof body?.phone !== "string") throw new YandexError("Yandex raqam bermadi", 0, "");
  return body.ext ? `${body.phone}, qoʻshimcha ${String(body.ext)}` : body.phone;
}

/** A price from the warehouse to the city centre: proves the token and the tariff, calls no courier. */
export async function checkYandexConnection(): Promise<{ price: number; currency: string; missing: string[] }> {
  const { config, client, missing } = await context();
  if (!client) throw new YandexError("Yandex tokeni kiritilmagan", 0, "");
  if (!config.sender.point) throw new YandexError("avval ombor nuqtasini kiriting", 0, "");
  const price = parsePrice(await client.checkPrice(buildPriceCheck(config, PRICE_CHECK_POINT)));
  if (!price) throw new YandexError("Yandex narx qaytarmadi", 0, "");
  return { price: price.price, currency: price.currency, missing };
}

/* ---------- triggers ---------- */

/** After an online payment (lib/payments/store.ts → completePayment). */
export async function onOrderPaid(orderNumber: string): Promise<void> {
  const config = await readYandexConfig();
  if (config.enabled && config.auto === "paid") await enqueue(orderNumber);
}

/** After any order status change (lib/orders/after-status.ts). */
export async function onOrderStatus(orderNumber: string, to: OrderStatus): Promise<void> {
  if (to === "confirmed") {
    const config = await readYandexConfig();
    if (config.enabled && config.auto !== "off") await enqueue(orderNumber);
  }
  if (to === "cancelled" && (await yandexDeliveryOf(orderNumber))) {
    const result = await cancelYandexDelivery(orderNumber);
    if (!result.ok) await tell(orderNumber, `⚠️ #${orderNumber} bekor qilindi, lekin Yandex kuryeri toʻxtatilmadi: ${result.message}.`);
  }
}

/** The worker's job, every minute: orders due to be sent, then every claim still moving. */
export async function runYandexTick(): Promise<void> {
  const rows = await query(sql`
    select * from yandex_deliveries
    where state in ('estimating', 'active', 'in_transit', 'returning') or (state = 'waiting' and send_after <= now())
    order by last_synced_at nulls first limit 40`);
  if (!rows.length) return;
  const { config, client } = await context();
  for (const row of rows) {
    try {
      if (row.state === "waiting") await advance(row);
      // Switched off: couriers already called are still followed to the door.
      else if (client) await sync(row, client, config);
    } catch (err) {
      console.error(`[yandex] ${row.orderNumber}:`, (err as Error).message);
      if (err instanceof YandexError && err.httpStatus === 404) await stop(row, "failed", "Yandex bu buyurtmani topmadi", {});
      else await update(row, sql`last_synced_at = now()`);
      if (err instanceof YandexError && err.httpStatus === 401) {
        if (await claimOnce("yandex.unauthorized", 180)) await notifyOperator(`🚨 Yandex Dostavka: ${err.message}. Panel → Integratsiyalar.`).catch(() => false);
        return;
      }
    }
  }
}
