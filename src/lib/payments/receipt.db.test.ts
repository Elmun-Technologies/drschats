import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/* Fiscal receipts against a real Postgres (TEST_DATABASE_URL, migrated); Click is a stand-in `fetch`. */
const url = process.env.TEST_DATABASE_URL;
const LINK = "https://ofd.soliq.uz/epi?t=EP1&r=2&c=20261229111345&s=3";
const KEY = "payme-key";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/integrations/settings", async (original) => ({
  ...(await original<object>()),
  getRuntimeIntegrationSettings: async () => ({
    payme: { enabled: true, testMode: false, merchantId: "m", account: "order_id", key: KEY, testKey: "" },
    click: { enabled: true, serviceId: "111", merchantId: "1", merchantUserId: "9", secretKey: "s" },
    fiscal: { shippingMxik: "", shippingPackage: "", vatPercent: 12, tin: "123456789" },
  }),
}));
vi.mock("./availability", () => ({ readOnlineProviders: async () => ["payme", "click"] }));

let answer: (address: string) => Response;
const asked: string[] = [];

describe.skipIf(!url)("fiscal receipts (Postgres)", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = url;
  });
  beforeEach(async () => {
    asked.length = 0;
    // Receipts other test files left due would be asked for here too.
    await rows((sql) => sql`update payments set fiscal_status = null where provider = 'click'`);
    vi.stubGlobal("fetch", async (address: string) => (asked.push(address), answer(address)));
  });
  afterEach(() => vi.unstubAllGlobals());

  async function rows<T>(query: (sql: typeof import("drizzle-orm").sql) => ReturnType<typeof import("drizzle-orm").sql>): Promise<T[]> {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    return (await getDb().execute(query(sql))) as unknown as T[];
  }
  async function paid(provider: "payme" | "click", fiscal: string | null): Promise<{ order: string; tx: string }> {
    const [o] = await rows<{ number: string }>((sql) => sql`
      insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment)
      values ('new', 472000, 'paid', '{"name":"Test","phone":"+998901112233"}'::jsonb, '{"method":"courier"}'::jsonb, '[]'::jsonb, '{"total":472000}'::jsonb, 'uz', '{"method":"online"}'::jsonb) returning number`);
    const tx = String(Date.now() + Math.floor(Math.random() * 1e9));
    await rows((sql) => sql`
      insert into payments (provider, provider_tx_id, order_number, amount, state, create_time, perform_time, fiscal_status)
      values (${provider}, ${tx}, ${o.number}, 47200000, 2, ${Date.now()}, ${Date.now()}, ${fiscal})`);
    return { order: o.number, tx };
  }
  const paymentOf = async (order: string) => (await (await import("./store")).paymentsOfOrder(order))[0];

  it("Payme: stores what SetFiscalData brings; a linkless repeat does not erase it", async () => {
    const { paymeEndpoint } = await import("./payme-server");
    const { order, tx } = await paid("payme", null);
    const auth = `Basic ${Buffer.from(`Paycom:${KEY}`).toString("base64")}`;
    const send = (type: string, fiscal_data: object) => paymeEndpoint(JSON.stringify({ id: 1, method: "SetFiscalData", params: { id: tx, type, fiscal_data } }), auth);
    expect(await send("PERFORM", { message: "OFD error" })).toMatchObject({ result: { success: true } });
    expect((await paymentOf(order)).raw).toMatchObject({ receipt: { link: null, message: "OFD error" } });
    await send("PERFORM", { receipt_id: 2, qr_code_url: LINK });
    await send("PERFORM", { message: "late error" });
    await send("CANCEL", { receipt_id: 3, qr_code_url: LINK });
    const row = await paymentOf(order);
    expect(row.raw).toMatchObject({ receipt: { link: LINK, number: "2" }, refundReceipt: { link: LINK, number: "3" } });
    expect(row.state).toBe(2);
  });

  it("Click: asks for an accepted receipt's link, once it has it stops, and asks more rarely while it has not", async () => {
    const { fetchDueClickReceipts } = await import("./click-fiscal-server");
    const { order, tx } = await paid("click", "sent");
    await paid("click", "pending");
    answer = () => Response.json({ error_code: -1 });
    expect(await fetchDueClickReceipts()).toEqual({ found: 0, left: 1 });
    expect(asked).toEqual([`https://api.click.uz/v2/merchant/payment/ofd_data/111/${tx}`]);
    expect(await fetchDueClickReceipts()).toEqual({ found: 0, left: 0 });
    await rows((sql) => sql`update payments set updated_at = now() - interval '11 minutes' where provider_tx_id = ${tx}`);
    answer = () => Response.json({ paymentId: Number(tx), qrCodeURL: LINK });
    expect(await fetchDueClickReceipts()).toEqual({ found: 1, left: 0 });
    expect((await paymentOf(order)).raw).toMatchObject({ receipt: { link: LINK } });
    expect(await fetchDueClickReceipts()).toEqual({ found: 0, left: 0 });
  });
});
