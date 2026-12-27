import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import type { HealthTopicKind } from "@/lib/content/health-topics";
import { COMMERCE } from "@/lib/config/commerce";
import { localizedOr } from "@/lib/commerce/settings";
import { formatMoney, formatNumber } from "@/lib/utils";
import { SITE_NAME } from "@/lib/config/site";
import { buildPageMetadata } from "./metadata";
import { brandOf } from "@/lib/catalog/product-facts";
import { productSearchName } from "@/lib/content/product-keywords";

/*
  Search-result copy for every indexable page type, in one place.

  Titles carry the query people actually type — "<thing> narxi / sotib olish",
  "<thing> купить в Ташкенте, цена" — instead of the bare product or section
  name, which matched nothing a buyer searches for. The wording lives in
  `meta.seo` / `meta.pages` (uz + ru); this module only fills the numbers, so
  a price or delivery promise in a snippet is always the one the page shows.
*/

/** Google shows ~155–160 characters; longer copy is cut mid-word by the engine instead of by us. */
export const DESCRIPTION_MAX = 160;

export function clampDescription(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:—–-]+$/, "")}…`;
}

/** A tagline ends with its own full stop; the template adds one. */
function sentence(text: string) {
  return text.trim().replace(/[.!…]+$/, "");
}

/* The admin's commerce rules; imported on use so the pure helpers above stay testable without a server. */
async function commerceRules() {
  const { getCommerceSettings } = await import("@/lib/commerce/server");
  return getCommerceSettings();
}

async function delivery() {
  const commerce = await commerceRules();
  return {
    hours: String(COMMERCE.delivery.tashkent.hours),
    free: formatNumber(commerce.delivery.freeShippingOver),
    fee: formatNumber(commerce.delivery.courierFee),
  };
}

async function regionsLabel(locale: Locale) {
  const [t, commerce] = await Promise.all([getTranslations({ locale, namespace: "meta.seo" }), commerceRules()]);
  return localizedOr(commerce.delivery.regionsNote, locale, t("regions"));
}

export const STATIC_PAGE_KEYS = [
  "about", "contact", "delivery", "payment", "paymentOnline", "guarantee", "requisites", "licenses",
  "blog", "brands", "loyalty", "reviews", "whereToBuy", "offer", "sale",
  "goals", "symptoms", "vitamins", "programs", "quiz", "ingredients", "partners", "privacy",
  "careMom", "careBaby", "couples",
] as const;

export type StaticPageKey = (typeof STATIC_PAGE_KEYS)[number];

/** `noindex`: a page with nothing of its own to show yet (lib/seo/indexable.ts). */
export async function staticPageMetadata(
  locale: Locale,
  key: StaticPageKey,
  path: string,
  options: { noindex?: boolean } = {},
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta.pages" });
  const values = { ...(await delivery()), regions: await regionsLabel(locale) };
  return buildPageMetadata({
    locale,
    path,
    title: t(`${key}.title`),
    description: clampDescription(t(`${key}.description`, values)),
    noindex: options.noindex,
  });
}

export const TITLE_MAX = 70;

/** The first title that fits a result line; the last one is used whatever its length. */
export function firstFitting(candidates: string[], max = TITLE_MAX): string {
  return candidates.find((title) => title.length <= max) ?? candidates[candidates.length - 1];
}

/*
  When keyword + full name runs past 70 characters the title used to fall back
  to the bare name («Swiss Energy Prenatal Forte 60 | govita») and lose the
  search phrase; dropping the brand keeps it («Homiladorlar uchun vitaminlar —
  Prenatal Forte 60 | govita»). The brand still appears in the H1 and JSON-LD.
*/
export function withoutBrand(product: Pick<Product, "name" | "slug"> & { brand?: Product["brand"] }): string {
  const brand = brandOf(product)?.name;
  if (!brand) return product.name;
  const rest = product.name.startsWith(`${brand} `) ? product.name.slice(brand.length + 1).trim() : product.name;
  return rest || product.name;
}

type ProductTitleKey = "product" | "productKeyword" | "productKeywordPrice" | "productKeywordShort";

/** Pure, so the length rule is testable over the whole catalogue (page-meta.test.ts). */
export function productTitle(
  product: Pick<Product, "name" | "slug" | "keyword"> & { brand?: Product["brand"] },
  format: (key: ProductTitleKey, name: string) => string,
  searchName?: string,
): string {
  if (searchName) return firstFitting([format("product", searchName), `${searchName} | ${SITE_NAME}`]);
  const keyword = product.keyword;
  if (!keyword) return format("product", product.name);
  return firstFitting([
    format("productKeyword", product.name),
    format("productKeywordPrice", product.name),
    format("productKeywordShort", product.name),
    format("productKeywordShort", withoutBrand(product)),
    `${keyword} | ${SITE_NAME}`,
    `${product.name} | ${SITE_NAME}`,
  ]);
}

/*
  A product with a search keyword (content/product-keywords.ts) leads with it —
  «Kalsiy D3 K2, kapsula — Swiss Energy Calcivit 30» — because that is what
  buyers type; the brand name alone matched only people who already knew it.
*/
export async function productMetadata(product: Product, locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  const keyword = product.keyword;
  const title = productTitle(
    product,
    (key, name) => (key === "product" ? t("product", { name }) : t(key, { keyword: keyword ?? "", name })),
    productSearchName(product.slug, locale),
  );
  return buildPageMetadata({
    locale,
    path: `/product/${product.slug}`,
    title,
    description: clampDescription(
      t("productDescription", {
        name: keyword ? `${product.name} — ${keyword}` : product.name,
        tagline: sentence(product.tagline),
        price: formatMoney(product.price, locale),
        regions: await regionsLabel(locale),
        ...(await delivery()),
      }),
    ),
    image: product.images[0]?.url,
    type: "product",
    noindex: product.assortment === "unlisted",
  });
}

/** Category and brand listings share the "N items from X" description. */
function listingFacts(products: Pick<Product, "price">[], locale: Locale) {
  const min = products.length > 0 ? Math.min(...products.map((p) => p.price)) : 0;
  return { count: String(products.length), min: formatMoney(min, locale) };
}

/** "… | govita" → "… — 2-sahifa | govita": page 2 of a shelf is its own result, not a duplicate title. */
export async function pagedTitle(locale: Locale, title: string, page: number | null): Promise<string> {
  if (!page) return title;
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  const label = t("page", { page: String(page) });
  const cut = title.lastIndexOf(" | ");
  return cut > 0 ? `${title.slice(0, cut)} — ${label}${title.slice(cut)}` : `${title} — ${label}`;
}

export async function listingMetadata({
  locale,
  kind,
  name,
  path,
  products,
  fallbackDescription,
  filtered,
  page = null,
}: {
  locale: Locale;
  /** "picot" — the brand landing, "formula" — the infant formula shelf: own search titles (meta.seo). */
  kind: "category" | "brand" | "picot" | "formula";
  name: string;
  path: string;
  products: Product[];
  fallbackDescription: string;
  /** Sorted, filtered or searched views are the same shelf; only the clean URL is indexed. */
  filtered: boolean;
  /** A plain `?page=N` (lib/seo/query-params.ts): indexed under its own canonical. */
  page?: number | null;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  const description =
    products.length > 0
      ? t(`${kind}Description`, { name, ...listingFacts(products, locale), ...(await delivery()) })
      : fallbackDescription;
  return buildPageMetadata({
    locale,
    path: page ? `${path}?page=${page}` : path,
    title: await pagedTitle(locale, t(kind, { name }), page),
    description: clampDescription(description),
    noindex: filtered && !page,
  });
}

/** A long topic name («Homiladorlik trimestrlari va vitaminlar») drops the suffix rather than run past 70. */
export async function topicTitle(locale: Locale, kind: HealthTopicKind, name: string) {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  return firstFitting([t(kind, { name }), `${name} | ${SITE_NAME}`]);
}

/** A topic page with a title of its own (content/topic-search-names.ts) — only the site name is added. */
export function fixedTopicTitle(title: string): string {
  return firstFitting([`${title} | ${SITE_NAME}`, title]);
}

/*
  An audience goal page («Витамины для женщин», «Ayollar uchun vitaminlar»)
  answers a buying query — «какие лучше», «narxi», «купить» — so its title says
  so and its description carries the pinned products' real count and lowest
  price (content/audience-topics.ts). With no product on sale the description
  is left to the caller (the topic's own intro).
*/
export async function audienceTopicSeo(
  locale: Locale,
  name: string,
  products: Pick<Product, "price">[],
): Promise<{ title: string; description: string | null }> {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  const title = firstFitting([
    t("audienceGoal", { name }),
    t("audienceGoalShort", { name }),
    t("goal", { name }),
    `${name} | ${SITE_NAME}`,
  ]);
  if (products.length === 0) return { title, description: null };
  return {
    title,
    description: clampDescription(
      t("audienceGoalDescription", { name, ...listingFacts(products, locale), ...(await delivery()) }),
    ),
  };
}

/*
  A substance page whose shelf sells that substance as the main ingredient
  (content/vitamin-hub-seo.ts) answers «магний б6 купить» / «kollagen narxi»
  as well as «для чего»: the title carries both and the description the real
  count and lowest price. Other substance pages keep the informational title.
*/
export async function vitaminTopicSeo(
  locale: Locale,
  name: string,
  products: Pick<Product, "price">[],
  sellsIt: boolean,
): Promise<{ title: string; description: string | null }> {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  if (!sellsIt || products.length === 0) {
    return { title: firstFitting([t("vitamin", { name }), `${name} | ${SITE_NAME}`]), description: null };
  }
  return {
    title: firstFitting([
      t("vitaminBuy", { name }),
      t("vitaminBuyShort", { name }),
      t("vitamin", { name }),
      `${name} | ${SITE_NAME}`,
    ]),
    description: clampDescription(
      t("vitaminBuyDescription", { name, ...listingFacts(products, locale), ...(await delivery()) }),
    ),
  };
}

/* An infant formula stage page (content/formula-stages.ts): the age or need first, real count and lowest price. */
export async function formulaStageSeo(
  locale: Locale,
  name: string,
  products: Pick<Product, "price">[],
): Promise<{ title: string; description: string }> {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  return {
    title: firstFitting([t("formulaStage", { name }), t("formulaStageShort", { name }), t("formulaStageMin", { name }), `${name} | ${SITE_NAME}`]),
    description: clampDescription(
      t("formulaStageDescription", { name, ...listingFacts(products, locale), ...(await delivery()) }),
    ),
  };
}

export async function seoTitle(locale: Locale, key: "program" | "blogCategory" | "blogArticle", values: Record<string, string>) {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  return t(key, values);
}

export async function blogCategoryDescription(locale: Locale, name: string) {
  const t = await getTranslations({ locale, namespace: "meta.seo" });
  return t("blogCategoryDescription", { name });
}
