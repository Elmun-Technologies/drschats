/*
  Before/after a site release, on the visitor funnel (CJM phase 2, 2026-12-15).

  A release changes conversion, not traffic, so the comparison is on step
  rates over two windows of equal length: the days since the release (capped)
  and as many days right before it. Pure: the caller runs the counts.
*/

export interface Release {
  id: string;
  /** ISO instant the release went live (Tashkent offset). */
  at: string;
  label: string;
}

export const RELEASES: Release[] = [
  { id: "cjm-1", at: "2026-12-15T14:00:00+05:00", label: "CJM 1-bosqich: soddalashtirish" },
];

export const COMPARE_MAX_DAYS = 14;
/** Below this many people entering a step, its rate is noise — no verdict. */
export const MIN_SAMPLE = 30;

const DAY = 86_400_000;

export interface Windows {
  before: { from: Date; to: Date };
  after: { from: Date; to: Date };
  days: number;
}

/** null while the release is in the future or less than an hour old. */
export function releaseWindows(release: Release, now: Date, maxDays = COMPARE_MAX_DAYS): Windows | null {
  const at = new Date(release.at);
  const span = Math.min(now.getTime() - at.getTime(), maxDays * DAY);
  if (span < 3_600_000) return null;
  return {
    before: { from: new Date(at.getTime() - span), to: at },
    after: { from: at, to: new Date(at.getTime() + span) },
    days: Math.round((span / DAY) * 10) / 10,
  };
}

export interface StageCounts {
  visitors: number;
  viewed: number;
  carted: number;
  checkout: number;
  purchased: number;
}

export const COMPARE_STEPS = [
  { key: "view", from: "visitors", to: "viewed", label: "Kirdi → mahsulot koʻrdi" },
  { key: "cart", from: "viewed", to: "carted", label: "Koʻrdi → savatga qoʻshdi" },
  { key: "checkout", from: "carted", to: "checkout", label: "Savat → formani boshladi" },
  { key: "order", from: "checkout", to: "purchased", label: "Forma → buyurtma" },
  { key: "total", from: "visitors", to: "purchased", label: "Kirdi → buyurtma (jami)" },
] as const satisfies readonly { key: string; from: keyof StageCounts; to: keyof StageCounts; label: string }[];

export type Verdict = "better" | "worse" | "same" | "little";

export interface StepCompare {
  key: (typeof COMPARE_STEPS)[number]["key"];
  label: string;
  before: { base: number; rate: number | null };
  after: { base: number; rate: number | null };
  /** Percentage points, after − before. */
  delta: number | null;
  verdict: Verdict;
}

function rate(part: number, whole: number): number | null {
  return whole > 0 ? Math.round((Math.min(part, whole) / whole) * 1000) / 10 : null;
}

/*
  Two-proportion z-test at ~90 %: a step only reads better or worse when the
  difference is larger than chance on these sample sizes would give.
*/
function significant(a: number, n1: number, b: number, n2: number): boolean {
  const p = (a + b) / (n1 + n2);
  const se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  if (se === 0) return false;
  return Math.abs(b / n2 - a / n1) / se >= 1.645;
}

export function compareFunnels(before: StageCounts, after: StageCounts): StepCompare[] {
  return COMPARE_STEPS.map((step) => {
    const n1 = before[step.from];
    const n2 = after[step.from];
    const a = Math.min(before[step.to], n1);
    const b = Math.min(after[step.to], n2);
    const r1 = rate(a, n1);
    const r2 = rate(b, n2);
    const delta = r1 !== null && r2 !== null ? Math.round((r2 - r1) * 10) / 10 : null;
    let verdict: Verdict = "little";
    if (n1 >= MIN_SAMPLE && n2 >= MIN_SAMPLE) verdict = !significant(a, n1, b, n2) ? "same" : b / n2 > a / n1 ? "better" : "worse";
    return { key: step.key, label: step.label, before: { base: n1, rate: r1 }, after: { base: n2, rate: r2 }, delta, verdict };
  });
}
