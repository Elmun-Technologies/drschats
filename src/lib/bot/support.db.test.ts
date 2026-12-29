import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/* The bot's support chat against a real Postgres (TEST_DATABASE_URL, migrated); the operator's group is a stand-in. */
const url = process.env.TEST_DATABASE_URL;
const pings: string[] = [];

vi.mock("server-only", () => ({}));
vi.mock("@/lib/notifications/operator", () => ({
  notifyOperator: async (text: string) => (pings.push(text), true),
  isOperatorChannelConfigured: async () => true,
}));

const MIN = 60_000;
/* 12:00 in Tashkent: reminders do not run at night. */
const NOON = new Date(`${new Date().toISOString().slice(0, 10)}T07:00:00Z`);
const at = (minutes: number) => new Date(NOON.getTime() + minutes * MIN);

describe.skipIf(!url)("support chat (Postgres)", () => {
  let chat = 0;
  beforeAll(() => {
    process.env.DATABASE_URL = url;
    process.env.MESSAGE_LINK_SECRET = "test-secret-test-secret-test-secret-1";
  });
  beforeEach(() => {
    pings.length = 0;
    chat = 8_000_000_000 + Math.floor(Math.random() * 900_000_000);
  });

  async function rows<T>(query: (sql: typeof import("drizzle-orm").sql) => ReturnType<typeof import("drizzle-orm").sql>): Promise<T[]> {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    return (await getDb().execute(query(sql))) as unknown as T[];
  }
  const say = async (text: string, minutes = 0, extra: object = {}) => (await import("./support")).receiveMessage(chat, { kind: "text", text, ...extra }, at(minutes));
  const ticketId = async () => Number((await rows<{ id: string }>((sql) => sql`select id from bot_tickets where chat_id = ${chat} order by id desc limit 1`))[0].id);
  const thread = async () => (await (await import("./support")).threadOf(await ticketId()))!;
  const order = (status: string, paid = "unpaid", method = "cod") =>
    rows<{ number: string }>((sql) => sql`
      insert into orders (status, total, payment_status, customer, delivery, items, totals, locale, payment, telegram_chat_id)
      values (${status}, 100000, ${paid}, '{"name":"Test","phone":"+998901112233"}'::jsonb, '{"method":"courier"}'::jsonb, '[]'::jsonb, '{"total":100000}'::jsonb, 'uz', ${JSON.stringify({ method })}::jsonb, ${chat}) returning number`);

  it("keeps every message of a burst in one conversation and pings the group once", async () => {
    expect(await say("Assalomu alaykum")).toMatchObject({ type: "message", text: expect.stringContaining("оператора") });
    expect(await say("bir savolim bor edi", 0.1)).toEqual({ type: "none" });
    await (await import("./support")).receiveMessage(chat, { kind: "photo", file: { id: "AgACAgIAAxk" }, messageId: 9 }, at(0.2));
    // Telegram repeats an update after a restart.
    await (await import("./support")).receiveMessage(chat, { kind: "photo", file: { id: "AgACAgIAAxk" }, messageId: 9 }, at(0.3));
    const t = await thread();
    expect(t.messages.map((r) => [r.m.direction, r.m.kind])).toEqual([["in", "text"], ["in", "text"], ["in", "photo"]]);
    expect(t.state).toBe("open");
    expect(pings).toHaveLength(1);
  });

  it("answers «qachon» from the order, once, and still leaves it to the operator", async () => {
    const [{ number }] = await order("confirmed");
    const reply = await say("buyurtmam qachon keladi");
    expect(reply).toMatchObject({ type: "message", text: expect.stringContaining(number) });
    expect(JSON.stringify(reply)).toContain("/track/");
    expect(await say("nega hali kelmadi buyurtma", 1)).toEqual({ type: "none" });
    expect((await thread()).state).toBe("open");
    expect(pings).toHaveLength(1);
  });

  it("says an unpaid order waits for the money", async () => {
    await order("new", "unpaid", "online");
    expect(await say("zakazim qachon chiqadi")).toMatchObject({ text: expect.stringContaining("Оплата ещё не поступила") });
  });

  it("asks for the phone when the order cannot be found", async () => {
    expect((await say("buyurtmam qayerda")).type).toBe("contact");
    expect(pings).toHaveLength(1);
  });

  it("a product name is a search — but in a live conversation the operator sees it too", async () => {
    expect(await say("kalsiy")).toEqual({ type: "search" });
    expect(await rows((sql) => sql`select 1 from bot_tickets where chat_id = ${chat}`)).toHaveLength(0);
    await say("qaysi vitamin menga toʻgʻri keladi, maslahat bering");
    expect(await say("kalsiy", 1)).toEqual({ type: "search" });
    expect((await thread()).messages).toHaveLength(2);
  });

  it("an answer goes out once; «rahmat» does not reopen, a new question does", async () => {
    const { replyToChat, listThreads } = await import("./support");
    await say("savol bor");
    await replyToChat(chat, "Javob 1 < 2", "k-" + chat, "Operator", at(1));
    await replyToChat(chat, "Javob 1 < 2", "k-" + chat, "Operator", at(1));
    const jobs = await rows<{ payload: { text: string } }>((sql) => sql`select payload from bot_jobs where chat_id = ${chat}`);
    expect(jobs).toHaveLength(1);
    expect(jobs[0].payload.text).toContain("1 &lt; 2");
    expect((await thread()).state).toBe("answered");
    expect(await say("Rahmat!", 2)).toEqual({ type: "none" });
    expect((await thread()).state).toBe("answered");
    await say("yana bir savol", 3);
    expect((await thread()).state).toBe("open");
    await replyToChat(chat, "Ikkinchi javob", "k2-" + chat, "Operator", at(4));
    expect((await thread()).messages.map((r) => r.m.direction)).toEqual(["in", "out", "in", "in", "out"]);
    expect((await listThreads("open", 1000)).some((r) => r.chatId === chat)).toBe(false);
  });

  it("reminds the group once about a question nobody answered, not at night", async () => {
    const { remindUnanswered } = await import("./support");
    await rows((sql) => sql`update bot_tickets set status = 'closed'`);
    await say("javob bering");
    pings.length = 0;
    expect(await remindUnanswered(at(20))).toBe(0);
    expect(await remindUnanswered(at(11 * 60))).toBe(0);
    expect(await remindUnanswered(at(31))).toBe(1);
    expect(await remindUnanswered(at(40))).toBe(0);
    expect(pings).toHaveLength(1);
  });

  it("erasing a customer erases what they wrote", async () => {
    const phone9 = String(chat).slice(-9);
    await rows((sql) => sql`insert into telegram_links (chat_id, phone, name) values (${chat}, ${"998" + phone9}, 'Test')`);
    await say("shaxsiy gap");
    expect(await (await import("@/lib/admin/anonymise")).anonymiseCustomer(phone9)).toMatchObject({ support: 1, telegram: 1 });
    expect(await rows((sql) => sql`select 1 from bot_messages where chat_id = ${chat}`)).toHaveLength(0);
  });
});
