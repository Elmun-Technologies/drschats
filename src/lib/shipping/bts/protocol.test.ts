import { describe, expect, it } from "vitest";
import {
  cityInAddress,
  BTS_DISCREET_PACKAGE,
  acceptsStatus,
  DEFAULT_BTS_CONFIG,
  btsErrorText,
  btsPhone,
  buildBtsOrder,
  codAmount,
  matchCity,
  missingBtsSettings,
  normalizeApiUrl,
  orderStatusFor,
  parcelWeight,
  parseBtsConfig,
  parseCreated,
  parseStatus,
  parseWebhook,
  shipVerdict,
  shipmentStateOf,
  type BtsCity,
  type BtsConfig,
  type ShippableOrder,
} from "./protocol";
import { REGION_KEYS } from "@/lib/checkout/regions";
import { placeKey } from "@/lib/checkout/districts";
import { BTS_REGION_CODES } from "./protocol";

const config: BtsConfig = {
  ...DEFAULT_BTS_CONFIG,
  enabled: true,
  sender: { name: "Go Vita", phone: "+998901112233", address: "Toshkent, Chilonzor 1", cityCode: "0101", branchCode: "" },
};

const order = (over: Partial<ShippableOrder> = {}): ShippableOrder => ({
  number: "GV-000042",
  status: "confirmed",
  total: 306_000,
  paymentStatus: "unpaid",
  payment: { method: "cod" },
  customer: { name: "Aziza", phone: "+998 90 123-45-67" },
  delivery: { region: "samarkand", address: "Samarqand, Registon 1", method: "courier", district: "Samarqand shahri" },
  items: [
    { name: "Calcivit", slug: "swiss-energy-calcivit-30", unitPrice: 138_000, quantity: 2 },
    { name: "Visiovit", slug: "swiss-energy-visiovit-30", unitPrice: 30_000, quantity: 1 },
  ],
  ...over,
});

describe("which orders BTS delivers", () => {
  it("ships a confirmed cash order to a region", () => {
    expect(shipVerdict(order(), config)).toBe("ok");
  });
  it("keeps Tashkent city with our courier unless the scope is everyone, or the admin asks", () => {
    const tashkent = order({ delivery: { ...order().delivery, region: "tashkentCity" } });
    expect(shipVerdict(tashkent, config)).toBe("own_courier");
    expect(shipVerdict(tashkent, { ...config, scope: "all" })).toBe("ok");
    expect(shipVerdict(tashkent, config, true)).toBe("ok");
  });
  it("waits for the money on online orders", () => {
    expect(shipVerdict(order({ payment: { method: "online", provider: "payme" }, paymentStatus: "pending" }), config)).toBe("awaiting_payment");
    expect(shipVerdict(order({ payment: { method: "online", provider: "payme" }, paymentStatus: "paid" }), config)).toBe("ok");
  });
  it("never ships pickup, cancelled, refunded or switched-off", () => {
    expect(shipVerdict(order({ delivery: { ...order().delivery, method: "pickup" } }), config)).toBe("pickup");
    expect(shipVerdict(order({ status: "cancelled" }), config)).toBe("closed");
    expect(shipVerdict(order({ paymentStatus: "refunded" }), config)).toBe("refunded");
    expect(shipVerdict(order(), { ...config, enabled: false })).toBe("disabled");
    expect(shipVerdict(order({ delivery: { ...order().delivery, region: "Samarqand" } }), config)).toBe("unknown_region");
  });
  it("has a BTS region for every checkout region", () => {
    for (const key of REGION_KEYS) expect(BTS_REGION_CODES[key]).toMatch(/^\d{2}$/);
  });
});

describe("the order payload", () => {
  it("collects cash only when nothing was paid online", () => {
    expect(codAmount(order())).toBe(306_000);
    expect(codAmount(order({ paymentStatus: "paid" }))).toBe(0);
    const paid = buildBtsOrder(order({ payment: { method: "online" }, paymentStatus: "paid" }), config, "3001");
    expect(paid.bringBackMoney).toBe(0);
    expect(paid.back_money).toBe(0);
    const cash = buildBtsOrder(order(), config, "3001");
    expect(cash.bringBackMoney).toBe(1);
    expect(cash.back_money).toBe(306_000);
  });
  it("addresses the parcel and weighs it", () => {
    const p = buildBtsOrder(order({ delivery: { ...order().delivery, note: "2-podyezd" } }), config, "3001");
    expect(p.clientId).toBe("GV-000042");
    expect(p.receiver).toEqual({ name: "Aziza", phone: "+998901234567", address: "Samarqand, Registon 1 (2-podyezd)", city_code: "3001" });
    expect(p.sender.city_code).toBe("0101");
    expect(p.cargo.weight).toBeCloseTo(0.9);
    expect(p.cargo.packageId).toBe(7);
    expect(p.cargo.postTypes).toHaveLength(2);
    expect(p.cargo).not.toHaveProperty("postTypeId");
  });
  it("sends 18+ orders in a black bag with no product names", () => {
    const p = buildBtsOrder(order({ delivery: { ...order().delivery, discreet: true } }), config, "3001");
    expect(p.cargo.packageId).toBe(BTS_DISCREET_PACKAGE);
    expect(p.cargo.postTypes).toBeUndefined();
    expect(JSON.stringify(p)).not.toContain("Calcivit");
  });
  it("keeps product names and codes within the 20 characters BTS accepts, and different products apart", () => {
    const items = [
      { name: "Dr. Frei Kids Multivitaminlar 20", slug: "dr-frei-kids-multivitamins-20", unitPrice: 76_000, quantity: 1 },
      { name: "Dr. Frei Kids Multivitaminlar 40", slug: "dr-frei-kids-multivitamins-40", unitPrice: 90_000, quantity: 1 },
      { name: "Calcivit", slug: "calcivit", unitPrice: 10_000, quantity: 1 },
    ];
    const sent = buildBtsOrder(order({ items }), config, "3001").cargo.postTypes!;
    for (const row of sent) {
      expect(row.name.length).toBeLessThanOrEqual(20);
      expect(row.code.length).toBeLessThanOrEqual(20);
    }
    expect(sent[0].name).toBe("Dr. Frei Kids Multiv");
    expect(new Set(sent.map((row) => row.code)).size).toBe(3);
    expect(sent[2]).toMatchObject({ name: "Calcivit", code: "calcivit" });
  });
  it("refuses a phone that is not Uzbek", () => {
    expect(btsPhone("901234567")).toBe("+998901234567");
    expect(btsPhone("+7 912 345 67 89")).toBeNull();
    expect(() => buildBtsOrder(order({ customer: { name: "X", phone: "123" } }), config, "3001")).toThrow();
  });
  it("never weighs a parcel less than one unit", () => {
    expect(parcelWeight(0, 0.3)).toBe(0.3);
    expect(parcelWeight(3, 0.25)).toBe(0.75);
  });
});

describe("statuses", () => {
  it("moves the order forward only", () => {
    expect(orderStatusFor(100, "confirmed")).toBeNull();
    expect(orderStatusFor(200, "confirmed")).toBe("shipped");
    expect(orderStatusFor(800, "new")).toBe("shipped");
    expect(orderStatusFor(700, "shipped")).toBeNull();
    expect(orderStatusFor(1200, "shipped")).toBe("delivered");
    expect(orderStatusFor(700, "delivered")).toBeNull();
    expect(orderStatusFor(1200, "cancelled")).toBeNull();
    expect(orderStatusFor(1300, "shipped")).toBeNull();
  });
  it("ignores reports that arrive out of order", () => {
    expect(acceptsStatus(null, 100)).toBe(true);
    expect(acceptsStatus(200, 700)).toBe(true);
    expect(acceptsStatus(700, 200)).toBe(false);
    expect(acceptsStatus(1200, 700)).toBe(false);
    expect(acceptsStatus(1200, 1300)).toBe(false);
    expect(acceptsStatus(700, 1300)).toBe(true);
    expect(acceptsStatus(1300, 1300)).toBe(false);
    expect(acceptsStatus(1400, 800)).toBe(true);
  });
  it("maps the shipment state", () => {
    expect(shipmentStateOf(100)).toBe("created");
    expect(shipmentStateOf(1100)).toBe("in_transit");
    expect(shipmentStateOf(1200)).toBe("delivered");
    expect(shipmentStateOf(1300)).toBe("cancelled");
    expect(shipmentStateOf(1400)).toBe("expired");
  });
});

describe("city codes", () => {
  const cities: BtsCity[] = [
    { code: "3002", regionCode: "30", name: "Urgut tumani", officeExists: true },
    { code: "3001", regionCode: "30", name: "Samarqand shahri", officeExists: true },
    { code: "3003", regionCode: "30", name: "Kattaqoʻrgʻon tumani", officeExists: true },
    { code: "0105", regionCode: "01", name: "Mirzo Ulug'bek tumani", officeExists: true },
    { code: "0101", regionCode: "01", name: "Bektemir tumani", officeExists: false },
    { code: "0102", regionCode: "01", name: "Chilonzor tumani", officeExists: true },
  ];
  it("finds the district by name, whatever the apostrophe or the script", () => {
    expect(matchCity("30", "Kattaqo'rg'on", cities)).toBe("3003");
    expect(matchCity("01", "Mirzo Ulugʻbek", cities)).toBe("0105");
    expect(matchCity("01", "mirzo-ulugbek", cities)).toBe("0105");
    expect(matchCity("30", "urgut", cities)).toBe("3002");
    expect(matchCity("30", "Ургутский район", cities)).toBe("3002");
  });
  it("tells a city from the district around it", () => {
    const both = [...cities, { code: "3000", regionCode: "30", name: "Samarqand tumani", officeExists: false }];
    expect(matchCity("30", "Samarqand shahri", both)).toBe("3001");
    expect(matchCity("30", "Samarqand tumani", both)).toBe("3000");
  });
  it("never guesses: an unknown place is the operator's to choose", () => {
    expect(matchCity("30", "Dushanbe", cities)).toBeNull();
    expect(matchCity("30", "Payariq qishlogʻi", cities)).toBeNull();
    expect(matchCity("01", undefined, cities)).toBeNull();
    expect(matchCity("95", "Nukus", cities)).toBeNull();
  });
  it("finds the sender's district in an address, Uzbek or Russian, and does not guess", () => {
    const code = (address: string, list = cities) => cityInAddress(address, list)?.code ?? null;
    expect(code("Toshkent shahri, Chilonzor tumani, Bunyodkor koʻchasi, 1")).toBe("0102");
    expect(code("ГОРОД ТАШКЕНТ, ЧИЛАНЗАРСКИЙ РАЙОН, ул. Навои, 1")).toBe("0102");
    expect(code("г. Ташкент, Мирзо-Улугбекский район, 5")).toBe("0105");
    expect(code("Toshkent shahri, Chilonzor koʻchasi, 1")).toBeNull();
    expect(code("Chilonzor tumani, Bektemir tumani")).toBeNull();
    const more: BtsCity[] = [{ code: "0109", regionCode: "01", name: "Яккасарайский район", officeExists: true }, { code: "1000", regionCode: "10", name: "Toshkent tumani", officeExists: true }];
    expect(code("Toshkent shahri, Yakkasaroy tumani, 1", more)).toBe("0109");
    // The everyday Russian short form, as the warehouse address was really typed.
    const yakkasaroy = (name: string): BtsCity[] => [{ code: "0109", regionCode: "01", name, officeExists: true }];
    expect(code("Ташкент, Яккасарай р-н, 1", yakkasaroy("Yakkasaroy"))).toBe("0109");
    expect(code("Ташкент, Яккасарай р-н, 1", yakkasaroy("Яккасарайский район"))).toBe("0109");
  });
  it("compares names without the district words", () => {
    expect(placeKey("Mirzo Ulugʻbek tumani")).toBe(placeKey("mirzo ulug'bek"));
    expect(placeKey("Samarqand sh.")).toBe("samarqand");
  });
});

describe("settings", () => {
  it("reads stored JSON defensively", () => {
    expect(parseBtsConfig(null)).toEqual(DEFAULT_BTS_CONFIG);
    expect(parseBtsConfig("{not json")).toEqual(DEFAULT_BTS_CONFIG);
    const c = parseBtsConfig(JSON.stringify({ enabled: true, packageId: 999, weightPerItem: -1, apiUrl: "http://x.uz", scope: "all" }));
    expect(c.enabled).toBe(true);
    expect(c.packageId).toBe(DEFAULT_BTS_CONFIG.packageId);
    expect(c.weightPerItem).toBe(DEFAULT_BTS_CONFIG.weightPerItem);
    expect(c.apiUrl).toBe("");
    expect(c.scope).toBe("all");
  });
  it("accepts only a bare https origin as the API address", () => {
    expect(normalizeApiUrl("https://api.bts.uz:28345/")).toBe("https://api.bts.uz:28345");
    expect(normalizeApiUrl("https://u:p@api.bts.uz")).toBeNull();
    expect(normalizeApiUrl("http://api.bts.uz")).toBeNull();
  });
  it("names what is missing", () => {
    expect(missingBtsSettings(config, { login: "a", password: "b" })).toEqual([]);
    expect(missingBtsSettings({ ...config, environment: "production" }, { login: "", password: "" })).toEqual(["login/parol", "ishchi API manzili"]);
  });
});

describe("answers", () => {
  it("reads the created order", () => {
    const body = { status: true, data: { orderId: 4293644, barcode: "019912312243", status: { code: null }, tracking: "https://bts.uz/uz/waybill-tracking?term=x", cost: 227000 } };
    expect(parseCreated(body)).toEqual({ orderId: 4293644, barcode: "019912312243", statusCode: 100, tracking: "https://bts.uz/uz/waybill-tracking?term=x", cost: 227000 });
    expect(parseCreated({ status: false })).toBeNull();
  });
  it("reads a status from track and from a webhook form field", () => {
    expect(parseStatus({ status: true, data: { orderId: 1, status: { code: "400", name: "В офисе доставки" } } })).toEqual({ code: 400, name: "В офисе доставки" });
    const field = JSON.stringify({ clientId: "GV-000042", orderId: 4293644, barcode: "0199", status: { id: 12, code: 1200, name: "Доставлен" }, date: "2026-11-29 12:00:00" });
    expect(parseWebhook(["noise", field])).toEqual({ orderId: 4293644, clientId: "GV-000042", barcode: "0199", code: 1200, name: "Доставлен" });
    expect(parseWebhook([{ orderId: 5, status: { code: 200 } }])?.code).toBe(200);
    expect(parseWebhook(["{}", "x"])).toBeNull();
  });
  it("turns an error answer into one line", () => {
    expect(btsErrorText({ message: "error.validation", errors: { receiverCityId: ["required"] } }, 422)).toBe("error.validation · receiverCityId: required");
    expect(btsErrorText("<html>", 502)).toBe("HTTP 502");
  });
});
