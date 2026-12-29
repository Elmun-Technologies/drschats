import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_YANDEX_CONFIG, type YandexConfig } from "./protocol";

/*
  The whole road of one order against a real Postgres (TEST_DATABASE_URL,
  migrated) and a Yandex that lives in this file.
*/
const url = process.env.TEST_DATABASE_URL;
const state = vi.hoisted(() => ({ config: null as unknown, sent: [] as string[], moved: [] as string[] }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/integrations/site-settings", async (original) => ({ ...(await original<object>()), readPublicSettings: async () => ({ "shipping.yandex": JSON.stringify(state.config) }) }));
vi.mock("@/lib/integrations/settings", async (original) => ({ ...(await original<object>()), getRuntimeIntegrationSettings: async () => ({ yandexDelivery: { token: "t" }, bts: { login: "", password: "" } }) }));
vi.mock("@/lib/notifications/operator", () => ({ notifyOperator: async (text: string) => (state.sent.push(text), true) }));
vi.mock("@/lib/sms/transactional-server", () => ({ notifyCustomerOfOrder: async (number: string, to: string) => void state.moved.push(`${number}:${to}`) }));

const config: YandexConfig = {
  ...DEFAULT_YANDEX_CONFIG,
  enabled: true,
  from: "00:00",
  to: "23:59",
  sunday: true,
  sender: { name: "Ombor", phone: "+998901112233", email: "o@example.com", address: "Sinov 1", point: { lat: 41.29, lng: 69.25 }, comment: "" },
};
const PIN = { lat: 41.28, lng: 69.2 };

/** Yandex as the site sees it: claims by request_id, a price, and a status the test moves. */
class FakeYandex {
  claims = new Map<string, { id: string; status: string; version: number }>();
  calls: string[] = [];
  price = "20000.00";
  cancelState = "free";
  onAccept: (() => Promise<void>) | null = null;
  failCreate = 0;
  dropAcceptAnswer = false;

  handle = async (input: string | URL | Request): Promise<Response> => {
    const u = new URL(String(input));
    const path = u.pathname.replace("/b2b/cargo/integration/v2/", "");
    this.calls.push(path);
    const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
    if (path === "claims/create") {
      const key = u.searchParams.get("request_id")!;
      if (!this.claims.has(key)) this.claims.set(key, { id: `claim-${key}`, status: "estimating", version: 1 });
      if (this.failCreate-- > 0) throw new Error("timeout");
      return json(this.view(this.claims.get(key)!));
    }
    const claim = [...this.claims.values()].find((c) => c.id === u.searchParams.get("claim_id"));
    if (!claim) return json({ code: "not_found", message: "Claim not found" }, 404);
    if (path === "claims/info") {
      if (claim.status === "estimating") claim.status = "ready_for_approval";
      return json(this.view(claim));
    }
    if (path === "claims/accept") {
      if (claim.status !== "ready_for_approval") return json({ code: "inappropriate_status" }, 409);
      claim.status = "performer_lookup";
      await this.onAccept?.();
      if (this.dropAcceptAnswer) {
        this.dropAcceptAnswer = false;
        throw new Error("timeout");
      }
      return json({ id: claim.id, status: "accepted", version: 1 });
    }
    if (path === "claims/cancel-info") return json({ cancel_state: this.cancelState, price_with_vat: "9000" });
    if (path === "claims/cancel") {
      claim.status = "cancelled";
      return json({ id: claim.id, status: "cancelled", version: 1 });
    }
    if (path === "claims/tracking-links") return json({ route_points: [{ type: "destination", sharing_link: "https://example.com/route" }] });
    return json({}, 404);
  };

  view(c: { id: string; status: string; version: number }) {
    const found = !["estimating", "ready_for_approval", "performer_lookup"].includes(c.status);
    return { ...c, pricing: { currency: "UZS", offer: { price_with_vat: this.price } }, route_points: [{ id: 5, type: "source" }], ...(found ? { performer_info: { courier_name: "Ali", car_number: "01A111AA" } } : {}) };
  }
  only() {
    return [...this.claims.values()][0];
  }
}

const numbers: string[] = [];

describe.skipIf(!url)("Yandex Delivery (Postgres)", () => {
  let yandex: FakeYandex;
  const db = async () => ({ getDb: (await import("@/lib/db/client")).getDb, sql: (await import("drizzle-orm")).sql });

  async function newOrder(over: { status?: string; paid?: boolean; region?: string; pin?: boolean } = {}): Promise<string> {
    const { getDb, sql } = await db();
    const { status = "new", paid = true, region = "tashkentCity", pin = true } = over;
    const delivery = { region, address: "Chilonzor, 1", method: "courier", ...(pin ? { location: PIN } : {}) };
    const [row] = (await getDb().execute(sql`
      insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment)
      values (${status}, 98400, ${paid ? "paid" : "unpaid"}, '{"name":"Sinov","phone":"+998901112233"}'::jsonb, ${JSON.stringify(delivery)}::jsonb,
        '[{"productId":"x","slug":"x","name":"X","quantity":1,"unitPrice":98400}]'::jsonb, '{"total":98400}'::jsonb, 'uz',
        ${JSON.stringify(paid ? { method: "online", provider: "payme" } : { method: "cod" })}::jsonb)
      returning number`)) as unknown as { number: string }[];
    numbers.push(row.number);
    return row.number;
  }
  const statusOf = async (number: string) => {
    const { getDb, sql } = await db();
    return ((await getDb().execute(sql`select status from orders where number = ${number}`)) as unknown as { status: string }[])[0].status;
  };
  const told = (number: string) => state.sent.filter((s) => s.includes(`#${number}`));

  beforeAll(() => {
    process.env.DATABASE_URL = url;
  });
  beforeEach(async () => {
    state.sent = [];
    state.moved = [];
    state.config = config;
    yandex = new FakeYandex();
    vi.stubGlobal("fetch", yandex.handle);
    // The few seconds the price takes, without the wait.
    const real = globalThis.setTimeout;
    vi.stubGlobal("setTimeout", (run: () => void, ms?: number) => real(run, ms === 1_500 ? 0 : ms));
  });
  afterEach(async () => {
    vi.unstubAllGlobals();
    const { getDb, sql } = await db();
    for (const n of numbers.splice(0)) {
      await getDb().execute(sql`delete from yandex_deliveries where order_number = ${n}`);
      await getDb().execute(sql`delete from shipments where order_number = ${n}`);
      await getDb().execute(sql`delete from bot_order_events where order_id in (select id from orders where number = ${n})`);
      await getDb().execute(sql`delete from orders where number = ${n}`);
    }
  });
  afterAll(() => vi.restoreAllMocks());

  it("paid → courier called → picked up → delivered, each message once", async () => {
    const { onOrderPaid, onOrderStatus, runYandexTick, yandexDeliveryOf } = await import("./server");
    const n = await newOrder();
    await onOrderPaid(n);
    // The payment callback only writes the row.
    expect(yandex.calls).toEqual([]);
    await onOrderPaid(n);
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "active", price: 20000, claimStatus: "accepted" });
    expect(told(n)).toHaveLength(1);
    expect(await statusOf(n)).toBe("new");

    await onOrderStatus(n, "confirmed");
    yandex.only().status = "performer_found";
    await runYandexTick();
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ courier: "Ali, 01A111AA", trackingUrl: "https://example.com/route" });
    expect(told(n)).toHaveLength(2);

    yandex.only().status = "pickuped";
    await runYandexTick();
    expect(await statusOf(n)).toBe("shipped");
    yandex.only().status = "delivered_finish";
    await runYandexTick();
    await runYandexTick();
    expect(await statusOf(n)).toBe("delivered");
    expect(state.moved).toEqual([`${n}:shipped`, `${n}:delivered`]);
    expect(yandex.claims.size).toBe(1);
    expect(yandex.calls.filter((c) => c === "claims/accept")).toHaveLength(1);
  });

  it("a regional or cash order is left alone; the operator can send the cash one", async () => {
    const { onOrderPaid, onOrderStatus, sendToYandex, yandexDeliveryOf } = await import("./server");
    const [region, cash] = [await newOrder({ region: "samarkand" }), await newOrder({ paid: false })];
    await onOrderPaid(region);
    await onOrderStatus(cash, "confirmed");
    expect(await yandexDeliveryOf(region)).toBeNull();
    expect(await yandexDeliveryOf(cash)).toBeNull();
    expect(await sendToYandex(cash)).toMatchObject({ ok: true, delivery: { state: "active", manual: true } });
  });

  it("without a pin the operator is told once, and the button sends it after the point is set", async () => {
    const { onOrderPaid, onOrderStatus, runYandexTick, sendToYandex, yandexDeliveryOf } = await import("./server");
    const { getDb, sql } = await db();
    const n = await newOrder({ pin: false });
    await onOrderPaid(n);
    await onOrderStatus(n, "confirmed");
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "hold" });
    expect(told(n)).toHaveLength(1);
    expect(yandex.calls).toEqual([]);
    await getDb().execute(sql`update orders set delivery = jsonb_set(delivery, '{location}', ${JSON.stringify(PIN)}::jsonb) where number = ${n}`);
    expect(await sendToYandex(n)).toMatchObject({ ok: true });
  });

  it("over the limit nobody is called until the operator agrees", async () => {
    const { onOrderPaid, runYandexTick, sendToYandex, yandexDeliveryOf } = await import("./server");
    yandex.price = "55000.00";
    const n = await newOrder();
    await onOrderPaid(n);
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "hold", price: 55000 });
    expect(yandex.calls).not.toContain("claims/accept");
    expect(await sendToYandex(n)).toMatchObject({ ok: false });
    expect(await sendToYandex(n, { maxPrice: 61_000 })).toMatchObject({ ok: true, delivery: { state: "active", price: 55000 } });
  });

  it("at night the order waits for the morning", async () => {
    const { onOrderPaid, runYandexTick, yandexDeliveryOf } = await import("./server");
    // A one-minute window in the other half of the Tashkent day, so it is never now.
    const morning = new Date(Date.now() + 5 * 3600_000).getUTCHours() < 12;
    state.config = { ...config, ...(morning ? { from: "23:58", to: "23:59" } : { from: "00:00", to: "00:01" }) };
    const n = await newOrder();
    await onOrderPaid(n);
    await runYandexTick();
    const row = await yandexDeliveryOf(n);
    expect(row?.state).toBe("waiting");
    expect(row!.sendAfter!.getTime()).toBeGreaterThan(Date.now());
    expect(yandex.calls).toEqual([]);
  });

  it("a create that timed out is repeated with the same request and makes one claim", async () => {
    const { onOrderPaid, runYandexTick, yandexDeliveryOf } = await import("./server");
    const { getDb, sql } = await db();
    yandex.failCreate = 1;
    const n = await newOrder();
    await onOrderPaid(n);
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "waiting", attempts: 1 });
    await getDb().execute(sql`update yandex_deliveries set send_after = now() where order_number = ${n}`);
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "active" });
    expect(yandex.claims.size).toBe(1);
  });

  it("an accept whose answer was lost is found out from the claim", async () => {
    const { onOrderPaid, runYandexTick, yandexDeliveryOf } = await import("./server");
    yandex.dropAcceptAnswer = true;
    const n = await newOrder();
    await onOrderPaid(n);
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "active" });
    expect(told(n)).toHaveLength(1);
    expect(yandex.calls.filter((c) => c === "claims/accept")).toHaveLength(1);
  });

  it("a cancelled order stops the courier while that is free, and says so when it is not", async () => {
    const { onOrderPaid, onOrderStatus, runYandexTick, yandexDeliveryOf } = await import("./server");
    const n = await newOrder();
    await onOrderPaid(n);
    await runYandexTick();
    yandex.cancelState = "paid";
    await onOrderStatus(n, "cancelled");
    expect(yandex.only().status).toBe("performer_lookup");
    expect(told(n).at(-1)).toContain("pullik");
    yandex.cancelState = "free";
    await onOrderStatus(n, "cancelled");
    expect(yandex.only().status).toBe("cancelled");
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "cancelled" });
  });

  it("cancelled in the very moment the price is accepted: the courier is called off", async () => {
    const { cancelYandexDelivery, onOrderPaid, runYandexTick, yandexDeliveryOf } = await import("./server");
    const { getDb, sql } = await db();
    const n = await newOrder();
    await onOrderPaid(n);
    yandex.onAccept = async () => {
      yandex.onAccept = null;
      // The row is taken away while Yandex is answering.
      await getDb().execute(sql`update yandex_deliveries set state = 'cancelled', request_id = 'other' where order_number = ${n}`);
    };
    await runYandexTick();
    expect(yandex.only().status).toBe("cancelled");
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "cancelled" });
    expect((await cancelYandexDelivery(n)).ok).toBe(true);
  });

  it("no courier found: the operator is told and can call again", async () => {
    const { onOrderPaid, runYandexTick, sendToYandex, yandexDeliveryOf } = await import("./server");
    const n = await newOrder();
    await onOrderPaid(n);
    await runYandexTick();
    yandex.only().status = "performer_not_found";
    await runYandexTick();
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toMatchObject({ state: "failed" });
    expect(told(n)).toHaveLength(2);
    expect(await sendToYandex(n)).toMatchObject({ ok: true });
    expect(yandex.claims.size).toBe(2);
  });

  it("one order, one carrier", async () => {
    const { onOrderPaid, runYandexTick, sendToYandex, yandexDeliveryOf } = await import("./server");
    const { carrierOf } = await import("@/lib/shipping/carrier");
    const { getDb, sql } = await db();
    const n = await newOrder();
    await getDb().execute(sql`insert into shipments (order_number, state, provider_order_id) values (${n}, 'created', ${Date.now()})`);
    await onOrderPaid(n);
    await runYandexTick();
    expect(await yandexDeliveryOf(n)).toBeNull();
    expect(await sendToYandex(n)).toMatchObject({ ok: false });
    expect(await carrierOf(n)).toBe("bts");
  });
});
