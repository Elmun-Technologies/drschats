import "server-only";

import { eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { BRAND } from "@/lib/brand";
import { SITE_HOST } from "@/lib/config/site";
import { sendPaymentReminder } from "@/lib/bot/store";
import { queueMessage, reachContext } from "@/lib/messaging/outbox";
import { nextSendWindow, tashkentHour } from "@/lib/messaging/quiet-hours";
import { orderTrackToken } from "@/lib/messaging/tokens";
import { paymentReturnUrl } from "@/lib/payments/links";
import { phone9Of } from "@/lib/phone9";
import { paymentReminderSms } from "@/lib/sms/transactional";
import { REMINDER_LIMIT, reminderState } from "./stage";

/*
  «Toʻlovni eslatish»: one click, one message to the customer of an unpaid
  online order, where they can be reached — the club bot's chat, else an SMS to
  the order's phone. It is about an order they placed, so it is transactional
  (no consent, no STOP line, not held at 18:00 like advertising). An SMS asked
  for between 22:00 and 08:00 still waits for the morning: nobody is woken up.

  The link is the order's own tracking page: it builds a fresh payment link
  from the saved total and shows «toʻlandi» when the money has already come.
*/

const isNight = (now: Date) => tashkentHour(now) >= 22 || tashkentHour(now) < 8;

const botKey = (orderId: number, n: number) => `order:${orderId}:pay-reminder:${n}`;
const smsKey = (number: string, n: number) => `order-sms:${number}:pay-reminder:${n}`;

export type ReminderResult = { ok: true; via: "telegram" | "sms"; at: Date } | { ok: false; reason: "not_found" | "not_needed" | "wait" | "limit" | "no_channel" };
export type ReminderDelivery = "queued" | "sent" | "failed";

/** What became of each order's last reminder: the message queues know, the order row does not. */
export async function reminderDeliveries(list: { id: number; number: string | null; paymentReminders: number; paymentRemindedVia: "telegram" | "sms" | null }[]): Promise<Map<number, ReminderDelivery>> {
  const out = new Map<number, ReminderDelivery>();
  const reminded = list.filter((o) => o.paymentReminders > 0 && o.number);
  if (reminded.length === 0) return out;
  const byKey = new Map(reminded.map((o) => [o.paymentRemindedVia === "sms" ? smsKey(o.number!, o.paymentReminders) : botKey(o.id, o.paymentReminders), o.id]));
  const keys = sql.join([...byKey.keys()].map((k) => sql`${k}`), sql`, `);
  const rows = (await getDb().execute(sql`
    select dedupe_key, status from bot_jobs where dedupe_key in (${keys})
    union all
    select dedupe_key, status from outbound_messages where dedupe_key in (${keys})`)) as unknown as { dedupe_key: string; status: string }[];
  for (const row of rows) {
    out.set(byKey.get(row.dedupe_key)!, row.status === "sent" ? "sent" : ["failed", "blocked", "skipped"].includes(row.status) ? "failed" : "queued");
  }
  return out;
}

export async function remindPayment(number: string, now = new Date()): Promise<ReminderResult> {
  const db = getDb();
  const [order] = await db.select().from(orders).where(eq(orders.number, number)).limit(1);
  if (!order) return { ok: false, reason: "not_found" };
  const failed = (await reminderDeliveries([order])).get(order.id) === "failed";
  const state = reminderState(order, now, failed);
  if (state !== "ready") return { ok: false, reason: state };

  // The slot is taken before anything is sent: a double click, or two operators, send one message.
  const n = order.paymentReminders + 1;
  const claimed = (await db.execute(sql`
    update orders set payment_reminders = ${n}, payment_reminded_at = ${now.toISOString()}::timestamptz, payment_reminded_via = null
    where id = ${order.id} and payment_reminders = ${order.paymentReminders} and payment_reminders < ${REMINDER_LIMIT}
      and payment_status in ('unpaid', 'pending') and status <> 'cancelled'
    returning id`)) as unknown as unknown[];
  if (claimed.length === 0) return { ok: false, reason: "wait" };

  let via: "telegram" | "sms" | null = null;
  let at = now;
  try {
    // A bot that refused the last message (blocked, chat gone) is not tried again.
    const botFailed = failed && order.paymentRemindedVia === "telegram";
    if (!botFailed && (await sendPaymentReminder(order, paymentReturnUrl(number, order.locale), BRAND.contact.phone, botKey(order.id, n)))) via = "telegram";
    else {
      const phone9 = phone9Of(order.customer.phone);
      if (phone9 && (await reachContext()).smsAvailable) {
        const locale = order.locale === "ru" ? "ru" : "uz";
        at = isNight(now) ? nextSendWindow(now) : now;
        await queueMessage(db, {
          kind: "transactional",
          channel: "sms",
          phone9,
          locale,
          text: paymentReminderSms({ number, phone: BRAND.contact.phone }, locale),
          link: `${SITE_HOST}/${locale}/track/${orderTrackToken(number)}`,
          scheduledAt: at,
          dedupeKey: smsKey(number, n),
        });
        via = "sms";
      }
    }
  } finally {
    // Nobody was written to: the attempt does not count.
    await db.execute(
      via
        ? sql`update orders set payment_reminded_via = ${via} where id = ${order.id}`
        : sql`update orders set payment_reminders = ${order.paymentReminders}, payment_reminded_at = ${order.paymentRemindedAt?.toISOString() ?? null}::timestamptz,
                payment_reminded_via = ${order.paymentRemindedVia} where id = ${order.id} and payment_reminders = ${n}`,
    );
  }
  return via ? { ok: true, via, at } : { ok: false, reason: "no_channel" };
}

