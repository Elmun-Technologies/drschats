/*
  Infant formula (Picot, 2026-12) is food for babies, not a supplement, and a
  breast-milk substitute: it sells at its list price and is never pushed.
  - no БАД notice — the shelf and product pages carry the breastfeeding one;
  - never an upsell-ladder offer, and site promotions and promo codes do not
    discount it (cart lines carry only a slug, hence the slug prefix below).
  Rationale and the legal note: docs/PICOT.md.
*/
export const FORMULA_CATEGORY = "baby-formula";

const FORMULA_SLUG_PREFIXES = ["picot-"] as const;

export function isFormulaSlug(slug: string): boolean {
  return FORMULA_SLUG_PREFIXES.some((p) => slug.startsWith(p));
}

export function isFormula(p: { slug: string; categorySlug?: string | null }): boolean {
  return p.categorySlug === FORMULA_CATEGORY || isFormulaSlug(p.slug);
}
