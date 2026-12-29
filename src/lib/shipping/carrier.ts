import "server-only";

import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";

/**
 * Who already has this order: one parcel, one carrier. Both integrations ask
 * before they take one, so neither sends a second courier for the other's.
 */
export async function carrierOf(orderNumber: string): Promise<"bts" | "yandex" | null> {
  const [row] = (await getDb().execute(sql`
    select
      exists (select 1 from shipments where order_number = ${orderNumber} and provider_order_id is not null and state in ('created', 'in_transit', 'delivered')) as bts,
      exists (select 1 from yandex_deliveries where order_number = ${orderNumber} and state in ('waiting', 'estimating', 'active', 'in_transit', 'returning', 'delivered')) as yandex
  `)) as unknown as { bts: boolean; yandex: boolean }[];
  return row?.bts ? "bts" : row?.yandex ? "yandex" : null;
}
