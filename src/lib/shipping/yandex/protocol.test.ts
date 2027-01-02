import { describe, expect, it } from "vitest";
import { RU } from "@/lib/admin/i18n/dict-ru";
import {
  DEFAULT_YANDEX_CONFIG,
  YANDEX_STATUS_NAMES,
  agreedPrice,
  buildClaim,
  buildPriceCheck,
  missingYandexSettings,
  nextOpening,
  orderStatusFor,
  parseClaim,
  parsePoint,
  parsePrice,
  parseTrackingLink,
  parseYandexConfig,
  pointText,
  tariffFor,
  usablePin,
  yandexErrorText,
  yandexStateOf,
  yandexVerdict,
  type YandexConfig,
  type YandexOrder,
} from "./protocol";

const config: YandexConfig = {
  ...DEFAULT_YANDEX_CONFIG,
  enabled: true,
  sender: { name: "Ombor", phone: "+998901112233", email: "ombor@example.com", address: "Toshkent, Sinov koʻchasi, 1", point: { lat: 41.29, lng: 69.25 }, comment: "2-qavat" },
};
const order: YandexOrder = {
  number: "GV-000123",
  status: "new",
  total: 250_000,
  paymentStatus: "paid",
  payment: { method: "online", provider: "payme" },
  customer: { name: "Sinov Mijoz", phone: "+998 90 123 45 67" },
  delivery: { region: "tashkentCity", method: "courier", address: "Chilonzor, Bunyodkor 12", district: "chilonzor", street: "Bunyodkor, 12", apartment: "45", landmark: "Metro", note: "Domofon ishlamaydi", location: { lat: 41.28, lng: 69.2, accuracy: 12 } },
  items: [{ quantity: 2 }, { quantity: 1 }],
};
const with_ = (over: Partial<YandexOrder>, delivery: Partial<YandexOrder["delivery"]> = {}): YandexOrder => ({ ...order, ...over, delivery: { ...order.delivery, ...delivery } });

describe("which orders Yandex takes", () => {
  it("a paid courier order in Tashkent with a pin", () => expect(yandexVerdict(order, config)).toBe("ok"));
  it("nothing while switched off", () => expect(yandexVerdict(order, DEFAULT_YANDEX_CONFIG)).toBe("disabled"));
  it("not the regions, not a pickup", () => {
    expect(yandexVerdict(with_({}, { region: "samarkand" }), config, true)).toBe("not_ours");
    expect(yandexVerdict(with_({}, { method: "pickup" }), config, true)).toBe("not_ours");
  });
  it("a cash order only by the operator's hand, an unpaid online order never", () => {
    const cash = with_({ paymentStatus: "unpaid", payment: { method: "cod" } });
    expect(yandexVerdict(cash, config)).toBe("not_paid");
    expect(yandexVerdict(cash, config, true)).toBe("ok");
    expect(yandexVerdict(with_({ paymentStatus: "pending" }), config, true)).toBe("not_paid");
    expect(yandexVerdict(with_({ paymentStatus: "refunded" }), config, true)).toBe("refunded");
  });
  it("not an order already carried by someone or closed", () => {
    expect(yandexVerdict(with_({ status: "shipped" }), config)).toBe("closed");
    expect(yandexVerdict(with_({ status: "cancelled" }), config, true)).toBe("closed");
  });
  it("waits for the operator without a precise point in the city", () => {
    expect(yandexVerdict(with_({}, { location: undefined }), config)).toBe("no_point");
    expect(yandexVerdict(with_({}, { location: { lat: 41.28, lng: 69.2, accuracy: 900 } }), config)).toBe("no_point");
    // Ordered from Samarkand for a Tashkent address: the pin is where the phone was.
    expect(yandexVerdict(with_({}, { location: { lat: 39.65, lng: 66.96 } }), config)).toBe("no_point");
  });
  it("not over the biggest tariff", () => expect(yandexVerdict(with_({ items: [{ quantity: 99 }] }), config)).toBe("too_heavy"));
});

describe("working hours (Tashkent, UTC+5)", () => {
  const at = (iso: string) => nextOpening(config, new Date(iso))?.toISOString() ?? null;
  it("open: now", () => expect(at("2026-12-28T07:00:00Z")).toBeNull()); // Monday 12:00
  it("before opening: the same day", () => expect(at("2026-12-28T01:00:00Z")).toBe("2026-12-28T04:00:00.000Z"));
  it("after closing: the next morning", () => expect(at("2026-12-28T13:00:00Z")).toBe("2026-12-29T04:00:00.000Z"));
  it("just after local midnight is already the new day", () => expect(at("2026-12-28T19:30:00Z")).toBe("2026-12-29T04:00:00.000Z"));
  it("Saturday evening and Sunday: Monday, unless Sundays are worked", () => {
    expect(at("2027-01-02T14:00:00Z")).toBe("2027-01-04T04:00:00.000Z");
    expect(at("2027-01-03T07:00:00Z")).toBe("2027-01-04T04:00:00.000Z");
    expect(nextOpening({ ...config, sunday: true }, new Date("2027-01-03T07:00:00Z"))).toBeNull();
  });
});

describe("the operator's map point", () => {
  const p = { lat: 41.311081, lng: 69.240562 };
  it.each([
    ["41.311081, 69.240562"],
    ["69.240562 41.311081"],
    ["https://yandex.uz/maps/10335/tashkent/?ll=69.1%2C41.2&mode=whatshere&whatshere%5Bpoint%5D=69.240562%2C41.311081&z=17"],
    ["https://yandex.uz/maps/?pt=69.240562,41.311081&z=17&l=map"],
    ["https://maps.google.com/?q=41.311081,69.240562"],
    ["https://www.google.com/maps/place/X/@41.2,69.1,17z/data=!3d41.311081!4d69.240562"],
  ])("%s", (text) => expect(parsePoint(text)).toEqual(p));
  it("refuses a map centre, a place outside the city and plain text", () => {
    expect(parsePoint("https://yandex.uz/maps/?ll=69.240562%2C41.311081&z=17")).toBeNull();
    expect(parsePoint("39.654321, 66.959999")).toBeNull();
    expect(parsePoint("Chilonzor 12")).toBeNull();
  });
  it("reads back what the form shows, round numbers included", () => expect(parsePoint(pointText({ lat: 41.3, lng: 69.2 }))).toEqual({ lat: 41.3, lng: 69.2 }));
  it("usablePin drops the accuracy", () => expect(usablePin({ ...p, accuracy: 10 })).toEqual(p));
});

describe("the claim", () => {
  const claim = buildClaim(order, config);
  it("names the order, never the products", () => {
    expect(claim.items).toEqual([expect.objectContaining({ title: "Buyurtma GV-000123", quantity: 1, weight: 0.9, cost_value: "250000", cost_currency: "UZS", size: { length: 0.3, width: 0.2, height: 0.15 } })]);
    expect(claim.items[0].pickup_point).toBe(claim.route_points[0].point_id);
    expect(claim.items[0].droppof_point).toBe(claim.route_points[1].point_id);
  });
  it("coordinates are longitude first", () => {
    expect(claim.route_points[0].address.coordinates).toEqual([69.25, 41.29]);
    expect(claim.route_points[1].address.coordinates).toEqual([69.2, 41.28]);
  });
  it("carries the address in parts and the customer's note", () => {
    expect(claim.route_points[1]).toMatchObject({
      contact: { name: "Sinov Mijoz", phone: "+998901234567" },
      address: { fullname: "Toshkent, Chilonzor, Bunyodkor, 12", sflat: "45", comment: "Moʻljal: Metro. Domofon ishlamaydi" },
      external_order_id: "GV-000123",
    });
  });
  it("tariff: the bigger one when the parcel does not fit a courier on foot", () => {
    expect(tariffFor(config, 1)).toBe("courier");
    expect(tariffFor(config, 12)).toBe("express");
    expect(tariffFor({ ...config, box: { length: 90, width: 20, height: 20 } }, 1)).toBe("express");
  });
  it("the price check calls check-price's own field names", () => {
    expect(buildPriceCheck(config, { lat: 41.31, lng: 69.27 })).toMatchObject({ items: [{ pickup_point: 1, dropoff_point: 2 }], route_points: [{ id: 1, coordinates: [69.25, 41.29] }, { id: 2, coordinates: [69.27, 41.31] }], requirements: { taxi_class: "courier" } });
  });
});

describe("answers", () => {
  it("reads a priced claim", () => {
    const c = parseClaim({
      id: "741cedf82cd464fa6fa16d87155c636",
      status: "performer_found",
      version: 2,
      pricing: { currency: "UZS", offer: { price: "20000.00", price_with_vat: "22400.00", valid_until: "2026-12-28T10:00:00+00:00" } },
      performer_info: { courier_name: "Ali", car_model: "Cobalt", car_number: "01A111AA" },
      route_points: [{ id: 77, type: "source" }, { id: 78, type: "destination" }],
    });
    expect(c).toMatchObject({ status: "performer_found", version: 2, price: 22400, currency: "UZS", courier: "Ali, Cobalt, 01A111AA", sourcePointId: 77 });
    expect(parseClaim({ id: "x", status: "delivered_finish", version: 1, pricing: { final_price: "25000", offer: { price: "20000" } } })?.price).toBe(25000);
    expect(parseClaim({ code: "not_found" })).toBeNull();
  });
  it("tracking link: https only", () => {
    expect(parseTrackingLink({ route_points: [{ type: "source" }, { type: "destination", sharing_link: "https://dostavka.yandex.ru/route/1" }] })).toBe("https://dostavka.yandex.ru/route/1");
    expect(parseTrackingLink({ route_points: [{ sharing_link: "javascript:alert(1)" }] })).toBeNull();
  });
  it("price and errors", () => {
    expect(parsePrice({ price: "18500.00", currency_rules: { code: "UZS" }, eta: 30 })).toEqual({ price: 18500, currency: "UZS", etaMinutes: 30 });
    expect(yandexErrorText({ message: "x" }, 401).code).toBe("unauthorized");
    expect(yandexErrorText({ code: "some_new", message: "Matn" }, 400)).toEqual({ code: "some_new", text: "Matn" });
    expect(yandexErrorText(null, 502).text).toBe("HTTP 502");
  });
});

describe("statuses", () => {
  it("the order follows forwards only", () => {
    expect(orderStatusFor(yandexStateOf("performer_found")!, "new")).toBeNull();
    expect(orderStatusFor(yandexStateOf("pickuped")!, "new")).toBe("shipped");
    expect(orderStatusFor(yandexStateOf("delivery_arrived")!, "delivered")).toBeNull();
    expect(orderStatusFor(yandexStateOf("delivered")!, "shipped")).toBe("delivered");
    expect(orderStatusFor(yandexStateOf("returned_finish")!, "shipped")).toBeNull();
    expect(orderStatusFor("delivered", "cancelled")).toBeNull();
  });
  it("an unknown status changes nothing", () => expect(yandexStateOf("something_new")).toBeNull());
  it("every name has its Russian", () => expect(YANDEX_STATUS_NAMES.filter((n) => !(n in RU))).toEqual([]));
});

describe("settings", () => {
  it("malformed JSON is the defaults, switched off", () => {
    expect(parseYandexConfig("{")).toEqual(DEFAULT_YANDEX_CONFIG);
    expect(parseYandexConfig(null).enabled).toBe(false);
  });
  it("round-trips and drops nonsense", () => {
    expect(parseYandexConfig(JSON.stringify(config))).toEqual(config);
    expect(parseYandexConfig(JSON.stringify({ ...config, from: "20:00", to: "09:00", maxPrice: -5 }))).toMatchObject({ from: "09:00", to: "18:00", maxPrice: DEFAULT_YANDEX_CONFIG.maxPrice });
  });
  it("lists what is missing", () => {
    expect(missingYandexSettings(config, "token")).toEqual([]);
    expect(missingYandexSettings(DEFAULT_YANDEX_CONFIG, "")).toHaveLength(6);
  });
  it("the agreed price leaves a little room", () => expect(agreedPrice(52_000)).toBe(58_000));
});
