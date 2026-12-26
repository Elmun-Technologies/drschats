import { getTranslations } from "next-intl/server";
import { COUPLES_HREF, isAdult } from "@/lib/catalog/adult";
import type { MetadataRoute } from "next";
import { locales, routing } from "@/lib/i18n/routing";
import { exportCatalogue } from "@/lib/seo/catalogue";
import { getArticles, listArticleSlugs } from "@/lib/content/blog.sanity";
import { listExpertSlugs } from "@/lib/content/experts.sanity";
import { getHealthTopicIndex } from "@/lib/content/health-topics.sanity";
import { getProgramSlugs } from "@/lib/content/programs.sanity";
import { usedCategoryKeys } from "@/lib/content/blog-categories";
import { TOPIC_BASE_PATH, TOPIC_KINDS } from "@/lib/content/topic-paths";
import { SITE_URL } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/config/site";
import { isStocked } from "@/lib/shop/categories";
import type { Product } from "@/lib/shopflow/types";
import { brandOf } from "@/lib/catalog/product-facts";
import { FORMULA_STAGES, formulaStagePath } from "@/lib/content/formula-stages";
import { getCustomerStories } from "@/lib/content/stories.sanity";
import { hasLicence, hasReviews, loyaltyProgrammeLive } from "@/lib/seo/indexable";
import { getLoyaltyRules } from "@/lib/loyalty/settings";

/*
  Built per request, not at build time: the Docker build has no database, so a
  prerendered sitemap listed the built-in catalogue forever and never the
  products, categories and brands added in the admin. The catalogue reads
  underneath are cached, so this costs a cache hit, not a full query.
*/
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, products } = await exportCatalogue(routing.defaultLocale, "include");

  // Build a rating map for priority boosting
  const ratingMap = new Map<string, number>(
    products.map((p: Product) => [p.slug, p.rating]),
  );

  // An empty shelf is a page with nothing on it — listed once it has a product.
  const categoryPaths = categories.filter(isStocked).map((c) => `/products/${c.slug}`);
  // Infant formula by age and need: listed while the stage has a product on sale (the page 404s otherwise).
  const formulaStagePaths = FORMULA_STAGES.filter((s) => s.productSlugs.some((slug) => products.some((p) => p.slug === slug && p.inStock))).map(
    (s) => formulaStagePath(s.slug),
  );
  const [blogSlugs, expertSlugs, healthTopics, programSlugs, stories, loyaltyRules] = await Promise.all([
    listArticleSlugs(),
    listExpertSlugs(),
    getHealthTopicIndex(),
    getProgramSlugs(),
    getCustomerStories("uz").catch(() => []),
    getLoyaltyRules(),
  ]);

  // A topic family with nothing published is an empty page; submitting it is
  // asking to be crawled for it. Listed only once it has something to show,
  // which mirrors what the navigation does with the same fact.
  const news = await getTranslations({ locale: "uz", namespace: "pages.news" });
  const hasNews = (news.raw("items") as unknown[]).length > 0;

  /*
    Pages that only show their honest empty state today stay linked in the
    footer but are not submitted; their metadata says noindex from the same
    predicates (lib/seo/indexable.ts).
  */
  const optional = [
    ...(hasLicence() ? ["/licenses"] : []),
    ...(hasReviews(products, stories.length) ? ["/reviews"] : []),
    "/offer",
    ...(loyaltyProgrammeLive(loyaltyRules) ? ["/loyalty"] : []),
    // The 18+ page is indexed once its shelf has products (owner's decision, 2026-11-25).
    ...(products.some(isAdult) ? [COUPLES_HREF] : []),
  ];

  const populatedFamilies = new Set(healthTopics.map((t) => TOPIC_BASE_PATH[t.kind]));

  const staticPaths = [
    "", "/products", "/about", "/blog", "/contact", "/delivery",
    "/ingredients", "/brands", "/payment", "/guarantee",
    "/requisites", "/quiz", "/programs", "/where-to-buy", "/partners", "/sale", "/privacy",
    "/care/mom", "/care/baby",
    ...optional,
    ...(hasNews ? ["/news"] : []),
    ...(expertSlugs.length > 0 ? ["/experts"] : []),
    ...TOPIC_KINDS.map((kind) => TOPIC_BASE_PATH[kind]).filter((p) => populatedFamilies.has(p)),
  ];
  const productPaths = products.map((p) => `/product/${p.slug}`);
  // A brand page with no products is an empty page — listed once it has one.
  const brandPaths = [...new Set(products.filter((p) => !isAdult(p)).map((p) => brandOf(p)?.slug).filter(Boolean))].map(
    (slug) => `/brands/${slug}`,
  );
  const blogPaths = blogSlugs.map((slug) => `/blog/${slug}`);
  const articles = await getArticles("uz");
  /*
    lastmod only where the date is real; a "now" on every URL teaches crawlers
    to ignore it. Products carry products.updated_at when the catalogue is the
    database; the built-in catalogue has no such date and claims none.
  */
  const lastModified = new Map<string, Date>([
    ...articles.map((a): [string, Date] => [`/blog/${a.slug}`, new Date(a.date)]),
    ...products
      .filter((p) => p.updatedAt && Number.isFinite(Date.parse(p.updatedAt)))
      .map((p): [string, Date] => [`/product/${p.slug}`, new Date(p.updatedAt!)]),
  ]);
  const images = new Map<string, string[]>(
    products.map((p) => [`/product/${p.slug}`, p.images.slice(0, 3).map((i) => absoluteUrl(i.url))]),
  );
  const expertPaths = expertSlugs.map((slug) => `/experts/${slug}`);
  const topicPaths = healthTopics.map((t) => `${TOPIC_BASE_PATH[t.kind]}/${t.slug}`);
  // Only categories with articles: an empty one answers 404.
  const blogCategoryPaths = usedCategoryKeys(articles).map((key) => `/blog/category/${key}`);
  const programPaths = programSlugs.map((slug) => `/programs/${slug}`);
  const allPaths = [...staticPaths, ...categoryPaths, ...formulaStagePaths, ...productPaths, ...brandPaths, ...blogPaths, ...expertPaths, ...topicPaths, ...programPaths, ...blogCategoryPaths];

  /*
    Every language version is its own <url>, each listing all of them as
    alternates. Only the Uzbek URLs were submitted before, so the Russian site
    — the half Yandex and most Russian-language queries reach — was known to
    crawlers only through hreflang hints.
  */
  return allPaths.flatMap((path) => {
    const languages: Record<string, string> = {};
    for (const l of locales) languages[l] = `${SITE_URL}/${l}${path}`;
    languages["x-default"] = `${SITE_URL}/${routing.defaultLocale}${path}`;

    let priority = path === "" ? 1 : 0.6;
    if (path.startsWith("/product/")) {
      const slug = path.replace("/product/", "");
      const rating = ratingMap.get(slug) ?? 0;
      // High-rated (≥4.5) products get priority 0.9, others 0.8
      priority = rating >= 4.5 ? 0.9 : 0.8;
    } else if (path.startsWith("/products/") || path === "/products") {
      priority = 0.7;
    } else if (path.startsWith("/blog/")) {
      priority = 0.65;
    } else if (path.startsWith("/care/")) {
      priority = 0.8;
    } else if (["/goals", "/symptoms", "/vitamins", "/programs"].some((p) => path.startsWith(p))) {
      // Health topics are the organic-search backbone — rank them above the
      // static informational pages, just under product detail.
      priority = path.split("/").length > 2 ? 0.8 : 0.75;
    }

    let changeFrequency: "weekly" | "monthly" | "daily" = "monthly";
    if (path.startsWith("/product/")) changeFrequency = "weekly";
    else if (path.startsWith("/blog/")) changeFrequency = "weekly";
    else if (path === "/products" || path === "" || path.startsWith("/products/")) changeFrequency = "daily";

    return locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      ...(lastModified.has(path) ? { lastModified: lastModified.get(path) } : {}),
      changeFrequency,
      priority,
      alternates: { languages },
      ...(images.has(path) ? { images: images.get(path) } : {}),
    }));
  });
}
