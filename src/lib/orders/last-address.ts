import "server-only";

import { sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db/client";
import { ORDER_PHONE9 } from "@/lib/db/phone";
import { toSavedAddress, type SavedAddress } from "@/lib/checkout/saved-address";

/** The courier address of this phone's latest courier order (lib/checkout/saved-address.ts). Callers pass a proven phone only. */
export async function lastCourierAddress(phone: string): Promise<SavedAddress | null> {
  const phone9 = phone.replace(/\D/g, "").slice(-9);
  if (phone9.length !== 9 || !isDbConfigured) return null;
  const rows = (await getDb().execute(sql`
    select delivery from orders
    where ${ORDER_PHONE9} = ${phone9} and delivery->>'method' = 'courier'
    order by created_at desc limit 1`)) as unknown as { delivery: unknown }[];
  return toSavedAddress(rows[0]?.delivery);
}
