import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_BTS_CONFIG, type BtsConfig } from "./protocol";

/*
  shipOrder's settings check and the worker's retry against a real Postgres
  (TEST_DATABASE_URL, migrated). BTS itself is never called: no network here.
*/
const url = process.env.TEST_DATABASE_URL;
const state = vi.hoisted(() => ({ config: null as unknown, sent: [] as string[] }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/integrations/site-settings", async (original) => ({ ...(await original<object>()), readPublicSettings: async () => ({ "shipping.bts": JSON.stringify(state.config) }), savePublicSettings: async () => {} }));
vi.mock("@/lib/integrations/settings", async (original) => ({ ...(await original<object>()), getRuntimeIntegrationSettings: async () => ({ bts: { login: "govita", password: "x" } }) }));
vi.mock("@/lib/notifications/operator", () => ({ notifyOperator: async (text: string) => (state.sent.push(text), true) }));
vi.mock("@/lib/ops/state", async (original) => ({ ...(await original<object>()), claimOnce: async () => true }));

const sender = { name: "Go Vita", phone: "+998901112233", address: "Ombor 1", cityCode: "0101", branchCode: "" };

async function paidOrder(status: string): Promise<string> {
  const { getDb } = await import("@/lib/db/client");
  const { sql } = await import("drizzle-orm");
  const [row] = (await getDb().execute(sql`
    insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment)
    values (${status}, 98400, 'paid', '{"name":"Test Mijoz","phone":"+998901112233"}'::jsonb,
      '{"region":"samarkand","address":"Samarqand","method":"courier"}'::jsonb,
      '[{"productId":"x","slug":"x","name":"X","quantity":1,"unitPrice":76000}]'::jsonb, '{"total":98400}'::jsonb, 'uz',
      '{"method":"online","provider":"payme"}'::jsonb)
    returning number`)) as unknown as { number: string }[];
  return row.number;
}

describe.skipIf(!url)("BTS shipments (Postgres)", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = url;
  });
  beforeEach(() => {
    state.sent = [];
    state.config = { ...DEFAULT_BTS_CONFIG, enabled: true } satisfies BtsConfig;
  });

  it("a paid order confirmed with an empty sender is marked and the operator told once", async () => {
    const { onOrderStatus, runBtsTick, shipmentOf, shipOrder } = await import("./server");
    const number = await paidOrder("confirmed");
    await onOrderStatus(number, "confirmed");
    const shipment = await shipmentOf(number);
    expect(shipment).toMatchObject({ state: "failed", providerOrderId: null });
    expect(shipment?.lastError).toContain("joʻnatuvchi manzili");
    expect(state.sent.filter((s) => s.includes(number))).toHaveLength(1);

    await onOrderStatus(number, "confirmed");
    await shipOrder(number, { manual: true });
    await runBtsTick();
    expect(state.sent.filter((s) => s.includes(number))).toHaveLength(1);
  });

  it("the worker retries a confirmed order but not one already on its way without BTS", async () => {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    const { runBtsTick, shipmentOf } = await import("./server");
    state.config = { ...DEFAULT_BTS_CONFIG, enabled: true, sender } satisfies BtsConfig;
    vi.stubGlobal("fetch", async () => {
      throw new Error("offline");
    });
    const [confirmed, shipped] = [await paidOrder("confirmed"), await paidOrder("shipped")];
    for (const number of [confirmed, shipped]) {
      await getDb().execute(sql`insert into shipments (order_number, state, attempts, last_error, updated_at) values (${number}, 'failed', 1, 'timeout', now() - interval '1 hour')`);
    }
    await runBtsTick();
    vi.unstubAllGlobals();
    expect((await shipmentOf(confirmed))?.attempts).toBe(2);
    expect((await shipmentOf(shipped))?.attempts).toBe(1);
  });

  it("holds an order whose district BTS does not list, and sends it once the address or the district is set", async () => {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    const { btsCityFor, runBtsTick, shipOrder, shipmentOf } = await import("./server");
    state.config = { ...DEFAULT_BTS_CONFIG, enabled: true, scope: "all", sender } satisfies BtsConfig;
    const orders: { receiver: { city_code: string }; cargo: { postTypes: { name: string; code: string }[] } }[] = [];
    vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
      const path = new URL(String(input)).pathname;
      if (path === "/auth/login") return Response.json({ status: true, data: { access_token: "t" } });
      if (path === "/v1/directory/cities") return Response.json({ status: true, data: { items: [{ code: "9901", name: "Urgut tumani" }, { code: "9902", name: "Samarqand shahri" }] } });
      if (path === "/v1/order/add") {
        orders.push(JSON.parse(String(init?.body)));
        return Response.json({ status: true, data: { orderId: 7_000_000 + Math.floor(Math.random() * 1e6), barcode: "B1", status: { code: 100 }, cost: 20_000 } });
      }
      return Response.json({ status: false }, { status: 404 });
    });
    const setDistrict = (number: string, district: string) =>
      getDb().execute(sql`update orders set delivery = delivery || ${JSON.stringify({ district })}::jsonb, items = ${JSON.stringify([{ productId: "x", slug: "dr-frei-kids-multivitamins-20", name: "Dr. Frei Kids Multivitaminlar 20", quantity: 1, unitPrice: 76000 }])}::jsonb where number = ${number}`);
    const [first, second] = [await paidOrder("confirmed"), await paidOrder("confirmed")];
    await setDistrict(first, "Dushanbe");
    await setDistrict(second, "Dushanbe");

    expect((await btsCityFor({ region: "samarkand", district: "Dushanbe" }))?.city).toBeNull();
    const held = await shipOrder(first);
    expect(held).toMatchObject({ ok: false });
    await runBtsTick();
    expect(orders).toHaveLength(0);
    expect((await shipmentOf(first))?.lastError).toContain("Dushanbe");
    expect(state.sent.filter((s) => s.includes(first))).toHaveLength(1);

    await setDistrict(first, "Urgut tumani");
    expect(await shipOrder(first, { manual: true })).toMatchObject({ ok: true, created: true });
    // A code that is not BTS's is refused like an unknown district; a listed one sends the parcel there.
    expect(await shipOrder(second, { manual: true, cityCode: "0000" })).toMatchObject({ ok: false });
    expect(await shipOrder(second, { manual: true, cityCode: "9902" })).toMatchObject({ ok: true, created: true });
    vi.unstubAllGlobals();
    expect(orders.map((o) => o.receiver.city_code)).toEqual(["9901", "9902"]);
    expect(orders[0].cargo.postTypes[0].name.length).toBeLessThanOrEqual(20);
  });
});
