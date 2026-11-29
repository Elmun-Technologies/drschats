import "server-only";

import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import type { OrderStatus } from "@/lib/db/schema";
import { syncOrderStock } from "@/lib/catalog/order-stock";
import { afterOrderStatus } from "@/lib/loyalty/order-status";
import { notifyCustomerOfOrder } from "@/lib/sms/transactional-server";

/*
  A status change made by the system (the BTS courier's scans), with
  everything the admin's buttons do after one: stock back on cancel, points
  and the referral, the customer's message. The order row is locked for the
  read and the write, so a webhook and the poll arriving together change it
  once. Only the courier's forward moves (shipped, delivered) come here, so
  the confirm/cancel follow-ups of after-status.ts do not apply.
*/
export async function applyOrderStatus(orderNumber: string, to: OrderStatus, expectFrom?: OrderStatus[]): Promise<{ from: OrderStatus } | null> {
  const changed = await getDb().transaction(async (tx) => {
    const [row] = (await tx.execute(sql`select status from orders where number = ${orderNumber} for update`)) as unknown as { status: OrderStatus }[];
    if (!row || row.status === to || (expectFrom && !expectFrom.includes(row.status))) return null;
    await tx.execute(sql`update orders set status = ${to}, updated_at = now() where number = ${orderNumber}`);
    return { from: row.status };
  });
  if (!changed) return null;
  await syncOrderStock(orderNumber, changed.from, to);
  const loyaltyLines = await afterOrderStatus(orderNumber, changed.from, to);
  await notifyCustomerOfOrder(orderNumber, to, loyaltyLines).catch((err: Error) => console.error(`[orders] ${orderNumber} ${to} message failed:`, err.message));
  return changed;
}
