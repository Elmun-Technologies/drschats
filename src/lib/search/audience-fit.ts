import type { Product } from "@/lib/shopflow/types";
import { audienceOf } from "@/lib/quiz/audience-fit";
import type { SearchAudience } from "./intent";

const CHILD_CATEGORIES = new Set(["kids", "baby-formula"]);

/*
  Whether a product may answer a search for this audience. The same rule as
  the quiz (lib/quiz/audience-fit.ts): a child is shown only children's
  products, an expectant mother only prenatal ones, and a product made for one
  audience is not offered to another.
*/
export function fitsSearchAudience(product: Pick<Product, "slug" | "categorySlug">, audience: SearchAudience): boolean {
  const own = audienceOf(product);
  const forChild = own === "child" || CHILD_CATEGORIES.has(product.categorySlug ?? "");
  if (audience === "kids") return forChild;
  if (audience === "pregnancy") return own === "expectant";
  if (forChild || own === "expectant" || own === "adult") return false;
  if (audience === "women" && own === "self-man") return false;
  return true;
}
