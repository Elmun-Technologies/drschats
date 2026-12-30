import "server-only";

import { and, desc, eq, gt, inArray, ne, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { botJobs, botMessages, botTickets, orders, type BotJobPayload, type ChatKind } from "@/lib/db/schema";
import { SITE_URL } from "@/lib/config/site";
import { orderTrackToken } from "@/lib/messaging/tokens";
import { tashkentHour } from "@/lib/messaging/quiet-hours";
import { isOperatorChannelConfigured, notifyOperator } from "@/lib/notifications/operator";
import { orderStage } from "@/lib/orders/stage";
import { closingMessage, orderAnswerMessage, receivedMessage, sharePhoneMessage, ticketReplyMessage } from "./messages";
import { botCatalog, botLocale } from "./shop";
import { customerOrders, enqueue, getClubConfig, linkOf, memberLocale, startMember } from "./store";
import { isClosing, isOrderQuestion } from "./support-intent";

/*
  Support in the club bot: one conversation per chat. A bot_tickets row is the
  open question (waiting → answered → closed), bot_messages is everything that
  was said. Every message is kept — also the second one in a row, a photo, a
  voice message — because a customer who was told «operatorda» and was not
  heard is worse than one who was told nothing.

  The bot answers «where is my order» itself, from the order's own status, and
  the question still waits for a person: an automatic answer never closes it.
*/

type Locale = "uz" | "ru";
type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

export interface IncomingMessage {
  kind: ChatKind;
  /** Text or caption; «lat,lon» for a location. */
  text?: string;
  file?: { id: string; name?: string; mime?: string; size?: number };
  messageId?: number;
  direct?: boolean;
}

/** What the bot does next. `search`: show the catalogue results for the text; `contact`: with the «share my number» button. */
export type BotReply =
  | { type: "none" }
  | { type: "search" }
  | { type: "contact"; text: string }
  | ({ type: "message" } & BotJobPayload);

/** A conversation this fresh is still going on: what the customer types is for the person they talk to. */
const ACTIVE_MS = 24 * 3_600_000;
/** The operator's group and the customer's «xabaringiz operatorda» — at most this often per chat. */
const NOTIFY_EVERY_MS = 10 * 60_000;
/** The bot does not repeat its own answer, nor talk over a person who just wrote. */
const AUTO_EVERY_MS = 30 * 60_000;
export const REMIND_AFTER_MIN = 30;
/** A delivered order still answers «kelmadi-ku» this long. */
const DELIVERED_MS = 3 * 24 * 3_600_000;

const KIND_LABEL: Record<Exclude<ChatKind, "text">, [icon: string, label: string]> = {
  photo: ["🖼", "Rasm"],
  voice: ["🎤", "Ovozli xabar"],
  audio: ["🎵", "Audio"],
  video: ["🎬", "Video"],
  document: ["📎", "Fayl"],
  location: ["📍", "Joylashuv"],
};

/** One line that stands for a message in the group (Uzbek) and in the panel (`translate`: the operator's language). */
export function messagePreview(m: { kind: ChatKind; text?: string | null }, translate: (uz: string) => string = (uz) => uz): string {
  if (m.kind === "text") return m.text ?? "";
  const [icon, label] = KIND_LABEL[m.kind];
  const name = `${icon} ${translate(label)}`;
  return m.text && m.kind !== "location" ? `${name}: ${m.text}` : name;
}

export const threadUrl = (ticketId: number) => `${SITE_URL}/admin/bot/tickets/${ticketId}`;

/** Orders the question can be about: those still on their way, else one delivered in the last days. */
async function ordersInQuestion(chatId: number, phone: string | null, now: Date) {
  const rows = await getDb()
    .select()
    .from(orders)
    .where(and(customerOrders(chatId, phone), ne(orders.status, "cancelled")))
    .orderBy(desc(orders.createdAt))
    .limit(10);
  const open = rows.filter((o) => o.status !== "delivered").slice(0, 3);
  if (open.length > 0) return open;
  return rows.filter((o) => now.getTime() - o.updatedAt.getTime() < DELIVERED_MS).slice(0, 1);
}

async function lockChat(tx: Tx, chatId: number) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`gv-support:${chatId}`}))`);
}

/** Tickets the previous release wrote while a deploy was rolling out have no message row yet. */
async function adoptTickets(db: Pick<Tx, "execute">, chatId: number) {
  await db.execute(sql`
    insert into bot_messages (chat_id, ticket_id, direction, text, created_at)
    select t.chat_id, t.id, case when t.category = 'club-conflict' then 'note' else 'in' end, t.text, t.created_at
    from bot_tickets t
    where t.chat_id = ${chatId} and not exists (select 1 from bot_messages m where m.ticket_id = t.id)
      and t.created_at > now() - interval '1 day'`);
}

export async function receiveMessage(chatId: number, m: IncomingMessage, now = new Date()): Promise<BotReply> {
  // A chat whose /start never reached us still gets heard.
  if (!(await memberLocale(chatId))) await startMember(chatId, "ru");
  const locale: Locale = await botLocale(chatId);
  const text = m.text?.trim() || null;
  const asksOrder = m.kind !== "location" && text !== null && isOrderQuestion(text);
  const closing = m.kind === "text" && text !== null && !m.direct && isClosing(text);
  const found = m.kind === "text" && text && !m.direct && !asksOrder && !closing ? (await botCatalog({ locale, q: text })).total > 0 : false;

  const link = asksOrder ? await linkOf(chatId) : null;
  const asked = asksOrder ? await ordersInQuestion(chatId, link?.phone ?? null, now) : [];

  const result = await getDb().transaction(async (tx) => {
    await lockChat(tx, chatId);
    await adoptTickets(tx, chatId);
    const [ticket] = await tx
      .select()
      .from(botTickets)
      .where(and(eq(botTickets.chatId, chatId), ne(botTickets.status, "closed"), ne(botTickets.category, "club-conflict")))
      .orderBy(desc(botTickets.id))
      .limit(1);
    const recent = await tx
      .select({ direction: botMessages.direction, createdAt: botMessages.createdAt })
      .from(botMessages)
      .where(and(eq(botMessages.chatId, chatId), gt(botMessages.createdAt, new Date(now.getTime() - ACTIVE_MS))));
    const active = Boolean(ticket) && recent.length > 0;

    if (closing && !active) return { reply: { type: "message", text: closingMessage(locale) } as BotReply };
    if (found && !active) return { reply: { type: "search" } as BotReply };

    // «Rahmat» after an answer is kept, but nobody has to answer it.
    const waits = !(closing && ticket?.status === "answered");
    const wasOpen = ticket?.status === "open";
    let ticketId = ticket?.id ?? 0;
    if (!ticket) {
      const [row] = await tx
        .insert(botTickets)
        .values({ chatId, category: "operator", text: messagePreview({ kind: m.kind, text }), createdAt: now, waitingSince: now })
        .returning({ id: botTickets.id });
      ticketId = row.id;
    } else if (waits && !wasOpen) {
      await tx.update(botTickets).set({ status: "open", waitingSince: now }).where(eq(botTickets.id, ticket.id));
    }
    const saved = await tx
      .insert(botMessages)
      .values({ chatId, ticketId, direction: "in", kind: m.kind, text, file: m.file, tgMessageId: m.messageId, createdAt: now })
      .onConflictDoNothing()
      .returning({ id: botMessages.id });
    // Telegram delivers an update again when the bot restarts mid-way: already heard, already answered.
    if (saved.length === 0 || !waits) return { reply: { type: "none" } as BotReply };

    const notify = !wasOpen || !ticket?.notifiedAt || now.getTime() - ticket.notifiedAt.getTime() >= NOTIFY_EVERY_MS;
    if (notify) await tx.update(botTickets).set({ notifiedAt: now }).where(eq(botTickets.id, ticketId));

    const quiet = !recent.some((r) => (r.direction === "out" || r.direction === "bot") && now.getTime() - r.createdAt.getTime() < AUTO_EVERY_MS);
    let reply: BotReply = { type: "none" };
    if (asked.length > 0 && quiet) {
      const answer = orderAnswerMessage(
        asked.map((o) => ({ number: o.number ?? "", stage: orderStage(o), trackUrl: `${SITE_URL}/${locale}/track/${orderTrackToken(o.number ?? "")}` })),
        locale,
      );
      reply = { type: "message", ...answer };
    } else if (asksOrder && !link && asked.length === 0 && quiet) {
      reply = { type: "contact", text: sharePhoneMessage(locale) };
    }
    if (reply.type === "message" || reply.type === "contact") {
      await tx.insert(botMessages).values({ chatId, ticketId, direction: "bot", text: reply.text.replace(/<\/?b>/g, ""), createdAt: new Date(now.getTime() + 1) });
    } else if (found) {
      reply = { type: "search" };
    }
    return { reply, notify: notify ? ticketId : undefined };
  });

  // Not awaited: Telegram being slow must not cost the customer their answer. A lost ping is caught by the reminder.
  if (result.notify) void notifyOperator(`💬 Botdan savol #${result.notify}\n\n${messagePreview({ kind: m.kind, text }).slice(0, 500)}\n\nJavob berish: ${threadUrl(result.notify)}`);
  if (result.reply.type === "none" && result.notify) return { type: "message", text: receivedMessage(locale, (await getClubConfig()).supportHours) };
  return result.reply;
}

// ── The operator's side ───────────────────────────────────────────────────

export async function chatOfTicket(ticketId: number): Promise<number | null> {
  const [row] = await getDb().select({ chatId: botTickets.chatId }).from(botTickets).where(eq(botTickets.id, ticketId)).limit(1);
  return row?.chatId ?? null;
}

/** Queues an operator's answer. `key` is the form's own: the same submit twice is one message. */
export async function replyToChat(chatId: number, text: string, key: string, adminName: string, now = new Date()): Promise<void> {
  const locale: Locale = await botLocale(chatId);
  await getDb().transaction(async (tx) => {
    await lockChat(tx, chatId);
    await adoptTickets(tx, chatId);
    const [ticket] = await tx.select({ id: botTickets.id }).from(botTickets).where(eq(botTickets.chatId, chatId)).orderBy(desc(botTickets.id)).limit(1);
    const jobKey = `support:${key}`;
    const saved = await tx
      .insert(botMessages)
      .values({ chatId, ticketId: ticket?.id, direction: "out", text, jobKey, adminName, createdAt: now })
      .onConflictDoNothing()
      .returning({ id: botMessages.id });
    if (saved.length === 0) return;
    await enqueue(chatId, ticketReplyMessage(text, locale), { kind: "support", dedupeKey: jobKey }, tx);
    await tx.update(botTickets).set({ status: "answered", reply: text, answeredAt: now }).where(and(eq(botTickets.chatId, chatId), eq(botTickets.status, "open")));
  });
}

export async function closeChat(chatId: number): Promise<void> {
  await getDb().update(botTickets).set({ status: "closed" }).where(eq(botTickets.chatId, chatId));
}

export interface ThreadRow {
  ticketId: number;
  chatId: number;
  state: "open" | "answered" | "closed";
  conflict: boolean;
  waitingSince: Date | null;
  lastAt: Date;
  last: { kind: ChatKind; text: string | null };
  lastDirection: string;
  name: string | null;
  phone: string | null;
  username: string | null;
}

/** One row per chat: those waiting for an answer, longest wait first; or everything, newest first. */
export async function listThreads(filter: "open" | "all", limit = 100): Promise<ThreadRow[]> {
  const rows = (await getDb().execute(sql`
    with chats as (
      select chat_id, max(id) as ticket_id,
        bool_or(status = 'open') as open, bool_and(status = 'closed') as closed,
        bool_or(status = 'open' and category = 'club-conflict') as conflict,
        min(coalesce(waiting_since, created_at)) filter (where status = 'open') as waiting_since,
        max(created_at) as created_at
      from bot_tickets group by chat_id
    )
    select c.*, coalesce(m.created_at, c.created_at) as last_at, m.kind, coalesce(m.text, tk.text) as last_text, m.direction, l.name, l.phone, l.username
    from chats c
    join bot_tickets tk on tk.id = c.ticket_id
    left join lateral (select kind, text, direction, created_at from bot_messages where chat_id = c.chat_id order by created_at desc, id desc limit 1) m on true
    left join telegram_links l on l.chat_id = c.chat_id
    ${filter === "open" ? sql`where c.open order by c.waiting_since` : sql`order by last_at desc`}
    limit ${limit}`)) as unknown as Record<string, string | boolean | null>[];
  return rows.map((r) => ({
    ticketId: Number(r.ticket_id),
    chatId: Number(r.chat_id),
    state: r.open ? "open" : r.closed ? "closed" : "answered",
    conflict: Boolean(r.conflict),
    waitingSince: r.waiting_since ? new Date(String(r.waiting_since)) : null,
    lastAt: new Date(String(r.last_at)),
    last: { kind: (r.kind as ChatKind | null) ?? "text", text: r.last_text as string | null },
    lastDirection: String(r.direction ?? "in"),
    name: r.name as string | null,
    phone: r.phone as string | null,
    username: r.username as string | null,
  }));
}

export async function threadOf(ticketId: number) {
  const chatId = await chatOfTicket(ticketId);
  if (chatId === null) return null;
  const db = getDb();
  await adoptTickets(db, chatId);
  const [link, locale, messages, tickets] = await Promise.all([
    linkOf(chatId),
    botLocale(chatId),
    db.select({ m: botMessages, job: botJobs.status }).from(botMessages).leftJoin(botJobs, eq(botJobs.dedupeKey, botMessages.jobKey)).where(eq(botMessages.chatId, chatId)).orderBy(desc(botMessages.createdAt), desc(botMessages.id)).limit(200),
    db.select({ status: botTickets.status }).from(botTickets).where(eq(botTickets.chatId, chatId)),
  ]);
  const recentOrders = await db.select().from(orders).where(customerOrders(chatId, link?.phone ?? null)).orderBy(desc(orders.createdAt)).limit(3);
  const state: ThreadRow["state"] = tickets.some((x) => x.status === "open") ? "open" : tickets.every((x) => x.status === "closed") ? "closed" : "answered";
  return { chatId, link, locale, state, messages: messages.reverse(), orders: recentOrders };
}

export async function messageFile(messageId: number) {
  const [row] = await getDb().select({ kind: botMessages.kind, file: botMessages.file }).from(botMessages).where(eq(botMessages.id, messageId)).limit(1);
  return row?.file ? { kind: row.kind, ...row.file } : null;
}

/**
 * Questions nobody answered for half an hour, to the operator's group: one
 * message for all of them, once per question. Not at night — a question from
 * 23:00 is reminded about at 09:00.
 */
export async function remindUnanswered(now = new Date()): Promise<number> {
  const hour = tashkentHour(now);
  if (hour < 9 || hour >= 21 || !(await isOperatorChannelConfigured())) return 0;
  const due = (await getDb().execute(sql`
    update bot_tickets set reminded_at = ${now.toISOString()}::timestamptz
    where status = 'open' and coalesce(waiting_since, created_at) <= ${now.toISOString()}::timestamptz - make_interval(mins => ${REMIND_AFTER_MIN})
      and (reminded_at is null or reminded_at < coalesce(waiting_since, created_at))
    returning id`)) as unknown as { id: string }[];
  if (due.length === 0) return 0;
  const ids = due.map((r) => Number(r.id));
  const link = ids.length === 1 ? threadUrl(ids[0]) : `${SITE_URL}/admin/bot/tickets`;
  if (await notifyOperator(`⏰ Botda ${ids.length} ta murojaat ${REMIND_AFTER_MIN} daqiqadan beri javobsiz.\n\n${link}`)) return ids.length;
  await getDb().update(botTickets).set({ remindedAt: null }).where(inArray(botTickets.id, ids));
  return 0;
}
