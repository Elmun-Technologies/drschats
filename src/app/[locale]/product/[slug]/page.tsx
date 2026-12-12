import type { Metadata } from "next";
import { ADULT_CATEGORY, COUPLES_HREF, isAdult } from "@/lib/catalog/adult";
import { adultCopy } from "@/lib/content/adult";
import { AgeGate } from "@/components/adult/AgeGate";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { shopflow } from "@/lib/shopflow";
import { SITE_URL } from "@/lib/seo/metadata";
import { productMetadata } from "@/lib/seo/page-meta";
import { JsonLd, productGraph, faqLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { reviewerForKey } from "@/lib/content/experts.sanity";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { getArticles } from "@/lib/content/blog.sanity";
import { topicsForProduct } from "@/lib/shop/product-topics";
import { ProductTemplate } from "@/components/product/ProductTemplate";
import { ViewTracker } from "@/components/personalization/ViewTracker";
import { getSimilarProducts } from "@/lib/personalization/engine";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { getCommerceSettings } from "@/lib/commerce/server";
import { pricingRulesOf } from "@/lib/commerce/settings";

export const revalidate = 300;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await shopflow.getProduct(slug, locale);
  if (!product) return {};
  return productMetadata(product, locale);
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const found = await shopflow.getProduct(slug, locale);
  if (!found) notFound();
  // A withdrawn product keeps its page for old links and orders, shown as not sold.
  const product = found.assortment === "unlisted" ? { ...found, inStock: false } : found;
  const adult = isAdult(product);

  const [upsells, allProducts, allTopics, categories, t] = await Promise.all([
    shopflow.getUpsells(product.id, locale).catch(() => []),
    // An 18+ product is compared only with its own shelf; every other page never sees that shelf.
    shopflow
      .getProducts({ locale, sort: "popular", pageSize: 50, adult: adult ? "only" : "exclude" })
      .catch(() => ({ items: [], total: 0, page: 1, pageSize: 50 })),
    getHealthTopics(locale).catch(() => []),
    shopflow.getCategories(locale).catch(() => []),
    getTranslations("product"),
  ]);

  /*
    The breadcrumb used to print `product.categorySlug` — the English slug, so
    the Russian page said "nutrition" between two Russian crumbs. Resolve the
    category record instead: it carries the translated name and the canonical
    slug the link should use.
  */
  // The 18+ shelf is not in the shared category list; its crumb is the /couples page.
  const category = adult
    ? { id: ADULT_CATEGORY, slug: ADULT_CATEGORY, name: adultCopy(locale).breadcrumb }
    : categories.find((c) => c.id === product.categoryId)
      ?? categories.find((c) => c.slug === product.categorySlug);

  const topics = topicsForProduct(product, allTopics);
  const articles = (await getArticles(locale))
    .filter((a) => a.relatedProductSlugs.includes(product.slug))
    .slice(0, 3)
    .map((a) => ({ slug: a.slug, title: a.title }));
  // Products with a cut-out pack shot first, as on every other rail.
  const similar = getSimilarProducts(product, allProducts.items, 12)
    .sort((a, b) => Number(!cutoutOf(a)) - Number(!cutoutOf(b)))
    .slice(0, 6);

  const [reviewerResult, authorResult, commerce] = await Promise.all([
    reviewerForKey(product.id, locale),
    reviewerForKey(product.slug, locale),
    getCommerceSettings(),
  ]);
  // Null while no real expert is on file: the page must not print an empty
  // name or attribute its medical claims to somebody who never saw it.
  const reviewer = reviewerResult ?? null;
  const author = authorResult ?? null;

  return (
    <>
      <JsonLd data={productGraph({ product, locale, reviewer, author, pricing: pricingRulesOf(commerce) })} />
      {product.faq.length > 0 && <JsonLd data={faqLd(product.faq)} />}
      <JsonLd
        data={breadcrumbLd([
          { name: t("breadcrumbHome"), url: `${SITE_URL}/${locale}` },
          ...(category
            ? [{ name: category.name, url: `${SITE_URL}/${locale}${adult ? COUPLES_HREF : `/products/${category.slug}`}` }]
            : []),
          { name: product.name, url: `${SITE_URL}/${locale}/product/${slug}` },
        ])}
      />
      <ViewTracker slug={product.slug} categorySlug={product.categorySlug ?? ""} price={product.price} />
      {adult ? (
        <AgeGate text={adultCopy(locale).gate}>
          <ProductTemplate
            product={product}
            category={category}
            upsells={upsells}
            similar={similar}
            allProducts={allProducts.items}
            locale={locale}
            reviewer={reviewer}
            topics={[]}
            articles={[]}
          />
        </AgeGate>
      ) : (
        <ProductTemplate
          product={product}
          category={category}
          upsells={upsells}
          similar={similar}
          allProducts={allProducts.items}
          locale={locale}
          reviewer={reviewer}
          topics={topics}
          articles={articles}
        />
      )}
    </>
  );
}
