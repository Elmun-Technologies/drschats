import { beforeAll, describe, expect, it, vi } from "vitest";

/*
  The outbox against a real Postgres: the frequency cap and the Telegram
  button. Runs only with TEST_DATABASE_URL pointing at a migrated,
  disposable database; skipped otherwise.
*/
const url = process.env.TEST_DATABASE_URL;

vi.mock("server-only", () => ({}));

// 12:00 in Tashkent: outside the quiet hours.
const NOON = new Date(Date.UTC(2026, 10, 30, 7));

describe.skipIf(!url)("outbox (Postgres)", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = url;
    process.env.SMS_FAKE = "1";
  });

  async function setup() {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    const db = getDb();
    // A disposable database: nothing else may be claimed by these drains.
    await db.execute(sql`update outbound_messages set status = 'skipped', error = 'test-reset' where status in ('pending', 'sending')`);
    const { ensureDefaultFlows } = await import("@/lib/flows/engine");
    await ensureDefaultFlows();
    return { db, sql };
  }

  async function enrollment(db: Awaited<ReturnType<typeof setup>>["db"], sql: Awaited<ReturnType<typeof setup>>["sql"], phone9: string): Promise<number> {
    const [row] = (await db.execute(sql`
      insert into flow_enrollments (flow_id, subject, cycle, context, anchor_at, step, next_at)
      values ('cart-abandoned', ${phone9}, ${`t-${Date.now()}-${Math.random()}`}, '{}'::jsonb, now(), 0, null)
      returning id`)) as unknown as { id: string }[];
    return Number(row.id);
  }

  it("holds a message from another source once the day's cap is used, but lets a flow's own steps and order SMS through", async () => {
    const { db, sql } = await setup();
    const { queueMessage, drainOutbox } = await import("./outbox");
    const { saveFrequencyCap } = await import("./frequency-server");
    await db.execute(sql`insert into admin_users (id, email, password_hash, role) values (990001, 'cap-test@example.com', 'x', 'owner') on conflict (id) do nothing`).catch(() => undefined);
    await saveFrequencyCap({ perDay: 1, perWeek: 3 }, 990001).catch(async () => {
      await db.execute(sql`insert into site_settings (key, value) values ('marketing.frequency', '{"perDay":1,"perWeek":3}') on conflict (key) do update set value = excluded.value`);
    });

    const phone9 = `9${String(Date.now()).slice(-8)}`;
    await db.execute(sql`insert into sms_marketing_consents (phone9, source, consent_text) values (${phone9}, 'test', 'v1') on conflict do nothing`);
    const flowEnrollment = await enrollment(db, sql, phone9);
    const past = new Date(NOON.getTime() - 60_000);
    const key = `cap-${phone9}`;

    const step1 = await queueMessage(db, { channel: "sms", phone9, locale: "uz", text: "Savatingiz kutmoqda", flowId: "cart-abandoned", flowStep: 0, enrollmentId: flowEnrollment, dedupeKey: `${key}-1`, scheduledAt: past });
    const other = await queueMessage(db, { channel: "sms", phone9, locale: "uz", text: "Boshqa taklif", dedupeKey: `${key}-2`, scheduledAt: past });
    const order = await queueMessage(db, { channel: "sms", phone9, locale: "uz", text: "Buyurtma qabul qilindi", kind: "transactional", dedupeKey: `${key}-3`, scheduledAt: past });
    await drainOutbox(NOON);

    const status = async (id: number | null) =>
      ((await db.execute(sql`select status, error from outbound_messages where id = ${id}`)) as unknown as { status: string; error: string | null }[])[0];
    expect((await status(step1)).status).toBe("sent");
    expect(await status(other)).toEqual({ status: "skipped", error: "frequency_cap" });
    expect((await status(order)).status).toBe("sent");

    // The same flow's next step is part of one sequence: it still goes.
    const step2 = await queueMessage(db, { channel: "sms", phone9, locale: "uz", text: "Eslatma", flowId: "cart-abandoned", flowStep: 1, enrollmentId: flowEnrollment, dedupeKey: `${key}-4`, scheduledAt: past });
    await drainOutbox(NOON);
    expect((await status(step2)).status).toBe("sent");

    // Switched off: anything goes.
    await saveFrequencyCap({ perDay: 0, perWeek: 0 }, 990001).catch(() => undefined);
    await db.execute(sql`insert into site_settings (key, value) values ('marketing.frequency', '{"perDay":0,"perWeek":0}') on conflict (key) do update set value = excluded.value`);
    const later = await queueMessage(db, { channel: "sms", phone9, locale: "uz", text: "Yana bir taklif", dedupeKey: `${key}-5`, scheduledAt: past });
    await drainOutbox(NOON);
    expect((await status(later)).status).toBe("sent");
  });

  it("sends marketing to Telegram only after the member's own yes; requested messages still go", async () => {
    const { db, sql } = await setup();
    const { saveClubConfig, getClubConfig } = await import("@/lib/bot/store");
    await saveClubConfig({ ...(await getClubConfig()), enabled: true });
    const chatId = 7_100_000_000 + Math.floor(Math.random() * 1_000_000);
    await db.execute(sql`insert into bot_members (chat_id, locale) values (${chatId}, 'uz') on conflict (chat_id) do update set offers_consent_at = null`);
    await db.execute(sql`insert into site_settings (key, value) values ('marketing.frequency', '{"perDay":0,"perWeek":0}') on conflict (key) do update set value = excluded.value`);
    const { queueMessage, drainOutbox } = await import("./outbox");
    const past = new Date(NOON.getTime() - 60_000);
    const marketing = await queueMessage(db, { channel: "telegram", phone9: null, chatId, locale: "uz", text: "Aksiya bor", dedupeKey: `tg-nc-${chatId}`, scheduledAt: past });
    const asked = await queueMessage(db, { channel: "telegram", phone9: null, chatId, locale: "uz", text: "Siz so'ragan tovar", requested: true, dedupeKey: `tg-req-${chatId}`, scheduledAt: past });
    await drainOutbox(NOON);
    const status = async (id: number | null) =>
      ((await db.execute(sql`select status, error from outbound_messages where id = ${id}`)) as unknown as { status: string; error: string | null }[])[0];
    expect(await status(marketing)).toEqual({ status: "skipped", error: "no_offers_consent" });
    expect((await status(asked)).status).toBe("sent");
  });

  it("puts a Mini App button on a Telegram message when the site is HTTPS", async () => {
    const { db, sql } = await setup();
    const { saveClubConfig, getClubConfig } = await import("@/lib/bot/store");
    await saveClubConfig({ ...(await getClubConfig()), enabled: true });
    const chatId = 7_000_000_000 + Math.floor(Math.random() * 1_000_000);
    // The member said yes to offers in the bot («Aksiya va takliflar» → «Yoqish»).
    await db.execute(sql`insert into bot_members (chat_id, locale, offers_consent_at) values (${chatId}, 'uz', now()) on conflict (chat_id) do update set offers_consent_at = now()`);
    await db.execute(sql`insert into site_settings (key, value) values ('marketing.frequency', '{"perDay":0,"perWeek":0}') on conflict (key) do update set value = excluded.value`);
    const { queueMessage, drainOutbox } = await import("./outbox");
    const id = await queueMessage(db, { channel: "telegram", phone9: null, chatId, locale: "uz", text: "Savatingiz kutmoqda", link: "/cart", dedupeKey: `tg-${chatId}`, scheduledAt: new Date(NOON.getTime() - 60_000) });
    await drainOutbox(NOON);
    const [job] = (await db.execute(sql`
      select j.payload from outbound_messages m join bot_jobs j on j.id = m.bot_job_id where m.id = ${id}`)) as unknown as { payload: { buttons: { text: string; url?: string; web_app?: { url: string } }[][] } }[];
    const button = job.payload.buttons[0][0];
    const { SITE_URL } = await import("@/lib/config/site");
    if (SITE_URL.startsWith("https://")) {
      expect(button.web_app?.url).toMatch(/\/r\/[A-Za-z0-9_-]+$/);
      expect(button.url).toBeUndefined();
    } else {
      expect(button.url).toMatch(/\/r\//);
    }
  });

  it("gives a signed-in browser's visitor the proven phone, so its cart can reach the flow", async () => {
    const { db, sql } = await setup();
    const { recordBatch, newVisitorId } = await import("@/lib/journey/collect");
    const visitorId = newVisitorId();
    const phone9 = `8${String(Date.now()).slice(-8)}`;
    const batch = { sid: "session-test-01", locale: "uz" as const, events: [], cart: { value: 120000, items: [{ slug: "omega-3", name: "Omega-3", quantity: 1, price: 120000 }] } };
    await recordBatch(visitorId, batch, { userAgent: "test", host: "localhost" });
    let [v] = (await db.execute(sql`select phone9, name from visitors where id = ${visitorId}::uuid`)) as unknown as { phone9: string | null; name: string | null }[];
    expect(v.phone9).toBeNull();
    await recordBatch(visitorId, batch, { userAgent: "test", host: "localhost", customer: { phone9, name: "Aziz" } });
    [v] = (await db.execute(sql`select phone9, name from visitors where id = ${visitorId}::uuid`)) as unknown as { phone9: string | null; name: string | null }[];
    expect(v).toEqual({ phone9, name: "Aziz" });
  });
});
