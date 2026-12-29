import { googleMapsUrl } from "@/lib/checkout/location";
import type { RegionKey } from "@/lib/checkout/regions";
import type { OrderStatus } from "@/lib/db/schema";

/*
  BTS Express API v1 — the rules only, no network or database (docs.bts.uz).
  Test server https://apitest.bts.uz:28345; the production address comes
  from BTS with the contract and is set in the admin.

  - Auth: POST /auth/login {login, password} → access_token (24 h) and
    refresh_token (30 days); every call sends Bearer + `language: uz`.
  - POST /v1/order/add creates the shipment; GET /v1/order/track?orderId=
    gives its status; GET /v1/order-cancel/index?orderId= cancels it while
    the status is still 100; GET /v1/order/sticker?orderId= returns the label.
  - Webhook: POST form-data, one field holding JSON
    {clientId, orderId, barcode, status: {id, code, name}, date}.
*/

export const BTS_TEST_URL = "https://apitest.bts.uz:28345";

/** Package types (GET /v1/package/index). 91 — «Черный пакет»: nothing on it tells what is inside. */
export const BTS_PACKAGES = [
  { id: 7, name: "Коробка" },
  { id: 8, name: "BTS Пакет" },
  { id: 6, name: "BTS Конверт" },
  { id: 4, name: "Сумка" },
  { id: 10, name: "Завод. упак." },
  { id: 9, name: "Без упак." },
  { id: 91, name: "Черный пакет" },
] as const;
export const BTS_DISCREET_PACKAGE = 91;

/** Order statuses (GET /v1/status/index). */
export const BTS_STATUS = {
  atSender: 100,
  courierTook: 200,
  delivered: 1200,
  deleted: 1300,
  expired: 1400,
} as const;

export const BTS_STATUS_NAMES: Record<number, { uz: string; ru: string }> = {
  100: { uz: "Joʻnatuvchida", ru: "У отправителя" },
  200: { uz: "Kuryer oldi", ru: "Курьер принял" },
  300: { uz: "Joʻnatish ofisida", ru: "В офисе отправления" },
  400: { uz: "Ichki tashishda", ru: "Во внутренней перевозке" },
  500: { uz: "Saralash markazida", ru: "В РЦ" },
  600: { uz: "Qopda", ru: "В мешке" },
  700: { uz: "Yoʻlda", ru: "В перевозке" },
  800: { uz: "Yetkazish ofisida", ru: "В офисе доставки" },
  1100: { uz: "Kuryer yetkazmoqda", ru: "Курьер доставляет" },
  1200: { uz: "Yetkazildi", ru: "Доставлен" },
  1300: { uz: "Oʻchirildi", ru: "Удалён" },
  1400: { uz: "Muddati oʻtdi", ru: "Срок истек" },
};

/** BTS region codes (GET /v1/directory/regions) for the checkout's region keys. */
export const BTS_REGION_CODES: Record<RegionKey, string> = {
  tashkentCity: "01",
  tashkent: "10",
  syrdarya: "20",
  jizzakh: "25",
  samarkand: "30",
  fergana: "40",
  namangan: "50",
  andijan: "60",
  kashkadarya: "70",
  surkhandarya: "75",
  bukhara: "80",
  navoi: "85",
  khorezm: "90",
  karakalpakstan: "95",
};

export type ShipmentState = "pending" | "created" | "in_transit" | "delivered" | "cancelled" | "expired" | "failed";

export function shipmentStateOf(code: number): ShipmentState {
  if (code === BTS_STATUS.delivered) return "delivered";
  if (code === BTS_STATUS.deleted) return "cancelled";
  if (code === BTS_STATUS.expired) return "expired";
  if (code >= BTS_STATUS.courierTook) return "in_transit";
  return "created";
}

/**
 * Whether a status report replaces the one we have. Webhooks and the poll
 * can arrive out of order: a parcel never goes back from "delivered", and an
 * older scan never overwrites a newer one. A cancelled or expired parcel can
 * come back to life only when BTS reports it moving again.
 */
export function acceptsStatus(previous: number | null, next: number): boolean {
  if (previous == null) return true;
  if (previous === BTS_STATUS.delivered) return false;
  if (previous === BTS_STATUS.deleted || previous === BTS_STATUS.expired) return next !== previous;
  if (next === BTS_STATUS.deleted || next === BTS_STATUS.expired) return true;
  return next >= previous;
}

const RANK: Record<OrderStatus, number> = { new: 0, confirmed: 1, shipped: 2, delivered: 3, cancelled: 9 };

/**
 * The order status a BTS status moves the order to, or null when it should
 * stay. Only forwards: a late "in transit" never undoes "delivered", and a
 * cancelled order is never revived by the courier's scanner.
 */
export function orderStatusFor(code: number, current: OrderStatus): OrderStatus | null {
  if (current === "cancelled" || current === "delivered") return null;
  const target: OrderStatus | null = code === BTS_STATUS.delivered ? "delivered" : code >= BTS_STATUS.courierTook && code < BTS_STATUS.delivered ? "shipped" : null;
  return target && RANK[target] > RANK[current] ? target : null;
}

/* ---------- settings ---------- */

export interface BtsConfig {
  enabled: boolean;
  environment: "test" | "production";
  /** Empty — the test server. */
  apiUrl: string;
  sender: { name: string; phone: string; address: string; cityCode: string; branchCode: string };
  /** courier — BTS picks the parcels up from the warehouse; self — we bring them to the branch. */
  pickupType: "courier" | "self";
  /** courier — to the customer's door; branch — the customer collects at a BTS branch. */
  dropoffType: "courier" | "branch";
  /** regions — Tashkent city stays with our own courier; all — every courier order goes through BTS. */
  scope: "regions" | "all";
  /** Create the shipment when the operator confirms the order. */
  autoOnConfirm: boolean;
  /** Create it as soon as an online payment arrives (no operator call needed). */
  autoOnPaid: boolean;
  packageId: number;
  /** Cargo type (GET /v1/inside/index); 0 — not sent. */
  postTypeId: number;
  /** Kg per unit; the parcel weighs units × this, at least this. */
  weightPerItem: number;
  takePhoto: boolean;
}

export const DEFAULT_BTS_CONFIG: BtsConfig = {
  enabled: false,
  environment: "test",
  apiUrl: "",
  sender: { name: "", phone: "", address: "", cityCode: "", branchCode: "" },
  pickupType: "courier",
  dropoffType: "courier",
  scope: "regions",
  autoOnConfirm: true,
  autoOnPaid: false,
  packageId: 7,
  postTypeId: 0,
  weightPerItem: 0.3,
  takePhoto: false,
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = <T extends string>(v: unknown, values: readonly T[], fallback: T): T => (values.includes(v as T) ? (v as T) : fallback);

/** The stored JSON, read defensively: anything missing or malformed falls back to the default. */
export function parseBtsConfig(raw: string | null | undefined): BtsConfig {
  let v: unknown = null;
  try {
    v = raw ? JSON.parse(raw) : null;
  } catch {
    v = null;
  }
  if (!isObj(v)) return { ...DEFAULT_BTS_CONFIG, sender: { ...DEFAULT_BTS_CONFIG.sender } };
  const d = DEFAULT_BTS_CONFIG;
  const s = isObj(v.sender) ? v.sender : {};
  const weight = Number(v.weightPerItem);
  const pkg = Number(v.packageId);
  const postType = Number(v.postTypeId);
  return {
    enabled: v.enabled === true,
    environment: oneOf(v.environment, ["test", "production"] as const, d.environment),
    apiUrl: normalizeApiUrl(str(v.apiUrl)) ?? "",
    sender: { name: str(s.name), phone: str(s.phone, 20), address: str(s.address, 300), cityCode: str(s.cityCode, 10), branchCode: str(s.branchCode, 10) },
    pickupType: oneOf(v.pickupType, ["courier", "self"] as const, d.pickupType),
    dropoffType: oneOf(v.dropoffType, ["courier", "branch"] as const, d.dropoffType),
    scope: oneOf(v.scope, ["regions", "all"] as const, d.scope),
    autoOnConfirm: typeof v.autoOnConfirm === "boolean" ? v.autoOnConfirm : d.autoOnConfirm,
    autoOnPaid: v.autoOnPaid === true,
    packageId: BTS_PACKAGES.some((p) => p.id === pkg) ? pkg : d.packageId,
    postTypeId: Number.isInteger(postType) && postType >= 0 && postType < 10_000 ? postType : 0,
    weightPerItem: Number.isFinite(weight) && weight >= 0.01 && weight <= 50 ? weight : d.weightPerItem,
    takePhoto: v.takePhoto === true,
  };
}

/** https only, no path, query or credentials; null when it is not a usable API address. */
export function normalizeApiUrl(value: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return null;
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

export function apiBase(config: Pick<BtsConfig, "apiUrl">): string {
  return config.apiUrl || BTS_TEST_URL;
}

/** The test server takes orders but no courier ever comes for them. */
export function isBtsTestServer(config: Pick<BtsConfig, "apiUrl">): boolean {
  return apiBase(config) === BTS_TEST_URL;
}

/** What is missing before a shipment can be created, as admin-readable names. */
export function missingBtsSettings(config: BtsConfig, credentials: { login: string; password: string }): string[] {
  const missing: string[] = [];
  if (!credentials.login || !credentials.password) missing.push("login/parol");
  if (!config.sender.name) missing.push("joʻnatuvchi nomi");
  if (!/^\+998\d{9}$/.test(config.sender.phone)) missing.push("joʻnatuvchi telefoni");
  if (!config.sender.address) missing.push("joʻnatuvchi manzili");
  if (!config.sender.cityCode) missing.push("joʻnatuvchi tuman kodi");
  if (config.environment === "production" && !config.apiUrl) missing.push("ishchi API manzili");
  return missing;
}

/* ---------- which orders go through BTS ---------- */

export interface ShippableOrder {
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
    note?: string;
    discreet?: boolean;
    location?: { lat: number; lng: number };
  };
  items: { name: string; slug: string; unitPrice: number; quantity: number }[];
}

export type ShipVerdict = "ok" | "disabled" | "pickup" | "own_courier" | "awaiting_payment" | "refunded" | "closed" | "unknown_region";

/** Whether this order is BTS's to deliver now. `manual` (the admin's button) skips the scope rule. */
export function shipVerdict(order: ShippableOrder, config: BtsConfig, manual = false): ShipVerdict {
  if (!config.enabled) return "disabled";
  if (order.status === "cancelled" || order.status === "delivered") return "closed";
  if (order.delivery.method === "pickup") return "pickup";
  if (!(order.delivery.region in BTS_REGION_CODES)) return "unknown_region";
  if (!manual && config.scope === "regions" && order.delivery.region === "tashkentCity") return "own_courier";
  if (order.paymentStatus === "refunded") return "refunded";
  // An online order travels once the money is in; a parcel nobody paid for would come back.
  if (order.payment?.method === "online" && order.paymentStatus !== "paid") return "awaiting_payment";
  return "ok";
}

/** Cash the courier collects: the whole order unless it was paid online. */
export function codAmount(order: Pick<ShippableOrder, "payment" | "paymentStatus" | "total">): number {
  return order.paymentStatus === "paid" ? 0 : order.total;
}

export function parcelWeight(units: number, perItem: number): number {
  return Math.max(perItem, Math.round(units * perItem * 1000) / 1000);
}

/* ---------- city codes ---------- */

export interface BtsCity {
  code: string;
  regionCode: string;
  name: string;
  officeExists: boolean;
}

/** Lowercase latin without apostrophes and the "district/city" words, for comparing place names. */
export function placeKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[ʻʼ'‘’`´ʹ]/g, "")
    .replace(/р-н\.?/g, " район ")
    .replace(/[^a-zа-яё0-9]+/gi, " ")
    .replace(/(^| )(tumani|tuman|shahri|shahar|sh|t|район|туман|тумани|г|город|district|city)(?= |$)/g, " ")
    .replace(/\s+/g, "")
    .trim();
}

/**
 * The BTS city for a delivery: the district the customer named, matched by
 * name; failing that, the region's main city (its lowest code with a BTS
 * office), marked `guessed` so the operator checks it.
 */
export function matchCity(regionCode: string, district: string | undefined, cities: BtsCity[]): { code: string; guessed: boolean } | null {
  const inRegion = cities.filter((c) => c.regionCode === regionCode).sort((a, b) => a.code.localeCompare(b.code));
  if (inRegion.length === 0) return null;
  const key = district ? placeKey(district) : "";
  if (key.length >= 3) {
    const exact = inRegion.find((c) => placeKey(c.name) === key);
    if (exact) return { code: exact.code, guessed: false };
    const partial = inRegion.filter((c) => {
      const k = placeKey(c.name);
      return k.length >= 3 && (k.startsWith(key) || key.startsWith(k));
    });
    if (partial.length === 1) return { code: partial[0].code, guessed: false };
  }
  const main = inRegion.find((c) => c.officeExists) ?? inRegion[0];
  return { code: main.code, guessed: true };
}

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ў: "o", ф: "f", х: "x", ҳ: "h", ц: "s", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya",
};

/** One key for both spellings of a district: «Yakkasaroy tumani» and «Яккасарайский район». */
function districtKey(name: string): string {
  return [...placeKey(name)].map((ch) => CYRILLIC[ch] ?? ch).join("").replace(/skiy$/, "").replace(/o/g, "a").replace(/h/g, "x");
}

/** The BTS district a comma-separated address names, or null when none or several match. */
export function cityInAddress(address: string, cities: BtsCity[]): BtsCity | null {
  const parts = new Set(address.split(",").map(districtKey).filter((key) => key.length >= 4 && key !== districtKey("Toshkent")));
  const found = cities.filter((c) => parts.has(districtKey(c.name)));
  return found.length === 1 ? found[0] : null;
}

/* ---------- the order payload ---------- */

export interface BtsOrderPayload {
  clientId: string;
  pickup_type: "courier" | "self";
  dropoff_type: "courier" | "branch";
  is_sender_location: false;
  is_receiver_location: false;
  sender: { name: string; phone: string; address: string; city_code: string; branch_code?: string };
  receiver: { name: string; phone: string; address: string; city_code: string };
  bringBackMoney: 0 | 1;
  back_money: number;
  takePhoto: 0 | 1;
  cargo: {
    weight: number;
    piece: number;
    packageId: number;
    postTypeId?: number;
    postTypes?: { name: string; code: string; count: number; cost: number }[];
  };
  ready_to_take: boolean;
}

/** E.164 for Uzbekistan, as BTS wants it; null when the number is not one. */
export function btsPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  const nine = digits.length === 12 && digits.startsWith("998") ? digits.slice(3) : digits.length === 9 ? digits : "";
  return nine ? `+998${nine}` : null;
}

/** BTS refuses the whole order when a product's name or code is longer. */
const BTS_ITEM_MAX = 20;

const btsItemName = (name: string) => name.trim().slice(0, BTS_ITEM_MAX).trimEnd();

/** The slug, shortened with a checksum so that two long slugs with one beginning stay apart. */
function btsItemCode(slug: string): string {
  if (slug.length <= BTS_ITEM_MAX) return slug;
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return `${slug.slice(0, BTS_ITEM_MAX - 6)}-${hash.toString(36).slice(-5).padStart(5, "0")}`;
}

export function buildBtsOrder(order: ShippableOrder, config: BtsConfig, receiverCityCode: string): BtsOrderPayload {
  const phone = btsPhone(order.customer.phone);
  if (!phone) throw new Error("receiver phone is not an Uzbek number");
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const cod = codAmount(order);
  const discreet = order.delivery.discreet === true;
  // The customer's pin rides at the front, so a long note cannot cut it off the waybill.
  const pin = order.delivery.location ? `Xarita: ${googleMapsUrl(order.delivery.location)}` : "";
  const address = [order.delivery.address, pin, order.delivery.note ? `(${order.delivery.note})` : ""].filter(Boolean).join(" ").slice(0, 500);
  return {
    clientId: order.number,
    pickup_type: config.pickupType,
    dropoff_type: config.dropoffType,
    is_sender_location: false,
    is_receiver_location: false,
    sender: {
      name: config.sender.name,
      phone: config.sender.phone,
      address: config.sender.address,
      city_code: config.sender.cityCode,
      ...(config.sender.branchCode ? { branch_code: config.sender.branchCode } : {}),
    },
    receiver: { name: order.customer.name.slice(0, 120), phone, address, city_code: receiverCityCode },
    bringBackMoney: cod > 0 ? 1 : 0,
    back_money: cod,
    takePhoto: config.takePhoto ? 1 : 0,
    cargo: {
      weight: parcelWeight(units, config.weightPerItem),
      piece: 1,
      // 18+: a black bag, and no product names on the waybill.
      packageId: discreet ? BTS_DISCREET_PACKAGE : config.packageId,
      ...(config.postTypeId > 0 ? { postTypeId: config.postTypeId } : {}),
      ...(discreet
        ? {}
        : { postTypes: order.items.map((item) => ({ name: btsItemName(item.name), code: btsItemCode(item.slug), count: item.quantity, cost: item.unitPrice })) }),
    },
    ready_to_take: true,
  };
}

/* ---------- answers ---------- */

export interface BtsCreated {
  orderId: number;
  barcode: string | null;
  statusCode: number;
  tracking: string | null;
  cost: number | null;
}

const int = (v: unknown): number | null => {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? Math.trunc(n) : null;
};

export function parseCreated(body: unknown): BtsCreated | null {
  if (!isObj(body) || body.status !== true || !isObj(body.data)) return null;
  const d = body.data;
  const orderId = int(d.orderId);
  if (!orderId) return null;
  const status = isObj(d.status) ? int(d.status.code) : null;
  return {
    orderId,
    barcode: typeof d.barcode === "string" && d.barcode ? d.barcode : null,
    statusCode: status ?? BTS_STATUS.atSender,
    tracking: typeof d.tracking === "string" && /^https:\/\//.test(d.tracking) ? d.tracking : null,
    cost: int(d.cost),
  };
}

/** {status: {code, name}} from /v1/order/track, /v1/order/detail or a webhook. */
export function parseStatus(body: unknown): { code: number; name: string } | null {
  const data = isObj(body) && isObj(body.data) ? body.data : body;
  if (!isObj(data) || !isObj(data.status)) return null;
  const code = int(data.status.code);
  if (code == null) return null;
  const name = typeof data.status.name === "string" ? data.status.name : typeof data.status.info === "string" ? data.status.info : "";
  return { code, name };
}

export interface BtsWebhook {
  orderId: number | null;
  clientId: string | null;
  barcode: string | null;
  code: number;
  name: string;
}

function webhookOf(value: unknown): BtsWebhook | null {
  if (!isObj(value)) return null;
  const status = parseStatus(value);
  if (!status) return null;
  const orderId = int(value.orderId);
  const clientId = typeof value.clientId === "string" && value.clientId ? value.clientId : null;
  if (!orderId && !clientId) return null;
  return { orderId, clientId, barcode: typeof value.barcode === "string" ? value.barcode : null, code: status.code, name: status.name };
}

/**
 * A webhook body: BTS posts form-data whose one field holds the JSON; a JSON
 * body is read too. Every field value is tried, so the field's name does not
 * matter.
 */
export function parseWebhook(values: unknown[]): BtsWebhook | null {
  for (const value of values) {
    if (typeof value === "string") {
      try {
        const parsed = webhookOf(JSON.parse(value));
        if (parsed) return parsed;
      } catch {
        // not JSON — try the next field
      }
    } else {
      const parsed = webhookOf(value);
      if (parsed) return parsed;
    }
  }
  return null;
}

/** BTS's error answer as one line: the message and every field error. */
export function btsErrorText(body: unknown, httpStatus: number): string {
  if (!isObj(body)) return `HTTP ${httpStatus}`;
  const parts: string[] = [];
  if (typeof body.message === "string") parts.push(body.message);
  if (isObj(body.errors)) {
    for (const [field, value] of Object.entries(body.errors)) {
      const text = Array.isArray(value) ? value.filter((x) => typeof x === "string").join(", ") : typeof value === "string" ? value : "";
      if (text) parts.push(`${field}: ${text}`);
    }
  }
  return (parts.join(" · ") || `HTTP ${httpStatus}`).slice(0, 500);
}
