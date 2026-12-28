import "server-only";

import { randomInt } from "node:crypto";
import { sql } from "drizzle-orm";
import { SITE_URL } from "@/lib/config/site";
import { getDb } from "@/lib/db/client";
import { getRuntimeIntegrationSettings, type RuntimeIntegrationSettings } from "@/lib/integrations/settings";
import { orderTrackToken } from "@/lib/messaging/tokens";
import { notifyOperator } from "@/lib/notifications/operator";
import { hitRateLimit } from "@/lib/rate-limit-store";
import { ORDERS_IN_DB } from "@/lib/shopflow";
import { formatMoney } from "@/lib/utils";
import { orderFiscalDetail } from "./fiscal-server";
import {
  OCTO_API_URL,
  OCTO_TTL_MINUTES,
  isOctoPayUrl,
  isOctoTransactionId,
  octoBasket,
  octoErrorText,
  octoOutcome,
  octoPreparePayload,
  octoRefundPayload,
  octoStatusPayload,
  octoTransactionId,
  parseOctoAnswer,
  type OctoAnswer,
} from "./octo";
import { octoUsable } from "./ready";
import {
  AlreadyPaid,
  OrderBusy,
  cancelPayment,
  completePayment,
  findPayableOrder,
  findPayment,
  findPaymentById,
  insertPayment,
  mergePaymentRaw,
  pendingPaymentForOrder,
  recordSurplusPayment,
  type PayableOrder,
  type PaymentRow,
} from "./store";

/*
  Octobank (OCTO) payments. The customer's button opens our own address
  (/api/payments/octo/start), which creates the payment at OCTO and sends them
  to its page. Whether it was paid is only ever learned by asking OCTO: when
  the customer returns, when OCTO's callback says something changed, and every
  minute from the worker for payments still open — so a lost callback costs a
  minute, not an order.

  Payment row (payments, provider 'octo'): provider_tx_id is our own attempt
  id, `raw` keeps OCTO's uuid, the page address, when it expires, and a
  refund in progress.
*/

const TIMEOUT_MS = 15_000;
const TTL_MS = OCTO_TTL_MINUTES * 60_000;
/** After the page has expired a payment made at the last second may still be settling. */
const SETTLE_MS = 10 * 60_000;
const GIVE_UP_MS = 24 * 3_600_000;

interface OctoRaw {
  uuid?: string;
  payUrl?: string;
  expiresAt?: number;
  test?: boolean;
  /** Replaced by a newer attempt before it was settled; looked at once more. */
  recheck?: boolean;
  surplus?: boolean;
  refund?: { id: string; n: number; status: "pending" | "failed"; at: number; error?: string };
}

const rawOf = (row: PaymentRow) => (row.raw ?? {}) as OctoRaw;
const expiresAt = (row: PaymentRow) => rawOf(row).expiresAt ?? row.createTime + TTL_MS;

export function octoApiUrl(): string {
  return (process.env.OCTO_API_URL?.trim() || OCTO_API_URL).replace(/\/+$/, "");
}

/** Throws when OCTO cannot be reached or does not answer in JSON; a refusal is an answer. */
async function call(path: "/prepare_payment" | "/refund", body: unknown): Promise<OctoAnswer> {
  const response = await fetch(`${octoApiUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
    redirect: "error",
  });
  const json: unknown = await response.json().catch(() => null);
  if (json === null) throw new Error(`OCTO ${path}: HTTP ${response.status}, JSON emas`);
  return parseOctoAnswer(json);
}

type OctoSettings = RuntimeIntegrationSettings["octo"];

/** Whether an order may be sent to Octobank now; in test mode only for a tester's browser. */
export async function octoSettings(): Promise<OctoSettings | null> {
  if (!ORDERS_IN_DB) return null;
  const { octo } = await getRuntimeIntegrationSettings();
  return octoUsable(octo) ? octo : null;
}

/** One message an hour: a wrong key would otherwise write for every customer. */
async function alertOperator(text: string): Promise<void> {
  if (await hitRateLimit("octo-alert", "config", { limit: 1, windowMs: 3_600_000 })) await notifyOperator(text).catch(() => false);
}

/* ---------- asking OCTO ---------- */

export type OctoSync = "paid" | "open" | "cancelled" | "refunded" | "unknown";

/** Asks OCTO about one payment and writes down what it says. Throws when OCTO cannot be reached. */
export async function syncOctoPayment(row: PaymentRow): Promise<OctoSync> {
  if (row.state === -2) return "refunded";
  const { octo } = await getRuntimeIntegrationSettings();
  // Not `enabled`: money of a payment already open is recorded even after the switch is off.
  if (!octo.shopId || !octo.secret) return "unknown";
  const answer = await call("/prepare_payment", octoStatusPayload(octo, row.providerTxId));
  if (!answer.ok) {
    console.error(`[octo] status of ${row.providerTxId}: ${answer.code} ${answer.message}`);
    return "unknown";
  }
  const outcome = octoOutcome(answer.data, { transactionId: row.providerTxId, uuid: rawOf(row).uuid ?? null, amountTiyin: row.amount });
  if (outcome === "mismatch") {
    console.error(`[octo] ${row.providerTxId}: the answer is about another payment or sum`);
    await alertOperator(`⚠️ #${row.orderNumber}: Octobank javobi bu toʻlovga mos emas (summa yoki raqam) — Octobank kabinetidan tekshiring.`);
    return "unknown";
  }
  if (!rawOf(row).uuid && answer.data.uuid) await mergePaymentRaw(row.id, { uuid: answer.data.uuid });
  if (outcome === "paid") {
    if (row.state !== 2) await settle(row);
    return "paid";
  }
  if (outcome === "refunded") {
    await cancelPayment(row.id, Date.now(), null, -2);
    return "refunded";
  }
  if (outcome === "cancelled") {
    if (row.state === 1) await cancelPayment(row.id, Date.now(), null, -1);
    return "cancelled";
  }
  return "open";
}

/** The money is with the bank already, so it is always recorded — also when the order was paid another way meanwhile. */
async function settle(row: PaymentRow): Promise<void> {
  try {
    await completePayment(row.id, Date.now(), { test: rawOf(row).test === true });
  } catch (err) {
    if (!(err instanceof AlreadyPaid)) throw err;
    if (await recordSurplusPayment(row.id, Date.now())) {
      await notifyOperator(
        `⚠️ #${row.orderNumber} ikki marta toʻlandi: Octobank orqali yana ${formatMoney(row.amount / 100, "uz")} keldi. Buyurtma sahifasidagi «Pulni qaytarish» bilan qaytaring.`,
      ).catch(() => false);
    }
  }
}

/* ---------- the customer's way there and back ---------- */

export type OctoStart = { url: string } | { reason: "closed" | "unavailable" | "failed" };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The OCTO page for an order: the one already open, or a new payment. An
 * order has one open attempt at a time (the row is locked on insert), so two
 * tabs or a double tap end on the same page and cannot be charged twice.
 */
export async function startOctoPayment(orderNumber: string, tester: boolean): Promise<OctoStart> {
  const octo = await octoSettings();
  if (!octo || (octo.testMode && !tester)) return { reason: "unavailable" };
  for (let attempt = 0; attempt < 12; attempt++) {
    const order = await findPayableOrder(orderNumber);
    if (!order || order.payment?.method !== "online" || order.payment.provider !== "octo") return { reason: "unavailable" };
    if (order.status === "cancelled" || order.paymentStatus === "paid" || order.paymentStatus === "refunded") return { reason: "closed" };

    const open = await pendingPaymentForOrder("octo", orderNumber);
    if (open) {
      const { payUrl, test } = rawOf(open);
      if (!payUrl) {
        // Another tap is creating it right now; one that died on the way is dropped (nobody ever got its page).
        if (Date.now() - open.createTime < TIMEOUT_MS + 5_000) await wait(1_500);
        else await cancelPayment(open.id, Date.now(), null, -1);
        continue;
      }
      const fits = expiresAt(open) - Date.now() > 60_000 && (test === true) === octo.testMode && open.amount === order.total * 100;
      let state: OctoSync = "unknown";
      try {
        state = await syncOctoPayment(open);
      } catch (err) {
        console.error(`[octo] ${open.providerTxId}:`, (err as Error).message);
        return fits ? { url: payUrl } : { reason: "failed" };
      }
      if (state === "paid" || state === "refunded") return { reason: "closed" };
      if (state === "cancelled") continue;
      if (fits) return { url: payUrl };
      await mergePaymentRaw(open.id, { recheck: true });
      await cancelPayment(open.id, Date.now(), null, -1);
      continue;
    }

    const suffix = Array.from({ length: 10 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[randomInt(36)]).join("");
    let row: PaymentRow;
    try {
      row = await insertPayment(
        { provider: "octo", providerTxId: octoTransactionId(orderNumber, suffix), orderNumber, amount: order.total * 100, createTime: Date.now(), raw: { test: octo.testMode } },
        { exclusive: true },
      );
    } catch (err) {
      if (err instanceof OrderBusy) continue;
      throw err;
    }
    return createAtOcto(octo, order, row);
  }
  return { reason: "failed" };
}

async function createAtOcto(octo: OctoSettings, order: PayableOrder, row: PaymentRow): Promise<OctoStart> {
  const drop = async (reason: string, alert: boolean): Promise<OctoStart> => {
    console.error(`[octo] ${row.providerTxId} not created: ${reason}`);
    await cancelPayment(row.id, Date.now(), null, -1);
    if (alert) await alertOperator(`⚠️ #${order.number}: Octobank toʻlov sahifasi ochilmadi. ${reason}.`);
    return { reason: "failed" };
  };
  const { fiscal } = await getRuntimeIntegrationSettings();
  const basket = octoBasket(await orderFiscalDetail(order.number, fiscal), fiscal.tin);
  // No receipt, no charge: the law wants one for every card payment, and OCTO builds it from these lines.
  if (!basket) return drop("Chek tuzib boʻlmadi: mahsulot yoki yetkazishning MXIK/qadoq kodi yoxud kompaniya STIRi yetishmaydi", true);

  const now = new Date();
  let answer: OctoAnswer;
  try {
    answer = await call(
      "/prepare_payment",
      octoPreparePayload({
        shop: octo,
        transactionId: row.providerTxId,
        orderNumber: order.number,
        total: order.total,
        basket,
        returnUrl: `${SITE_URL}/api/payments/octo/return/${orderTrackToken(order.number)}`,
        notifyUrl: `${SITE_URL}/api/payments/octo/notify`,
        locale: order.locale,
        test: octo.testMode,
        at: now,
      }),
    );
  } catch (err) {
    return drop((err as Error).message, false);
  }
  if (!answer.ok) return drop(octoErrorText(answer.code, answer.message), true);
  const { data } = answer;
  if (!isOctoPayUrl(data.payUrl, octoApiUrl()) || (data.transactionId !== null && data.transactionId !== row.providerTxId)) {
    return drop("Octobank toʻlov sahifasi manzilini bermadi", true);
  }
  await mergePaymentRaw(row.id, { uuid: data.uuid ?? undefined, payUrl: data.payUrl, expiresAt: now.getTime() + TTL_MS });
  return { url: data.payUrl };
}

/** The customer is back from OCTO's page: settle what can be settled before the order page is drawn. Never throws. */
export async function settleOctoOrder(orderNumber: string): Promise<void> {
  try {
    const open = await pendingPaymentForOrder("octo", orderNumber);
    if (open && rawOf(open).payUrl) await syncOctoPayment(open);
  } catch (err) {
    console.error(`[octo] return of ${orderNumber}:`, (err as Error).message);
  }
}

/**
 * OCTO's callback. Only the payment's id is read from it, and the answer
 * comes from OCTO itself. False asks OCTO to send it again (HTTP 500).
 */
export async function octoNotified(body: unknown): Promise<boolean> {
  const id = body && typeof body === "object" ? (body as Record<string, unknown>).shop_transaction_id : null;
  if (!isOctoTransactionId(id)) return true;
  const row = await findPayment("octo", id);
  if (!row) return true;
  try {
    return (await syncOctoPayment(row)) !== "unknown";
  } catch (err) {
    console.error(`[octo] callback of ${id}:`, (err as Error).message);
    return false;
  }
}

/* ---------- refunds ---------- */

export type OctoRefund = { ok: true; done: boolean } | { ok: false; error: string };

/** The whole sum back to the card. A repeated click asks about the same refund instead of starting another. */
export async function refundOctoPayment(paymentId: number): Promise<OctoRefund> {
  const row = await findPaymentById(paymentId);
  if (!row || row.provider !== "octo") return { ok: false, error: "Toʻlov topilmadi." };
  if (row.state === -2) return { ok: true, done: true };
  if (row.state !== 2) return { ok: false, error: "Bu toʻlov amalga oshmagan — qaytaradigan pul yoʻq." };
  const { octo } = await getRuntimeIntegrationSettings();
  const { uuid, refund } = rawOf(row);
  if (!octo.shopId || !octo.secret || !uuid) return { ok: false, error: "Octobank kalitlari yoki toʻlov raqami yoʻq — pulni Octobank kabinetidan qaytaring." };

  try {
    if ((await syncOctoPayment(row)) === "refunded") return { ok: true, done: true };
  } catch {
    return { ok: false, error: "Octobank bilan aloqa yoʻq. Birozdan keyin qayta urinib koʻring." };
  }

  // A refund refused by the bank gets a new number; one still in progress keeps its own.
  const n = refund ? refund.n + (refund.status === "failed" ? 1 : 0) : 1;
  const claim = { id: `${row.providerTxId}-r${n}`, n, status: "pending" as const, at: Date.now() };
  const claimed = (await getDb().execute(sql`
    update payments set raw = raw || ${JSON.stringify({ refund: claim })}::jsonb, updated_at = now()
    where id = ${row.id} and state = 2
      and (raw -> 'refund' is null or raw -> 'refund' ->> 'status' = 'failed' or (raw -> 'refund' ->> 'at')::bigint < ${Date.now() - 60_000})
    returning id`)) as unknown as unknown[];
  if (claimed.length === 0) return { ok: true, done: false };

  let answer: OctoAnswer;
  try {
    answer = await call("/refund", octoRefundPayload(octo, { refundId: claim.id, uuid, amount: row.amount / 100 }));
  } catch (err) {
    // It may have reached the bank: left «in progress», the worker finds out.
    console.error(`[octo] refund ${claim.id}:`, (err as Error).message);
    return { ok: true, done: false };
  }
  if (!answer.ok || answer.data.status === "canceled" || answer.data.status === "error") {
    const error = answer.ok ? `Octobank qaytarishni rad etdi (${answer.data.status})` : octoErrorText(answer.code, answer.message);
    await mergePaymentRaw(row.id, { refund: { ...claim, status: "failed", error } });
    return { ok: false, error };
  }
  if (answer.data.status === "succeeded") {
    await cancelPayment(row.id, Date.now(), null, -2);
    return { ok: true, done: true };
  }
  return { ok: true, done: false };
}

/** For the admin's order page. */
export function octoPaymentView(row: PaymentRow): { test: boolean; surplus: boolean; refundable: boolean; refund: "pending" | "failed" | null; refundError: string | null } | null {
  if (row.provider !== "octo") return null;
  const raw = rawOf(row);
  return { test: raw.test === true, surplus: raw.surplus === true, refundable: row.state === 2 && Boolean(raw.uuid), refund: row.state === 2 ? (raw.refund?.status ?? null) : null, refundError: raw.refund?.error ?? null };
}

/* ---------- worker ---------- */

/** Every minute: open payments (a lost callback, an abandoned page), replaced ones, and refunds in progress. */
export async function runOctoTick(now = Date.now()): Promise<{ checked: number }> {
  const rows = (await getDb().execute(sql`
    select id from payments
    where provider = 'octo' and (
      (state = 1 and create_time < ${now - 60_000})
      or (state = -1 and raw ->> 'recheck' = 'true' and create_time < ${now - TTL_MS - SETTLE_MS})
      or (state = 2 and raw -> 'refund' ->> 'status' = 'pending' and updated_at < now() - interval '5 minutes'))
    order by updated_at limit 20`)) as unknown as { id: string | number }[];
  for (const { id } of rows) {
    const row = await findPaymentById(Number(id));
    if (!row) continue;
    let state: OctoSync;
    try {
      state = await syncOctoPayment(row);
    } catch (err) {
      console.error(`[octo] poll of ${row.providerTxId}:`, (err as Error).message);
      // Octobank is not answering: the rest waits for the next minute instead of a timeout each.
      break;
    }
    if (row.state === -1) {
      if (state !== "unknown" || now - row.createTime > GIVE_UP_MS) await mergePaymentRaw(row.id, { recheck: false });
      continue;
    }
    // An expired page cannot be paid any more: closed, so the unpaid order can be released (lib/orders/release.ts).
    const over = now > expiresAt(row) + SETTLE_MS;
    if (row.state === 1 && ((state === "open" && over) || (state === "unknown" && (rawOf(row).payUrl ? now - row.createTime > GIVE_UP_MS : over)))) {
      await cancelPayment(row.id, now, null, -1);
      if (state === "unknown" && rawOf(row).payUrl) {
        await notifyOperator(`⚠️ #${row.orderNumber}: Octobank bir kun davomida toʻlov holatini aytmadi — kabinetdan tekshiring.`).catch(() => false);
      }
      continue;
    }
    await mergePaymentRaw(row.id, {}); // moves it to the back of the queue
  }
  return { checked: rows.length };
}

/** After the keys are saved: does the bank accept them? Asks about a payment that does not exist. */
export async function octoKeysRefused(shop: { shopId: string; secret: string }): Promise<boolean | null> {
  try {
    const answer = await call("/prepare_payment", octoStatusPayload(shop, "GV-000000-tekshiruv0"));
    return !answer.ok && answer.code === 2;
  } catch {
    return null;
  }
}
