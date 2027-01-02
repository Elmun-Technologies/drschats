import type { Locale } from "@/lib/i18n/routing";

/*
  The running campaign code (New Year 2027), the pure half. The codes
  themselves are ordinary promo_codes rows (migration 0047, editable on
  /admin/promocodes); this only says which rows make up the campaign, how each
  language says its code, and when a row counts as running. Percent and end
  come from the rows, so what a popup or banner states is what the cart
  honours — and switching the code off there switches the popup off too.
*/

export const NEW_YEAR_CAMPAIGN = {
  id: "newyear-2027",
  /** The stored code each language sees first. */
  codes: { uz: "YANGIYIL", ru: "NOVYYGOD" } satisfies Record<Locale, string>,
  /** How the code is written to the customer (what they type is normalised to the stored one: lib/promo/rules.ts). */
  display: { uz: "YANGIYIL", ru: "НОВЫЙ ГОД" } satisfies Record<Locale, string>,
  /** Where the offer leads: the vitamin shelf, code pre-filled (components/checkout/ReferralCapture.tsx). */
  href: "/products/vitamins",
} as const;

export interface CampaignRow {
  code: string;
  kind: "percent" | "fixed";
  value: number;
  startsAt: string | null;
  endsAt: string | null;
  active: boolean;
  maxUses: number | null;
  uses: number;
  phone9: string | null;
  /** The products the code covers; null or empty — all of them. */
  productSlugs: string[] | null;
}

/** What the storefront shows for the running campaign, in the visitor's language. */
export interface LiveCampaign {
  /** The stored code to apply in the cart. */
  code: string;
  /** The code as written to the customer. */
  display: string;
  percent: number;
  /** ISO; the campaign's real end. */
  endsAt: string;
  href: string;
}

/** The same campaign for the cart, which offers the code only when something in it qualifies. */
export interface CartCampaign extends LiveCampaign {
  productSlugs: string[] | null;
}

function running(row: CampaignRow, now: number): boolean {
  if (!row.active || row.kind !== "percent" || row.phone9 || !row.endsAt) return false;
  if (row.maxUses != null && row.uses >= row.maxUses) return false;
  if (row.startsAt && Date.parse(row.startsAt) > now) return false;
  return Date.parse(row.endsAt) > now;
}

/** The campaign for this language, or null when none of its codes is running. A language falls back to the other's code. */
export function liveCampaign(rows: CampaignRow[], locale: Locale, now = Date.now()): CartCampaign | null {
  const byCode = new Map(rows.filter((r) => running(r, now)).map((r) => [r.code, r]));
  const own = byCode.get(NEW_YEAR_CAMPAIGN.codes[locale]);
  const other = byCode.get(NEW_YEAR_CAMPAIGN.codes[locale === "uz" ? "ru" : "uz"]);
  const row = own ?? other;
  if (!row || !row.endsAt) return null;
  const lang: Locale = own ? locale : locale === "uz" ? "ru" : "uz";
  return {
    code: row.code,
    display: NEW_YEAR_CAMPAIGN.display[lang],
    percent: row.value,
    endsAt: row.endsAt,
    href: NEW_YEAR_CAMPAIGN.href,
    productSlugs: row.productSlugs,
  };
}
