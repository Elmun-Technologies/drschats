import "server-only";

import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import type { OrderStatus } from "@/lib/db/schema";
import { ONLINE_PROVIDER_LABELS, isOnlineProviderId } from "@/lib/config/payments";
import { notifyOperator } from "@/lib/notifications/operator";
import { onOrderStatus as btsOnOrderStatus } from "@/lib/shipping/bts/server";
import { onOrderStatus as yandexOnOrderStatus } from "@/lib/shipping/yandex/server";

/**
 * What follows any status change, whoever made it (admin form, quick button,
 * the courier): BTS or Yandex gets the confirmed order or the cancellation, and a paid
 * order that was cancelled reminds the operator that the money goes back
 * through the gateway's cabinet. Never throws.
 */
export async function afterStatusChange(orderNumber: string, from: OrderStatus, to: OrderStatus): Promise<void> {
  if (from === to) return;
  for (const [carrier, run] of [["yandex", yandexOnOrderStatus], ["bts", btsOnOrderStatus]] as const) {
    try {
      await run(orderNumber, to);
    } catch (err) {
      console.error(`[${carrier}] ${orderNumber} ${from}→${to}:`, (err as Error).message);
    }
  }
  if (to === "cancelled") {
    try {
      const [row] = (await getDb().execute(sql`select payment_status, payment ->> 'provider' as provider from orders where number = ${orderNumber}`)) as unknown as {
        payment_status: string;
        provider: string | null;
      }[];
      if (row?.payment_status === "paid") {
        const gateway = isOnlineProviderId(row.provider) ? ONLINE_PROVIDER_LABELS[row.provider] : "onlayn toʻlov";
        const how = row.provider === "octo" ? "buyurtma sahifasidagi «Pulni qaytarish» tugmasi bilan qaytaring" : `${gateway} kabinetidan qaytaring`;
        await notifyOperator(`↩️ #${orderNumber} bekor qilindi, lekin ${gateway} orqali toʻlangan — pulni ${how}.`).catch(() => false);
      }
    } catch (err) {
      console.error(`[orders] ${orderNumber} refund reminder failed:`, (err as Error).message);
    }
  }
}
