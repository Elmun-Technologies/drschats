import { beforeAll, describe, expect, it } from "vitest";

/* The doctor reports' SQL against a real Postgres (TEST_DATABASE_URL, migrated: DR-001…DR-050 are seeded by 0063). */
const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("doctor reports (Postgres)", () => {
  const WINDOW = { from: "2026-12-01", to: "2026-12-31" };
  const store = () => import("./store");
  async function run(query: (sql: typeof import("drizzle-orm").sql) => ReturnType<typeof import("drizzle-orm").sql>) {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    return getDb().execute(query(sql));
  }
  const item = (slug: string, name: string, quantity: number, unitPrice: number) => ({ productId: slug, slug, name, quantity, unitPrice });
  const order = (at: string, doctor: string | null, via: string | null, items: ReturnType<typeof item>[], status = "new", phone = "+998901112233") =>
    run((sql) => sql`
      insert into orders (status, total, customer, delivery, items, totals, locale, doctor_code, doctor_via, created_at)
      values (${status}, ${items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)}, ${JSON.stringify({ name: "T", phone })}::jsonb,
        '{"method":"courier"}'::jsonb, ${JSON.stringify(items)}::jsonb, '{"total":0}'::jsonb, 'uz', ${doctor}, ${via}, ${at}::timestamptz)`);

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    await run((sql) => sql`delete from doctor_scans where doctor_code in ('DR-041', 'DR-042')`);
    await run((sql) => sql`delete from orders where doctor_code in ('DR-041', 'DR-042') or customer->>'name' = 'T'`);
    // 2026-12-10 23:30 in Tashkent is 18:30 UTC; 2026-12-11 00:30 Tashkent is 19:30 UTC.
    await run((sql) => sql`insert into doctor_scans (doctor_code, device_day, created_at) values
      ('DR-041', 'a', '2026-12-10T18:30:00Z'), ('DR-041', 'b', '2026-12-10T19:30:00Z'), ('DR-042', 'c', '2026-12-10T10:00:00Z'),
      ('DR-041', 'old', '2026-11-20T10:00:00Z')`);
    await order("2026-12-10T10:00:00Z", "DR-041", "qr", [item("picot-trilacta-1-400g", "Picot 1 Trilacta 400 g", 2, 169000)], "delivered");
    await order("2026-12-11T10:00:00Z", "DR-041", "code", [item("picot-ar-1-400g", "Picot AR 1 400 g", 1, 188000), item("vit-d3", "Vitamin D3", 1, 50000)], "new", "+998907770000");
    await order("2026-12-12T10:00:00Z", "DR-042", "phone", [item("picot-trilacta-1-400g", "Picot 1 Trilacta 400 g", 3, 169000)]);
    await order("2026-12-12T11:00:00Z", "DR-042", "qr", [item("picot-trilacta-1-400g", "Picot 1 Trilacta 400 g", 9, 169000)], "cancelled");
    await order("2026-12-13T10:00:00Z", null, null, [item("picot-trilacta-1-400g", "Picot 1 Trilacta 400 g", 1, 169000)]);
    await order("2026-11-05T10:00:00Z", "DR-041", "qr", [item("picot-trilacta-1-400g", "Picot 1 Trilacta 400 g", 1, 169000)]);
    // A family that came by DR-041's QR and allowed analytics: looked at two products, put one in the cart.
    await run((sql) => sql`delete from visitor_events where visitor_id = '00000000-0000-4000-8000-000000000041'`);
    await run((sql) => sql`delete from visitors where id = '00000000-0000-4000-8000-000000000041'`);
    await run((sql) => sql`insert into visitors (id, first_touch, last_touch) values ('00000000-0000-4000-8000-000000000041',
      '{"source":"doctor","medium":"qr","content":"dr-041"}'::jsonb, '{"source":"google"}'::jsonb)`);
    await run((sql) => sql`insert into visitor_events (visitor_id, session_id, type, product_slug, created_at) values
      ('00000000-0000-4000-8000-000000000041', 's', 'view_item', 'picot-pepti-junior-riz-800g', '2026-12-15T10:00:00Z'),
      ('00000000-0000-4000-8000-000000000041', 's', 'view_item', 'picot-ar-1-400g', '2026-12-15T10:01:00Z'),
      ('00000000-0000-4000-8000-000000000041', 's', 'add_to_cart', 'picot-ar-1-400g', '2026-12-15T10:02:00Z'),
      ('00000000-0000-4000-8000-000000000041', 's', 'view_item', 'picot-ar-1-400g', '2026-12-15T10:03:00Z')`);
  });

  it("counts scans, orders, revenue and families per doctor in the window, in Tashkent days", async () => {
    const stats = await (await store()).doctorStats(WINDOW);
    expect(stats.get("DR-041")).toMatchObject({ scans: 2, orders: 2, revenue: 338000 + 238000, deliveredRevenue: 338000, customers: 2 });
    expect(stats.get("DR-042")).toMatchObject({ scans: 1, orders: 1, revenue: 507000, customers: 1 });
    expect(stats.get("DR-043")).toMatchObject({ scans: 0, orders: 0, revenue: 0, lastScanAt: null });
    const nov = await (await store()).doctorStats({ from: "2026-11-01", to: "2026-11-30" });
    expect(nov.get("DR-041")).toMatchObject({ scans: 1, orders: 1 });
  });

  it("gives every day of the window, zero days included, for one doctor or all", async () => {
    const one = await (await store()).doctorDaily(WINDOW, "DR-041");
    expect(one).toHaveLength(31);
    expect(one.find((d) => d.day === "2026-12-10")).toEqual({ day: "2026-12-10", scans: 1, orders: 1, revenue: 338000 });
    expect(one.find((d) => d.day === "2026-12-11")).toEqual({ day: "2026-12-11", scans: 1, orders: 1, revenue: 238000 });
    const all = await (await store()).doctorDaily(WINDOW);
    expect(all.find((d) => d.day === "2026-12-10")?.scans).toBe(2);
    expect(all.find((d) => d.day === "2026-12-12")).toMatchObject({ orders: 1, revenue: 507000 });
    expect(all.find((d) => d.day === "2026-12-13")?.orders).toBe(0);
  });

  it("shows what the families want: looked at, put in the cart, bought", async () => {
    const all = await (await store()).doctorProducts(WINDOW);
    const trilacta = all.find((r) => r.slug === "picot-trilacta-1-400g")!;
    expect(trilacta).toMatchObject({ orders: 2, quantity: 5, revenue: 845000, doctors: 2, topDoctor: "DR-042" });
    const ar = all.find((r) => r.slug === "picot-ar-1-400g")!;
    expect(ar).toMatchObject({ viewers: 1, carts: 1, quantity: 1, topDoctor: "DR-041" });
    expect(all.find((r) => r.slug === "picot-pepti-junior-riz-800g")).toMatchObject({ viewers: 1, carts: 0, quantity: 0 });

    const mine = await (await store()).doctorProducts(WINDOW, "DR-042");
    expect(mine.map((r) => r.slug)).toEqual(["picot-trilacta-1-400g"]);
  });

  it("names each doctor's main product, splits orders by how they came, and formula sales by channel", async () => {
    const s = await store();
    const top = await s.doctorTopProducts(WINDOW);
    expect(top.get("DR-041")).toEqual({ name: "Picot 1 Trilacta 400 g", quantity: 2 });
    expect(top.get("DR-042")).toEqual({ name: "Picot 1 Trilacta 400 g", quantity: 3 });
    const via = await s.doctorViaBreakdown(WINDOW, "DR-041");
    expect(via.sort((a, b) => a.via.localeCompare(b.via))).toEqual([
      { via: "code", orders: 1, revenue: 238000 },
      { via: "qr", orders: 1, revenue: 338000 },
    ]);
    const share = await s.formulaChannelShare(WINDOW);
    expect(share.doctor).toEqual({ orders: 3, revenue: 338000 + 188000 + 507000 });
    expect(share.other.orders).toBeGreaterThanOrEqual(1);
    const orders = await s.doctorOrders("DR-041", WINDOW);
    expect(orders).toHaveLength(2);
    expect(await s.doctorOrders("DR-041")).toHaveLength(3);
  });
});
