import "server-only";
import type { Locale } from "@/lib/i18n/routing";
import { exportSource } from "@/lib/shopflow";
import { collectProducts } from "@/lib/shop/all-products";

// Search engines and merchants must not index the demo fallback during a DB
// outage. Resolve categories and products from the same snapshot, and let a
// failed read surface as a retryable request rather than publishing a subset.
export async function exportCatalogue(locale: Locale, adult: "include" | "exclude") {
  const source = await exportSource();
  const [categories, listing] = await Promise.all([
    source.getCategories(locale),
    collectProducts(source, { locale, sort: "popular", adult }),
  ]);
  return { categories, products: listing.items };
}
