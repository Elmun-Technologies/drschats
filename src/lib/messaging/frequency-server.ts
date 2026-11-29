import "server-only";

import { eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { siteSettings } from "@/lib/db/schema";
import { DEFAULT_FREQUENCY_CAP, FREQUENCY_CAP_KEY, parseFrequencyCap, type FrequencyCap, type SentMark } from "./frequency";

type Db = ReturnType<typeof getDb>;

/** Uncached: the worker reads it once per batch and the admin screen must see its own save. */
export async function readFrequencyCap(): Promise<FrequencyCap> {
  try {
    const [row] = await getDb().select({ value: siteSettings.value }).from(siteSettings).where(eq(siteSettings.key, FREQUENCY_CAP_KEY)).limit(1);
    return parseFrequencyCap(row?.value);
  } catch {
    return DEFAULT_FREQUENCY_CAP;
  }
}

export async function saveFrequencyCap(cap: FrequencyCap, adminUserId: number): Promise<void> {
  const value = JSON.stringify(cap);
  await getDb()
    .insert(siteSettings)
    .values({ key: FREQUENCY_CAP_KEY, value, updatedBy: adminUserId })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedBy: adminUserId, updatedAt: new Date() } });
}

/** Marketing messages sent in the last 7 days to these recipients, keyed as recipientKey() keys them. */
export async function recentMarketing(db: Db, phones: string[], chats: number[]): Promise<Map<string, SentMark[]>> {
  const history = new Map<string, SentMark[]>();
  const p = [...new Set(phones)];
  const c = [...new Set(chats)];
  if (p.length === 0 && c.length === 0) return history;
  const who = [
    ...(p.length ? [sql`phone9 in (${sql.join(p.map((x) => sql`${x}`), sql`, `)})`] : []),
    ...(c.length ? [sql`(phone9 is null and chat_id in (${sql.join(c.map((x) => sql`${x}`), sql`, `)}))`] : []),
  ];
  const rows = (await db.execute(sql`
    select coalesce(phone9, 'chat:' || chat_id::text) as key, sent_at, enrollment_id
    from outbound_messages
    where status = 'sent' and kind = 'marketing' and not requested
      and sent_at > now() - interval '7 days'
      and (${sql.join(who, sql` or `)})`)) as unknown as { key: string; sent_at: string | Date; enrollment_id: string | number | null }[];
  for (const r of rows) {
    const list = history.get(r.key) ?? [];
    list.push({ at: new Date(r.sent_at).getTime(), enrollmentId: r.enrollment_id == null ? null : Number(r.enrollment_id) });
    history.set(r.key, list);
  }
  return history;
}
