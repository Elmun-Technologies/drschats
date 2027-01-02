import Link from "next/link";
import { notFound } from "next/navigation";
import type { OrderStatus } from "@/lib/db/schema";
import { toggleDoctor } from "@/app/admin/_actions/doctors";
import { CopyButton } from "@/components/admin/CopyButton";
import { DoctorForm } from "@/components/admin/DoctorForm";
import { Card, EmptyState, Metric, Notice, PageHeader, Pill, TableWrap, buttonClass, linkClass, secondaryButtonClass, smallButtonClass, som, somShort, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { STATUS_LABEL, STATUS_TONE, formatDateTime } from "@/lib/admin/order-labels";
import { SITE_URL } from "@/lib/config/site";
import { doctorBonus, doctorLinkPath } from "@/lib/doctors/rules";
import { brandedQrSvg } from "@/lib/doctors/qr-svg";
import { doctorDailyScans, doctorOrders, doctorRepeatCustomers, doctorStats, getDoctor, readDoctorSettings } from "@/lib/doctors/store";
import { formatNumber } from "@/lib/utils";
import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, t } from "@/lib/admin/i18n/server";

export const generateMetadata = () => adminTitle("Doktor");

const DAYS = 30;

export default async function DoctorPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireAdmin();
  const doctor = await getDoctor(decodeURIComponent((await params).code));
  if (!doctor) notFound();
  const { created } = await searchParams;
  const link = `${SITE_URL}${doctorLinkPath(doctor.code)}`;
  const [stats, daily, orders, repeat, settings, qr] = await Promise.all([
    doctorStats(DAYS),
    doctorDailyScans(doctor.code, DAYS),
    doctorOrders(doctor.code),
    doctorRepeatCustomers(doctor.code),
    readDoctorSettings(),
    brandedQrSvg(link),
  ]);
  const s = stats.get(doctor.code);
  const max = Math.max(1, ...daily.map((d) => d.scans), ...daily.map((d) => d.orders));
  const VIA: Record<string, string> = { qr: t("QR skaner"), code: t("Kod kassada"), phone: t("Takroriy (telefon)") };

  return (
    <>
      <PageHeader
        eyebrow={t("Doktorlar")}
        title={doctor.fullName}
        lead={
          <span className="inline-flex flex-wrap items-center gap-2">
            <Pill tone={doctor.active ? "dark" : "muted"}>{doctor.active ? t("Faol") : t("Oʻchirilgan")}</Pill>
            <span className="font-mono font-semibold tracking-wide">{doctor.code}</span>
            <span>{[doctor.specialty, doctor.clinic, doctor.district].filter(Boolean).join(" · ")}</span>
          </span>
        }
        actions={
          <>
            <a href={`/admin/doctors/${doctor.code}/card`} target="_blank" rel="noopener" className={buttonClass}>{t("Kartochkani chop etish")}</a>
            <a href={`/admin/doctors/${doctor.code}/card?lang=ru`} target="_blank" rel="noopener" className={secondaryButtonClass}>{t("Kartochka (RU)")}</a>
            <form action={toggleDoctor}>
              <input type="hidden" name="code" value={doctor.code} />
              <button type="submit" className={secondaryButtonClass}>{doctor.active ? t("Oʻchirib qoʻyish") : t("Yoqish")}</button>
            </form>
            <Link href="/admin/doctors" className={secondaryButtonClass}>{t("← Doktorlar")}</Link>
          </>
        }
      />
      {created && <div className="mb-4"><Notice tone="ok">{t("{code} kodi va QR tayyor. Kartochkani chop eting yoki QR faylini yuklab oling.", { code: doctor.code })}</Notice></div>}

      <div className="mb-5 grid gap-4 xl:grid-cols-[minmax(280px,340px)_minmax(0,1fr)]">
        <Card title={t("QR kod")}>
          <div className="mx-auto w-[200px] rounded-2xl border border-line p-1.5 [&_svg]:block [&_svg]:h-full [&_svg]:w-full" role="img" aria-label={t("QR kod: {link}", { link })} dangerouslySetInnerHTML={{ __html: qr }} />
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-tile px-3 py-2 text-[13px]">
            <span className="min-w-0 flex-1 truncate">{link.replace(/^https?:\/\//, "")}</span>
            <CopyButton text={link} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={`/admin/doctors/${doctor.code}/qr?format=svg`} className={smallButtonClass}>SVG</a>
            <a href={`/admin/doctors/${doctor.code}/qr?format=png`} className={smallButtonClass}>{t("PNG (oddiy)")}</a>
          </div>
          <p className="mt-3 text-[13px] text-muted">{t("Skaner {days} kun saqlanadi; takroriy xaridlar {months} oy shu doktorga yoziladi.", { days: settings.cookieDays, months: settings.repeatMonths })}</p>
        </Card>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Metric label={t("Skanerlar")} value={formatNumber(s?.scans ?? 0)} hint={t("{n} kun", { n: DAYS })} />
            <Metric label={t("Buyurtmalar")} value={formatNumber(s?.orders ?? 0)} hint={t("{n} kun", { n: DAYS })} />
            <Metric label={t("Tushum")} value={somShort(s?.revenue ?? 0)} hint={t("bekor qilinganlarsiz")} />
            <Metric label={t("Takroriy mijozlar")} value={formatNumber(repeat)} hint={t("2+ buyurtma")} />
            <Metric label={t("Bonus (hisoblangan)")} value={somShort(doctorBonus(s?.deliveredRevenue ?? 0, doctor.bonusPercent))} hint={`${doctor.bonusPercent}%`} />
          </div>
          <Card title={t("Skaner va buyurtmalar · {n} kun", { n: DAYS })}>
            <div className="flex h-[160px] items-end gap-1 border-b border-line" role="img" aria-label={t("Kunlik skaner va buyurtmalar grafigi")}>
              {daily.map((d) => (
                <div key={d.day} className="flex h-full flex-1 flex-col justify-end gap-0.5" title={`${d.day}: ${d.scans} / ${d.orders}`}>
                  <div className="rounded-t bg-line-strong" style={{ height: `${(d.scans / max) * 100}%` }} />
                  {d.orders > 0 && <div className="rounded-sm bg-ink" style={{ height: `${(d.orders / max) * 100}%` }} />}
                </div>
              ))}
            </div>
            <p className="mt-2 flex gap-4 text-[12px] text-ink-2"><span>▮ {t("Skaner")}</span><span className="text-ink">▮ {t("Buyurtma")}</span></p>
          </Card>
        </div>
      </div>

      <Card title={t("Buyurtmalar")}>
        {orders.length === 0 ? (
          <EmptyState title={t("Hali buyurtma yoʻq")}>{t("QR skanerlangach va xarid qilingach shu yerda chiqadi.")}</EmptyState>
        ) : (
          <TableWrap>
            <table className={`${tableClass} min-w-[760px]`}>
              <thead>
                <tr>
                  <th className={thClass}>{t("Buyurtma")}</th>
                  <th className={thClass}>{t("Mijoz")}</th>
                  <th className={thClass}>{t("Mahsulot")}</th>
                  <th className={`${thClass} text-right`}>{t("Summa")}</th>
                  <th className={thClass}>{t("Manba")}</th>
                  <th className={thClass}>{t("Holat")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.number}>
                    <td className={tdClass}>
                      <Link href={`/admin/orders/${o.number}`} className={`${linkClass} inline-flex min-h-11 items-center`}>{o.number}</Link>
                      <p className="text-[13px] text-muted">{formatDateTime(o.createdAt)}</p>
                    </td>
                    <td className={`${tdClass} text-[13px] text-ink-2`}>{o.phone9 ? `+998 ${o.phone9.slice(0, 2)} ••• •• ${o.phone9.slice(-2)}` : "—"}</td>
                    <td className={`${tdClass} max-w-[280px] truncate text-[13px]`}>{o.items}</td>
                    <td className={`${tdClass} whitespace-nowrap text-right font-semibold tabular-nums`}>{som(o.total)}</td>
                    <td className={`${tdClass} text-[13px] text-ink-2`}>{o.via ? VIA[o.via] : "—"}</td>
                    <td className={tdClass}><Pill tone={STATUS_TONE[o.status as OrderStatus] ?? "muted"}>{STATUS_LABEL[o.status as OrderStatus] ?? o.status}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </Card>

      <div className="mt-4">
        <Card title={t("Maʼlumotlar")}>
          <DoctorForm doctor={doctor} defaultBonusPercent={settings.defaultBonusPercent} />
        </Card>
      </div>
    </>
  );
}
