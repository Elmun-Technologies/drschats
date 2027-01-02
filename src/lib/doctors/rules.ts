/*
  Doctor QR referrals — the pure rules (no database, no request).

  A doctor's QR opens /d/<code>. The scan sets DOCTOR_COOKIE for the window in
  the settings; an order in that window is credited to that doctor. A code the
  customer types at checkout wins over the cookie (they were told it by the
  doctor in person, the cookie may be an older scan). Without either, a phone
  that was already credited to a doctor stays with that doctor for the repeat
  window — infant formula is bought every month, and that is most of what the
  doctor brought. A later scan of another doctor's QR replaces the cookie:
  the last doctor the family saw is the one credited ("last doctor wins").
  Paid ads and other traffic never replace a doctor; they are kept apart in
  orders.attribution.
*/
import type { DoctorVia } from "@/lib/db/schema";

export const DOCTOR_COOKIE = "gv_doc";
export const DOCTOR_SETTINGS_KEY = "doctors.rules";

export interface DoctorSettings {
  /** How long a scan keeps the code in the browser. */
  cookieDays: number;
  /** Repeat orders from a phone credited to a doctor; 0 = only orders with a scan or a code. */
  repeatMonths: number;
  /** Rate for a new doctor; each doctor keeps their own. */
  defaultBonusPercent: number;
}

export const DEFAULT_DOCTOR_SETTINGS: DoctorSettings = { cookieDays: 30, repeatMonths: 6, defaultBonusPercent: 5 };

const CODE_RE = /^DR-?(\d{1,5})$/;

/** "dr-7", "DR007", " Dr-001 " → "DR-007"; anything else → null. */
export function normalizeDoctorCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const m = CODE_RE.exec(raw.trim().toUpperCase());
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isInteger(n) || n <= 0) return null;
  return `DR-${String(n).padStart(3, "0")}`;
}

/** The next free code after the highest one in use. */
export function nextDoctorCode(existing: readonly string[]): string {
  let max = 0;
  for (const code of existing) {
    const n = Number(normalizeDoctorCode(code)?.slice(3));
    if (n > max) max = n;
  }
  return `DR-${String(max + 1).padStart(3, "0")}`;
}

/** The path segment of a code's QR link: /d/dr-001. */
export function doctorLinkPath(code: string): string {
  return `/d/${code.toLowerCase()}`;
}

/**
 * Where a scan lands: the doctor's landing page in the site's default locale,
 * tagged so first-party analytics and GA see the source. Only a site path is
 * accepted (a stored "https://…" or "//host" would make the QR an open redirect).
 */
export function landingUrl(code: string, landingPath: string | null | undefined, locale: "uz" | "ru" = "uz"): string {
  const path = safeLandingPath(landingPath);
  const search = new URLSearchParams({ utm_source: "doctor", utm_medium: "qr", utm_content: code.toLowerCase() });
  return `/${locale}${path}?${search.toString()}`;
}

export function safeLandingPath(path: string | null | undefined): string {
  const p = (path ?? "").trim();
  if (!/^\/[a-z0-9\-/]*$/.test(p) || p.startsWith("//") || p.includes("..")) return "/brands/picot";
  return p.length > 1 ? p.replace(/\/+$/, "") : "/brands/picot";
}

export interface DoctorChoiceInput {
  /** Typed at checkout, normalised, and checked to be an active doctor. */
  typed: string | null;
  /** From DOCTOR_COOKIE, checked to be an active doctor. */
  cookie: string | null;
  /** The doctor of this phone's last credited order inside the repeat window, if still active. */
  phone: string | null;
}

export function chooseDoctor({ typed, cookie, phone }: DoctorChoiceInput): { code: string; via: DoctorVia } | null {
  if (typed) return { code: typed, via: "code" };
  if (cookie) return { code: cookie, via: "qr" };
  if (phone) return { code: phone, via: "phone" };
  return null;
}

export function parseDoctorSettings(raw: string | null | undefined): DoctorSettings {
  if (!raw) return DEFAULT_DOCTOR_SETTINGS;
  try {
    const v = JSON.parse(raw) as Partial<Record<keyof DoctorSettings, unknown>>;
    const int = (x: unknown, min: number, max: number, fallback: number) => {
      const n = Number(x);
      return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
    };
    return {
      cookieDays: int(v.cookieDays, 1, 180, DEFAULT_DOCTOR_SETTINGS.cookieDays),
      repeatMonths: int(v.repeatMonths, 0, 24, DEFAULT_DOCTOR_SETTINGS.repeatMonths),
      defaultBonusPercent: int(v.defaultBonusPercent, 0, 30, DEFAULT_DOCTOR_SETTINGS.defaultBonusPercent),
    };
  } catch {
    return DEFAULT_DOCTOR_SETTINGS;
  }
}

/** Bonus on delivered revenue, rounded down to whole so'm. Informational: nothing is paid from the site. */
export function doctorBonus(deliveredRevenue: number, percent: number): number {
  if (!(deliveredRevenue > 0) || !(percent > 0)) return 0;
  return Math.floor((deliveredRevenue * percent) / 100);
}
