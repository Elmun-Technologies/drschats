import { describe, expect, it } from "vitest";
import { RECEIPT_WAIT_MS, clickReceipt, paymeReceipt, receiptDate, receiptLink, receiptView, type ReceiptPayment } from "./receipt";

const LINK = "https://ofd.soliq.uz/epi?t=EP1&r=2&c=20261229111345&s=3";
const NOW = 1_800_000_000_000;
const payment = (p: Partial<ReceiptPayment> = {}): ReceiptPayment => ({ provider: "payme", state: 2, performTime: NOW - 60_000, fiscalStatus: null, fiscalError: null, raw: null, ...p });

describe("receipt link", () => {
  it("links only web pages of the tax office and the payment systems", () => {
    expect(receiptLink(LINK)).toBe(LINK);
    for (const bad of ["javascript:alert(1)", "https://soliq.uz.evil.com/x", "https://evilsoliq.uz/x", "https://soliq.uz@evil.com/", "https://a:b@ofd.soliq.uz/", "data:text/html,x", "", null, 5]) {
      expect(receiptLink(bad)).toBeNull();
    }
  });
});

describe("what the gateways send", () => {
  it("reads Payme's fiscal_data and says why there is no link", () => {
    expect(paymeReceipt({ receipt_id: 121, message: "accepted", terminal_id: "EP1", fiscal_sign: "8", qr_code_url: LINK, date: "20261229111345" })).toEqual({ link: LINK, number: "121", terminal: "EP1", sign: "8", date: "20261229111345", message: null });
    expect(paymeReceipt({ status_code: 5, message: "OFD error" })).toMatchObject({ link: null, message: "OFD error" });
    expect(paymeReceipt({ message: "accepted", qr_code_url: "https://other.example/x" })).toMatchObject({ link: null, message: "havola notanish: https://other.example/x" });
    for (const bad of [null, "x", []]) expect(paymeReceipt(bad)).toBeNull();
  });

  it("takes Click's link only for the payment asked about", () => {
    expect(clickReceipt({ paymentId: 77, qrCodeURL: LINK }, "77")?.link).toBe(LINK);
    expect(clickReceipt({ paymentId: 78, qrCodeURL: LINK }, "77")).toBeNull();
    expect(clickReceipt({ paymentId: 77, qrCodeURL: "" }, "77")).toBeNull();
    expect(clickReceipt({ error_code: -1 }, "77")).toBeNull();
  });

  it("prints the tax office's compact date", () => {
    expect(receiptDate("20261229111345")).toBe("29.12.2026, 11:13");
    expect(receiptDate("2026-12-29")).toBe("2026-12-29");
    expect(receiptDate(null)).toBeNull();
  });
});

describe("what the order page says", () => {
  it("nothing for an unpaid attempt or another gateway", () => {
    expect(receiptView(payment({ state: 1 }), NOW)).toBeNull();
    expect(receiptView(payment({ state: -1 }), NOW)).toBeNull();
    expect(receiptView(payment({ provider: "octo" }), NOW)).toBeNull();
  });

  it("ready, refused, on its way, never sent", () => {
    const receipt = paymeReceipt({ qr_code_url: LINK });
    expect(receiptView(payment({ raw: { receipt } }), NOW)?.state).toBe("ready");
    expect(receiptView(payment({ state: -2, raw: { receipt, refundReceipt: receipt } }), NOW)?.refund?.link).toBe(LINK);
    expect(receiptView(payment({ raw: { receipt: paymeReceipt({ message: "OFD error" }) } }), NOW)).toMatchObject({ state: "refused", error: "OFD error" });
    expect(receiptView(payment(), NOW)?.state).toBe("waiting");
    expect(receiptView(payment({ performTime: NOW - RECEIPT_WAIT_MS }), NOW)?.state).toBe("absent");
    expect(receiptView(payment({ provider: "click", fiscalStatus: "missing_codes", fiscalError: "x" }), NOW)).toMatchObject({ state: "codes", error: "x" });
    expect(receiptView(payment({ provider: "click", fiscalStatus: "failed", fiscalError: "HTTP 500" }), NOW)).toMatchObject({ state: "refused", error: "HTTP 500" });
  });
});
