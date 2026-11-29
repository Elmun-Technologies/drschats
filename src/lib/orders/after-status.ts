import "server-only";

import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import type { OrderStatus } from "@/lib/db/schema";
import { notifyOperator } from "@/lib/notifications/operator";
import { onOrderStatus } from "@/lib/shipping/bts/server";

/**
 * What follows any status change, whoever made it (admin form, quick button,
 * the courier): BTS gets the confirmed order or the cancellation, and a paid
 * order that was cancelled reminds the operator that the money goes back
 * through the gateway's cabinet. Never throws.
 */
export async function afterStatusChange(orderNumber: string, from: OrderStatus, to: OrderStatus): Promise<void> {
  if (from === to) return;
  try {
    await onOrderStatus(orderNumber, to);
  } catch (err) {
    console.error(`[bts] ${orderNumber} ${from}→${to}:`, (err as Error).message);
  }
  if (to === "cancelled") {
    try {
      const [row] = (await getDb().execute(sql`select payment_status, payment ->> 'provider' as provider from orders where number = ${orderNumber}`)) as unknown as {
        payment_status: string;
        provider: string | null;
      }[];
      if (row?.payment_status === "paid") {
        const gateway = row.provider === "click" ? "Click" : "Payme";
        await notifyOperator(`↩️ #${orderNumber} bekor qilindi, lekin ${gateway} orqali toʻlangan — pulni ${gateway} kabinetidan qaytaring.`).catch(() => false);
      }
    } catch (err) {
      console.error(`[orders] ${orderNumber} refund reminder failed:`, (err as Error).message);
    }
  }
}
