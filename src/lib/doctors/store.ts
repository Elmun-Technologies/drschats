import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { doctorQrs } from "@/lib/db/schema";

/*
  QR cards for doctors. The cards are printed first and handed out at random;
  the doctor's name is written against the card's number at that moment
  (/admin/doctors). Scans and orders before that belong to the card, so they
  are the doctor's as soon as the name is there.
*/

/** The card behind a scanned link; counts the scan unless a link preview asked. */
export async function openCard(code: string, count: boolean): Promise<{ number: number } | null> {
  const db = getDb();
  const [row] = count
    ? await db.update(doctorQrs).set({ scans: sql`${doctorQrs.scans} + 1`, lastScanAt: new Date() }).where(eq(doctorQrs.code, code)).returning({ number: doctorQrs.number })
    : await db.select({ number: doctorQrs.number }).from(doctorQrs).where(eq(doctorQrs.code, code)).limit(1);
  return row ?? null;
}

export interface DoctorCard {
  number: number;
  code: string;
  name: string | null;
  place: string | null;
  phone: string | null;
  assignedAt: Date | null;
  scans: number;
  orders: number;
  revenue: number;
}

/** Every card with its orders: not cancelled, not refunded, and an online one only once it is paid. */
export async function listCards(): Promise<DoctorCard[]> {
  const rows = (await getDb().execute(sql`
    select q.number, q.code, q.name, q.place, q.phone, q.assigned_at, q.scans, count(o.id) as orders, coalesce(sum(o.total), 0) as revenue
    from doctor_qrs q
    left join orders o on o.attribution->>'doctor' = q.code and o.status <> 'cancelled' and o.payment_status <> 'refunded'
      and not (coalesce(o.payment->>'method', '') = 'online' and o.payment_status in ('unpaid', 'pending'))
    group by q.number order by q.number`)) as unknown as Record<string, string | number | null>[];
  return rows.map((r) => ({
    number: Number(r.number),
    code: String(r.code),
    name: r.name as string | null,
    place: r.place as string | null,
    phone: r.phone as string | null,
    assignedAt: r.assigned_at ? new Date(String(r.assigned_at)) : null,
    scans: Number(r.scans),
    orders: Number(r.orders),
    revenue: Number(r.revenue),
  }));
}

export interface Holder {
  name: string;
  place: string | null;
  phone: string | null;
}

/** Writes the doctor on a free card. False when somebody already holds it (or there is no such card). */
export async function assignCard(number: number, holder: Holder, by: string): Promise<boolean> {
  const rows = await getDb()
    .update(doctorQrs)
    .set({ ...holder, assignedAt: new Date(), assignedBy: by })
    .where(and(eq(doctorQrs.number, number), isNull(doctorQrs.name)))
    .returning({ number: doctorQrs.number });
  return rows.length > 0;
}

/** Corrects the name, place or phone of a card that is already handed over. */
export async function editCard(number: number, holder: Holder): Promise<boolean> {
  const rows = await getDb().update(doctorQrs).set(holder).where(eq(doctorQrs.number, number)).returning({ number: doctorQrs.number });
  return rows.length > 0;
}

/** The name went on the wrong card: the card is free again, its scans and orders stay on it. */
export async function releaseCard(number: number): Promise<void> {
  await getDb().update(doctorQrs).set({ name: null, place: null, phone: null, assignedAt: null, assignedBy: null }).where(eq(doctorQrs.number, number));
}

export async function cardOf(where: { number: number } | { code: string }) {
  const [row] = await getDb()
    .select()
    .from(doctorQrs)
    .where("number" in where ? eq(doctorQrs.number, where.number) : eq(doctorQrs.code, where.code))
    .limit(1);
  return row ?? null;
}
