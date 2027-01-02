import "server-only";

import { createHash } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db/client";
import { doctorScans, doctors, orders, siteSettings, type DoctorVia } from "@/lib/db/schema";
import { chooseDoctor, DEFAULT_DOCTOR_SETTINGS, DOCTOR_SETTINGS_KEY, normalizeDoctorCode, parseDoctorSettings, type DoctorSettings } from "./rules";

/*
  Doctor QR referrals — the database side (db/migrations/0062). Rules live in
  ./rules.ts; the admin screens read through here; the checkout calls
  creditOrderToDoctor after the order is stored.
*/

export type DoctorRow = typeof doctors.$inferSelect;

export async function readDoctorSettings(): Promise<DoctorSettings> {
  if (!isDbConfigured) return DEFAULT_DOCTOR_SETTINGS;
  try {
    const [row] = await getDb().select({ value: siteSettings.value }).from(siteSettings).where(eq(siteSettings.key, DOCTOR_SETTINGS_KEY)).limit(1);
    return parseDoctorSettings(row?.value);
  } catch {
    return DEFAULT_DOCTOR_SETTINGS;
  }
}

export async function saveDoctorSettings(settings: DoctorSettings, adminUserId: number) {
  const value = JSON.stringify(settings);
  await getDb()
    .insert(siteSettings)
    .values({ key: DOCTOR_SETTINGS_KEY, value, updatedBy: adminUserId })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedBy: adminUserId, updatedAt: new Date() } });
}

export async function findActiveDoctor(raw: string | null | undefined): Promise<DoctorRow | null> {
  const code = normalizeDoctorCode(raw);
  if (!code || !isDbConfigured) return null;
  const [row] = await getDb().select().from(doctors).where(and(eq(doctors.code, code), eq(doctors.active, true))).limit(1);
  return row ?? null;
}

/** One count per device and Tashkent day; the hash keeps no address or browser string. */
export function deviceDay(ip: string, userAgent: string, now = new Date()): string {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(now);
  return createHash("sha256").update(`${ip}|${userAgent}|${day}`).digest("hex").slice(0, 32);
}

export async function recordDoctorScan(code: string, device: string): Promise<void> {
  await getDb().insert(doctorScans).values({ doctorCode: code, deviceDay: device }).onConflictDoNothing();
}

/** The doctor of this phone's latest credited order inside the repeat window, if that doctor is still active. */
async function doctorOfPhone(phone9: string, months: number): Promise<string | null> {
  if (months <= 0) return null;
  const rows = (await getDb().execute(sql`
    select o.doctor_code from orders o join doctors d on d.code = o.doctor_code and d.active
    where o.doctor_code is not null and o.status <> 'cancelled'
      and right(regexp_replace(o.customer->>'phone', '\\D', '', 'g'), 9) = ${phone9}
      and o.created_at > now() - make_interval(months => ${months})
    order by o.created_at desc limit 1`)) as unknown as { doctor_code: string }[];
  return rows[0]?.doctor_code ?? null;
}

/**
 * Credit a stored order to a doctor: the code typed at checkout, else the
 * scan's cookie, else the phone's doctor. Never throws to the caller and never
 * changes a credit already made (a retried checkout keeps the first answer).
 */
export async function creditOrderToDoctor(input: {
  orderNumber: string;
  phone9: string | null;
  typed?: string | null;
  cookie?: string | null;
}): Promise<{ code: string; via: DoctorVia } | null> {
  if (!isDbConfigured) return null;
  try {
    const [typed, cookie, settings] = await Promise.all([findActiveDoctor(input.typed), findActiveDoctor(input.cookie), readDoctorSettings()]);
    const phone = !typed && !cookie && input.phone9 ? await doctorOfPhone(input.phone9, settings.repeatMonths) : null;
    const choice = chooseDoctor({ typed: typed?.code ?? null, cookie: cookie?.code ?? null, phone });
    if (!choice) return null;
    const ownPhone = (typed ?? cookie)?.phone9;
    // A doctor's own number does not earn their own credit.
    if (ownPhone && input.phone9 && ownPhone === input.phone9) return null;
    await getDb()
      .update(orders)
      .set({ doctorCode: choice.code, doctorVia: choice.via })
      .where(and(eq(orders.number, input.orderNumber), sql`${orders.doctorCode} is null`));
    return choice;
  } catch (err) {
    console.error("[doctors] credit skipped:", (err as Error).message);
    return null;
  }
}

export interface DoctorStats {
  code: string;
  scans: number;
  orders: number;
  revenue: number;
  deliveredRevenue: number;
  lastScanAt: Date | null;
}

/** Scans, orders and revenue per doctor over the last `days` (cancelled orders left out). */
export async function doctorStats(days: number): Promise<Map<string, DoctorStats>> {
  const rows = (await getDb().execute(sql`
    select d.code,
      (select count(*)::int from doctor_scans s where s.doctor_code = d.code and s.created_at > now() - make_interval(days => ${days})) as scans,
      (select max(s.created_at) from doctor_scans s where s.doctor_code = d.code) as last_scan_at,
      count(o.id)::int as orders,
      coalesce(sum(o.total), 0)::bigint as revenue,
      coalesce(sum(o.total) filter (where o.status = 'delivered'), 0)::bigint as delivered_revenue
    from doctors d
    left join orders o on o.doctor_code = d.code and o.status <> 'cancelled' and o.created_at > now() - make_interval(days => ${days})
    group by d.code`)) as unknown as { code: string; scans: number; last_scan_at: string | Date | null; orders: number; revenue: string | number; delivered_revenue: string | number }[];
  return new Map(
    rows.map((r) => [
      r.code,
      {
        code: r.code,
        scans: Number(r.scans),
        orders: Number(r.orders),
        revenue: Number(r.revenue),
        deliveredRevenue: Number(r.delivered_revenue),
        lastScanAt: r.last_scan_at ? new Date(r.last_scan_at) : null,
      },
    ]),
  );
}

export async function listDoctors(): Promise<DoctorRow[]> {
  return getDb().select().from(doctors).orderBy(asc(doctors.code));
}

export async function getDoctor(code: string): Promise<DoctorRow | null> {
  const c = normalizeDoctorCode(code);
  if (!c) return null;
  const [row] = await getDb().select().from(doctors).where(eq(doctors.code, c)).limit(1);
  return row ?? null;
}

export async function doctorDailyScans(code: string, days: number): Promise<{ day: string; scans: number; orders: number }[]> {
  const rows = (await getDb().execute(sql`
    with days as (
      select (current_date - g)::date as day from generate_series(0, ${days - 1}) g
    )
    select to_char(days.day, 'YYYY-MM-DD') as day,
      (select count(*)::int from doctor_scans s where s.doctor_code = ${code} and (s.created_at at time zone 'Asia/Tashkent')::date = days.day) as scans,
      (select count(*)::int from orders o where o.doctor_code = ${code} and o.status <> 'cancelled' and (o.created_at at time zone 'Asia/Tashkent')::date = days.day) as orders
    from days order by days.day`)) as unknown as { day: string; scans: number; orders: number }[];
  return rows.map((r) => ({ day: r.day, scans: Number(r.scans), orders: Number(r.orders) }));
}

export interface DoctorOrderRow {
  number: string;
  createdAt: Date;
  total: number;
  status: string;
  via: DoctorVia | null;
  phone9: string | null;
  items: string;
}

export async function doctorOrders(code: string, limit = 50): Promise<DoctorOrderRow[]> {
  const rows = await getDb()
    .select({ number: orders.number, id: orders.id, createdAt: orders.createdAt, total: orders.total, status: orders.status, via: orders.doctorVia, customer: orders.customer, items: orders.items })
    .from(orders)
    .where(eq(orders.doctorCode, code))
    .orderBy(sql`${orders.createdAt} desc`)
    .limit(limit);
  return rows.map((r) => {
    const digits = (r.customer?.phone ?? "").replace(/\D/g, "");
    return {
      number: r.number ?? String(r.id),
      createdAt: r.createdAt,
      total: r.total,
      status: r.status,
      via: r.via,
      phone9: digits.length >= 9 ? digits.slice(-9) : null,
      items: (r.items ?? []).map((i) => (i.quantity > 1 ? `${i.name} × ${i.quantity}` : i.name)).join(", "),
    };
  });
}

/** Distinct phones with two or more credited orders: the families who came back. */
export async function doctorRepeatCustomers(code: string): Promise<number> {
  const rows = (await getDb().execute(sql`
    select count(*)::int as n from (
      select right(regexp_replace(customer->>'phone', '\\D', '', 'g'), 9) as p
      from orders where doctor_code = ${code} and status <> 'cancelled'
      group by 1 having count(*) > 1
    ) t`)) as unknown as { n: number }[];
  return Number(rows[0]?.n ?? 0);
}
