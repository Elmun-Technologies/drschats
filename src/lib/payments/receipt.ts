/*
  The fiscal receipt of a payment, as the payment system hands it back, so the
  operator can open the tax office's own page from the order. Pure module.

  - Payme: after a successful payment it calls SetFiscalData (type PERFORM, and
    CANCEL for the separate receipt of a refund). Optional for the merchant,
    never part of taking the money.
  - Click: GET /v2/merchant/payment/ofd_data/{service_id}/{payment_id} answers
    {paymentId, qrCodeURL} once the receipt sent with submit_items is registered.

  Kept in payments.raw as `receipt` / `refundReceipt`.
*/

export interface FiscalReceipt {
  link: string | null;
  /** Receipt number, terminal and fiscal sign, as the tax office prints them. */
  number: string | null;
  terminal: string | null;
  sign: string | null;
  date: string | null;
  /** Why the tax office did not register it. */
  message: string | null;
}

export type ReceiptKind = "PERFORM" | "CANCEL";

/** Hosts whose receipt page may be linked from the panel: the tax office, and the payment systems themselves. */
const RECEIPT_HOSTS = ["soliq.uz", "payme.uz", "paycom.uz", "click.uz"];

const text = (value: unknown, max: number): string | null =>
  typeof value === "string" || typeof value === "number" ? String(value).trim().slice(0, max) || null : null;

/** The link when it is a web page of a host above; anything else is not drawn as a link. */
export function receiptLink(value: unknown): string | null {
  const raw = text(value, 1000);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    return RECEIPT_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`)) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Payme's fiscal_data object; null when it is not one. */
export function paymeReceipt(value: unknown): FiscalReceipt | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const f = value as Record<string, unknown>;
  const link = receiptLink(f.qr_code_url);
  // A page on a host we do not know is not linked, but the operator is told where it was.
  const elsewhere = link ? null : text(f.qr_code_url, 120);
  return {
    link,
    number: text(f.receipt_id, 60),
    terminal: text(f.terminal_id, 60),
    sign: text(f.fiscal_sign, 60),
    date: text(f.date, 40),
    message: link ? null : elsewhere ? `havola notanish: ${elsewhere}` : text(f.message, 300),
  };
}

/** Click's answer; null while the receipt is not registered or the answer is about another payment. */
export function clickReceipt(value: unknown, paymentId: string): FiscalReceipt | null {
  if (!value || typeof value !== "object") return null;
  const a = value as { paymentId?: unknown; qrCodeURL?: unknown };
  if (a.paymentId != null && String(a.paymentId) !== paymentId) return null;
  const link = receiptLink(a.qrCodeURL);
  return link ? { link, number: null, terminal: null, sign: null, date: null, message: null } : null;
}

/** «20261229111345» → «29.12.2026, 11:13»; any other form is shown as it came. */
export function receiptDate(date: string | null): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?$/.exec(date ?? "");
  return m ? `${m[3]}.${m[2]}.${m[1]}, ${m[4]}:${m[5]}` : date;
}

/** Payme sends the receipt right after the payment; later than this it is not on its way. */
export const RECEIPT_WAIT_MS = 60 * 60_000;

export type ReceiptState = "ready" | "refused" | "waiting" | "codes" | "absent";

export interface ReceiptPayment {
  provider: string;
  state: number;
  performTime: number | null;
  fiscalStatus: string | null;
  fiscalError: string | null;
  raw: Record<string, unknown> | null;
}

export interface ReceiptView {
  state: ReceiptState;
  receipt: FiscalReceipt | null;
  refund: FiscalReceipt | null;
  error: string | null;
}

/** What the order page says about a payment's receipt; null when no money was taken or the gateway gives none. */
export function receiptView(p: ReceiptPayment, now: number): ReceiptView | null {
  if (p.provider !== "payme" && p.provider !== "click") return null;
  if (p.state !== 2 && p.state !== -2) return null;
  const raw = p.raw ?? {};
  const receipt = (raw.receipt as FiscalReceipt | undefined) ?? null;
  const refund = (raw.refundReceipt as FiscalReceipt | undefined) ?? null;
  const view = (state: ReceiptState, error: string | null = null): ReceiptView => ({ state, receipt, refund, error });
  if (receipt?.link) return view("ready");
  if (receipt) return view("refused", receipt.message);
  if (p.provider === "click" && p.fiscalStatus === "missing_codes") return view("codes", p.fiscalError);
  if (p.provider === "click" && p.fiscalStatus === "failed") return view("refused", p.fiscalError);
  return view(now - (p.performTime ?? 0) < RECEIPT_WAIT_MS ? "waiting" : "absent");
}
