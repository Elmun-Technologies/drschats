import { isFormula } from "./formula";

/*
  Enterosorbent gels (Atoxil, Eliminal — 2026-12). A sorbent binds whatever is
  in the gut, medicines and vitamins included, so the label keeps it an hour or
  more away from them, and the course is days, not months. Hence it is a kind of
  its own (kind.ts): never suggested next to vitamins, never on subscription.
*/
export const SORBENT_CATEGORY = "digestion";

export function isSorbent(p: { categorySlug?: string | null }): boolean {
  return p.categorySlug === SORBENT_CATEGORY;
}

/** Bought for a reason of its own: no Subscribe & Save, never added to fill up a basket. */
export function takenOnItsOwn(p: { slug: string; categorySlug?: string | null }): boolean {
  return isFormula(p) || isSorbent(p);
}
