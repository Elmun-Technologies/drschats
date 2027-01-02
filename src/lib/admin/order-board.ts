import "server-only";

import { and, desc, gte, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { orders } from "@/lib/db/schema";
import { ORDER_STAGES, orderStage, type OrderStage } from "@/lib/orders/stage";
import { reminderDeliveries, type ReminderDelivery } from "@/lib/orders/payment-reminder";
import { orderSearch } from "./queries";

/*
  The orders board: every open order in the column of its stage, and the last
  week of closed ones. The list page stays for history, periods and export.
*/

export type BoardOrder = typeof orders.$inferSelect;

/** Closed columns show a week: older orders are in the list. */
export const CLOSED_DAYS = 7;
export const COLUMN_LIMIT = 30;

export interface BoardColumn {
  stage: OrderStage;
  /** Newest first, at most COLUMN_LIMIT; `count` and `sum` are of all of them. */
  rows: BoardOrder[];
  count: number;
  sum: number;
}

export interface OrderBoard {
  columns: BoardColumn[];
  /** Who moved the order to the status it has now: the panel's audit log, so a courier's own update shows nobody. */
  movedBy: Map<string, { name: string; at: Date }>;
  carriers: Map<string, string>;
  reminders: Map<number, ReminderDelivery>;
}

export async function orderBoard(q = ""): Promise<OrderBoard> {
  const db = getDb();
  const search = orderSearch(q);
  const [open, closed] = await Promise.all([
    db.select().from(orders).where(and(inArray(orders.status, ["new", "confirmed", "shipped"]), search)).orderBy(desc(orders.createdAt)).limit(500),
    db
      .select()
      .from(orders)
      .where(and(inArray(orders.status, ["delivered", "cancelled"]), gte(orders.updatedAt, new Date(Date.now() - CLOSED_DAYS * 86_400_000)), search))
      .orderBy(desc(orders.updatedAt))
      .limit(500),
  ]);
  const byStage = new Map<OrderStage, BoardOrder[]>(ORDER_STAGES.map((s) => [s, []]));
  for (const o of [...open, ...closed]) byStage.get(orderStage(o))!.push(o);
  const columns = ORDER_STAGES.map((stage) => {
    const all = byStage.get(stage)!;
    return { stage, rows: all.slice(0, COLUMN_LIMIT), count: all.length, sum: all.reduce((n, o) => n + o.total, 0) };
  });

  const shown = columns.flatMap((c) => c.rows);
  const numbers = shown.flatMap((o) => (o.number && o.status !== "new" ? [o.number] : []));
  const [moves, shipments, reminders] = await Promise.all([
    numbers.length ? lastMoves(numbers) : [],
    numbers.length ? carrierLines(numbers) : [],
    reminderDeliveries(columns[0].rows),
  ]);
  const statusOf = new Map(shown.map((o) => [o.number, o.status]));
  return {
    columns,
    movedBy: new Map(moves.filter((m) => statusOf.get(m.target) === m.to).map((m) => [m.target, { name: m.name, at: new Date(m.created_at) }])),
    carriers: new Map(shipments.map((s) => [s.order_number, s.line])),
    reminders,
  };
}

const list = (values: string[]) => sql.join(values.map((v) => sql`${v}`), sql`, `);

async function lastMoves(numbers: string[]) {
  return (await getDb().execute(sql`
    select distinct on (l.target) l.target, l.detail->>'to' as to, coalesce(nullif(u.name, ''), l.admin_email) as name, l.created_at
    from admin_audit_log l left join admin_users u on u.id = l.admin_user_id
    where l.action in ('order.status', 'order.update') and l.target in (${list(numbers)}) and l.detail->>'from' <> l.detail->>'to'
      and coalesce(nullif(u.name, ''), l.admin_email) is not null
    order by l.target, l.created_at desc`)) as unknown as { target: string; to: string; name: string; created_at: string }[];
}

/** «BTS · Kuryerda» / «Yandex» — only a parcel the carrier really has. */
/** «BTS · holati» or «Yandex» per order that a courier service already has. */
export async function carrierLines(numbers: string[]) {
  return (await getDb().execute(sql`
    select order_number, concat_ws(' · ', 'BTS', status_name) as line from shipments
    where order_number in (${list(numbers)}) and provider_order_id is not null and state not in ('cancelled', 'expired', 'failed')
    union all
    select order_number, 'Yandex' as line from yandex_deliveries
    where order_number in (${list(numbers)}) and state in ('active', 'in_transit', 'delivered')`)) as unknown as { order_number: string; line: string }[];
}
