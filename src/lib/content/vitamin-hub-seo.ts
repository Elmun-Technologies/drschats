import type { Locale } from "@/lib/i18n/routing";

/*
  Which substance pages (/vitamins/<slug>) may answer a buying search
  («магний б6 купить», «kollagen narxi») and by what name the search knows them.

  A page goes here only when the catalog sells a product whose main ingredient
  is that substance — Antistress Magniy B6, Nature Collagen, Vitamin C 550,
  Calcivit, NeuroForce, Visiovit. Pages whose products merely contain the
  substance among twenty others (D3, zinc, folic acid, selenium…) stay
  informational: a «купить витамин D3» title that lands on a multivitamin is a
  promise the page does not keep. Omega-3, iron and probiotics have no product
  at all.

  Demand: Keyword Planner 2026-11-02 (db/migrations/0037), docs/SEO.md.
*/
export const VITAMIN_BUY_HUBS: ReadonlySet<string> = new Set([
  "magnesium",
  "collagen",
  "vitamin-c",
  "calcium",
  "multivitamins",
  "vitamin-b-complex",
  "lutein",
  "biotin",
]);

/*
  The name used in the title when the search says it differently from the page
  heading: «kalsiy d3» (1 900) and «кальций д3» (1 000) outnumber plain
  «kalsiy»; «железо» / «temir» are searched, «хелат железа» barely.
*/
const SEARCH_NAMES: Record<string, Record<Locale, string>> = {
  calcium: { ru: "Кальций D3", uz: "Kalsiy D3" },
  iron: { ru: "Железо (хелат)", uz: "Temir (xelat)" },
};

export function vitaminSearchName(slug: string, locale: Locale, name: string): string {
  return SEARCH_NAMES[slug]?.[locale] ?? name;
}
