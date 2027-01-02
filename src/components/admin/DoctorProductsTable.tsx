import Link from "next/link";
import { EmptyState, TableWrap, linkClass, som, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { t } from "@/lib/admin/i18n/server";
import type { DoctorProductRow } from "@/lib/doctors/products";
import { formatNumber } from "@/lib/utils";

/*
  Per product: how many of the doctors' families opened it, put it in the
  cart, and bought it — the funnel that shows what they want and where they
  stop. On the list page it also names the doctor who sells it most.
*/
export function DoctorProductsTable({ rows, doctorHref }: { rows: DoctorProductRow[]; doctorHref?: (code: string) => string }) {
  if (rows.length === 0) {
    return <EmptyState title={t("Hali maʼlumot yoʻq")}>{t("QR orqali kelgan oilalar mahsulot koʻrsa yoki sotib olsa, shu yerda chiqadi.")}</EmptyState>;
  }
  const maxQty = Math.max(1, ...rows.map((r) => r.quantity));
  return (
    <TableWrap>
      <table className={`${tableClass} min-w-[900px]`}>
        <thead>
          <tr>
            <th className={thClass}>{t("Mahsulot")}</th>
            <th className={`${thClass} text-right`}>{t("Koʻrgan")}</th>
            <th className={`${thClass} text-right`}>{t("Savatga")}</th>
            <th className={`${thClass} text-right`}>{t("Buyurtma")}</th>
            <th className={`${thClass} text-right`}>{t("Dona")}</th>
            <th className={`${thClass} text-right`}>{t("Tushum")}</th>
            {doctorHref && <th className={thClass}>{t("Eng koʻp sotgan doktor")}</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.slug}>
              <td className={tdClass}>
                <Link href={`/admin/products?q=${encodeURIComponent(r.slug)}`} className={`${linkClass} inline-flex min-h-11 items-center`}>{r.name}</Link>
                <div className="mt-1 h-1.5 w-full max-w-[240px] overflow-hidden rounded-full bg-tile" aria-hidden="true">
                  <div className="h-full rounded-full bg-ink" style={{ width: `${(r.quantity / maxQty) * 100}%` }} />
                </div>
              </td>
              <td className={`${tdClass} text-right tabular-nums text-ink-2`}>{formatNumber(r.viewers)}</td>
              <td className={`${tdClass} text-right tabular-nums text-ink-2`}>{formatNumber(r.carts)}</td>
              <td className={`${tdClass} text-right tabular-nums`}>{formatNumber(r.orders)}</td>
              <td className={`${tdClass} text-right font-semibold tabular-nums`}>{formatNumber(r.quantity)}</td>
              <td className={`${tdClass} whitespace-nowrap text-right font-semibold tabular-nums`}>{som(r.revenue)}</td>
              {doctorHref && (
                <td className={`${tdClass} text-[13px]`}>
                  {r.topDoctor ? <Link href={doctorHref(r.topDoctor)} className={`${linkClass} font-mono`}>{r.topDoctor}</Link> : "—"}
                  {r.doctors > 1 && <span className="ml-1.5 text-muted">{t("+{n} doktor", { n: r.doctors - 1 })}</span>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}
