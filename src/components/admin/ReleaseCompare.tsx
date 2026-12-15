import { compareFunnels, MIN_SAMPLE, type Release, type StageCounts, type StepCompare, type Verdict, type Windows } from "@/lib/admin/release-compare";
import { Card, Pill, TableWrap, tableClass, tdClass, thClass, type PillTone } from "@/components/admin/ui";
import { formatNumber } from "@/lib/utils";
import { t } from "@/lib/admin/i18n/server";

const VERDICT: Record<Verdict, { label: string; tone: PillTone }> = {
  better: { label: "Yaxshilandi", tone: "dark" },
  worse: { label: "Yomonlashdi", tone: "red" },
  same: { label: "Farq tasodifiy", tone: "neutral" },
  little: { label: "Maʼlumot kam", tone: "muted" },
};

function pct(value: number | null): string {
  return value === null ? "—" : `${value}%`;
}

function Rows({ rows }: { rows: StepCompare[] }) {
  return (
    <TableWrap>
      <table className={tableClass}>
        <thead>
          <tr>
            <th className={thClass}>{t("Bosqich")}</th>
            <th className={`${thClass} text-right`}>{t("Oldin")}</th>
            <th className={`${thClass} text-right`}>{t("Keyin")}</th>
            <th className={`${thClass} text-right`}>{t("Farq, p.p.")}</th>
            <th className={thClass}>{t("Xulosa")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td className={`${tdClass} font-semibold text-ink`}>{t(row.label)}</td>
              <td className={`${tdClass} text-right tabular-nums`}>
                {pct(row.before.rate)} <span className="text-[13px] text-muted">/ {formatNumber(row.before.base)}</span>
              </td>
              <td className={`${tdClass} text-right tabular-nums`}>
                {pct(row.after.rate)} <span className="text-[13px] text-muted">/ {formatNumber(row.after.base)}</span>
              </td>
              <td className={`${tdClass} text-right font-semibold tabular-nums`}>{row.delta === null ? "—" : `${row.delta > 0 ? "+" : ""}${row.delta}`}</td>
              <td className={tdClass}>
                <Pill tone={VERDICT[row.verdict].tone}>{t(VERDICT[row.verdict].label)}</Pill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableWrap>
  );
}

export function ReleaseCompare({
  release,
  windows,
  funnels,
}: {
  release: Release;
  windows: Windows;
  funnels: { all: { before: StageCounts; after: StageCounts }; mobile: { before: StageCounts; after: StageCounts } };
}) {
  const at = new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(release.at));
  const span = windows.days >= 1 ? t("{n} kun", { n: windows.days }) : t("{n} soat", { n: Math.round(windows.days * 24) });
  return (
    <Card
      className="mt-4"
      title={t("Reliz: {label}", { label: t(release.label) })}
      lead={t("{at} dan keyingi {span} va undan oldingi shuncha vaqt. Foiz — oldingi bosqichga kirganlardan; «/ N» — oʻsha bosqichga kirganlar soni.", { at, span })}
    >
      <h3 className="mb-2 text-[15px] font-bold text-ink">{t("Barcha qurilmalar")}</h3>
      <Rows rows={compareFunnels(funnels.all.before, funnels.all.after)} />
      <h3 className="mb-2 mt-6 text-[15px] font-bold text-ink">{t("Faqat telefon")}</h3>
      <Rows rows={compareFunnels(funnels.mobile.before, funnels.mobile.after)} />
      <p className="mt-4 text-[13px] text-muted">
        {t("Xulosa faqat ikkala davrda bosqichga kamida {n} kishi kirgan va farq tasodifdan kattaroq boʻlsa chiqadi (90% ishonch). Aksiya, reklama yoki bayram ham natijaga taʼsir qiladi.", { n: MIN_SAMPLE })}
      </p>
    </Card>
  );
}
