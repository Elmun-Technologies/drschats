import { isFormula } from "./formula";
import { isAdult } from "./adult";

const nonSupplements = new Set(["coffee", "devices", "clinical-nutrition", "skin"]);

export function productNotice(product: { slug: string; categorySlug?: string | null }) {
  if (isFormula(product)) return "formulaWarning";
  if (isAdult(product) || nonSupplements.has(product.categorySlug ?? "")) return null;
  return "warning";
}
