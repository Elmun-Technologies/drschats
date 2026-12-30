import { beforeAll, describe, expect, it, vi } from "vitest";

/* Doctors' QR cards against a real Postgres (TEST_DATABASE_URL, migrated). */
const url = process.env.TEST_DATABASE_URL;
vi.mock("server-only", () => ({}));

describe.skipIf(!url)("doctor cards (Postgres)", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = url;
  });

  it("a card is handed over once; its scans and real orders are the doctor's", async () => {
    const { assignCard, cardOf, listCards, openCard, releaseCard } = await import("./store");
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    await releaseCard(50);
    const code = (await cardOf({ number: 50 }))!.code;
    const before = (await listCards())[49];

    expect(await openCard(code, true)).toEqual({ number: 50 });
    expect(await openCard(code, false)).toEqual({ number: 50 });
    expect(await openCard("zzzzzz2", true)).toBeNull();

    const order = (status: string, paid: string, method: string) =>
      getDb().execute(sql`
        insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment, attribution)
        values (${status}, 100000, ${paid}, '{"name":"T","phone":"+998901112244"}'::jsonb, '{"method":"pickup"}'::jsonb, '[]'::jsonb, '{"total":100000}'::jsonb, 'uz',
          ${JSON.stringify({ method })}::jsonb, ${JSON.stringify({ doctor: code })}::jsonb)`);
    await order("new", "unpaid", "cash");
    await order("confirmed", "paid", "online");
    await order("new", "unpaid", "online");
    await order("cancelled", "unpaid", "cash");
    await order("cancelled", "refunded", "online");

    expect(await assignCard(50, { name: "Dr. A", place: null, phone: null }, "op")).toBe(true);
    expect(await assignCard(50, { name: "Dr. B", place: null, phone: null }, "op")).toBe(false);
    const after = (await listCards())[49];
    expect(after).toMatchObject({ number: 50, name: "Dr. A", scans: before.scans + 1, orders: before.orders + 2, revenue: before.revenue + 200000 });
    await releaseCard(50);
    expect((await listCards())[49].name).toBeNull();
  });
});
