import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/*
  Octobank payments against a real Postgres (TEST_DATABASE_URL, migrated) and
  a stand-in for OCTO: `fetch` is answered from the `bank` map, keyed by our
  attempt id. No network.
*/
const url = process.env.TEST_DATABASE_URL;
type BankPayment = { uuid: string; status: string; total: number; refunded: number; test: boolean };
const state = vi.hoisted(() => ({ sent: [] as string[], testMode: false, shipped: [] as string[], noticed: [] as string[] }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/integrations/settings", async (original) => ({
  ...(await original<object>()),
  getRuntimeIntegrationSettings: async () => ({
    octo: { enabled: true, testMode: state.testMode, shopId: "4242", secret: "s" },
    fiscal: { shippingMxik: "10112006002000000", shippingPackage: "1209779", vatPercent: 12, tin: "123456789" },
  }),
}));
vi.mock("@/lib/notifications/operator", () => ({ notifyOperator: async (text: string) => (state.sent.push(text), true) }));
vi.mock("@/lib/shipping/bts/server", () => ({ onOrderPaid: async (n: string) => void state.shipped.push(n) }));
vi.mock("@/lib/bot/store", () => ({ announceOrderNotice: async (n: string) => (state.noticed.push(n), true) }));
vi.mock("@/lib/rate-limit-store", () => ({ hitRateLimit: async () => true }));

const bank = new Map<string, BankPayment>();
const calls: { path: string; body: Record<string, unknown> }[] = [];
let down = false;
let refuse: { error: number; errMessage: string } | null = null;
let refundStatus = "succeeded";

function octo(path: string, body: Record<string, unknown>): unknown {
  if (path === "/refund") {
    const p = [...bank.values()].find((x) => x.uuid === body.octo_payment_UUID)!;
    if (refundStatus === "succeeded") p.refunded = Number(body.amount);
    return { error: 0, data: { shop_refund_id: body.shop_refund_id, octo_payment_UUID: p.uuid, status: refundStatus, amount: body.amount } };
  }
  const id = String(body.shop_transaction_id);
  if ("total_sum" in body) {
    if (refuse) return refuse;
    if (bank.has(id)) return { error: 1, errMessage: "duplicate" };
    bank.set(id, { uuid: `uuid-${bank.size + 1}`, status: "created", total: Number(body.total_sum), refunded: 0, test: body.test === true });
  }
  const p = bank.get(id);
  if (!p) return { error: 1, errMessage: "not found" };
  return { error: 0, data: { shop_transaction_id: id, octo_payment_UUID: p.uuid, status: p.status, octo_pay_url: `https://pay2.octo.uz/pay/${p.uuid}`, refunded_sum: p.refunded, total_sum: p.total } };
}

describe.skipIf(!url)("Octobank payments (Postgres)", () => {
  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    await getDb().execute(sql`
      insert into products (id, slug, price, content, mxik_code, package_code)
      values ('octo-p', 'octo-p', 79000, '{"name":{"uz":"Magniy"}}'::jsonb, '02106999028000000', '1500001') on conflict (id) do nothing`);
  });
  // The DB tests share one database, and the catalogue is only seeded into an empty products table.
  afterAll(async () => {
    await sqlRows((sql) => sql`delete from products where id = 'octo-p'`);
  });
  beforeEach(() => {
    Object.assign(state, { sent: [], testMode: false, shipped: [], noticed: [] });
    bank.clear();
    calls.length = 0;
    down = false;
    refuse = null;
    refundStatus = "succeeded";
    vi.stubGlobal("fetch", async (address: string, init: { body: string }) => {
      if (down) throw new Error("ECONNREFUSED");
      const path = new URL(address).pathname;
      const body = JSON.parse(init.body) as Record<string, unknown>;
      calls.push({ path, body });
      return Response.json(octo(path, body));
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  async function sqlRows<T>(query: (sql: typeof import("drizzle-orm").sql) => ReturnType<typeof import("drizzle-orm").sql>): Promise<T[]> {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    return (await getDb().execute(query(sql))) as unknown as T[];
  }
  async function newOrder(provider = "octo"): Promise<string> {
    const [row] = await sqlRows<{ number: string }>((sql) => sql`
      insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment)
      values ('new', 183000, 'pending', '{"name":"Test","phone":"+998901112233"}'::jsonb, '{"region":"tashkentCity","address":"x","method":"courier"}'::jsonb,
        '[{"productId":"octo-p","slug":"octo-p","name":"Магний B6","quantity":2,"unitPrice":79000}]'::jsonb, '{"total":183000,"shipping":25000}'::jsonb, 'ru',
        jsonb_build_object('method', 'online', 'provider', ${provider}::text)) returning number`);
    return row.number;
  }
  const orderOf = async (n: string) => (await sqlRows<{ status: string; payment_status: string }>((sql) => sql`select status, payment_status from orders where number = ${n}`))[0];
  const paymentsOf = async (n: string) => (await import("./store")).paymentsOfOrder(n);
  const age = (n: string, minutes: number) => sqlRows((sql) => sql`
    update payments set create_time = create_time - ${minutes * 60_000}, raw = raw || jsonb_build_object('expiresAt', (raw ->> 'expiresAt')::bigint - ${minutes * 60_000})
    where order_number = ${n}`);
  const only = () => [...bank.values()][0];
  const onlyId = () => [...bank.keys()][0];
  const start = async (n: string, tester = false) => (await import("./octo-server")).startOctoPayment(n, tester);

  it("creates a real payment for the saved total, with a receipt that adds up", async () => {
    const n = await newOrder();
    expect(await start(n)).toEqual({ url: "https://pay2.octo.uz/pay/uuid-1" });
    const { body } = calls[0];
    expect(body).toMatchObject({ octo_shop_id: 4242, test: false, auto_capture: true, total_sum: 183_000, currency: "UZS", language: "ru", description: `govita ${n}` });
    expect(body.basket).toEqual([
      { position_desc: "Magniy B6", count: 2, price: 79_000, spic: "02106999028000000", package_code: "1500001", inn: "123456789", nds: 1 },
      { position_desc: "Yetkazib berish", count: 1, price: 25_000, spic: "10112006002000000", package_code: "1209779", inn: "123456789", nds: 1 },
    ]);
    expect(String(body.return_url)).toMatch(new RegExp(`/api/payments/octo/return/${n}\\.`));
    expect((await orderOf(n)).payment_status).toBe("pending");
  });

  it("keeps one open payment: a second tap and a double tap get the same page", async () => {
    const n = await newOrder();
    const first = await start(n);
    expect(await start(n)).toEqual(first);
    const m = await newOrder();
    const [a, b] = await Promise.all([start(m), start(m)]);
    expect(a).toEqual(b);
    expect(bank.size).toBe(2);
  });

  it("believes the bank, not the callback", async () => {
    const { octoNotified } = await import("./octo-server");
    const n = await newOrder();
    await start(n);
    expect(await octoNotified({ shop_transaction_id: onlyId(), status: "succeeded", total_sum: 183_000 })).toBe(true);
    expect((await orderOf(n)).payment_status).toBe("pending");

    only().status = "succeeded";
    expect(await octoNotified({ shop_transaction_id: onlyId(), status: "created" })).toBe(true);
    expect((await orderOf(n)).payment_status).toBe("paid");
    expect(state.shipped).toEqual([n]);
    expect(state.noticed).toEqual([n]);

    // Repeats and the customer's return change nothing more.
    await octoNotified({ shop_transaction_id: onlyId() });
    await (await import("./octo-server")).settleOctoOrder(n);
    expect(state.sent.filter((s) => s.includes(n))).toHaveLength(1);
    expect(await start(n)).toEqual({ reason: "closed" });
  });

  it("does not take a payment of another sum, and asks OCTO to repeat the callback", async () => {
    const { octoNotified } = await import("./octo-server");
    const n = await newOrder();
    await start(n);
    Object.assign(only(), { status: "succeeded", total: 1000 });
    expect(await octoNotified({ shop_transaction_id: onlyId() })).toBe(false);
    expect((await orderOf(n)).payment_status).toBe("pending");
    expect(state.sent.join()).toContain("mos emas");
    down = true;
    expect(await octoNotified({ shop_transaction_id: onlyId() })).toBe(false);
    expect(await octoNotified({ shop_transaction_id: "GV-999999-aaaaaaaaaa" })).toBe(true);
    expect(await octoNotified("nonsense")).toBe(true);
  });

  it("the worker finds a payment whose callback was lost, and closes an abandoned page", async () => {
    const { runOctoTick } = await import("./octo-server");
    const paid = await newOrder();
    await start(paid);
    only().status = "succeeded";
    const left = await newOrder();
    await start(left);
    await age(paid, 5);
    await age(left, 20);
    await runOctoTick();
    expect((await orderOf(paid)).payment_status).toBe("paid");
    expect((await paymentsOf(left))[0].state).toBe(1);
    await age(left, 25);
    await runOctoTick();
    expect((await paymentsOf(left))[0].state).toBe(-1);
    expect((await orderOf(left)).payment_status).toBe("pending");
  });

  it("a payment made on a page we had already replaced is still found", async () => {
    const { runOctoTick } = await import("./octo-server");
    const n = await newOrder();
    await start(n);
    await age(n, 29.5);
    expect(await start(n)).toEqual({ url: "https://pay2.octo.uz/pay/uuid-2" });
    only().status = "succeeded";
    await age(n, 15);
    await runOctoTick();
    expect((await orderOf(n)).payment_status).toBe("paid");
    // The new page is still open; paying there too is money that came twice.
    expect((await paymentsOf(n)).map((p) => p.state)).toEqual([2, 1]);
    [...bank.values()][1].status = "succeeded";
    await runOctoTick();
    expect((await paymentsOf(n)).map((p) => p.state)).toEqual([2, 2]);
    expect(state.sent.join()).toContain("ikki marta");
  });

  it("records money that came twice, and its refund leaves the order paid", async () => {
    const { syncOctoPayment, refundOctoPayment, octoPaymentView } = await import("./octo-server");
    const n = await newOrder();
    await start(n);
    const { insertPayment, completePayment } = await import("./store");
    const payme = await insertPayment({ provider: "payme", providerTxId: `pm-${n}`, orderNumber: n, amount: 18_300_000, createTime: Date.now() });
    await completePayment(payme.id, Date.now());
    only().status = "succeeded";
    await syncOctoPayment((await paymentsOf(n))[0]);
    expect(state.sent.join()).toContain("ikki marta");
    const row = (await paymentsOf(n))[0];
    expect(octoPaymentView(row)).toMatchObject({ surplus: true, refundable: true });
    expect(await refundOctoPayment(row.id)).toEqual({ ok: true, done: true });
    expect((await paymentsOf(n)).map((p) => p.state)).toEqual([-2, 2]);
    expect((await orderOf(n)).payment_status).toBe("paid");
  });

  it("warns when a cancelled order is paid, and tells the customer nothing untrue", async () => {
    const n = await newOrder();
    await start(n);
    await sqlRows((sql) => sql`update orders set status = 'cancelled' where number = ${n}`);
    only().status = "succeeded";
    await (await import("./octo-server")).settleOctoOrder(n);
    expect(state.sent.join()).toContain("bekor qilingan edi");
    expect(state.noticed).toEqual([]);
    expect((await orderOf(n)).payment_status).toBe("paid");
  });

  it("refunds the whole sum once, and follows a refund the bank is still working on", async () => {
    const { refundOctoPayment, runOctoTick, settleOctoOrder } = await import("./octo-server");
    const n = await newOrder();
    await start(n);
    expect(await refundOctoPayment((await paymentsOf(n))[0].id)).toMatchObject({ ok: false });
    only().status = "succeeded";
    await settleOctoOrder(n);
    const { id } = (await paymentsOf(n))[0];

    refundStatus = "canceled";
    expect(await refundOctoPayment(id)).toMatchObject({ ok: false });
    refundStatus = "pending";
    expect(await refundOctoPayment(id)).toEqual({ ok: true, done: false });
    expect(await refundOctoPayment(id)).toEqual({ ok: true, done: false });
    const refunds = calls.filter((c) => c.path === "/refund");
    expect(refunds.map((c) => String(c.body.shop_refund_id).slice(-3))).toEqual(["-r1", "-r2"]);
    expect(refunds[1].body).toMatchObject({ octo_payment_UUID: "uuid-1", amount: 183_000 });

    only().refunded = 183_000;
    await sqlRows((sql) => sql`update payments set updated_at = now() - interval '6 minutes' where id = ${id}`);
    await runOctoTick();
    expect((await paymentsOf(n))[0].state).toBe(-2);
    expect((await orderOf(n)).payment_status).toBe("refunded");
  });

  it("opens no page without a receipt, on a refusal, or for an order that is not Octobank's", async () => {
    const n = await newOrder();
    await sqlRows((sql) => sql`update orders set items = jsonb_set(items, '{0,productId}', '"nope"') where number = ${n}`);
    expect(await start(n)).toEqual({ reason: "failed" });
    expect(calls).toEqual([]);
    expect(state.sent.join()).toContain("MXIK");

    const m = await newOrder();
    refuse = { error: 403, errMessage: "not contains in system" };
    expect(await start(m)).toEqual({ reason: "failed" });
    expect(state.sent.join()).toContain("bank menejeriga");
    refuse = null;
    expect(await start(m)).toMatchObject({ url: expect.any(String) });

    down = true;
    expect(await start(await newOrder())).toEqual({ reason: "failed" });
    expect(await start(await newOrder("payme"))).toEqual({ reason: "unavailable" });
  });

  it("test mode is for testers only, and a test payment ships nothing", async () => {
    state.testMode = true;
    const n = await newOrder();
    expect(await start(n)).toEqual({ reason: "unavailable" });
    expect(await start(n, true)).toMatchObject({ url: expect.any(String) });
    expect(only().test).toBe(true);
    only().status = "succeeded";
    await (await import("./octo-server")).settleOctoOrder(n);
    expect((await orderOf(n)).payment_status).toBe("paid");
    expect(state.sent.join()).toContain("TEST");
    expect(state.shipped).toEqual([]);
    expect(state.noticed).toEqual([]);
  });
});
