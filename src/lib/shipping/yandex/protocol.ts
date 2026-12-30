import { composeAddress, hasAddressParts } from "@/lib/checkout/address";
import type { RegionKey } from "@/lib/checkout/regions";
import type { OrderStatus } from "@/lib/db/schema";

/*
  Yandex Delivery API («Express», cargo integration v2) — the rules only, no
  network or database. Docs: yandex.ru/support/delivery-profile (api/express).

  - Authorization: Bearer <OAuth token from the account's «Integration» tab>.
  - claims/create → the claim is priced in a few seconds → claims/accept within
    10 minutes, and only then a courier is looked for. An unaccepted claim
    costs nothing and lapses.
  - claims/info gives the status. The callback is deprecated in the docs and
    not guaranteed, so the site asks (every minute) and has no public address.
  - No test server: every accepted claim is a real courier. check-price
    answers a price without one.
  - The courier takes no cash («not yet available»), so only an order that is
    already paid goes by itself.
*/

export const YANDEX_API_URL = "https://b2b.taxi.yandex.net";
const API = "/b2b/cargo/integration/v2";
export const YANDEX_PATHS = {
  checkPrice: `${API}/check-price`,
  create: `${API}/claims/create`,
  info: `${API}/claims/info`,
  accept: `${API}/claims/accept`,
  cancelInfo: `${API}/claims/cancel-info`,
  cancel: `${API}/claims/cancel`,
  trackingLinks: `${API}/claims/tracking-links`,
  courierPhone: `${API}/driver-voiceforwarding`,
} as const;

/** Yandex serves the city only; the regions travel by BTS. */
export const YANDEX_REGION: RegionKey = "tashkentCity";

/* ---------- statuses ---------- */

export type YandexState = "waiting" | "hold" | "estimating" | "active" | "in_transit" | "returning" | "delivered" | "returned" | "cancelled" | "failed";

export const OPEN_STATES: YandexState[] = ["waiting", "estimating", "active", "in_transit", "returning"];
/** Nothing is on its way: the order may be sent (again), by Yandex or another carrier. */
export const RESENDABLE_STATES: YandexState[] = ["waiting", "hold", "returned", "cancelled", "failed"];

const STATUSES: Record<string, { state: YandexState; uz: string }> = {
  new: { state: "estimating", uz: "Narx hisoblanmoqda" },
  estimating: { state: "estimating", uz: "Narx hisoblanmoqda" },
  ready_for_approval: { state: "estimating", uz: "Narx tayyor" },
  estimating_failed: { state: "failed", uz: "Narxni hisoblab boʻlmadi" },
  accepted: { state: "active", uz: "Qabul qilindi" },
  performer_lookup: { state: "active", uz: "Kuryer qidirilmoqda" },
  performer_draft: { state: "active", uz: "Kuryer qidirilmoqda" },
  performer_found: { state: "active", uz: "Kuryer omborga kelmoqda" },
  performer_not_found: { state: "failed", uz: "Kuryer topilmadi" },
  pickup_arrived: { state: "active", uz: "Kuryer omborda" },
  ready_for_pickup_confirmation: { state: "active", uz: "Kuryer omborda, kod kutmoqda" },
  pickuped: { state: "in_transit", uz: "Kuryer olib ketdi" },
  delivery_arrived: { state: "in_transit", uz: "Kuryer mijoz oldida" },
  ready_for_delivery_confirmation: { state: "in_transit", uz: "Kuryer mijoz oldida, kod kutmoqda" },
  pay_waiting: { state: "in_transit", uz: "Kuryer mijoz oldida" },
  delivered: { state: "delivered", uz: "Yetkazildi" },
  delivered_finish: { state: "delivered", uz: "Yetkazildi" },
  returning: { state: "returning", uz: "Kuryer qaytarib kelmoqda" },
  return_arrived: { state: "returning", uz: "Kuryer tovarni qaytarib keldi" },
  ready_for_return_confirmation: { state: "returning", uz: "Kuryer tovarni qaytarib keldi, kod kutmoqda" },
  returned: { state: "returned", uz: "Omborga qaytdi" },
  returned_finish: { state: "returned", uz: "Omborga qaytdi" },
  cancelled: { state: "cancelled", uz: "Bekor qilindi" },
  cancelled_with_payment: { state: "cancelled", uz: "Bekor qilindi, pullik" },
  cancelled_by_taxi: { state: "failed", uz: "Kuryer bekor qildi" },
  cancelled_with_items_on_hands: { state: "failed", uz: "Bekor qilindi, tovar kuryerda qoldi" },
  failed: { state: "failed", uz: "Yandex bajara olmadi" },
};

/** The state a claim status means, or null for a status this version does not know (the row keeps its state). */
export function yandexStateOf(status: string): YandexState | null {
  return STATUSES[status]?.state ?? null;
}

export function yandexStatusName(status: string | null): string {
  return status ? (STATUSES[status]?.uz ?? status) : "";
}

/** Every status name, for the admin's dictionary test. */
export const YANDEX_STATUS_NAMES = [...new Set(Object.values(STATUSES).map((s) => s.uz))];

/** The order follows the parcel, forwards only; a return leaves the order to the operator. */
export function orderStatusFor(state: YandexState, current: OrderStatus): OrderStatus | null {
  if (state === "delivered" && (current === "new" || current === "confirmed" || current === "shipped")) return "delivered";
  if (state === "in_transit" && (current === "new" || current === "confirmed")) return "shipped";
  return null;
}

/* ---------- settings ---------- */

export type YandexAuto = "paid" | "confirm" | "off";
export type YandexClass = "courier" | "express";

export interface YandexConfig {
  enabled: boolean;
  /** When a paid order is sent: as the money arrives, when the operator confirms, or only by hand. */
  auto: YandexAuto;
  sender: { name: string; phone: string; email: string; address: string; point: { lat: number; lng: number } | null; comment: string };
  taxiClass: YandexClass;
  /** So'm. Above it the courier is called only after the operator agrees. */
  maxPrice: number;
  /** Warehouse hours, Tashkent time, "HH:MM": someone has to hand the parcel over. */
  from: string;
  to: string;
  sunday: boolean;
  /** Kg per unit. */
  weightPerItem: number;
  /** The usual box, centimetres. */
  box: { length: number; width: number; height: number };
}

export const DEFAULT_YANDEX_CONFIG: YandexConfig = {
  enabled: false,
  auto: "paid",
  sender: { name: "", phone: "", email: "", address: "", point: null, comment: "" },
  taxiClass: "courier",
  maxPrice: 40_000,
  from: "09:00",
  to: "18:00",
  sunday: false,
  weightPerItem: 0.3,
  box: { length: 30, width: 20, height: 15 },
};

/** The tariffs' limits (claims/create → size, weight). */
export const CLASS_LIMITS: Record<YandexClass, { kg: number; cm: [number, number, number] }> = {
  courier: { kg: 10, cm: [80, 50, 50] },
  express: { kg: 20, cm: [100, 60, 50] },
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const inRange = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
};

/** The stored JSON, read defensively: anything missing or malformed falls back to the default. */
export function parseYandexConfig(raw: string | null | undefined): YandexConfig {
  const d = DEFAULT_YANDEX_CONFIG;
  let v: unknown = null;
  try {
    v = raw ? JSON.parse(raw) : null;
  } catch {
    v = null;
  }
  if (!isObj(v)) return structuredClone(d);
  const s = isObj(v.sender) ? v.sender : {};
  const p = isObj(s.point) ? { lat: Number(s.point.lat), lng: Number(s.point.lng) } : null;
  const box = isObj(v.box) ? v.box : {};
  const from = str(v.from, 5);
  const to = str(v.to, 5);
  const hours = TIME.test(from) && TIME.test(to) && from < to;
  return {
    enabled: v.enabled === true,
    auto: v.auto === "confirm" || v.auto === "off" ? v.auto : "paid",
    sender: { name: str(s.name), phone: str(s.phone, 20), email: str(s.email), address: str(s.address, 300), point: p && inTashkent(p) ? p : null, comment: str(s.comment, 500) },
    taxiClass: v.taxiClass === "express" ? "express" : "courier",
    maxPrice: Math.round(inRange(v.maxPrice, 1, 10_000_000, d.maxPrice)),
    from: hours ? from : d.from,
    to: hours ? to : d.to,
    sunday: v.sunday === true,
    weightPerItem: inRange(v.weightPerItem, 0.01, 20, d.weightPerItem),
    box: { length: inRange(box.length, 1, 100, d.box.length), width: inRange(box.width, 1, 100, d.box.width), height: inRange(box.height, 1, 100, d.box.height) },
  };
}

/** What is missing before a courier can be called, as admin-readable names. */
export function missingYandexSettings(config: YandexConfig, token: string): string[] {
  const missing: string[] = [];
  if (!token) missing.push("Yandex tokeni");
  if (!config.sender.name) missing.push("ombor masʼuli ismi");
  if (!/^\+998\d{9}$/.test(config.sender.phone)) missing.push("ombor telefoni");
  if (!/^\S+@\S+\.\S+$/.test(config.sender.email)) missing.push("ombor emaili");
  if (!config.sender.address) missing.push("ombor manzili");
  if (!config.sender.point) missing.push("ombor nuqtasi");
  return missing;
}

/* ---------- the map point ---------- */

/** Tashkent city's bounding box: a pin outside it was set somewhere else, and the courier would go there. */
export function inTashkent(p: { lat: number; lng: number }): boolean {
  return p.lat >= 41.15 && p.lat <= 41.45 && p.lng >= 69.1 && p.lng <= 69.45;
}

/** Metres. A looser fix than this is a district, not a door. */
export const MAX_PIN_ACCURACY = 150;

export function usablePin(p: { lat: number; lng: number; accuracy?: number } | null | undefined): { lat: number; lng: number } | null {
  if (!p || !inTashkent(p) || (p.accuracy ?? 0) > MAX_PIN_ACCURACY) return null;
  return { lat: p.lat, lng: p.lng };
}

/** Six decimals always, so parsePoint reads back what the form shows (69.2 alone would be too coarse for it). */
export function pointText(p: { lat: number; lng: number } | null | undefined): string {
  return p ? `${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}` : "";
}

const NUM = "(-?\\d{1,3}\\.\\d{2,})";
const pair = (a: string, b: string, lngFirst = false) => (lngFirst ? { lat: Number(b), lng: Number(a) } : { lat: Number(a), lng: Number(b) });

/**
 * A point from what an operator pastes: "41.311081, 69.240562" or the address
 * of a map page with a placed pin. A page's own centre (Yandex `ll`, Google
 * `@`) is not taken: it is wherever the map happened to be scrolled.
 */
export function parsePoint(input: string): { lat: number; lng: number } | null {
  let text = input.trim();
  try {
    text = decodeURIComponent(text);
  } catch {
    // Not URL-encoded.
  }
  const found: { lat: number; lng: number }[] = [];
  const take = (re: RegExp, lngFirst = false) => {
    const m = re.exec(text);
    if (m) found.push(pair(m[1], m[2], lngFirst));
  };
  take(new RegExp(`^${NUM}[\\s,;]+${NUM}$`));
  take(new RegExp(`(?:whatshere\\[point\\]|[?&]pt)=${NUM},${NUM}`), true);
  take(new RegExp(`[?&](?:q|query)=${NUM},[\\s+]*${NUM}`));
  take(new RegExp(`!3d${NUM}!4d${NUM}`));
  take(new RegExp(`/(?:place|search)/${NUM},[\\s+]*${NUM}`));
  for (const p of found) {
    if (inTashkent(p)) return p;
    // Typed longitude first: in Tashkent the two cannot be confused.
    if (inTashkent({ lat: p.lng, lng: p.lat })) return { lat: p.lng, lng: p.lat };
  }
  return null;
}

/* ---------- which orders, and when ---------- */

export interface YandexOrder {
  number: string;
  status: OrderStatus;
  total: number;
  paymentStatus: "unpaid" | "pending" | "paid" | "refunded";
  payment: { method: "online" | "cod"; provider?: string } | null;
  customer: { name: string; phone: string };
  delivery: {
    region: string;
    address: string;
    method: string;
    district?: string;
    street?: string;
    house?: string;
    apartment?: string;
    landmark?: string;
    note?: string;
    location?: { lat: number; lng: number; accuracy?: number };
  };
  items: { quantity: number }[];
}

export type YandexVerdict = "ok" | "disabled" | "not_ours" | "closed" | "not_paid" | "refunded" | "no_point" | "too_heavy" | "bad_phone";

/** Whether Yandex may carry this order now. `manual` — the operator's button: a cash order goes too, once they said it is prepaid. */
export function yandexVerdict(order: YandexOrder, config: YandexConfig, manual = false): YandexVerdict {
  if (!config.enabled) return "disabled";
  if (order.delivery.method !== "courier" || order.delivery.region !== YANDEX_REGION) return "not_ours";
  if (order.status === "cancelled" || order.status === "delivered") return "closed";
  // «Yoʻlda» without Yandex: someone is already carrying it.
  if (!manual && order.status === "shipped") return "closed";
  if (order.paymentStatus === "refunded") return "refunded";
  if (order.paymentStatus !== "paid" && (!manual || order.payment?.method === "online")) return "not_paid";
  if (!yandexPhone(order.customer.phone)) return "bad_phone";
  if (!usablePin(order.delivery.location)) return "no_point";
  if (parcelKg(order, config) > CLASS_LIMITS.express.kg) return "too_heavy";
  return "ok";
}

/** Verdicts the operator can do something about; the rest simply are not Yandex's orders. */
export const HOLD_VERDICTS: YandexVerdict[] = ["no_point", "too_heavy", "bad_phone"];

const TZ_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** Null — the warehouse is open now; otherwise when it opens next. Tashkent is UTC+5 all year. */
export function nextOpening(config: Pick<YandexConfig, "from" | "to" | "sunday">, now: Date): Date | null {
  const local = new Date(now.getTime() + TZ_MS);
  const dayStart = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  const works = (offset: number) => config.sunday || new Date(dayStart + offset * DAY_MS).getUTCDay() !== 0;
  if (works(0) && minute >= minutesOf(config.from) && minute < minutesOf(config.to)) return null;
  let offset = works(0) && minute < minutesOf(config.from) ? 0 : 1;
  if (!works(offset)) offset++;
  return new Date(dayStart + offset * DAY_MS + minutesOf(config.from) * 60_000 - TZ_MS);
}

/* ---------- payloads ---------- */

export function yandexPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  const nine = digits.length === 12 && digits.startsWith("998") ? digits.slice(3) : digits.length === 9 ? digits : "";
  return nine ? `+998${nine}` : null;
}

export function parcelKg(order: Pick<YandexOrder, "items">, config: Pick<YandexConfig, "weightPerItem">): number {
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return Math.max(0.1, Math.round(units * config.weightPerItem * 100) / 100);
}

const sizeOf = (box: YandexConfig["box"]) => ({ length: box.length / 100, width: box.width / 100, height: box.height / 100 });
const fits = (config: YandexConfig, kg: number, cls: YandexClass) => {
  const limit = CLASS_LIMITS[cls];
  const sides = [config.box.length, config.box.width, config.box.height].sort((a, b) => b - a);
  return kg <= limit.kg && sides.every((side, i) => side <= limit.cm[i]);
};

/** The tariff from the settings, or the bigger one when the parcel does not fit the on-foot courier. */
export function tariffFor(config: YandexConfig, kg: number): YandexClass {
  return config.taxiClass === "courier" && fits(config, kg, "courier") ? "courier" : "express";
}

function routeAddress(delivery: YandexOrder["delivery"]) {
  const street = hasAddressParts(delivery) ? composeAddress({ district: delivery.district, street: delivery.street, house: delivery.house }) : delivery.address;
  const comment = [delivery.landmark && `Moʻljal: ${delivery.landmark}`, delivery.note].filter(Boolean).join(". ");
  return {
    fullname: `Toshkent, ${street}`.slice(0, 300),
    ...(delivery.apartment ? { sflat: delivery.apartment } : {}),
    ...(comment ? { comment: comment.slice(0, 700) } : {}),
  };
}

const lngLat = (p: { lat: number; lng: number }): [number, number] => [p.lng, p.lat];

/**
 * The claim. The parcel is one line, «Buyurtma GV-…»: what a customer takes
 * for their health is not the courier's business, whatever the product.
 */
export function buildClaim(order: YandexOrder, config: YandexConfig) {
  const phone = yandexPhone(order.customer.phone);
  const pin = usablePin(order.delivery.location);
  if (!phone || !pin || !config.sender.point) throw new Error("claim needs a phone and both points");
  const kg = parcelKg(order, config);
  const warehouse = { name: config.sender.name, phone: config.sender.phone };
  return {
    items: [
      {
        extra_id: order.number,
        pickup_point: 1,
        droppof_point: 2,
        title: `Buyurtma ${order.number}`,
        quantity: 1,
        weight: kg,
        size: sizeOf(config.box),
        cost_value: String(order.total),
        cost_currency: "UZS",
      },
    ],
    route_points: [
      {
        point_id: 1,
        visit_order: 1,
        type: "source" as const,
        contact: { ...warehouse, email: config.sender.email },
        address: {
          fullname: config.sender.address,
          coordinates: lngLat(config.sender.point),
          comment: [`Заказ ${order.number}. Доставка оплачена магазином, денег с получателя не брать.`, config.sender.comment].filter(Boolean).join(" "),
        },
      },
      {
        point_id: 2,
        visit_order: 2,
        type: "destination" as const,
        contact: { name: order.customer.name.slice(0, 120), phone },
        address: { ...routeAddress(order.delivery), coordinates: lngLat(pin) },
        external_order_id: order.number,
      },
    ],
    emergency_contact: warehouse,
    client_requirements: { taxi_class: tariffFor(config, kg) },
  };
}

/** check-price for a typical parcel from the warehouse to `to`: proves the token, the tariff and the pickup point. */
export function buildPriceCheck(config: YandexConfig, to: { lat: number; lng: number }) {
  if (!config.sender.point) throw new Error("price check needs the warehouse point");
  return {
    items: [{ size: sizeOf(config.box), weight: config.weightPerItem, quantity: 1, pickup_point: 1, dropoff_point: 2 }],
    route_points: [
      { id: 1, coordinates: lngLat(config.sender.point), fullname: config.sender.address },
      { id: 2, coordinates: lngLat(to) },
    ],
    requirements: { taxi_class: tariffFor(config, config.weightPerItem) },
  };
}

/** Amir Temur square — where the settings' price check goes. */
export const PRICE_CHECK_POINT = { lat: 41.311158, lng: 69.279737 };

/* ---------- answers ---------- */

const soum = (v: unknown): number | null => {
  const n = typeof v === "string" || typeof v === "number" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 && v !== "" ? Math.round(n) : null;
};

export interface YandexClaim {
  id: string;
  status: string;
  version: number;
  /** So'm: the final price once known, else the offer with VAT. Null — not priced, or not in so'm. */
  price: number | null;
  currency: string | null;
  offerUntil: Date | null;
  errors: string[];
  courier: string | null;
  sourcePointId: number | null;
}

export function parseClaim(body: unknown): YandexClaim | null {
  if (!isObj(body) || typeof body.id !== "string" || typeof body.status !== "string") return null;
  const pricing = isObj(body.pricing) ? body.pricing : {};
  const offer = isObj(pricing.offer) ? pricing.offer : {};
  const until = typeof offer.valid_until === "string" ? new Date(offer.valid_until) : null;
  const performer = isObj(body.performer_info) ? body.performer_info : {};
  const points = Array.isArray(body.route_points) ? body.route_points.filter(isObj) : [];
  const source = points.find((p) => p.type === "source");
  return {
    id: body.id,
    status: body.status,
    version: Number.isInteger(body.version) ? (body.version as number) : 1,
    price: soum(pricing.final_price) ?? soum(offer.price_with_vat) ?? soum(offer.price),
    currency: typeof pricing.currency === "string" ? pricing.currency : null,
    offerUntil: until && !Number.isNaN(until.getTime()) ? until : null,
    errors: Array.isArray(body.error_messages) ? body.error_messages.filter(isObj).map((e) => str(e.message) || str(e.code)).filter(Boolean) : [],
    courier: [str(performer.courier_name, 80), str(performer.car_model, 60), str(performer.car_number, 20)].filter(Boolean).join(", ") || null,
    sourcePointId: source && Number.isSafeInteger(source.id) ? (source.id as number) : null,
  };
}

/** The customer's tracking page, https only. */
export function parseTrackingLink(body: unknown): string | null {
  const points = isObj(body) && Array.isArray(body.route_points) ? body.route_points.filter(isObj) : [];
  const link = points.map((p) => p.sharing_link).find((l) => typeof l === "string" && /^https:\/\/[^\s]+$/.test(l));
  return (link as string | undefined) ?? null;
}

export function parsePrice(body: unknown): { price: number; currency: string; etaMinutes: number | null } | null {
  if (!isObj(body)) return null;
  const price = soum(body.price);
  if (price === null) return null;
  const rules = isObj(body.currency_rules) ? body.currency_rules : {};
  return { price, currency: str(rules.code, 3), etaMinutes: soum(body.eta) };
}

/** What an operator can do about Yandex's refusal, else its own words. */
const ERRORS: Record<string, string> = {
  unauthorized: "token notoʻgʻri — Yandex kabinetidan yangisini oling (parol almashsa, eski token oʻladi)",
  unknown_zone: "Yandex bu nuqtaga xizmat koʻrsatmaydi — xaritadagi nuqtani tekshiring",
  address_too_far: "manzil juda uzoq",
  required_tariffs_disabled_for_user: "bu tarif hisobingizda ochilmagan — Yandex menejeriga yozing",
  offer_expired: "narx eskirdi — qayta yuboring",
  too_many_requests: "soʻrovlar juda koʻp — birozdan keyin urining",
};

export function yandexErrorText(body: unknown, httpStatus: number): { code: string; text: string } {
  const code = httpStatus === 401 ? "unauthorized" : isObj(body) ? str(body.code, 80) : "";
  const message = isObj(body) ? str(body.message, 300) : "";
  return { code, text: ERRORS[code] ?? (message || code || `HTTP ${httpStatus}`) };
}

/** The price the operator is asked to agree to: Yandex prices again on the next call, so a little room, to a round thousand. */
export function agreedPrice(price: number): number {
  return Math.ceil((price * 1.1) / 1000) * 1000;
}
