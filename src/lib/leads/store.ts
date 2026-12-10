import "server-only";

import { eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { leads, LEAD_KINDS, LEAD_STATUSES, type LeadKind, type LeadStatus } from "@/lib/db/schema";

/*
  The public forms (contact, partner application, expert consultation) land
  here. The operator's Telegram group only hears "a new request arrived" — the
  name and phone stay in this table (privacy policy 7.4), shown in
  /admin/leads and deleted after a year (lib/ops/retention.ts).
*/

export type NewLead = {
  kind: LeadKind;
  name: string;
  phone: string;
  company?: string | null;
  region?: string | null;
  message?: string | null;
  extra?: Record<string, string> | null;
  locale: "uz" | "ru";
};

export async function saveLead(input: NewLead): Promise<number> {
  const [row] = await getDb()
    .insert(leads)
    .values({
      kind: input.kind,
      name: input.name,
      phone: input.phone,
      company: input.company ?? null,
      region: input.region ?? null,
      message: input.message ?? null,
      extra: input.extra ?? null,
      locale: input.locale,
    })
    .returning({ id: leads.id });
  return row.id;
}

export type LeadRow = typeof leads.$inferSelect;

export function isLeadKind(v: string | undefined): v is LeadKind {
  return (LEAD_KINDS as readonly string[]).includes(v ?? "");
}
export function isLeadStatus(v: string | undefined): v is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(v ?? "");
}

export async function listLeads(filter: { status?: LeadStatus; kind?: LeadKind }): Promise<LeadRow[]> {
  const where = [filter.status && sql`status = ${filter.status}`, filter.kind && sql`kind = ${filter.kind}`].filter(Boolean) as ReturnType<typeof sql>[];
  const cond = where.length ? sql`where ${sql.join(where, sql` and `)}` : sql``;
  return (await getDb().execute(sql`select * from leads ${cond} order by created_at desc limit 300`)).map((r) => ({
    id: Number(r.id),
    kind: r.kind as LeadKind,
    name: String(r.name),
    phone: String(r.phone),
    company: (r.company as string | null) ?? null,
    region: (r.region as string | null) ?? null,
    message: (r.message as string | null) ?? null,
    extra: (r.extra as Record<string, string> | null) ?? null,
    locale: r.locale as "uz" | "ru",
    status: r.status as LeadStatus,
    createdAt: new Date(String(r.created_at)),
    handledAt: r.handled_at ? new Date(String(r.handled_at)) : null,
  }));
}

export async function leadCounts(): Promise<{ new: number; done: number }> {
  const [row] = (await getDb().execute(sql`
    select count(*) filter (where status = 'new') as n, count(*) filter (where status = 'done') as d from leads`)) as unknown as Record<string, string | number>[];
  return { new: Number(row?.n ?? 0), done: Number(row?.d ?? 0) };
}

export async function setLeadStatus(id: number, status: LeadStatus): Promise<boolean> {
  const rows = await getDb()
    .update(leads)
    .set({ status, handledAt: status === "done" ? new Date() : null })
    .where(eq(leads.id, id))
    .returning({ id: leads.id });
  return rows.length > 0;
}

