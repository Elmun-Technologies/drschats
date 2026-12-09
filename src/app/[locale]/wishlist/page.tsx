import type { Metadata } from "next";
import { isAdult } from "@/lib/catalog/adult";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { getAllProducts } from "@/lib/shop/all-products";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { cardProduct } from "@/components/product/card-product";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "wishlist" });
  return {
    ...buildPageMetadata({
      locale,
      noindex: true,
      path: "/wishlist",
      title: t("title"),
      description: t("metaDescription"),
    }),
    // One visitor's saved list is not a search result.
    robots: { index: false, follow: true },
  };
}

export default async function WishlistPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // The saved ids live in the visitor's browser, so the page ships a pool and
  // the client picks its own out of it. See WishlistView for the trade-off.
  const pool = await getAllProducts({ locale, sort: "popular", adult: "include" });
  // Cut-out pack shots first, as on every other rail.
  const recommended = pool.items
    .filter((p) => (p.assortment ?? "core") === "core" && !isAdult(p))
    .sort((a, b) => Number(!cutoutOf(a)) - Number(!cutoutOf(b)));

  return <WishlistView allProducts={pool.items.map(cardProduct)} recommended={recommended.map(cardProduct)} />;
}
