import { describe, expect, it } from "vitest";
import { fiscalDetail, type FiscalInput } from "./fiscal";
import {
  isOctoPayUrl, isOctoTransactionId, octoBasket, octoErrorText, octoLineName, octoOutcome, octoPreparePayload, octoStatusPayload, octoTransactionId, parseOctoAnswer, type OctoData,
} from "./octo";

const INN = "123456789";
const codes = { mxik: "02106999028000000", packageCode: "1500001" };
const input = (over: Partial<FiscalInput> = {}): FiscalInput => ({
  lines: [{ name: "Magniy B6", unitPrice: 79_000, quantity: 3, ...codes }],
  total: 237_000,
  shipping: 0,
  shippingMxik: "10112006002000000",
  shippingPackage: "1209779",
  vatPercent: 12,
  ...over,
});
const basket = (over?: Partial<FiscalInput>) => octoBasket(fiscalDetail(input(over)), INN);
const sum = (lines: ReturnType<typeof octoBasket>) => Math.round((lines ?? []).reduce((a, l) => a + l.price * 100 * l.count, 0)) / 100;

describe("Octobank receipt lines", () => {
  it("carries the codes, the company and the VAT flag", () => {
    expect(basket()).toEqual([{ position_desc: "Magniy B6", count: 3, price: 79_000, spic: codes.mxik, package_code: codes.packageCode, inn: INN, nds: 1 }]);
    expect(basket({ vatPercent: 0 })?.[0].nds).toBe(0);
  });

  it("puts a discount into the unit price and splits what does not divide", () => {
    const lines = basket({ total: 200_000 });
    expect(lines?.map((l) => [l.count, l.price])).toEqual([[1, 66_666], [2, 66_667]]);
    expect(sum(lines)).toBe(200_000);
  });

  it("adds up to the amount charged for every total, quantity and mix of lines", () => {
    for (const quantity of [1, 2, 3, 7, 11]) {
      for (const cut of [0, 1, 999, 12_345, 50_000]) {
        const lines = [
          { name: "A", unitPrice: 79_000, quantity, ...codes },
          { name: "B", unitPrice: 45_500, quantity: 2, upsellDiscountPercent: 15, ...codes },
        ];
        const total = 79_000 * quantity + 77_350 - cut + 25_000;
        expect(sum(basket({ lines, total, shipping: 25_000 })), `${quantity} × −${cut}`).toBe(total);
      }
    }
  });

  it("leaves a free gift out: a zero-price line is not a sale", () => {
    const lines = [
      { name: "A", unitPrice: 79_000, quantity: 1, ...codes },
      { name: "Sovgʻa", unitPrice: 20_000, quantity: 1, upsellDiscountPercent: 100, ...codes },
    ];
    expect(basket({ lines, total: 79_000 })?.map((l) => l.position_desc)).toEqual(["A"]);
  });

  it("gives nothing without the codes or the company's STIR", () => {
    expect(basket({ lines: [{ name: "A", unitPrice: 1000, quantity: 1, mxik: null, packageCode: null }], total: 1000 })).toBeNull();
    expect(octoBasket(fiscalDetail(input()), "")).toBeNull();
  });

  it("spells names with what OCTO accepts", () => {
    expect(octoLineName("Витамин Д3+K2, 60 капсул")).toBe("Vitamin D3 K2 60 kapsul");
    expect(octoLineName("Qoʻziqorin «Gʻoz» 1,5 l №2")).toBe("Qoziqorin Goz 1 5 l No2");
    expect(octoLineName("Crème Beauté (50 ml)")).toBe("Creme Beaute (50 ml)");
    expect(octoLineName("®™")).toBe("TM");
    expect(octoLineName("«»")).toBe("Tovar");
    expect(octoLineName("x".repeat(300))).toHaveLength(128);
  });
});

describe("Octobank requests", () => {
  const shop = { shopId: "4242", secret: "s" };
  const payload = (test: boolean) =>
    octoPreparePayload({ shop, transactionId: "GV-000025-abcdefghij", orderNumber: "GV-000025", total: 237_000, basket: basket()!, returnUrl: "https://x/r", notifyUrl: "https://x/n", locale: "ru", test, at: new Date("2026-12-28T20:00:05Z") });

  it("always says whether the card is charged, in so'm and Tashkent time", () => {
    expect(payload(false)).toMatchObject({ octo_shop_id: 4242, test: false, auto_capture: true, total_sum: 237_000, currency: "UZS", language: "ru", init_time: "2026-12-29 01:00:05" });
    expect(payload(true).test).toBe(true);
  });

  it("sends no name, phone or address", () => {
    expect(payload(false)).not.toHaveProperty("user_data");
  });

  it("asks for a status with the id only — any further field would create a payment", () => {
    expect(Object.keys(octoStatusPayload(shop, "GV-000025-abcdefghij")).sort()).toEqual(["octo_secret", "octo_shop_id", "shop_transaction_id"]);
  });

  it("knows its own ids", () => {
    expect(isOctoTransactionId(octoTransactionId("GV-000025", "abcdefghij"))).toBe(true);
    for (const bad of ["GV-000025", "' or 1=1", "", null, 5]) expect(isOctoTransactionId(bad)).toBe(false);
  });
});

describe("Octobank answers", () => {
  const ID = "GV-000025-abcdefghij";
  const data = (over: Partial<OctoData> = {}): OctoData => ({ transactionId: ID, uuid: "u1", status: "succeeded", payUrl: null, total: 1000, refunded: 0, ...over });
  const expected = { transactionId: ID, uuid: "u1", amountTiyin: 100_000 };

  it("reads the data, with `error` as a number or a string", () => {
    const body = { data: { shop_transaction_id: ID, octo_payment_UUID: "u1", status: "created", octo_pay_url: "https://pay2.octo.uz/pay/u1", refunded_sum: 0, total_sum: 1000 } };
    for (const error of [0, "0"]) expect(parseOctoAnswer({ error, ...body })).toMatchObject({ ok: true, data: { status: "created", total: 1000, payUrl: "https://pay2.octo.uz/pay/u1" } });
  });

  it("treats everything unclear as a refusal", () => {
    expect(parseOctoAnswer({ error: 2, errMessage: "Wrong secret" })).toEqual({ ok: false, code: 2, message: "Wrong secret" });
    for (const body of [null, "x", {}, { error: 0 }, { data: { status: "succeeded" } }]) expect(parseOctoAnswer(body).ok).toBe(false);
  });

  it("is paid only for this payment and this sum", () => {
    expect(octoOutcome(data(), expected)).toBe("paid");
    expect(octoOutcome(data({ total: null }), expected)).toBe("paid");
    expect(octoOutcome(data({ total: 999 }), expected)).toBe("mismatch");
    expect(octoOutcome(data({ transactionId: "GV-000026-abcdefghij" }), expected)).toBe("mismatch");
    expect(octoOutcome(data({ uuid: "u2" }), expected)).toBe("mismatch");
    expect(octoOutcome(data({ transactionId: null, uuid: null }), expected)).toBe("mismatch");
  });

  it("maps the other states", () => {
    expect(octoOutcome(data({ status: "canceled" }), expected)).toBe("cancelled");
    for (const status of ["created", "wait_user_action", "waiting_for_capture", "something_new", ""]) expect(octoOutcome(data({ status }), expected)).toBe("open");
    expect(octoOutcome(data({ refunded: 1000 }), expected)).toBe("refunded");
    expect(octoOutcome(data({ refunded: 400 }), expected)).toBe("paid");
  });

  it("sends the customer to Octobank only", () => {
    const api = "https://secure.octo.uz";
    expect(isOctoPayUrl("https://pay2.octo.uz/pay/x", api)).toBe(true);
    expect(isOctoPayUrl("https://secure.octo.uz/pay/x", api)).toBe(true);
    for (const url of [null, "", "http://pay.octo.uz/x", "https://octo.uz.evil.com/x", "https://evilocto.uz/x", "javascript:alert(1)"]) expect(isOctoPayUrl(url, api), String(url)).toBe(false);
  });

  it("tells the operator what to do", () => {
    expect(octoErrorText(403, "x")).toContain("bank menejeriga");
    expect(octoErrorText(2, "x")).toContain("/admin/integrations");
    expect(octoErrorText(9, "boom")).toContain("boom");
  });
});
