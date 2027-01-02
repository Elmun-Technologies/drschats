import Link from "next/link";
import { saveDoctorRules } from "@/app/admin/_actions/doctors";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, ChipNav, EmptyState, Field, Metric, PageHeader, Pill, SectionTitle, TableWrap, buttonClass, inputClass, linkClass, som, somShort, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/admin/order-labels";
import { doctorBonus } from "@/lib/doctors/rules";
import { doctorStats, listDoctors, readDoctorSettings } from "@/lib/doctors/store";
import { formatNumber } from "@/lib/utils";
import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, t } from "@/lib/admin/i18n/server";

export const generateMetadata = () => adminTitle("Doktorlar");

const PERIODS = [7, 30, 90, 365] as const;

function percent(part: number, whole: number): string {
  return whole > 0 ? `${((part / whole) * 100).toFixed(1).replace(".", ",")}%` : "—";
}

export default async function AdminDoctorsPage({ searchParams }: { searchParams: Promise<{ days?: string; q?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const days = (PERIODS as readonly number[]).includes(Number(params.days)) ? Number(params.days) : 30;
  const q = params.q?.trim().toLowerCase() ?? "";
  const [all, stats, settings] = await Promise.all([listDoctors(), doctorStats(days), readDoctorSettings()]);
  const rows = all
    .filter((d) => !q || [d.code, d.fullName, d.clinic ?? "", d.district ?? ""].some((v) => v.toLowerCase().includes(q)))
    .map((d) => {
      const s = stats.get(d.code);
      const revenue = s?.revenue ?? 0;
      return { doctor: d, scans: s?.scans ?? 0, orders: s?.orders ?? 0, revenue, bonus: doctorBonus(s?.deliveredRevenue ?? 0, d.bonusPercent), lastScanAt: s?.lastScanAt ?? null };
    })
    .sort((a, b) => b.revenue - a.revenue || a.doctor.code.localeCompare(b.doctor.code));
  const total = rows.reduce(
    (acc, r) => ({ scans: acc.scans + r.scans, orders: acc.orders + r.orders, revenue: acc.revenue + r.revenue, bonus: acc.bonus + r.bonus }),
    { scans: 0, orders: 0, revenue: 0, bonus: 0 },
  );
  const active = all.filter((d) => d.active).length;
  const neverScanned = all.filter((d) => d.active && !stats.get(d.code)?.lastScanAt).length;

  return (
    <>
      <PageHeader
        title={t("Doktorlar")}
        lead={t("Har doktorning QR kodi va kodi. QR skaneri {days} kun saqlanadi, buyurtma shu doktorga yoziladi; kassada kiritilgan kod ustun. Reklama doktorni almashtirmaydi.", { days: settings.cookieDays })}
        actions={<Link href="/admin/doctors/new" className={buttonClass}>{t("+ Doktor qoʻshish")}</Link>}
      />
      <ChipNav
        label={t("Davr")}
        className="mb-4"
        items={PERIODS.map((p) => ({ href: `/admin/doctors?days=${p}${q ? `&q=${encodeURIComponent(q)}` : ""}`, label: t("{n} kun", { n: p }), active: p === days }))}
      />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Metric label={t("Faol doktorlar")} value={`${formatNumber(active)} / ${formatNumber(all.length)}`} hint={neverScanned ? t("{n} tasida hali skaner yoʻq", { n: formatNumber(neverScanned) }) : undefined} />
        <Metric label={t("QR skanerlar")} value={formatNumber(total.scans)} hint={t("{n} kun", { n: days })} />
        <Metric label={t("Buyurtmalar")} value={formatNumber(total.orders)} hint={t("konversiya {p}", { p: percent(total.orders, total.scans) })} />
        <Metric label={t("Tushum")} value={somShort(total.revenue)} hint={t("bekor qilinganlarsiz")} />
        <Metric label={t("Bonus (hisoblangan)")} value={somShort(total.bonus)} hint={t("yetkazilgan buyurtmalardan")} />
      </div>

      <SectionTitle>{t("Roʻyxat")}</SectionTitle>
      <form role="search" action="/admin/doctors" className="mb-4 flex flex-wrap gap-2">
        <input type="hidden" name="days" value={days} />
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
            <table className={`${tableClass} min-w-[960px]`}>
              <thead>
                <tr>
                  <th className={thClass}>{t("Doktor")}</th>
                  <th className={thClass}>{t("Kod")}</th>
                  <th className={thClass}>{t("Klinika · tuman")}</th>
                  <th className={`${thClass} text-right`}>{t("Skaner")}</th>
                  <th className={`${thClass} text-right`}>{t("Buyurtma")}</th>
                  <th className={`${thClass} text-right`}>{t("Konversiya")}</th>
                  <th className={`${thClass} text-right`}>{t("Tushum")}</th>
                  <th className={`${thClass} text-right`}>{t("Bonus")}</th>
                  <th className={thClass}>{t("Holat")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.doctor.code}>
                    <td className={tdClass}>
                      <Link href={`/admin/doctors/${r.doctor.code}`} className={`${linkClass} inline-flex min-h-11 items-center`}>{r.doctor.fullName}</Link>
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
                    <td className={`${tdClass} whitespace-nowrap text-right font-semibold tabular-nums`}>{som(r.revenue)}</td>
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
