import Link from "next/link";
import { saveDoctorRules } from "@/app/admin/_actions/doctors";
import { ActionForm } from "@/components/admin/ActionForm";
import { ShareBar } from "@/components/admin/charts";
import { DoctorCalendar, DoctorDailyBars, MeasureTabs, RangeBar, parseMeasure, rangeLabel, type Measure } from "@/components/admin/DoctorReport";
import { DoctorProductsTable } from "@/components/admin/DoctorProductsTable";
import { Card, EmptyState, Field, Metric, PageHeader, Pill, SectionTitle, TableWrap, buttonClass, inputClass, linkClass, som, somShort, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/admin/order-labels";
import { parseDayRange, previousRange, rangeQuery } from "@/lib/doctors/range";
import { doctorBonus } from "@/lib/doctors/rules";
import { doctorDaily, doctorProducts, doctorStats, doctorTopProducts, doctorViaBreakdown, formulaChannelShare, listDoctors, readDoctorSettings } from "@/lib/doctors/store";
import { cn, formatNumber } from "@/lib/utils";
import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, t } from "@/lib/admin/i18n/server";

export const generateMetadata = () => adminTitle("Doktorlar");

type Params = { from?: string; to?: string; p?: string; m?: string; v?: string; q?: string };

function percent(part: number, whole: number): string {
  return whole > 0 ? `${((part / whole) * 100).toFixed(1).replace(".", ",")}%` : "—";
}

export default async function AdminDoctorsPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin();
  const params = await searchParams;
  const range = parseDayRange(params);
  const measure = parseMeasure(params.m);
  const view = params.v === "chart" ? "chart" : "calendar";
  const q = params.q?.trim().toLowerCase() ?? "";
  const [all, stats, prevStats, daily, products, top, via, formula, settings] = await Promise.all([
    listDoctors(),
    doctorStats(range),
    doctorStats(previousRange(range)),
    doctorDaily(range),
    doctorProducts(range),
    doctorTopProducts(range),
    doctorViaBreakdown(range),
    formulaChannelShare(range),
    readDoctorSettings(),
  ]);
  const keep = { m: measure === "orders" ? undefined : measure, v: view === "chart" ? "chart" : undefined, q: params.q?.trim() || undefined };
  const href = (over: Partial<typeof keep> & { from?: string; to?: string } = {}) =>
    `/admin/doctors?${rangeQuery({ from: over.from ?? range.from, to: over.to ?? range.to }, { ...keep, ...over, from: undefined, to: undefined })}`;

  const rows = all
    .filter((d) => !q || [d.code, d.fullName, d.clinic ?? "", d.district ?? ""].some((v) => v.toLowerCase().includes(q)))
    .map((d) => {
      const s = stats.get(d.code);
      return {
        doctor: d,
        scans: s?.scans ?? 0,
        orders: s?.orders ?? 0,
        customers: s?.customers ?? 0,
        revenue: s?.revenue ?? 0,
        bonus: doctorBonus(s?.deliveredRevenue ?? 0, d.bonusPercent),
        lastScanAt: s?.lastScanAt ?? null,
        top: top.get(d.code) ?? null,
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.orders - a.orders || b.scans - a.scans || a.doctor.code.localeCompare(b.doctor.code));
  const sum = (m: Map<string, { scans: number; orders: number; revenue: number; customers: number; deliveredRevenue: number; code: string }>) => {
    let scans = 0, orders = 0, revenue = 0, customers = 0, bonus = 0;
    for (const s of m.values()) {
      scans += s.scans; orders += s.orders; revenue += s.revenue; customers += s.customers;
      bonus += doctorBonus(s.deliveredRevenue, all.find((d) => d.code === s.code)?.bonusPercent ?? 0);
    }
    return { scans, orders, revenue, customers, bonus };
  };
  const total = sum(stats);
  const prev = sum(prevStats);
  const active = all.filter((d) => d.active).length;
  const working = [...stats.values()].filter((s) => s.scans > 0 || s.orders > 0).length;
  const VIA: Record<string, string> = { qr: t("QR skaner"), code: t("Kod kassada"), phone: t("Takroriy (telefon)") };

  return (
    <>
      <PageHeader
        title={t("Doktorlar")}
        lead={t("Har doktorning QR kodi va kodi. QR skaneri {days} kun saqlanadi, buyurtma shu doktorga yoziladi; kassada kiritilgan kod ustun. Reklama doktorni almashtirmaydi.", { days: settings.cookieDays })}
        actions={<Link href="/admin/doctors/new" className={buttonClass}>{t("+ Doktor qoʻshish")}</Link>}
      />
      <RangeBar range={range} basePath="/admin/doctors" extra={keep} />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Metric label={t("Ishlayotgan doktorlar")} value={`${formatNumber(working)} / ${formatNumber(active)}`} hint={t("skaner yoki buyurtmasi bor")} />
        <Metric label={t("QR skanerlar")} value={formatNumber(total.scans)} delta={{ current: total.scans, previous: prev.scans }} hint={t("oldingi davrga nisbatan")} />
        <Metric label={t("Buyurtmalar")} value={formatNumber(total.orders)} delta={{ current: total.orders, previous: prev.orders }} hint={t("konversiya {p}", { p: percent(total.orders, total.scans) })} />
        <Metric label={t("Mijozlar")} value={formatNumber(total.customers)} delta={{ current: total.customers, previous: prev.customers }} hint={t("turli telefonlar")} />
        <Metric label={t("Tushum")} value={somShort(total.revenue)} delta={{ current: total.revenue, previous: prev.revenue }} hint={t("bekor qilinganlarsiz")} />
        <Metric label={t("Bonus (hisoblangan)")} value={somShort(total.bonus)} hint={t("yetkazilgan buyurtmalardan")} />
      </div>

      <Card
        title={view === "calendar" ? t("Kalendar · barcha doktorlar") : t("Kunlik grafik · barcha doktorlar")}
        lead={t("{range}. Kunni bossangiz, oʻsha kunning hisoboti ochiladi.", { range: rangeLabel(range) })}
        actions={
          <div className="flex flex-wrap gap-2">
            <MeasureTabs measure={measure} hrefFor={(m: Measure) => href({ m: m === "orders" ? undefined : m })} />
            <div className="flex gap-1 rounded-[14px] bg-tile p-1" role="group" aria-label={t("Koʻrinish")}>
              {(["calendar", "chart"] as const).map((v) => (
                <Link key={v} href={href({ v: v === "chart" ? "chart" : undefined })} aria-current={view === v ? "true" : undefined} className={cn("inline-flex h-11 items-center rounded-[12px] px-3.5 text-[14px] font-semibold", view === v ? "bg-white text-ink shadow-[0_1px_2px_rgba(23,25,27,0.08)]" : "text-ink-2 hover:text-ink")}>
                  {v === "calendar" ? t("Kalendar") : t("Grafik")}
                </Link>
              ))}
            </div>
          </div>
        }
      >
        {view === "calendar" ? (
          <DoctorCalendar daily={daily} measure={measure} dayHref={(day) => href({ from: day, to: day })} selected={range.days === 1 ? range.from : null} />
        ) : (
          <DoctorDailyBars daily={daily} measure={measure} />
        )}
      </Card>

      <div className="my-5 grid gap-4 lg:grid-cols-2">
        <Card title={t("Buyurtmalar qanday keldi")} lead={t("Doktorga yozilgan buyurtmalar, manba boʻyicha.")}>
          <ShareBar parts={via.map((r) => ({ label: VIA[r.via] ?? r.via, value: r.orders, note: som(r.revenue) }))} />
        </Card>
        <Card title={t("Picot sotuvi: doktor orqali va boshqa")} lead={t("Sut aralashmalari tushumi, shu davrda.")}>
          <ShareBar
            format={somShort}
            parts={[
              { label: t("Doktor orqali"), value: formula.doctor.revenue, note: t("{n} buyurtma", { n: formula.doctor.orders }) },
              { label: t("Boshqa kanallar"), value: formula.other.revenue, note: t("{n} buyurtma", { n: formula.other.orders }) },
            ]}
          />
        </Card>
      </div>

      <SectionTitle>{t("Mahsulotlar: oilalar nimani xohlayapti")}</SectionTitle>
      <Card lead={t("Doktor QR kodi orqali kelganlar qaysi mahsulotni koʻrdi, savatga soldi va sotib oldi. «Koʻrgan» va «Savatga» — faqat cookie'ga rozi boʻlgan tashrifchilar, shuning uchun haqiqiy sondan kam.")}>
        <DoctorProductsTable rows={products} doctorHref={(code) => `/admin/doctors/${code}?${rangeQuery(range)}`} />
      </Card>

      <SectionTitle>{t("Roʻyxat")}</SectionTitle>
      <form role="search" action="/admin/doctors" className="mb-4 flex flex-wrap gap-2">
        <input type="hidden" name="from" value={range.from} />
        <input type="hidden" name="to" value={range.to} />
        <input name="q" defaultValue={params.q ?? ""} placeholder={t("Ism, kod yoki klinika")} aria-label={t("Doktorlarni qidirish")} className={`${inputClass} max-w-[440px]`} />
        <button type="submit" className={buttonClass}>{t("Qidirish")}</button>
      </form>
      <Card>
        {rows.length === 0 ? (
          <EmptyState title={t("Doktor yoʻq")} action={<Link href="/admin/doctors/new" className={buttonClass}>{t("+ Doktor qoʻshish")}</Link>}>
            {t("Doktor qoʻshing — tizim unga kod va QR beradi.")}
          </EmptyState>
        ) : (
          <TableWrap>
            <table className={`${tableClass} min-w-[1100px]`}>
              <thead>
                <tr>
                  <th className={thClass}>{t("Doktor")}</th>
                  <th className={thClass}>{t("Kod")}</th>
                  <th className={thClass}>{t("Klinika · tuman")}</th>
                  <th className={`${thClass} text-right`}>{t("Skaner")}</th>
                  <th className={`${thClass} text-right`}>{t("Buyurtma")}</th>
                  <th className={`${thClass} text-right`}>{t("Konversiya")}</th>
                  <th className={`${thClass} text-right`}>{t("Mijozlar")}</th>
                  <th className={`${thClass} text-right`}>{t("Tushum")}</th>
                  <th className={thClass}>{t("Asosiy mahsulot")}</th>
                  <th className={`${thClass} text-right`}>{t("Bonus")}</th>
                  <th className={thClass}>{t("Holat")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.doctor.code}>
                    <td className={tdClass}>
                      <Link href={`/admin/doctors/${r.doctor.code}?${rangeQuery(range)}`} className={`${linkClass} inline-flex min-h-11 items-center`}>{r.doctor.fullName}</Link>
                      {r.doctor.specialty && <p className="text-[13px] text-muted">{r.doctor.specialty}</p>}
                    </td>
                    <td className={`${tdClass} font-mono font-semibold tracking-wide`}>{r.doctor.code}</td>
                    <td className={`${tdClass} text-[13px] text-ink-2`}>{[r.doctor.clinic, r.doctor.district].filter(Boolean).join(" · ") || "—"}</td>
                    <td className={`${tdClass} text-right tabular-nums`}>
                      {formatNumber(r.scans)}
                      {r.lastScanAt && <p className="text-[12px] text-muted">{formatDateTime(r.lastScanAt)}</p>}
                    </td>
                    <td className={`${tdClass} text-right font-semibold tabular-nums`}>{formatNumber(r.orders)}</td>
                    <td className={`${tdClass} text-right tabular-nums text-ink-2`}>{percent(r.orders, r.scans)}</td>
                    <td className={`${tdClass} text-right tabular-nums`}>{formatNumber(r.customers)}</td>
                    <td className={`${tdClass} whitespace-nowrap text-right font-semibold tabular-nums`}>{som(r.revenue)}</td>
                    <td className={`${tdClass} max-w-[220px] text-[13px]`}>
                      {r.top ? <><span className="line-clamp-2">{r.top.name}</span><span className="text-muted">{t("{n} dona", { n: r.top.quantity })}</span></> : <span className="text-muted">—</span>}
                    </td>
                    <td className={`${tdClass} whitespace-nowrap text-right tabular-nums text-ink-2`}>{r.bonus ? som(r.bonus) : "—"}<p className="text-[12px] text-muted">{r.doctor.bonusPercent}%</p></td>
                    <td className={tdClass}>
                      <Pill tone={!r.doctor.active ? "muted" : r.lastScanAt ? "dark" : "yellow"}>
                        {!r.doctor.active ? t("Oʻchirilgan") : r.lastScanAt ? t("Faol") : t("Skaner yoʻq")}
                      </Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>

      <SectionTitle>{t("Qoidalar")}</SectionTitle>
      <Card lead={t("Bonus faqat koʻrsatiladi: yetkazilgan buyurtmalar tushumi × doktor foizi. Toʻlov saytdan qilinmaydi.")}>
        <ActionForm action={saveDoctorRules} submitLabel={t("Saqlash")} className="grid gap-4 sm:grid-cols-3">
          <Field label={t("QR skaner necha kun saqlanadi")} hint="1–180">
            <input name="cookieDays" inputMode="numeric" required defaultValue={settings.cookieDays} className={inputClass} />
          </Field>
          <Field label={t("Takroriy xaridlar shu doktorga, oy")} hint={t("0 — faqat QR yoki kod bilan")}>
            <input name="repeatMonths" inputMode="numeric" required defaultValue={settings.repeatMonths} className={inputClass} />
          </Field>
          <Field label={t("Yangi doktor uchun bonus foizi")} hint="0–30">
            <input name="defaultBonusPercent" inputMode="numeric" required defaultValue={settings.defaultBonusPercent} className={inputClass} />
          </Field>
        </ActionForm>
      </Card>
    </>
  );
}
