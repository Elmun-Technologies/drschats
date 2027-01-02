import "server-only";

import { createHash } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db/client";
import { doctorScans, doctors, orders, siteSettings, type DoctorVia } from "@/lib/db/schema";
import { mergeProductRows, type DoctorProductRow } from "./products";
import { chooseDoctor, DEFAULT_DOCTOR_SETTINGS, DOCTOR_SETTINGS_KEY, normalizeDoctorCode, parseDoctorSettings, type DoctorSettings } from "./rules";

/*
  Doctor QR referrals — the database side (db/migrations/0062). Rules live in
  ./rules.ts; the admin screens read through here; the checkout calls
  creditOrderToDoctor after the order is stored.
*/

export type DoctorRow = typeof doctors.$inferSelect;
export type { DoctorProductRow };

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
  customers: number;
  lastScanAt: Date | null;
}

type Window = { from: string; to: string };

/** The window's edges as timestamps: Tashkent midnight of `from`, and of the day after `to`. */
function edges(r: Window) {
  return {
    start: sql`((${r.from})::date)::timestamp at time zone 'Asia/Tashkent'`,
    end: sql`((${r.to})::date + 1)::timestamp at time zone 'Asia/Tashkent'`,
  };
}

/** Scans, orders, revenue and families per doctor in the window (cancelled orders left out). */
export async function doctorStats(range: Window): Promise<Map<string, DoctorStats>> {
  const { start, end } = edges(range);
  const rows = (await getDb().execute(sql`
    select d.code,
      coalesce(s.scans, 0)::int as scans,
      ls.last_scan_at,
      coalesce(o.orders, 0)::int as orders,
      coalesce(o.revenue, 0)::bigint as revenue,
      coalesce(o.delivered_revenue, 0)::bigint as delivered_revenue,
      coalesce(o.customers, 0)::int as customers
    from doctors d
    left join (
      select doctor_code, count(*) as scans from doctor_scans
      where created_at >= ${start} and created_at < ${end} group by doctor_code
    ) s on s.doctor_code = d.code
    left join (select doctor_code, max(created_at) as last_scan_at from doctor_scans group by doctor_code) ls on ls.doctor_code = d.code
    left join (
      select doctor_code, count(*) as orders, sum(total) as revenue,
        sum(total) filter (where status = 'delivered') as delivered_revenue,
        count(distinct right(regexp_replace(customer->>'phone', '\\D', '', 'g'), 9)) as customers
      from orders
      where doctor_code is not null and status <> 'cancelled' and created_at >= ${start} and created_at < ${end}
      group by doctor_code
    ) o on o.doctor_code = d.code`)) as unknown as {
    code: string; scans: number; last_scan_at: string | Date | null; orders: number; revenue: string | number; delivered_revenue: string | number; customers: number;
  }[];
  return new Map(
    rows.map((r) => [
      r.code,
      {
        code: r.code,
        scans: Number(r.scans),
        orders: Number(r.orders),
        revenue: Number(r.revenue),
        deliveredRevenue: Number(r.delivered_revenue),
        customers: Number(r.customers),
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

export interface DoctorDay {
  day: string;
  scans: number;
  orders: number;
  revenue: number;
}

/** One row per Tashkent day of the window, zero days included; one doctor or all of them (code null). */
export async function doctorDaily(range: Window, code: string | null = null): Promise<DoctorDay[]> {
  const { start, end } = edges(range);
  const rows = (await getDb().execute(sql`
    with days as (
      select g::date as day from generate_series((${range.from})::date, (${range.to})::date, interval '1 day') g
    ),
    s as (
      select (created_at at time zone 'Asia/Tashkent')::date as day, count(*)::int as n
      from doctor_scans
      where created_at >= ${start} and created_at < ${end} and (${code}::text is null or doctor_code = ${code})
      group by 1
    ),
    o as (
      select (created_at at time zone 'Asia/Tashkent')::date as day, count(*)::int as n, sum(total)::bigint as revenue
      from orders
      where doctor_code is not null and status <> 'cancelled' and created_at >= ${start} and created_at < ${end}
        and (${code}::text is null or doctor_code = ${code})
      group by 1
    )
    select to_char(days.day, 'YYYY-MM-DD') as day, coalesce(s.n, 0) as scans, coalesce(o.n, 0) as orders, coalesce(o.revenue, 0) as revenue
    from days left join s on s.day = days.day left join o on o.day = days.day
    order by days.day`)) as unknown as { day: string; scans: number; orders: number; revenue: string | number }[];
  return rows.map((r) => ({ day: r.day, scans: Number(r.scans), orders: Number(r.orders), revenue: Number(r.revenue) }));
}

/**
 * What the doctors' families want, per product: who looked at it and put it
 * in the cart (the site's own visitor journey, tied to the doctor through the
 * QR's utm_content), and what they bought (credited orders). One doctor, or
 * all of them when code is null.
 */
export async function doctorProducts(range: Window, code: string | null = null): Promise<DoctorProductRow[]> {
  const { start, end } = edges(range);
  const db = getDb();
  const [bought, interest] = (await Promise.all([
    db.execute(sql`
      select i->>'slug' as slug, max(i->>'name') as name, o.doctor_code,
        count(distinct o.id)::int as orders,
        sum(greatest((i->>'quantity')::int, 0))::int as quantity,
        sum(greatest((i->>'quantity')::int, 0) * coalesce((i->>'unitPrice')::numeric, 0))::bigint as revenue
      from orders o cross join lateral jsonb_array_elements(o.items) i
      where o.doctor_code is not null and o.status <> 'cancelled' and o.created_at >= ${start} and o.created_at < ${end}
        and (${code}::text is null or o.doctor_code = ${code})
      group by 1, 3`),
    db.execute(sql`
      with dv as (
        select v.id, upper(coalesce(
          case when v.last_touch->>'source' = 'doctor' then v.last_touch->>'content' end,
          case when v.first_touch->>'source' = 'doctor' then v.first_touch->>'content' end
        )) as code
        from visitors v
        where v.last_touch->>'source' = 'doctor' or v.first_touch->>'source' = 'doctor'
      )
      select e.product_slug as slug, max(coalesce(p.content->'name'->>'uz', e.product_slug)) as name,
        count(distinct e.visitor_id) filter (where e.type = 'view_item')::int as viewers,
        count(distinct e.visitor_id) filter (where e.type = 'add_to_cart')::int as carts
      from visitor_events e
      join dv on dv.id = e.visitor_id
      left join products p on p.slug = e.product_slug
      where e.product_slug is not null and e.type in ('view_item', 'add_to_cart')
        and e.created_at >= ${start} and e.created_at < ${end}
        and (${code}::text is null or dv.code = ${code})
      group by 1`),
  ])) as unknown as [
    { slug: string; name: string | null; doctor_code: string; orders: number; quantity: number; revenue: string | number }[],
    { slug: string; name: string | null; viewers: number; carts: number }[],
  ];
  return mergeProductRows(bought, interest);
}

/** The product each doctor's families bought most in the window (by quantity). */
export async function doctorTopProducts(range: Window): Promise<Map<string, { name: string; quantity: number }>> {
  const { start, end } = edges(range);
  const rows = (await getDb().execute(sql`
    select distinct on (doctor_code) doctor_code, name, quantity from (
      select o.doctor_code, max(i->>'name') as name, sum(greatest((i->>'quantity')::int, 0))::int as quantity
      from orders o cross join lateral jsonb_array_elements(o.items) i
      where o.doctor_code is not null and o.status <> 'cancelled' and o.created_at >= ${start} and o.created_at < ${end}
      group by o.doctor_code, i->>'slug'
    ) t
    order by doctor_code, quantity desc, name`)) as unknown as { doctor_code: string; name: string; quantity: number }[];
  return new Map(rows.map((r) => [r.doctor_code, { name: r.name, quantity: Number(r.quantity) }]));
}

/** How credited orders came in the window: QR scan, code typed at checkout, or a repeat purchase by phone. */
export async function doctorViaBreakdown(range: Window, code: string | null = null): Promise<{ via: DoctorVia; orders: number; revenue: number }[]> {
  const { start, end } = edges(range);
  const rows = (await getDb().execute(sql`
    select doctor_via as via, count(*)::int as orders, coalesce(sum(total), 0)::bigint as revenue
    from orders
    where doctor_code is not null and doctor_via is not null and status <> 'cancelled' and created_at >= ${start} and created_at < ${end}
      and (${code}::text is null or doctor_code = ${code})
    group by 1`)) as unknown as { via: DoctorVia; orders: number; revenue: string | number }[];
  return rows.map((r) => ({ via: r.via, orders: Number(r.orders), revenue: Number(r.revenue) }));
}

/** Infant formula sold in the window (the picot- lines, lib/catalog/formula.ts): through doctors, and everything else. */
export async function formulaChannelShare(range: Window): Promise<{ doctor: { orders: number; revenue: number }; other: { orders: number; revenue: number } }> {
  const { start, end } = edges(range);
  const rows = (await getDb().execute(sql`
    select (o.doctor_code is not null) as via_doctor, count(distinct o.id)::int as orders,
      coalesce(sum(greatest((i->>'quantity')::int, 0) * coalesce((i->>'unitPrice')::numeric, 0)), 0)::bigint as revenue
    from orders o cross join lateral jsonb_array_elements(o.items) i
    where o.status <> 'cancelled' and o.created_at >= ${start} and o.created_at < ${end} and i->>'slug' like 'picot-%'
    group by 1`)) as unknown as { via_doctor: boolean; orders: number; revenue: string | number }[];
  const pick = (v: boolean) => {
    const r = rows.find((x) => x.via_doctor === v);
    return { orders: Number(r?.orders ?? 0), revenue: Number(r?.revenue ?? 0) };
  };
  return { doctor: pick(true), other: pick(false) };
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

export async function doctorOrders(code: string, range: Window | null = null, limit = 100): Promise<DoctorOrderRow[]> {
  const inWindow = range ? (({ start, end }) => sql`${orders.createdAt} >= ${start} and ${orders.createdAt} < ${end}`)(edges(range)) : undefined;
  const rows = await getDb()
    .select({ number: orders.number, id: orders.id, createdAt: orders.createdAt, total: orders.total, status: orders.status, via: orders.doctorVia, customer: orders.customer, items: orders.items })
    .from(orders)
    .where(and(eq(orders.doctorCode, code), inWindow))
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
