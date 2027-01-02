/*
  The date window of the doctor reports (/admin/doctors): two calendar days
  in Tashkent time, both included. Pure, so the admin pages, the SQL in
  ./store.ts and the calendar grid all agree on what "1–15 January" means.
*/

export const RANGE_PRESETS = ["today", "7", "30", "90", "month", "prev-month", "365"] as const;
export type RangePreset = (typeof RANGE_PRESETS)[number];

export interface DayRange {
  /** YYYY-MM-DD, Tashkent day, included. */
  from: string;
  /** YYYY-MM-DD, Tashkent day, included. */
  to: string;
  /** Number of days in the window (≥ 1). */
  days: number;
  /** The preset the window matches, or null for a custom one. */
  preset: RangePreset | null;
}

export const MAX_RANGE_DAYS = 366;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function tashkentToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function toUtc(day: string): number {
  return Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)));
}

function fromUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  return fromUtc(toUtc(day) + n * 86_400_000);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000) + 1;
}

export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !DAY.test(value)) return false;
  return fromUtc(toUtc(value)) === value;
}

export function presetRange(preset: RangePreset, today: string): { from: string; to: string } {
  switch (preset) {
    case "today":
      return { from: today, to: today };
    case "month":
      return { from: `${today.slice(0, 8)}01`, to: today };
    case "prev-month": {
      const firstThis = `${today.slice(0, 8)}01`;
      const lastPrev = addDays(firstThis, -1);
      return { from: `${lastPrev.slice(0, 8)}01`, to: lastPrev };
    }
    default:
      return { from: addDays(today, -(Number(preset) - 1)), to: today };
  }
}

function matchPreset(from: string, to: string, today: string): RangePreset | null {
  return RANGE_PRESETS.find((p) => {
    const r = presetRange(p, today);
    return r.from === from && r.to === to;
  }) ?? null;
}

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Reads ?from=&to= (or ?p=preset) into a window. A missing or broken value
 * falls back to the last 30 days; reversed days are swapped; the end never
 * passes today; a window longer than a year is cut to its last 366 days.
 */
export function parseDayRange(params: { from?: string | string[]; to?: string | string[]; p?: string | string[] }, now: Date = new Date()): DayRange {
  const today = tashkentToday(now);
  const preset = one(params.p);
  let from: string;
  let to: string;
  if (preset && (RANGE_PRESETS as readonly string[]).includes(preset)) {
    ({ from, to } = presetRange(preset as RangePreset, today));
  } else {
    const rawFrom = one(params.from);
    const rawTo = one(params.to);
    to = isDay(rawTo) ? rawTo : today;
    from = isDay(rawFrom) ? rawFrom : addDays(to, -29);
  }
  if (from > to) [from, to] = [to, from];
  if (to > today) to = today;
  if (from > to) from = to;
  if (daysBetween(from, to) > MAX_RANGE_DAYS) from = addDays(to, -(MAX_RANGE_DAYS - 1));
  return { from, to, days: daysBetween(from, to), preset: matchPreset(from, to, today) };
}

/** The window of the same length just before this one, for "vs previous period". */
export function previousRange(range: DayRange): { from: string; to: string } {
  return { from: addDays(range.from, -range.days), to: addDays(range.from, -1) };
}

/** Query string for a window, with any extra params kept (empty values dropped). */
export function rangeQuery(range: { from: string; to: string }, extra: Record<string, string | undefined> = {}): string {
  const q = new URLSearchParams({ from: range.from, to: range.to });
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
  return q.toString();
}

export interface CalendarMonth {
  /** YYYY-MM */
  month: string;
  /** Weeks Monday → Sunday; null = a day outside this month or outside the window. */
  weeks: (string | null)[][];
}

/** Month grids covering the window, weeks starting on Monday, days outside the window blank. */
export function calendarMonths(from: string, to: string): CalendarMonth[] {
  const months: CalendarMonth[] = [];
  let cursor = `${from.slice(0, 8)}01`;
  while (cursor <= to) {
    const month = cursor.slice(0, 7);
    const weekday = (new Date(toUtc(cursor)).getUTCDay() + 6) % 7; // Monday = 0
    const cells: (string | null)[] = Array.from({ length: weekday }, () => null);
    let day = cursor;
    while (day.slice(0, 7) === month) {
      cells.push(day >= from && day <= to ? day : null);
      day = addDays(day, 1);
    }
    while (cells.length % 7) cells.push(null);
    const weeks: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    months.push({ month, weeks });
    cursor = day;
  }
  return months;
}
