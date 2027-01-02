import Link from "next/link";
import type { ReactNode } from "react";
import { ChipNav, buttonClass, inputClass, som, somShort } from "@/components/admin/ui";
import { t } from "@/lib/admin/i18n/server";
import { calendarMonths, presetRange, rangeQuery, tashkentToday, type DayRange, type RangePreset } from "@/lib/doctors/range";
import type { DoctorDay } from "@/lib/doctors/store";
import { cn, formatNumber } from "@/lib/utils";

/*
  The doctor reports' shared pieces (/admin/doctors and /admin/doctors/[code]):
  the date window picker, the measure switch, the calendar (one month grid per
  month, a day's shade = its share of the busiest day, a click opens that day)
  and the day-by-day bars. Server components: every choice is a link or a GET
  form, so a report can be bookmarked or sent to a colleague as it is.
*/

export const MEASURES = ["orders", "revenue", "scans"] as const;
export type Measure = (typeof MEASURES)[number];

export function parseMeasure(raw: string | string[] | undefined): Measure {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return (MEASURES as readonly string[]).includes(v ?? "") ? (v as Measure) : "orders";
}

const PRESET_LABEL: Record<RangePreset, string> = {
  today: "Bugun",
  "7": "7 kun",
  "30": "30 kun",
  "90": "90 kun",
  month: "Shu oy",
  "prev-month": "Oʻtgan oy",
  "365": "365 kun",
};

const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
const WEEKDAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

export function dayLabel(day: string): string {
  return `${Number(day.slice(8, 10))} ${t(MONTHS[Number(day.slice(5, 7)) - 1])}`;
}

export function rangeLabel(range: { from: string; to: string }): string {
  if (range.from === range.to) return `${dayLabel(range.from)} ${range.from.slice(0, 4)}`;
  const sameYear = range.from.slice(0, 4) === range.to.slice(0, 4);
  return `${dayLabel(range.from)}${sameYear ? "" : ` ${range.from.slice(0, 4)}`} – ${dayLabel(range.to)} ${range.to.slice(0, 4)}`;
}

/** Preset chips plus a from–to form. `extra` carries the page's other params (measure, search, view). */
export function RangeBar({ range, basePath, extra = {} }: { range: DayRange; basePath: string; extra?: Record<string, string | undefined> }) {
  const today = tashkentToday();
  const presets = (["today", "7", "30", "90", "month", "prev-month", "365"] as const).map((p) => ({
    href: `${basePath}?${rangeQuery(presetRange(p, today), extra)}`,
    label: t(PRESET_LABEL[p]),
    active: range.preset === p,
  }));
  return (
    <div className="mb-4 flex flex-col gap-3">
      <ChipNav label={t("Davr")} items={presets} />
      <form action={basePath} className="flex flex-wrap items-end gap-2" aria-label={t("Sana oraligʻi")}>
        {Object.entries(extra).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
        <label className="flex flex-col gap-1 text-[13px] font-medium text-ink-2">
          {t("Dan")}
          <input type="date" name="from" defaultValue={range.from} max={today} required className={`${inputClass} w-[170px]`} />
        </label>
        <label className="flex flex-col gap-1 text-[13px] font-medium text-ink-2">
          {t("Gacha")}
          <input type="date" name="to" defaultValue={range.to} max={today} required className={`${inputClass} w-[170px]`} />
        </label>
        <button type="submit" className={buttonClass}>{t("Koʻrsatish")}</button>
        <p className="pb-3 text-[13px] text-muted">{rangeLabel(range)} · {t("{n} kun", { n: range.days })}</p>
      </form>
    </div>
  );
}

const MEASURE_LABEL: Record<Measure, string> = { orders: "Buyurtmalar", revenue: "Tushum", scans: "Skanerlar" };

export function MeasureTabs({ measure, hrefFor }: { measure: Measure; hrefFor: (m: Measure) => string }) {
  return (
    <div className="flex gap-1 rounded-[14px] bg-tile p-1" role="group" aria-label={t("Nimani koʻrsatish")}>
      {MEASURES.map((m) => (
        <Link
          key={m}
          href={hrefFor(m)}
          aria-current={m === measure ? "true" : undefined}
          className={cn(
            "inline-flex h-11 items-center rounded-[12px] px-3.5 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
            m === measure ? "bg-white text-ink shadow-[0_1px_2px_rgba(23,25,27,0.08)]" : "text-ink-2 hover:text-ink",
          )}
        >
          {t(MEASURE_LABEL[m])}
        </Link>
      ))}
    </div>
  );
}

function valueOf(d: DoctorDay, m: Measure): number {
  return m === "orders" ? d.orders : m === "revenue" ? d.revenue : d.scans;
}

function formatMeasure(v: number, m: Measure): string {
  return m === "revenue" ? somShort(v) : formatNumber(v);
}

function shade(v: number, max: number): string {
  return v === 0 ? "var(--color-tile)" : `color-mix(in srgb, var(--color-ink) ${Math.round(14 + (v / max) * 86)}%, var(--color-tile))`;
}

/** A month grid per month of the window; each day links to itself as a one-day window. */
export function DoctorCalendar({ daily, measure, dayHref, selected }: { daily: DoctorDay[]; measure: Measure; dayHref: (day: string) => string; selected?: string | null }) {
  if (daily.length === 0) return null;
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const max = Math.max(1, ...daily.map((d) => valueOf(d, measure)));
  const months = calendarMonths(daily[0].day, daily[daily.length - 1].day);
  const best = daily.reduce((a, b) => (valueOf(b, measure) > valueOf(a, measure) ? b : a), daily[0]);
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {months.map((month) => (
          <section key={month.month} aria-label={`${t(MONTHS[Number(month.month.slice(5, 7)) - 1])} ${month.month.slice(0, 4)}`}>
            <h3 className="mb-2 text-[14px] font-semibold text-ink">{t(MONTHS[Number(month.month.slice(5, 7)) - 1])} {month.month.slice(0, 4)}</h3>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((w) => (
                <span key={w} className="pb-1 text-[12px] text-muted">{t(w)}</span>
              ))}
              {month.weeks.flat().map((day, i) => {
                if (!day) return <span key={i} className="aspect-square" />;
                const d = byDay.get(day) ?? { day, scans: 0, orders: 0, revenue: 0 };
                const v = valueOf(d, measure);
                const dark = v / max > 0.45;
                return (
                  <Link
                    key={day}
                    href={dayHref(day)}
                    title={`${dayLabel(day)}: ${t("{n} skaner", { n: d.scans })}, ${t("{n} buyurtma", { n: d.orders })}, ${som(d.revenue)}`}
                    aria-label={`${dayLabel(day)}: ${formatMeasure(v, measure)}`}
                    className={cn(
                      "flex aspect-square flex-col items-center justify-center rounded-[8px] text-[12px] leading-4 tabular-nums transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40",
                      dark ? "text-white" : "text-ink",
                      selected === day && "ring-2 ring-ink ring-offset-1",
                    )}
                    style={{ backgroundColor: shade(v, max) }}
                  >
                    <span className="font-semibold">{Number(day.slice(8, 10))}</span>
                    {v > 0 && <span className={cn("text-[10px]", dark ? "text-on-dark-2" : "text-ink-2")}>{formatMeasure(v, measure)}</span>}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-ink-2">
        <p>{valueOf(best, measure) > 0 ? <>{t("Eng yaxshi kun:")} <b className="text-ink">{dayLabel(best.day)}</b> — {formatMeasure(valueOf(best, measure), measure)}</> : t("Bu davrda hali maʼlumot yoʻq.")}</p>
        <span className="inline-flex items-center gap-1.5 text-[12px] text-muted" aria-hidden="true">
          {t("kam")}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => <span key={f} className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: shade(f, 1) }} />)}
          {t("koʻp")}
        </span>
      </div>
    </div>
  );
}

/** Day-by-day bars for the window: scans light, orders dark; the revenue measure draws revenue alone. */
export function DoctorDailyBars({ daily, measure }: { daily: DoctorDay[]; measure: Measure }): ReactNode {
  if (daily.length === 0) return null;
  const revenue = measure === "revenue";
  const max = Math.max(1, ...daily.map((d) => (revenue ? d.revenue : Math.max(d.scans, d.orders))));
  return (
    <div>
      <div className="flex h-[180px] items-end gap-[2px] border-b border-line" role="img" aria-label={t("Kunlik grafik")}>
        {daily.map((d) => (
          <div key={d.day} className="flex h-full min-w-0 flex-1 items-end gap-px" title={`${dayLabel(d.day)}: ${t("{n} skaner", { n: d.scans })}, ${t("{n} buyurtma", { n: d.orders })}, ${som(d.revenue)}`}>
            {revenue ? (
              <div className="w-full rounded-t bg-ink" style={{ height: `${(d.revenue / max) * 100}%` }} />
            ) : (
              <>
                <div className="w-1/2 rounded-t bg-line-strong" style={{ height: `${(d.scans / max) * 100}%` }} />
                <div className="w-1/2 rounded-t bg-ink" style={{ height: `${(d.orders / max) * 100}%` }} />
              </>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[12px] tabular-nums text-muted">
        <span>{dayLabel(daily[0].day)}</span>
        <span>{dayLabel(daily[daily.length - 1].day)}</span>
      </div>
      <p className="mt-1 flex gap-4 text-[12px] text-ink-2">
        {revenue ? <span className="text-ink">▮ {t("Tushum")}</span> : <><span>▮ {t("Skaner")}</span><span className="text-ink">▮ {t("Buyurtma")}</span></>}
      </p>
    </div>
  );
}
