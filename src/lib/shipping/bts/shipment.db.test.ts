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
});
