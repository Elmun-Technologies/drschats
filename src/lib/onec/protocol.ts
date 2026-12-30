import { createHmac, timingSafeEqual } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import { ONLINE_PROVIDER_LABELS, isOnlineProviderId } from "@/lib/config/payments";

/*
  1C «Обмен с сайтом» (CommerceML 2.08, the 1C-Bitrix exchange protocol) —
  the pure half: the settings, the session token, reading 1C's catalogue and
  offer files, and writing our orders in the shape 1C imports.

  1C starts every exchange itself (from the office, out through NAT), so the
  office server is never exposed:
    type=catalog: checkauth → init → file (import.xml, offers.xml…) → import
    type=sale:    checkauth → init → query (our orders) → success → file (1C's changes)
  UT 11, Розница, УНФ and КА ship this exchange; Бухгалтерия does not.
  Docs: docs/1C.md.
*/

export const ONEC_CONFIG_KEY = "integrations.onec";
export const ONEC_COOKIE = "GOVITA1C";
export const ONEC_TOKEN_TTL_MS = 2 * 60 * 60_000;
/** Largest chunk 1C may send in one request; it splits bigger files itself. */
export const ONEC_FILE_LIMIT = 8_000_000;
/** One file, all chunks together. */
export const ONEC_MAX_FILE = 60_000_000;

export interface OnecConfig {
  enabled: boolean;
  /** Stock always comes from 1C for mapped products; the price only when this is on. */
  priceFrom1c: boolean;
  /** The 1C price type that is the retail price (its name, e.g. «Розничная»); empty — the first in the file. */
  priceType: string;
  /** Units of site orders 1C has not taken yet are subtracted from 1C's count. */
  subtractPending: boolean;
  /** Send site orders to 1C. */
  exportOrders: boolean;
  /** Only orders placed on or after this date (YYYY-MM-DD) — so switching on does not dump the history. */
  exportFrom: string;
  /** Currency code 1C knows the shop's currency by. */
  currency: string;
}

export const DEFAULT_ONEC_CONFIG: OnecConfig = {
  enabled: false,
  priceFrom1c: false,
  priceType: "",
  subtractPending: true,
  exportOrders: true,
  exportFrom: "",
  currency: "UZS",
};

export function parseOnecConfig(raw: string | null | undefined): OnecConfig {
  let v: Record<string, unknown> = {};
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object") v = parsed as Record<string, unknown>;
  } catch {
    v = {};
  }
  const d = DEFAULT_ONEC_CONFIG;
  const bool = (key: keyof OnecConfig) => (typeof v[key] === "boolean" ? (v[key] as boolean) : (d[key] as boolean));
  const str = (key: keyof OnecConfig, max: number) => (typeof v[key] === "string" ? (v[key] as string).trim().slice(0, max) : (d[key] as string));
  const exportFrom = str("exportFrom", 10);
  return {
    enabled: bool("enabled"),
    priceFrom1c: bool("priceFrom1c"),
    priceType: str("priceType", 100),
    subtractPending: bool("subtractPending"),
    exportOrders: bool("exportOrders"),
    exportFrom: /^\d{4}-\d{2}-\d{2}$/.test(exportFrom) ? exportFrom : "",
    currency: str("currency", 10) || d.currency,
  };
}

/* ---------- authentication ---------- */

function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** HTTP Basic credentials 1C sends on checkauth (and, in some versions, on every request). */
export function basicAuthOk(header: string | null, login: string, password: string): boolean {
  if (!header || !login || !password) return false;
  const m = /^Basic\s+(.+)$/i.exec(header.trim());
  if (!m) return false;
  const decoded = Buffer.from(m[1], "base64").toString("utf8");
  const i = decoded.indexOf(":");
  if (i < 0) return false;
  return sameText(decoded.slice(0, i), login) && sameText(decoded.slice(i + 1), password);
}

/*
  The session cookie checkauth hands out: expiry + HMAC keyed by the exchange
  password, so changing the password ends every open session and nothing but
  the password is needed to check it.
*/
function tokenSig(expires: number, password: string): string {
  return createHmac("sha256", `govita:1c-session:v1:${password}`).update(String(expires)).digest("base64url").slice(0, 32);
}

export function issueToken(password: string, now: number): string {
  const expires = now + ONEC_TOKEN_TTL_MS;
  return `${expires.toString(36)}.${tokenSig(expires, password)}`;
}

export function tokenOk(token: string | null | undefined, password: string, now: number): boolean {
  if (!token || !password) return false;
  const m = /^([0-9a-z]{1,12})\.([A-Za-z0-9_-]{32})$/.exec(token);
  if (!m) return false;
  const expires = parseInt(m[1], 36);
  return expires > now && sameText(m[2], tokenSig(expires, password));
}

/** Where a file goes: catalogue XML is kept, pictures (import_files/…) are not — the site has its own photos. */
export function fileKind(filename: string): "xml" | "image" | "bad" {
  const name = filename.replace(/\\/g, "/");
  if (!name || name.length > 300 || name.split("/").some((p) => p === ".." || p === "") || name.startsWith("/")) return "bad";
  if (/\.xml$/i.test(name)) return "xml";
  return "image";
}

/* ---------- reading 1C's files ---------- */

/** 1C writes UTF-8, older configurations windows-1251; the XML declaration says which. */
export function decodeXml(bytes: Uint8Array): string {
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 200));
  const declared = /encoding=["']([\w-]+)["']/i.exec(head)?.[1]?.toLowerCase() ?? "utf-8";
  const encoding = declared === "windows-1251" || declared === "cp1251" ? "windows-1251" : "utf-8";
  return new TextDecoder(encoding).decode(bytes).replace(/^﻿/, "");
}

const ARRAYS = new Set([
  "Товар", "Предложение", "Цена", "ТипЦены", "Склад", "Остаток", "Штрихкод", "Группа", "Документ",
  "ЗначениеРеквизита", "ЗначенияСвойства", "Контрагент", "Контакт",
]);

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  processEntities: true,
  isArray: (name) => ARRAYS.has(name),
});

type Node = Record<string, unknown>;

const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null ? [] : [v]);
function text(v: unknown): string {
  if (typeof v === "string") return v.trim();
  if (typeof v === "number") return String(v);
  if (isNode(v) && typeof v["#text"] === "string") return (v["#text"] as string).trim();
  if (Array.isArray(v)) return text(v[0]);
  return "";
}
function num(v: unknown): number | null {
  const s = text(v).replace(/\s/g, "").replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export interface CatalogItem {
  id: string;
  name: string;
  article: string;
  barcode: string;
  unit: string;
  deleted: boolean;
}

export interface Offer {
  id: string;
  name: string;
  /** Free quantity across the warehouses 1C sends; null when the file carries no quantity (a prices-only file). */
  quantity: number | null;
  prices: { typeId: string; value: number }[];
}

export interface ParsedCatalog {
  items: CatalogItem[];
  offers: Offer[];
  priceTypes: { id: string; name: string }[];
  onlyChanges: boolean;
}

function offerQuantity(o: Node): number | null {
  const direct = num(o["Количество"]);
  if (direct != null) return direct;
  // CommerceML 2.08: <Склад ИдСклада=".." КоличествоНаСкладе=".."/>
  const stores = list(o["Склад"]).filter(isNode);
  if (stores.length) return stores.reduce((sum, s) => sum + (num(s["@КоличествоНаСкладе"]) ?? num(s["Количество"]) ?? 0), 0);
  // CommerceML 3.x rests: <Остатки><Остаток><Склад><Количество/></Склад></Остаток></Остатки>
  const rests = isNode(o["Остатки"]) ? list((o["Остатки"] as Node)["Остаток"]).filter(isNode) : [];
  if (rests.length) {
    return rests.reduce((sum, r) => {
      const direct = num(r["Количество"]);
      if (direct != null) return sum + direct;
      return sum + list(r["Склад"]).filter(isNode).reduce((s, w) => s + (num(w["Количество"]) ?? 0), 0);
    }, 0);
  }
  return null;
}

/** One 1C file, whichever part of the catalogue it carries (import, offers, prices, rests). */
export function parseCommerceML(xml: string): ParsedCatalog {
  const doc = parser.parse(xml) as Node;
  const root = isNode(doc["КоммерческаяИнформация"]) ? (doc["КоммерческаяИнформация"] as Node) : {};
  const out: ParsedCatalog = { items: [], offers: [], priceTypes: [], onlyChanges: false };

  const catalog = isNode(root["Каталог"]) ? (root["Каталог"] as Node) : null;
  if (catalog) {
    out.onlyChanges = text(catalog["@СодержитТолькоИзменения"] ?? catalog["СодержитТолькоИзменения"]) === "true";
    const goods = isNode(catalog["Товары"]) ? list((catalog["Товары"] as Node)["Товар"]) : [];
    for (const g of goods.filter(isNode)) {
      const id = text(g["Ид"]);
      if (!id) continue;
      out.items.push({
        id: id.slice(0, 200),
        name: text(g["Наименование"]).slice(0, 300),
        article: text(g["Артикул"]).slice(0, 100),
        barcode: list(g["Штрихкод"]).map(text).filter(Boolean).join(", ").slice(0, 200),
        unit: text(g["БазоваяЕдиница"]).slice(0, 30),
        deleted: text(g["@Статус"] ?? g["Статус"]) === "Удален" || text(g["ПометкаУдаления"]) === "true",
      });
    }
  }

  const pack = isNode(root["ПакетПредложений"]) ? (root["ПакетПредложений"] as Node) : null;
  if (pack) {
    out.onlyChanges = out.onlyChanges || text(pack["@СодержитТолькоИзменения"] ?? pack["СодержитТолькоИзменения"]) === "true";
    const types = isNode(pack["ТипыЦен"]) ? list((pack["ТипыЦен"] as Node)["ТипЦены"]) : [];
    for (const t of types.filter(isNode)) {
      const id = text(t["Ид"]);
      if (id) out.priceTypes.push({ id, name: text(t["Наименование"]) });
    }
    const offers = isNode(pack["Предложения"]) ? list((pack["Предложения"] as Node)["Предложение"]) : [];
    for (const o of offers.filter(isNode)) {
      const id = text(o["Ид"]);
      if (!id) continue;
      const prices = isNode(o["Цены"]) ? list((o["Цены"] as Node)["Цена"]).filter(isNode) : [];
      out.offers.push({
        id: id.slice(0, 200),
        name: text(o["Наименование"]).slice(0, 300),
        quantity: offerQuantity(o),
        prices: prices
          .map((p) => ({ typeId: text(p["ИдТипаЦены"]), value: num(p["ЦенаЗаЕдиницу"]) ?? NaN }))
          .filter((p) => p.typeId && Number.isFinite(p.value) && p.value >= 0),
      });
    }
  }
  return out;
}

/** The retail price of an offer: the configured price type by name, else the first type the file lists. */
export function retailPrice(offer: Offer, priceTypes: { id: string; name: string }[], wanted: string): number | null {
  const want = wanted.trim().toLowerCase();
  const typeId = want ? priceTypes.find((t) => t.name.trim().toLowerCase() === want)?.id : priceTypes[0]?.id;
  const price = typeId ? offer.prices.find((p) => p.typeId === typeId) : want ? undefined : offer.prices[0];
  return price ? Math.round(price.value) : null;
}

/** Offers for one 1C item: characteristic offers ("item#variant") count towards the item, quantities summed. */
export function offersByItem(offers: Offer[], known: Set<string>): Map<string, { quantity: number | null; offer: Offer }> {
  const byItem = new Map<string, { quantity: number | null; offer: Offer }>();
  for (const o of offers) {
    const base = o.id.includes("#") ? o.id.slice(0, o.id.indexOf("#")) : o.id;
    const id = known.has(o.id) ? o.id : base;
    const prev = byItem.get(id);
    const quantity = o.quantity == null ? (prev?.quantity ?? null) : (prev?.quantity ?? 0) + o.quantity;
    byItem.set(id, { quantity, offer: prev?.offer ?? o });
  }
  return byItem;
}

/** The count a mapped product gets: 1C's free quantity less what site orders still hold, never negative. */
export function siteStock(onecQty: number, pending: number, subtractPending: boolean): number {
  return Math.max(0, Math.floor(onecQty) - (subtractPending ? pending : 0));
}

/* ---------- writing our orders ---------- */

export interface ExportLine {
  onecId: string | null;
  slug: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface ExportOrder {
  number: string;
  createdAt: Date;
  status: string;
  paymentStatus: string;
  paymentMethod: "online" | "cod" | null;
  paymentProvider: string | null;
  source: string;
  customer: { name: string; phone: string; email?: string };
  delivery: { method: string; region: string; address: string; note?: string; discreet?: boolean };
  lines: ExportLine[];
  shipping: number;
  total: number;
}

const xmlEscape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] as string)
    // Control characters are not allowed in XML 1.0.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

const STATUS_RU: Record<string, string> = {
  new: "Принят",
  confirmed: "Подтвержден",
  shipped: "Отгружен",
  delivered: "Доставлен",
  cancelled: "Отменен",
};

function tashkent(d: Date): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(d);
  const p = (t: string) => parts.find((x) => x.type === t)?.value ?? "00";
  return { date: `${p("year")}-${p("month")}-${p("day")}`, time: `${p("hour")}:${p("minute")}:${p("second")}` };
}

const money = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

/**
 * The order-level discount (promotions, promo code, first order, points) spread
 * over the product lines in proportion, so the lines plus delivery add up to
 * exactly what the customer pays — 1C posts lines, not a document discount.
 */
export function allocateDiscount(lines: ExportLine[], shipping: number, total: number): { sum: number; discount: number }[] {
  const sums = lines.map((l) => l.unitPrice * l.quantity);
  const gross = sums.reduce((a, b) => a + b, 0);
  const discount = Math.max(0, Math.min(gross, gross + shipping - total));
  if (discount === 0 || gross === 0) return sums.map((sum) => ({ sum, discount: 0 }));
  let left = discount;
  return sums.map((sum, i) => {
    const share = i === sums.length - 1 ? left : Math.min(left, Math.round((discount * sum) / gross));
    left -= share;
    return { sum: sum - share, discount: share };
  });
}

function requisite(name: string, value: string): string {
  return `<ЗначениеРеквизита><Наименование>${xmlEscape(name)}</Наименование><Значение>${xmlEscape(value)}</Значение></ЗначениеРеквизита>`;
}

function line(id: string, name: string, quantity: number, sum: number, discount: number, service: boolean): string {
  const price = quantity > 0 ? (sum + discount) / quantity : 0;
  return [
    "<Товар>",
    `<Ид>${xmlEscape(id)}</Ид>`,
    `<Наименование>${xmlEscape(name)}</Наименование>`,
    `<БазоваяЕдиница Код="796" НаименованиеПолное="Штука" МеждународноеСокращение="PCE">шт</БазоваяЕдиница>`,
    `<ЦенаЗаЕдиницу>${money(price)}</ЦенаЗаЕдиницу>`,
    `<Количество>${quantity}</Количество>`,
    `<Сумма>${money(sum)}</Сумма>`,
    discount > 0 ? `<Скидки><Скидка><Наименование>Скидка</Наименование><Сумма>${money(discount)}</Сумма><УчтеноВСумме>true</УчтеноВСумме></Скидка></Скидки>` : "",
    "<ЗначенияРеквизитов>",
    requisite("ВидНоменклатуры", service ? "Услуга" : "Товар"),
    requisite("ТипНоменклатуры", service ? "Услуга" : "Товар"),
    "</ЗначенияРеквизитов>",
    "</Товар>",
  ].join("");
}

export function orderDocument(o: ExportOrder, currency: string): string {
  const { date, time } = tashkent(o.createdAt);
  const phone9 = o.customer.phone.replace(/\D/g, "").slice(-9);
  const allocated = allocateDiscount(o.lines, o.shipping, o.total);
  const pickup = o.delivery.method === "pickup";
  const payment =
    o.paymentMethod === "online" ? (isOnlineProviderId(o.paymentProvider) ? ONLINE_PROVIDER_LABELS[o.paymentProvider] : "Онлайн") : "Наличные при получении";
  const comment = [
    o.delivery.note ? `Izoh: ${o.delivery.note}` : "",
    o.delivery.discreet ? "ЧЁРНЫЙ ПАКЕТ, без названий на упаковке" : "",
    o.source !== "site" ? `Telegram (${o.source})` : "",
  ].filter(Boolean).join(". ");
  return [
    "<Документ>",
    `<Ид>${xmlEscape(o.number)}</Ид>`,
    `<Номер>${xmlEscape(o.number)}</Номер>`,
    `<Дата>${date}</Дата>`,
    `<Время>${time}</Время>`,
    "<ХозОперация>Заказ товара</ХозОперация>",
    "<Роль>Продавец</Роль>",
    `<Валюта>${xmlEscape(currency)}</Валюта>`,
    "<Курс>1</Курс>",
    `<Сумма>${money(o.total)}</Сумма>`,
    "<Контрагенты><Контрагент>",
    `<Ид>gv-${phone9 || xmlEscape(o.number)}</Ид>`,
    `<Наименование>${xmlEscape(o.customer.name || `+998${phone9}`)}</Наименование>`,
    `<ПолноеНаименование>${xmlEscape(o.customer.name || `+998${phone9}`)}</ПолноеНаименование>`,
    "<Роль>Покупатель</Роль>",
    `<АдресРегистрации><Представление>${xmlEscape(o.delivery.address || o.delivery.region)}</Представление></АдресРегистрации>`,
    "<Контакты>",
    `<Контакт><Тип>Телефон мобильный</Тип><Значение>${xmlEscape(o.customer.phone)}</Значение></Контакт>`,
    o.customer.email ? `<Контакт><Тип>Почта</Тип><Значение>${xmlEscape(o.customer.email)}</Значение></Контакт>` : "",
    "</Контакты>",
    "</Контрагент></Контрагенты>",
    comment ? `<Комментарий>${xmlEscape(comment)}</Комментарий>` : "",
    "<Товары>",
    ...o.lines.map((l, i) => line(l.onecId ?? `site-${l.slug}`, l.name, l.quantity, allocated[i].sum, allocated[i].discount, false)),
    o.shipping > 0 ? line("ORDER_DELIVERY", "Доставка заказа", 1, o.shipping, 0, true) : "",
    "</Товары>",
    "<ЗначенияРеквизитов>",
    requisite("Метод оплаты", payment),
    requisite("Заказ оплачен", o.paymentStatus === "paid" ? "true" : "false"),
    requisite("Доставка разрешена", "true"),
    requisite("Отменен", o.status === "cancelled" ? "true" : "false"),
    requisite("Финальный статус", o.status === "delivered" || o.status === "cancelled" ? "true" : "false"),
    requisite("Статус заказа", STATUS_RU[o.status] ?? o.status),
    requisite("Способ доставки", pickup ? "Самовывоз" : "Курьер"),
    requisite("Адрес доставки", o.delivery.address || o.delivery.region),
    requisite("Источник", o.source),
    "</ЗначенияРеквизитов>",
    "</Документ>",
  ].join("");
}

export function ordersXml(orders: ExportOrder[], currency: string, now: Date): string {
  const { date, time } = tashkent(now);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<КоммерческаяИнформация ВерсияСхемы="2.08" ДатаФормирования="${date}T${time}">`,
    ...orders.map((o) => orderDocument(o, currency)),
    "</КоммерческаяИнформация>",
  ].join("\n");
}
