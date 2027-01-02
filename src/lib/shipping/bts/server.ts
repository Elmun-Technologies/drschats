import "server-only";

import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import type { OrderStatus } from "@/lib/db/schema";
import { SITE_URL } from "@/lib/config/site";
import { getRuntimeIntegrationSettings } from "@/lib/integrations/settings";
import { readPublicSettings, savePublicSettings } from "@/lib/integrations/site-settings";
import { btsWebhookToken } from "@/lib/messaging/tokens";
import { notifyOperator } from "@/lib/notifications/operator";
import { claimOnce } from "@/lib/ops/state";
import { applyOrderStatus } from "@/lib/orders/status";
import { formatMoney } from "@/lib/utils";
import { districtName } from "@/lib/checkout/regions";
import { carrierOf } from "@/lib/shipping/carrier";
import { readYandexConfig } from "@/lib/shipping/yandex/config";
import { YANDEX_REGION } from "@/lib/shipping/yandex/protocol";
import { BtsClient, BtsError } from "./client";
import {
  BTS_REGION_CODES,
  acceptsStatus,
  BTS_STATUS,
  BTS_STATUS_NAMES,
  buildBtsOrder,
  codAmount,
  isBtsTestServer,
  matchCity,
  missingBtsSettings,
  orderStatusFor,
  parseBtsConfig,
  parseCreated,
  parseStatus,
  parseWebhook,
  shipVerdict,
  shipmentStateOf,
  type BtsCity,
  type BtsConfig,
  type ShipVerdict,
  type ShippableOrder,
  type ShipmentState,
} from "./protocol";

/*
  BTS Express, end to end:
    confirmed (or paid online) → shipOrder() creates the shipment at BTS,
    stores barcode, tracking link, label and price, tells the operator;
    the webhook and the poll (runBtsTick, every 10 min) move the order to
    shipped and delivered — through applyOrderStatus, so the customer's
    message, points and referral follow as if the admin had clicked;
    a cancelled order is cancelled at BTS while BTS still allows it.
  One shipment per order (unique order_number); the row is locked while
  BTS is called, so two triggers never create two parcels.
*/

export async function readBtsConfig(): Promise<BtsConfig> {
  return parseBtsConfig((await readPublicSettings())["shipping.bts"]);
}

export async function saveBtsConfig(config: BtsConfig, adminUserId: number): Promise<void> {
  await savePublicSettings({ "shipping.bts": JSON.stringify(config) }, adminUserId);
}

export function btsWebhookUrl(): string {
  return `${SITE_URL}/api/shipping/bts/${btsWebhookToken()}`;
}

async function context(): Promise<{ config: BtsConfig; client: BtsClient | null; missing: string[] }> {
  const [config, settings] = await Promise.all([readBtsConfig(), getRuntimeIntegrationSettings()]);
  const missing = missingBtsSettings(config, settings.bts);
  const client = settings.bts.login && settings.bts.password ? new BtsClient(config, settings.bts) : null;
  return { config, client, missing };
}

/* ---------- cities ---------- */

async function citiesOf(regionCode: string): Promise<BtsCity[]> {
  const rows = (await getDb().execute(sql`select code, region_code, name, office_exists from bts_cities where region_code = ${regionCode}`)) as unknown as {
    code: string;
    region_code: string;
    name: string;
    office_exists: boolean;
  }[];
  return rows.map((r) => ({ code: r.code, regionCode: r.region_code, name: r.name, officeExists: r.office_exists }));
}

async function storeCities(regionCode: string, cities: { code: string; name: string; officeExists: boolean }[]): Promise<void> {
  for (const c of cities) {
    await getDb().execute(sql`
      insert into bts_cities (code, region_code, name, office_exists, updated_at) values (${c.code}, ${regionCode}, ${c.name}, ${c.officeExists}, now())
      on conflict (code) do update set region_code = excluded.region_code, name = excluded.name, office_exists = excluded.office_exists, updated_at = now()`);
  }
}

/** The whole stored catalogue, for the admin's sender-district list. */
export async function listBtsCities(): Promise<BtsCity[]> {
  const rows = (await getDb().execute(sql`select code, region_code, name, office_exists from bts_cities order by region_code, name`)) as unknown as {
    code: string;
    region_code: string;
    name: string;
    office_exists: boolean;
  }[];
  return rows.map((r) => ({ code: r.code, regionCode: r.region_code, name: r.name, officeExists: r.office_exists }));
}

/** The region's cities, fetched from BTS the first time they are needed. */
async function ensureCities(client: BtsClient, regionCode: string): Promise<BtsCity[]> {
  const known = await citiesOf(regionCode);
  if (known.length) return known;
  await storeCities(regionCode, await client.cities(regionCode));
  return citiesOf(regionCode);
}

export interface CityChoice {
  /** The BTS district the parcel will go to; null — the operator has to choose. */
  city: BtsCity | null;
  cities: BtsCity[];
}

/** Where BTS would take this order, for the order page: shown before the button is pressed. */
export async function btsCityFor(delivery: { region: string; district?: string }): Promise<CityChoice | null> {
  const regionCode = BTS_REGION_CODES[delivery.region as keyof typeof BTS_REGION_CODES];
  if (!regionCode) return null;
  const { client } = await context();
  const cities = client ? await ensureCities(client, regionCode) : await citiesOf(regionCode);
  if (cities.length === 0) return null;
  const code = matchCity(regionCode, delivery.district, cities);
  return { city: cities.find((c) => c.code === code) ?? null, cities: [...cities].sort((a, b) => a.name.localeCompare(b.name)) };
}

/** Every region's cities, fresh from BTS (the admin's «Tumanlarni yangilash»). */
export async function refreshBtsCities(): Promise<number> {
  const { client } = await context();
  if (!client) throw new BtsError("BTS login va paroli kiritilmagan", 0, null);
  let total = 0;
  for (const region of await client.regions()) {
    const cities = await client.cities(region.code);
    await storeCities(region.code, cities);
    total += cities.length;
  }
  return total;
}

/** Logs in and counts the regions — the admin's connection check. */
export async function checkBtsConnection(): Promise<{ regions: number; missing: string[] }> {
  const { client, missing } = await context();
  if (!client) throw new BtsError("BTS login va paroli kiritilmagan", 0, null);
  await client.ping();
  return { regions: (await client.regions()).length, missing };
}

export async function registerBtsWebhook(): Promise<string> {
  const { client, config } = await context();
  if (!client) throw new BtsError("BTS login va paroli kiritilmagan", 0, null);
  const url = btsWebhookUrl();
  await client.registerWebhook(url, config.environment);
  return url;
}

/* ---------- shipments ---------- */

export interface ShipmentRow {
  id: number;
  orderNumber: string;
  state: ShipmentState;
  providerOrderId: number | null;
  barcode: string | null;
  statusCode: number | null;
  statusName: string | null;
  trackingUrl: string | null;
  labelUrl: string | null;
  cost: number | null;
  cityCode: string | null;
  codAmount: number;
  attempts: number;
  lastError: string | null;
  lastSyncedAt: Date | null;
  createdAt: Date;
}

type RawShipment = {
  id: string | number;
  order_number: string;
  state: ShipmentState;
  provider_order_id: string | number | null;
  barcode: string | null;
  status_code: number | null;
  status_name: string | null;
  tracking_url: string | null;
  label_url: string | null;
  cost: number | null;
  city_code: string | null;
  cod_amount: number;
  attempts: number;
  last_error: string | null;
  last_synced_at: string | Date | null;
  created_at: string | Date;
};

function toShipment(r: RawShipment): ShipmentRow {
  return {
    id: Number(r.id),
    orderNumber: r.order_number,
    state: r.state,
    providerOrderId: r.provider_order_id == null ? null : Number(r.provider_order_id),
    barcode: r.barcode,
    statusCode: r.status_code == null ? null : Number(r.status_code),
    statusName: r.status_name,
    trackingUrl: r.tracking_url,
    labelUrl: r.label_url,
    cost: r.cost == null ? null : Number(r.cost),
    cityCode: r.city_code,
    codAmount: Number(r.cod_amount),
    attempts: Number(r.attempts),
    lastError: r.last_error,
    lastSyncedAt: r.last_synced_at ? new Date(r.last_synced_at) : null,
    createdAt: new Date(r.created_at),
  };
}

export async function shipmentOf(orderNumber: string): Promise<ShipmentRow | null> {
  const rows = (await getDb().execute(sql`select * from shipments where order_number = ${orderNumber} limit 1`)) as unknown as RawShipment[];
  return rows[0] ? toShipment(rows[0]) : null;
}

async function loadOrder(orderNumber: string): Promise<ShippableOrder | null> {
  const rows = (await getDb().execute(sql`
    select number, status, total, payment_status, payment, customer, delivery, items from orders where number = ${orderNumber} limit 1`)) as unknown as {
    number: string;
    status: OrderStatus;
    total: number;
    payment_status: ShippableOrder["paymentStatus"];
    payment: ShippableOrder["payment"];
    customer: ShippableOrder["customer"];
    delivery: ShippableOrder["delivery"];
    items: ShippableOrder["items"];
  }[];
  const r = rows[0];
  return r
    ? { number: r.number, status: r.status, total: Number(r.total), paymentStatus: r.payment_status, payment: r.payment, customer: r.customer, delivery: r.delivery, items: r.items ?? [] }
    : null;
}

const VERDICT_TEXT: Record<Exclude<ShipVerdict, "ok">, string> = {
  disabled: "BTS integratsiyasi oʻchiq",
  pickup: "Mijoz oʻzi olib ketadi",
  own_courier: "Toshkent shahri — oʻz kuryerimiz (sozlamada «Hammasi» tanlansa BTS)",
  awaiting_payment: "Onlayn toʻlov hali kelmagan",
  refunded: "Toʻlov qaytarilgan",
  closed: "Buyurtma yopilgan (yetkazilgan yoki bekor qilingan)",
  unknown_region: "Viloyat nomaʼlum — eski buyurtma, BTSʼga qoʻlda bering",
};

export type ShipResult = { ok: true; shipment: ShipmentRow; created: boolean } | { ok: false; reason: string; skipped?: boolean };

const MAX_ATTEMPTS = 5;

/**
 * Settings are incomplete: the order must not pass in silence, so the reason
 * goes on it and the operator hears once. The worker does not retry — by the
 * time the settings are filled the parcel may have gone another way; the
 * admin's button sends it.
 */
async function blockShipment(orderNumber: string, reason: string, manual: boolean): Promise<void> {
  const rows = (await getDb().execute(sql`
    insert into shipments (order_number, state, attempts, last_error) values (${orderNumber}, 'failed', ${MAX_ATTEMPTS}, ${reason})
    on conflict (order_number) do update set state = 'failed', attempts = ${MAX_ATTEMPTS}, last_error = excluded.last_error, updated_at = now()
      where shipments.provider_order_id is null and shipments.last_error is distinct from excluded.last_error
    returning id`)) as unknown as { id: number }[];
  if (rows.length && !manual) {
    await notifyOperator(`⚠️ #${orderNumber}: BTSʼga yuborilmadi — ${reason}. Panel → Integratsiyalar → «Yetkazish — BTS Express» ni toʻldiring, keyin buyurtmada «BTSʼga qayta yuborish»ni bosing.`).catch(() => false);
  }
}

/**
 * Hands the order to BTS. `manual` — the admin's button: the scope rule is
 * skipped and a cancelled or expired shipment may be sent again.
 * `cityCode` — the BTS district the operator chose; without it an order whose
 * district BTS does not list is held, never sent to the region's centre.
 */
export async function shipOrder(orderNumber: string, options: { manual?: boolean; cityCode?: string } = {}): Promise<ShipResult> {
  const manual = options.manual === true;
  const { config, client, missing } = await context();
  const order = await loadOrder(orderNumber);
  if (!order) return { ok: false, reason: "Buyurtma topilmadi" };
  const verdict = shipVerdict(order, config, manual);
  if (verdict !== "ok") return { ok: false, reason: VERDICT_TEXT[verdict], skipped: true };
  // One parcel, one carrier: Tashkent is Yandex's while it is on, unless the operator sends the order here by hand.
  if (!manual && order.delivery.region === YANDEX_REGION && (await readYandexConfig()).enabled) return { ok: false, reason: "Toshkent shahri — Yandex Dostavka", skipped: true };
  if ((await carrierOf(orderNumber)) === "yandex") return { ok: false, reason: "Yandex kuryeri chaqirilgan — avval Yandexda bekor qiling", skipped: true };
  if (missing.length || !client) {
    const reason = `BTS sozlamalari toʻliq emas: ${missing.join(", ")}`;
    await blockShipment(orderNumber, reason, manual);
    return { ok: false, reason };
  }

  const db = getDb();
  await db.execute(sql`insert into shipments (order_number) values (${orderNumber}) on conflict (order_number) do nothing`);
  const outcome = await db.transaction(async (tx) => {
    const [row] = (await tx.execute(sql`select * from shipments where order_number = ${orderNumber} for update`)) as unknown as RawShipment[];
    const current = toShipment(row);
    const resend = manual && (current.state === "cancelled" || current.state === "expired");
    if (current.providerOrderId && !resend) return { kind: "exists" as const, shipment: current };

    const regionCode = BTS_REGION_CODES[order.delivery.region as keyof typeof BTS_REGION_CODES];
    let payload: ReturnType<typeof buildBtsOrder>;
    let cityCode: string | null;
    try {
      const cities = await ensureCities(client, regionCode);
      if (!cities.length) throw new BtsError(`BTSʼda ${regionCode} viloyati tumanlari topilmadi`, 0, null);
      cityCode = options.cityCode ? (cities.find((c) => c.code === options.cityCode)?.code ?? null) : matchCity(regionCode, order.delivery.district, cities);
      if (!cityCode) {
        const message = `«${districtName(order.delivery.district) || "—"}» tumani BTS roʻyxatida yoʻq. Buyurtmada manzilni tuzating yoki BTS tumanini tanlang`;
        // Trying again changes nothing until a person looks at it, so the worker leaves it alone.
        await tx.execute(sql`update shipments set state = 'failed', attempts = ${MAX_ATTEMPTS}, last_error = ${message}, updated_at = now() where id = ${current.id}`);
        return { kind: "failed" as const, message, first: current.lastError !== message };
      }
      payload = buildBtsOrder(order, config, cityCode);
    } catch (err) {
      const message = (err as Error).message.slice(0, 500);
      await tx.execute(sql`update shipments set state = 'failed', attempts = attempts + 1, last_error = ${message}, updated_at = now() where id = ${current.id}`);
      return { kind: "failed" as const, message, first: current.attempts === 0 };
    }
    let body: unknown;
    let created: ReturnType<typeof parseCreated>;
    try {
      body = await client.createOrder(payload);
      created = parseCreated(body);
      if (!created) throw new BtsError("BTS javobida buyurtma raqami yoʻq", 200, body);
    } catch (err) {
      const message = (err as Error).message.slice(0, 500);
      await tx.execute(sql`
        update shipments set state = 'failed', attempts = attempts + 1, last_error = ${message}, request = ${JSON.stringify(payload)}::jsonb, updated_at = now()
        where id = ${current.id}`);
      return { kind: "failed" as const, message, first: current.attempts === 0 };
    }
    /*
      BTS has the parcel now. If this write fails the transaction rolls back
      and a retry would create a second parcel — so the operator gets BTS's
      number to link it by hand, and the error goes up.
    */
    try {
      const [updated] = (await tx.execute(sql`
        update shipments set state = ${shipmentStateOf(created.statusCode)}, provider_order_id = ${created.orderId}, barcode = ${created.barcode},
          status_code = ${created.statusCode}, status_name = ${BTS_STATUS_NAMES[created.statusCode]?.uz ?? null}, tracking_url = ${created.tracking},
          cost = ${created.cost}, city_code = ${cityCode}, city_guessed = false, cod_amount = ${codAmount(order)},
          attempts = attempts + 1, last_error = null, request = ${JSON.stringify(payload)}::jsonb, response = ${JSON.stringify(body)}::jsonb,
          label_url = null, last_synced_at = now(), updated_at = now()
        where id = ${current.id} returning *`)) as unknown as RawShipment[];
      return { kind: "created" as const, shipment: toShipment(updated) };
    } catch (err) {
      await notifyOperator(`🚨 #${orderNumber}: BTS joʻnatmani yaratdi (BTS raqami ${created.orderId}, shtrix-kod ${created.barcode ?? "—"}), lekin bazaga yozilmadi. Qayta yubormang — dasturchiga ayting.`).catch(() => false);
      throw err;
    }
  });

  if (outcome.kind === "exists") return { ok: true, shipment: outcome.shipment, created: false };
  if (outcome.kind === "failed") {
    if (outcome.first || manual) await notifyOperator(`⚠️ #${orderNumber}: BTSʼga yuborilmadi — ${outcome.message}. Panel → buyurtma → «BTSʼga yuborish».`).catch(() => false);
    return { ok: false, reason: outcome.message };
  }

  let shipment = outcome.shipment;
  if (shipment.providerOrderId) {
    const label = await client.label(shipment.providerOrderId).catch(() => null);
    if (label) {
      await db.execute(sql`update shipments set label_url = ${label}, updated_at = now() where id = ${shipment.id}`);
      shipment = { ...shipment, labelUrl: label };
    }
  }
  const lines = [
    isBtsTestServer(config) ? "🧪 BTS TEST serveri — haqiqiy kuryer kelmaydi" : "",
    `📦 #${orderNumber} BTSʼga topshirildi${shipment.barcode ? ` — shtrix-kod ${shipment.barcode}` : ""}`,
    shipment.cost ? `Yetkazish narxi (BTS): ${formatMoney(shipment.cost, "uz")}` : "",
    shipment.codAmount > 0 ? `Kuryer naqd oladi: ${formatMoney(shipment.codAmount, "uz")}` : "Toʻlangan — kuryer pul olmaydi",
    order.delivery.discreet ? "🖤 Qora paket, mahsulot nomlari yozilmadi" : "",
    shipment.labelUrl ? `Yorliq: ${shipment.labelUrl}` : "",
  ].filter(Boolean);
  await notifyOperator(lines.join("\n")).catch(() => false);
  return { ok: true, shipment, created: true };
}

/** Cancels the parcel at BTS — possible only while BTS has not picked it up (status 100). */
export async function cancelShipment(orderNumber: string): Promise<{ ok: boolean; message: string }> {
  const shipment = await shipmentOf(orderNumber);
  if (!shipment?.providerOrderId || shipment.state === "cancelled") return { ok: true, message: "BTSʼda joʻnatma yoʻq" };
  if (shipment.statusCode != null && shipment.statusCode !== BTS_STATUS.atSender) {
    return { ok: false, message: `BTS joʻnatmani allaqachon olgan (${shipment.statusName ?? shipment.statusCode}) — BTS operatoriga qoʻngʻiroq qiling` };
  }
  const { client } = await context();
  if (!client) return { ok: false, message: "BTS login va paroli kiritilmagan" };
  try {
    await client.cancel(shipment.providerOrderId);
  } catch (err) {
    if (!(err instanceof BtsError && /already_cancelled/.test(err.message))) return { ok: false, message: (err as Error).message };
  }
  await getDb().execute(sql`
    update shipments set state = 'cancelled', status_code = ${BTS_STATUS.deleted}, status_name = ${BTS_STATUS_NAMES[BTS_STATUS.deleted].uz}, updated_at = now()
    where id = ${shipment.id}`);
  return { ok: true, message: "BTSʼda bekor qilindi" };
}

/**
 * A status from BTS (webhook or poll): the shipment row first, then the
 * order — forwards only, through the same path as the admin's button.
 */
export async function applyBtsStatus(orderNumber: string, code: number, name: string): Promise<void> {
  const before = await shipmentOf(orderNumber);
  if (!before) return;
  if (!acceptsStatus(before.statusCode, code)) {
    await getDb().execute(sql`update shipments set last_synced_at = now() where id = ${before.id}`);
    return;
  }
  const state = shipmentStateOf(code);
  await getDb().execute(sql`
    update shipments set state = ${state}, status_code = ${code}, status_name = ${BTS_STATUS_NAMES[code]?.uz ?? (name || String(code))},
      last_synced_at = now(), updated_at = now()
    where id = ${before.id}`);
  if (before.statusCode === code) return;

  const [order] = (await getDb().execute(sql`select status from orders where number = ${orderNumber}`)) as unknown as { status: OrderStatus }[];
  if (!order) return;
  const target = orderStatusFor(code, order.status);
  if (target) await applyOrderStatus(orderNumber, target, ["new", "confirmed", "shipped"]);
  if ((state === "cancelled" || state === "expired") && order.status !== "cancelled") {
    await notifyOperator(`⚠️ #${orderNumber}: BTS joʻnatmasi «${BTS_STATUS_NAMES[code]?.uz ?? name}» boʻldi. Buyurtmani tekshiring — kerak boʻlsa «BTSʼga qayta yuborish».`).catch(() => false);
  }
}

export async function refreshShipment(orderNumber: string): Promise<ShipmentRow | null> {
  const shipment = await shipmentOf(orderNumber);
  if (!shipment?.providerOrderId) return shipment;
  const { client } = await context();
  if (!client) return shipment;
  const status = parseStatus(await client.track(shipment.providerOrderId));
  if (status) await applyBtsStatus(orderNumber, status.code, status.name);
  else await getDb().execute(sql`update shipments set last_synced_at = now() where id = ${shipment.id}`);
  return shipmentOf(orderNumber);
}

/** The webhook body's field values; true when it named one of our shipments. */
export async function handleBtsWebhook(values: unknown[]): Promise<boolean> {
  const hook = parseWebhook(values);
  if (!hook) return false;
  const rows = (await getDb().execute(sql`
    select order_number from shipments
    where (${hook.orderId}::bigint is not null and provider_order_id = ${hook.orderId}::bigint)
       or (${hook.orderId}::bigint is null and order_number = ${hook.clientId})
    limit 1`)) as unknown as { order_number: string }[];
  if (!rows[0]) return false;
  await applyBtsStatus(rows[0].order_number, hook.code, hook.name);
  return true;
}

/* ---------- triggers ---------- */

/** After any order status change (lib/orders/status.ts → afterStatusChange). */
export async function onOrderStatus(orderNumber: string, to: OrderStatus): Promise<void> {
  if (to !== "confirmed" && to !== "cancelled") return;
  const config = await readBtsConfig();
  if (!config.enabled) return;
  if (to === "confirmed" && config.autoOnConfirm) {
    await shipOrder(orderNumber);
    return;
  }
  if (to === "cancelled") {
    const result = await cancelShipment(orderNumber);
    if (!result.ok) await notifyOperator(`⚠️ #${orderNumber} bekor qilindi, lekin ${result.message}`).catch(() => false);
  }
}

/** After an online payment (lib/payments/store.ts → completePayment). */
export async function onOrderPaid(orderNumber: string): Promise<void> {
  const config = await readBtsConfig();
  if (!config.enabled || !config.autoOnPaid) return;
  const order = await loadOrder(orderNumber);
  if (order && (order.status === "new" || order.status === "confirmed")) await shipOrder(orderNumber);
}

/**
 * The worker's BTS job, at most every 10 minutes: retries shipments that
 * failed (BTS down, a timeout), then asks BTS for the status of parcels
 * the webhook has not spoken about for half an hour. An order already on its
 * way without BTS («Yoʻlda» by hand) is not retried: that would be a second parcel.
 */
export async function runBtsTick(): Promise<{ retried: number; synced: number } | null> {
  const config = await readBtsConfig();
  if (!config.enabled) return null;
  if (!(await claimOnce("bts.tick", 10))) return null;
  const db = getDb();
  const failed = (await db.execute(sql`
    select s.order_number from shipments s join orders o on o.number = s.order_number
    where s.state = 'failed' and s.attempts < ${MAX_ATTEMPTS} and s.updated_at < now() - interval '10 minutes' and o.status <> 'shipped'
    order by s.id limit 10`)) as unknown as { order_number: string }[];
  let retried = 0;
  for (const row of failed) {
    const result = await shipOrder(row.order_number).catch((err: Error) => ({ ok: false as const, reason: err.message }));
    if (result.ok) retried++;
    else if ("skipped" in result && result.skipped) {
      // The order no longer needs BTS (cancelled, switched to pickup): stop retrying it.
      await db.execute(sql`update shipments set attempts = ${MAX_ATTEMPTS}, updated_at = now() where order_number = ${row.order_number} and provider_order_id is null`);
    }
  }
  const stale = (await db.execute(sql`
    select order_number from shipments
    where state in ('created', 'in_transit') and provider_order_id is not null
      and (last_synced_at is null or last_synced_at < now() - interval '30 minutes')
    order by last_synced_at nulls first limit 40`)) as unknown as { order_number: string }[];
  let synced = 0;
  for (const row of stale) {
    try {
      await refreshShipment(row.order_number);
      synced++;
    } catch (err) {
      console.error(`[bts] ${row.order_number} track failed:`, (err as Error).message);
      await db.execute(sql`update shipments set last_synced_at = now() where order_number = ${row.order_number}`);
    }
  }
  return { retried, synced };
}
