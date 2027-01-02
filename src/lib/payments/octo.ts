import type { FiscalDetail } from "./fiscal";

/*
  OCTO — Octobank's e-commerce API (help.octo.uz): the request and answer
  shapes, and the rules that decide what an answer means. No network and no
  database here (octo-server.ts has those).

  How it differs from Payme and Click:
  - The payment is created by us (`prepare_payment`) and the customer goes to
    the page OCTO answers with, so there is no link to build in advance.
  - `test: true` in the request makes it a test payment; without it the card
    is really charged. It is therefore always sent, both ways.
  - The callback is not trusted: OCTO's own pages describe its signature in
    two different ways and advise asking for the status. We do exactly that —
    a callback only means «go and ask» — so a forged one can do nothing.
  - Sums are so'm (not tiyin), and the receipt lines have no discount field.
*/

export const OCTO_API_URL = "https://secure.octo.uz";
/** How long the payment page works. OCTO counts `ttl` in minutes. */
export const OCTO_TTL_MINUTES = 30;

const TX_ID = /^[A-Z0-9-]{3,24}-[a-z0-9]{10}$/;

/**
 * Our id of one payment attempt (`shop_transaction_id`). An order may need
 * several, and OCTO refuses a repeated id. The random tail also keeps a test
 * server that shares the shop (its order numbers start from 1 too) from ever
 * meeting a payment of the live one.
 */
export function octoTransactionId(orderNumber: string, random: string): string {
  const id = `${orderNumber}-${random}`;
  if (!TX_ID.test(id)) throw new Error("octoTransactionId: bad order number or suffix");
  return id;
}

export function isOctoTransactionId(value: unknown): value is string {
  return typeof value === "string" && TX_ID.test(value);
}

/* ---------- receipt lines ---------- */

export interface OctoBasketLine {
  position_desc: string;
  count: number;
  price: number;
  spic: string;
  package_code: string;
  inn: string;
  nds: 0 | 1;
}

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n",
  о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "",
  э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h",
};

/** OCTO takes Latin letters, digits, spaces and `- . _ ( )` in a line's name; everything else is spelled out or dropped. */
export function octoLineName(name: string): string {
  const latin = [...name.normalize("NFKC")]
    .map((ch) => {
      const lower = ch.toLowerCase();
      const spelled = CYRILLIC[lower];
      if (spelled === undefined) return ch;
      return ch === lower ? spelled : spelled.charAt(0).toUpperCase() + spelled.slice(1);
    })
    .join("")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ʻʼʽ'‘’`´]/g, "")
    .replace(/[^A-Za-z0-9 \-._()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 128)
    .trim();
  return latin || "Tovar";
}

/**
 * The receipt of lib/payments/fiscal.ts in OCTO's shape. It has no discount
 * field, so a discount goes into the unit price; when it does not divide by
 * the quantity the line is split in two whose prices differ by one so'm (or
 * one tiyin). A free gift has nothing to charge and is left out: a zero-price
 * line is not a sale. Σ price × count is exactly the amount charged — OCTO
 * refuses the payment otherwise (error 3).
 */
export function octoBasket(detail: FiscalDetail | null, inn: string): OctoBasketLine[] | null {
  if (!detail || !/^\d{9}$/.test(inn)) return null;
  const lines: OctoBasketLine[] = [];
  for (const item of detail.items) {
    const net = item.price * item.count - (item.discount ?? 0);
    if (net <= 0) continue;
    const step = net % 100 === 0 ? 100 : 1;
    const units = net / step;
    const base = Math.floor(units / item.count);
    const higher = units - base * item.count;
    const line = (count: number, price: number) => {
      if (count > 0 && price > 0)
        lines.push({
          position_desc: octoLineName(item.title),
          count,
          price: (price * step) / 100,
          spic: item.code,
          package_code: item.package_code,
          inn,
          nds: item.vat_percent > 0 ? 1 : 0,
        });
    };
    line(item.count - higher, base);
    line(higher, base + 1);
  }
  const tiyin = (value: number) => Math.round(value * 100);
  const sum = lines.reduce((a, l) => a + tiyin(l.price) * l.count, 0);
  const due = detail.items.reduce((a, it) => a + it.price * it.count - (it.discount ?? 0), 0);
  return lines.length > 0 && sum === due ? lines : null;
}

/* ---------- requests ---------- */

export interface OctoShop {
  shopId: string;
  secret: string;
}

const credentials = (shop: OctoShop) => ({ octo_shop_id: Number(shop.shopId), octo_secret: shop.secret });

/** `2026-12-28 15:04:05`, Tashkent time. */
export function octoTime(at: Date): string {
  return new Date(at.getTime() + 5 * 3_600_000).toISOString().slice(0, 19).replace("T", " ");
}

export function octoPreparePayload(p: {
  shop: OctoShop;
  transactionId: string;
  orderNumber: string;
  /** So'm. */
  total: number;
  basket: OctoBasketLine[];
  returnUrl: string;
  notifyUrl: string;
  locale: string;
  test: boolean;
  at: Date;
}) {
  return {
    ...credentials(p.shop),
    shop_transaction_id: p.transactionId,
    // One stage: the money is taken at once. The two pages of the documentation name different defaults.
    auto_capture: true,
    test: p.test,
    init_time: octoTime(p.at),
    total_sum: p.total,
    currency: "UZS",
    description: `govita ${p.orderNumber}`,
    basket: p.basket,
    // No payment_methods: OCTO offers every card the bank has opened for the shop.
    return_url: p.returnUrl,
    notify_url: p.notifyUrl,
    language: p.locale === "ru" ? "ru" : "uz",
    ttl: OCTO_TTL_MINUTES,
  };
}

/** The status of a payment is asked at the same address, with these three fields only. */
export function octoStatusPayload(shop: OctoShop, transactionId: string) {
  return { ...credentials(shop), shop_transaction_id: transactionId };
}

export function octoRefundPayload(shop: OctoShop, p: { refundId: string; uuid: string; amount: number }) {
  return { ...credentials(shop), shop_refund_id: p.refundId, octo_payment_UUID: p.uuid, amount: p.amount };
}

/* ---------- answers ---------- */

export interface OctoData {
  transactionId: string | null;
  uuid: string | null;
  status: string;
  payUrl: string | null;
  /** So'm; null when the answer does not carry it. */
  total: number | null;
  refunded: number;
}

export type OctoAnswer = { ok: true; data: OctoData } | { ok: false; code: number; message: string };

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const amount = (v: unknown) => {
  const n = typeof v === "string" && v.trim() ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

/** `error` comes as a number or a string; anything that is not a clear 0 with data is a refusal. */
export function parseOctoAnswer(body: unknown): OctoAnswer {
  if (!body || typeof body !== "object") return { ok: false, code: -1, message: "OCTO javobi oʻqilmadi" };
  const b = body as Record<string, unknown>;
  const code = amount(b.error);
  const data = b.data && typeof b.data === "object" ? (b.data as Record<string, unknown>) : null;
  if (code !== 0 || !data) {
    return { ok: false, code: code ?? -1, message: (text(b.apiMessageForDevelopers) ?? text(b.errMessage) ?? text(b.errorMessage) ?? "sabab aytilmagan").slice(0, 300) };
  }
  return {
    ok: true,
    data: {
      transactionId: text(data.shop_transaction_id),
      uuid: text(data.octo_payment_UUID),
      status: (text(data.status) ?? "").toLowerCase(),
      payUrl: text(data.octo_pay_url),
      total: amount(data.total_sum),
      refunded: amount(data.refunded_sum) ?? 0,
    },
  };
}

/** Where the customer may be sent: OCTO's own https page, or the local stand-in while testing. */
export function isOctoPayUrl(url: string | null, apiUrl: string): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.origin === new URL(apiUrl).origin || (u.protocol === "https:" && /(^|\.)(octo|octobank)\.uz$/.test(u.hostname));
  } catch {
    return false;
  }
}

export type OctoOutcome = "paid" | "open" | "cancelled" | "refunded" | "mismatch";

/**
 * What a status answer means for the payment we asked about. An answer about
 * another payment or another sum is never «paid».
 */
export function octoOutcome(data: OctoData, expected: { transactionId: string; uuid: string | null; amountTiyin: number }): OctoOutcome {
  const named = data.transactionId !== null || (data.uuid !== null && expected.uuid !== null);
  if (!named) return "mismatch";
  if (data.transactionId !== null && data.transactionId !== expected.transactionId) return "mismatch";
  if (data.uuid !== null && expected.uuid !== null && data.uuid !== expected.uuid) return "mismatch";
  if (data.total !== null && data.total > 0 && Math.round(data.total * 100) !== expected.amountTiyin) return "mismatch";
  if (data.refunded > 0 && Math.round(data.refunded * 100) >= expected.amountTiyin) return "refunded";
  if (data.status === "succeeded") return "paid";
  if (data.status === "canceled" || data.status === "cancelled") return "cancelled";
  return "open";
}

/** What the operator has to do about a refusal, in words. */
export function octoErrorText(code: number, message: string): string {
  if (code === 2) return "Octobank doʻkon ID yoki maxfiy kalitni qabul qilmadi — /admin/integrations da tekshiring";
  if (code === 5) return "Octobank bu doʻkonga haqiqiy toʻlovlarni hali ochmagan — bank menejeriga ayting";
  if (code === 403) return `Mahsulotning MXIK, qadoq kodi, QQS yoki STIRi Octobank'da roʻyxatdan oʻtmagan — roʻyxatni bank menejeriga yuboring (${message})`;
  return `Octobank xatosi ${code}: ${message}`;
}
