import "server-only";

import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import type { CartSnapshotItem } from "@/lib/db/schema";
import { ORDER_PHONE9, phone9Sql } from "@/lib/db/phone";
import { CART_REMINDER_CAMPAIGN } from "@/lib/messaging/keys";
import { queueMessage, reachContext, resolveReach } from "@/lib/messaging/outbox";
import { firstName, formatSum } from "@/lib/messaging/template";
import { BRAND } from "@/lib/brand";

/*
  The column before the first order: people whose phone we know — they signed
  in through Telegram, bought before, or left a request — and who looked at or
  chose something without ordering. Anonymous visitors are not here: there is
  nobody to call. What a customer types into the checkout form before sending
  it is not collected (privacy policy 3), so it is not here either.
*/

const CART_DAYS = 14;
const VIEW_DAYS = 7;

export type WarmLeadKind = "checkout" | "cart" | "bot_cart" | "request" | "viewed";

export interface WarmLead {
  key: string;
  kind: WarmLeadKind;
  phone9: string;
  name: string | null;
  at: Date;
  items: string[];
  value: number;
  href: string | null;
  reminded: boolean;
}

/** Website carts whose owner has not ordered since; `checkout` — they also opened the order form. */
const cartRows = (phone9: string | null, limit: number) => sql`
  select distinct on (v.phone9) v.id, v.phone9, v.name, v.locale, v.cart_at, v.cart_value, v.cart_items,
    to_char(v.cart_at at time zone 'UTC', 'YYYYMMDDHH24MISS') as cycle,
    exists (select 1 from visitor_events e where e.visitor_id = v.id and e.type = 'begin_checkout' and e.created_at > v.cart_at - interval '1 day') as checkout
  from visitors v
  where ${phone9 ? sql`v.phone9 = ${phone9}` : sql`v.phone9 is not null`} and v.cart_value > 0
    and v.cart_at > now() - ${CART_DAYS}::int * interval '1 day'
    and not exists (select 1 from orders where orders.created_at > v.cart_at and ${ORDER_PHONE9} = v.phone9)
  order by v.phone9, v.cart_at desc
  limit ${limit}`;

type CartRow = { id: string; phone9: string; name: string | null; locale: string | null; cart_at: string; cart_value: number; cart_items: CartSnapshotItem[] | null; cycle: string; checkout: boolean };

const cartKey = (r: CartRow) => `cart-manual:${r.phone9}:${r.cycle}`;

export async function warmLeads(q = ""): Promise<WarmLead[]> {
  const db = getDb();
  const [carts, botCarts, requests, viewed] = (await Promise.all([
    db.execute(cartRows(null, 200)),
    db.execute(sql`
      select c.chat_id, ${phone9Sql("l.phone")} as phone9, l.name, c.updated_at, jsonb_array_length(c.lines) as n
      from bot_carts c join telegram_links l on l.chat_id = c.chat_id
      where jsonb_array_length(c.lines) > 0 and c.updated_at > now() - ${CART_DAYS}::int * interval '1 day'
        and not exists (select 1 from orders where orders.created_at > c.updated_at and ${ORDER_PHONE9} = ${phone9Sql("l.phone")})
      order by c.updated_at desc limit 100`),
    db.execute(sql`
      select id, ${phone9Sql("phone")} as phone9, name, kind, created_at from leads
      where status = 'new' and kind <> 'partner' order by created_at desc limit 100`),
    db.execute(sql`
      select distinct on (v.phone9) v.id, v.phone9, v.name, e.at, e.product
      from visitors v
      join lateral (
        select max(ve.created_at) as at,
          (array_agg(coalesce(p.content->'name'->>'uz', ve.product_slug) order by ve.created_at desc))[1] as product
        from visitor_events ve left join products p on p.slug = ve.product_slug
        where ve.visitor_id = v.id and ve.type = 'view_item' and ve.created_at > now() - ${VIEW_DAYS}::int * interval '1 day'
      ) e on e.at is not null
      where v.phone9 is not null and v.last_seen_at > now() - ${VIEW_DAYS}::int * interval '1 day'
        and not exists (select 1 from orders where orders.created_at > now() - ${CART_DAYS}::int * interval '1 day' and ${ORDER_PHONE9} = v.phone9)
      order by v.phone9, e.at desc limit 200`),
  ])) as unknown as [
    CartRow[],
    { chat_id: string; phone9: string; name: string | null; updated_at: string; n: number }[],
    { id: string; phone9: string; name: string | null; kind: string; created_at: string }[],
    { id: string; phone9: string; name: string | null; at: string; product: string | null }[],
  ];

  const sent = new Set(
    carts.length
      ? ((await db.execute(sql`
          select dedupe_key from outbound_messages where dedupe_key in (${sql.join(carts.map((r) => sql`${cartKey(r)}`), sql`, `)})`)) as unknown as { dedupe_key: string }[]).map((r) => r.dedupe_key)
      : [],
  );

  // One card per person, the furthest step first; a request is its own card — somebody waits for an answer to it.
  const seen = new Set<string>();
  const out: WarmLead[] = [];
  const add = (lead: WarmLead) => {
    if (seen.has(lead.phone9)) return;
    seen.add(lead.phone9);
    out.push(lead);
  };
  for (const r of carts) {
    add({ key: `cart-${r.id}`, kind: r.checkout ? "checkout" : "cart", phone9: r.phone9, name: r.name, at: new Date(r.cart_at), items: (r.cart_items ?? []).map((i) => i.name), value: Number(r.cart_value), href: `/admin/visitors/${r.id}`, reminded: sent.has(cartKey(r)) });
  }
  for (const r of botCarts) add({ key: `bot-${r.chat_id}`, kind: "bot_cart", phone9: r.phone9, name: r.name, at: new Date(r.updated_at), items: [], value: 0, href: null, reminded: false });
  for (const r of viewed) add({ key: `view-${r.id}`, kind: "viewed", phone9: r.phone9, name: r.name, at: new Date(r.at), items: r.product ? [r.product] : [], value: 0, href: `/admin/visitors/${r.id}`, reminded: false });
  for (const r of requests) out.push({ key: `lead-${r.id}`, kind: "request", phone9: r.phone9, name: r.name, at: new Date(r.created_at), items: [], value: 0, href: "/admin/leads", reminded: false });

  const term = q.trim().toLowerCase();
  const digits = term.replace(/\D/g, "");
  const rank: Record<WarmLeadKind, number> = { checkout: 0, cart: 1, bot_cart: 1, request: 1, viewed: 2 };
  return out
    .filter((l) => !term || l.name?.toLowerCase().includes(term) || (digits.length >= 3 && l.phone9.includes(digits.slice(-9))))
    .sort((a, b) => rank[a.kind] - rank[b.kind] || b.at.getTime() - a.at.getTime());
}

export type CartReminderResult = { ok: true; via: "telegram" | "sms" } | { ok: false; reason: "not_found" | "already" | "unreachable" };

/**
 * One message for one left cart. No order exists yet, so the law calls it
 * advertising: it goes through the marketing outbox — the customer's consent,
 * STOP, the 09:00–18:00 window and the frequency cap all apply.
 */
export async function remindCart(phone9: string): Promise<CartReminderResult> {
  const db = getDb();
  const [cart] = (await db.execute(cartRows(phone9, 1))) as unknown as CartRow[];
  if (!cart) return { ok: false, reason: "not_found" };
  const reach = await resolveReach(db, phone9, "telegram_then_sms", await reachContext());
  if (reach.channel === null) return { ok: false, reason: "unreachable" };
  const locale = cart.locale === "ru" ? "ru" : "uz";
  const name = firstName(cart.name, locale);
  const sum = formatSum(Number(cart.cart_value), locale);
  const id = await queueMessage(db, {
    channel: reach.channel,
    phone9,
    chatId: reach.channel === "telegram" ? reach.chatId : null,
    locale,
    // No product names: a cart may hold something its owner would not want on a lock screen.
    text:
      locale === "ru"
        ? `${name}, вы выбрали товары на govita (${sum}), но заказ не оформлен. Есть вопрос — звоните: ${BRAND.contact.phone}. Продолжить: {havola}`
        : `${name}, govitaʼda mahsulot tanladingiz (${sum}), lekin buyurtma berilmagan. Savol boʻlsa qoʻngʻiroq qiling: ${BRAND.contact.phone}. Davom etish: {havola}`,
    link: `/cart?utm_medium=reminder&utm_campaign=${CART_REMINDER_CAMPAIGN}`,
    dedupeKey: cartKey(cart),
  });
  return id === null ? { ok: false, reason: "already" } : { ok: true, via: reach.channel };
}
