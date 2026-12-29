import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/*
  «Toʻlovni eslatish», the board and the column before the order, against a
  real Postgres (TEST_DATABASE_URL, migrated).
*/
const url = process.env.TEST_DATABASE_URL;

vi.mock("server-only", () => ({}));

const DAY = new Date("2027-01-04T07:00:00Z"); // 12:00 in Tashkent
const NIGHT = new Date("2027-01-04T19:00:00Z"); // 00:00 in Tashkent

describe.skipIf(!url)("payment reminder (Postgres)", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = url;
  });
  beforeEach(() => {
    process.env.SMS_FAKE = "1";
  });
  const phones: string[] = [];
  const setup = async () => {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    return { db: getDb(), sql, ...(await import("./payment-reminder")) };
  };
  let seq = 0;
  async function order(over: { method?: string; paid?: string; status?: string; age?: string } = {}) {
    const { db, sql } = await setup();
    const phone9 = `93${String(Date.now()).slice(-5)}${String(++seq).padStart(2, "0")}`;
    phones.push(phone9);
    const [row] = (await db.execute(sql`
      insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment, created_at)
      values (${over.status ?? "new"}, 100000, ${over.paid ?? "pending"}, ${JSON.stringify({ name: "Test", phone: `+998${phone9}` })}::jsonb,
        '{"region":"samarkand","address":"1","method":"courier"}', '[{"productId":"x","slug":"x","name":"X","quantity":1,"unitPrice":100000}]',
        '{"subtotal":100000,"discount":0,"shipping":0,"total":100000}', 'uz', ${JSON.stringify({ method: over.method ?? "online", provider: "payme" })}::jsonb,
        now() - ${over.age ?? "1 hour"}::interval)
      returning id, number`)) as unknown as { id: string; number: string }[];
    return { id: Number(row.id), number: row.number, phone9 };
  }
  const read = async (id: number) => {
    const { db, sql } = await setup();
    return ((await db.execute(sql`select status, payment_reminders as n, payment_reminded_via as via, payment_reminded_at as at from orders where id = ${id}`)) as unknown as { status: string; n: number; via: string | null; at: string | null }[])[0];
  };

  afterAll(async () => {
    if (!url) return;
    const { db, sql } = await setup();
    const { phone9Sql } = await import("@/lib/db/phone");
    const list = sql.join(phones.map((p) => sql`${p}`), sql`, `);
    await db.execute(sql`delete from outbound_messages where phone9 in (${list})`);
    await db.execute(sql`delete from visitors where phone9 in (${list})`);
    await db.execute(sql`delete from bot_jobs where chat_id in (select chat_id from telegram_links where ${phone9Sql("phone")} in (${list}))`);
    await db.execute(sql`delete from telegram_links where ${phone9Sql("phone")} in (${list})`);
    await db.execute(sql`delete from bot_order_events where order_id in (select id from orders where ${phone9Sql(sql`customer->>'phone'`)} in (${list}))`);
    await db.execute(sql`delete from orders where ${phone9Sql(sql`customer->>'phone'`)} in (${list})`);
  });

  it("sends one SMS with the phone and the pay link when the customer is not in the bot, and holds the next", async () => {
    const { db, sql, remindPayment } = await setup();
    const o = await order();
    const results = await Promise.all([remindPayment(o.number, DAY), remindPayment(o.number, DAY)]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    const rows = (await db.execute(sql`select text, link, kind, scheduled_at from outbound_messages where phone9 = ${o.phone9}`)) as unknown as { text: string; link: string; kind: string }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].kind).toBe("transactional");
    expect(rows[0].text).toContain(o.number);
    expect(rows[0].text).toContain("+998 71 200 70 80");
    expect(rows[0].link).toContain(`/uz/track/${o.number}.`);
    expect(await remindPayment(o.number, new Date(DAY.getTime() + 3_600_000))).toEqual({ ok: false, reason: "wait" });
    expect(await read(o.id)).toMatchObject({ n: 1, via: "sms" });
  });

  it("prefers Telegram, and falls back to SMS when the bot could not deliver", async () => {
    const { db, sql, remindPayment, reminderDeliveries } = await setup();
    const o = await order();
    const chat = 880000000 + (Date.now() % 1_000_000);
    await db.execute(sql`insert into telegram_links (chat_id, phone, name) values (${chat}, ${`998${o.phone9}`}, 'T')`);
    expect(await remindPayment(o.number, DAY)).toMatchObject({ ok: true, via: "telegram" });
    await db.execute(sql`update bot_jobs set status = 'failed' where chat_id = ${chat}`);
    const row = { id: o.id, number: o.number, paymentReminders: 1, paymentRemindedVia: "telegram" as const };
    expect((await reminderDeliveries([row])).get(o.id)).toBe("failed");
    expect(await remindPayment(o.number, new Date(DAY.getTime() + 60_000))).toMatchObject({ ok: true, via: "sms" });
  });

  it("tells a customer outside the bot by SMS that the money has come, once and only when order SMS are on", async () => {
    const { db, sql } = await setup();
    const { notifyCustomerOfPayment } = await import("@/lib/sms/transactional-server");
    const texts = async (phone9: string) => ((await db.execute(sql`select text from outbound_messages where phone9 = ${phone9}`)) as unknown as { text: string }[]).map((r) => r.text);
    const o = await order({ paid: "paid" });
    await db.execute(sql`delete from site_settings where key = 'sms.transactional'`);
    await notifyCustomerOfPayment(o.number, "Payme");
    expect(await texts(o.phone9)).toEqual([]);
    await db.execute(sql`insert into site_settings (key, value) values ('sms.transactional', '{"orderPlaced":true,"statusChanged":true}')`);
    await notifyCustomerOfPayment(o.number, "Payme");
    await notifyCustomerOfPayment(o.number, "Payme");
    expect(await texts(o.phone9)).toEqual([expect.stringContaining("toʻlov qabul qilindi")]);
    await db.execute(sql`delete from site_settings where key = 'sms.transactional'`);
  });

  it("counts nothing when nobody could be written to", async () => {
    const { remindPayment } = await setup();
    delete process.env.SMS_FAKE;
    const o = await order();
    expect(await remindPayment(o.number, DAY)).toEqual({ ok: false, reason: "no_channel" });
    expect(await read(o.id)).toMatchObject({ n: 0, via: null, at: null });
  });

  it("does not wake anybody at night, and leaves paid and cash orders alone", async () => {
    const { remindPayment } = await setup();
    const late = await remindPayment((await order()).number, NIGHT);
    expect(late).toMatchObject({ ok: true, at: new Date("2027-01-05T04:00:00Z") });
    expect(await remindPayment((await order({ paid: "paid" })).number, DAY)).toEqual({ ok: false, reason: "not_needed" });
    expect(await remindPayment((await order({ method: "cod", paid: "unpaid" })).number, DAY)).toEqual({ ok: false, reason: "not_needed" });
  });

  it("gives a reminded customer time before the unpaid order is cancelled", async () => {
    const { remindPayment } = await setup();
    const { releaseUnpaidOrders } = await import("./release");
    const reminded = await order({ age: "30 hours" });
    const forgotten = await order({ age: "30 hours" });
    await remindPayment(reminded.number);
    await releaseUnpaidOrders();
    expect((await read(reminded.id)).status).toBe("new");
    expect((await read(forgotten.id)).status).toBe("cancelled");
  });

  it("puts orders in their columns and a left cart before them", async () => {
    const { db, sql } = await setup();
    const { orderBoard } = await import("@/lib/admin/order-board");
    const { warmLeads, remindCart } = await import("@/lib/admin/warm-leads");
    const debt = await order();
    const cash = await order({ method: "cod", paid: "unpaid" });
    const board = await orderBoard();
    const stageOf = (number: string) => board.columns.find((c) => c.rows.some((r) => r.number === number))?.stage;
    expect(stageOf(debt.number)).toBe("unpaid");
    expect(stageOf(cash.number)).toBe("new");

    const phone9 = `94${String(Date.now()).slice(-7)}`;
    phones.push(phone9);
    await db.execute(sql`insert into visitors (id, phone9, name, cart_value, cart_items, cart_at) values (gen_random_uuid(), ${phone9}, 'Savat', 50000, '[{"slug":"x","name":"X","quantity":1,"price":50000}]', now())`);
    expect((await warmLeads()).find((l) => l.phone9 === phone9)).toMatchObject({ kind: "cart", value: 50000, reminded: false });
    // Advertising by law: without the customer's consent the button only says to call.
    expect(await remindCart(phone9)).toEqual({ ok: false, reason: "unreachable" });
    await db.execute(sql`insert into sms_marketing_consents (phone9, source, consent_text) values (${phone9}, 'test', 'v1')`);
    expect(await remindCart(phone9)).toEqual({ ok: true, via: "sms" });
    expect(await remindCart(phone9)).toEqual({ ok: false, reason: "already" });
    expect((await warmLeads()).find((l) => l.phone9 === phone9)?.reminded).toBe(true);
    await db.execute(sql`delete from sms_marketing_consents where phone9 = ${phone9}`);
  });
});
