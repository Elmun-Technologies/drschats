import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { shopflow } from "@/lib/shopflow";
import { getAllProducts } from "@/lib/shop/all-products";
import type { Product } from "@/lib/shopflow/types";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buttonVariants } from "@/components/ui/Button";
import { ProductGrid } from "@/components/home/HomeBlocks";
import { ProductCard } from "@/components/product/ProductCard";
import { Crumbs, HeadLink, Kicker, SectionHead2 } from "@/components/editorial/Editorial";
import { getArticles } from "@/lib/content/blog.sanity";
import { getIngredients } from "@/lib/content/ingredients.sanity";
import { getPrograms } from "@/lib/content/programs";
import { matchesQuery } from "@/lib/search/match";
import { searchCatalogue } from "@/lib/search/catalogue";
import { getHealthTopics, TOPIC_BASE_PATH } from "@/lib/content/health-topics.sanity";
import { OutOfStockNotify } from "@/components/product/OutOfStockNotify";
import { brandOf, cutoutOf } from "@/lib/catalog/product-facts";
import { suggestTerms } from "@/lib/search/suggest";
import { TrackSearch } from "@/components/analytics/TrackSearch";
import { firstParam, type RawSearchParams } from "@/lib/search-params";

type Params = Promise<{ locale: Locale }>;
type Query = Promise<RawSearchParams>;

/*
  Design: Search (v2), SearchEmptyV3. Results come from the catalogue's own
  search (the same call /products?q= makes); the category chips count what the
  results contain, so every chip leads somewhere non-empty.

  "Qidirib koʻring" offers only terms that return something today — the
  design's "Mashhur soʻrovlar" would need search statistics the shop does not
  have, and a suggested query that finds nothing is worse than none.

  The side column lists ingredients, articles and programmes whose own
  names match the query (lib/search/match.ts) — shown only when one does.
*/
const TRY_TERMS = ["Vitamin C", "Magniy", "Kalsiy", "Picot", "Biotin", "Vitamin D", "Omega", "Kollagen", "Swiss Energy", "Dr. Frei", "Delical"];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop.search" });
  return { ...buildPageMetadata({ locale, path: "/search", title: t("title"), description: t("startText") }), robots: { index: false, follow: true } };
}

export default async function SearchPage({ params, searchParams }: { params: Params; searchParams: Query }) {
  const { locale } = await params;
  const query = await searchParams;
  const category = firstParam(query.category);
  setRequestLocale(locale);
  const q = firstParam(query.q)?.trim() ?? "";

  const [t, tc, tp, common, home, categories, pool, found, articles, ingredients, topics] = await Promise.all([
    getTranslations("shop.search"),
    getTranslations("cart.v3"),
    getTranslations("product"),
    getTranslations("common"),
    getTranslations("home"),
    shopflow.getCategories(locale).catch(() => []),
    getAllProducts({ locale, sort: "popular", assortment: "core" }).catch(() => ({ items: [] as Product[] })),
    q ? searchCatalogue(locale, q).catch(() => ({ items: [] as Product[], topic: null })) : null,
    q ? getArticles(locale).catch(() => []) : [],
    q ? getIngredients(locale).catch(() => []) : [],
    q ? getHealthTopics(locale).catch(() => []) : [],
  ]);

  const results = found?.items ?? [];
  // «витамины для женщин»: the audience page answers the query; its products are the results.
  const audienceTopic = found?.topic ?? null;
  const byCategory = new Map<string, number>();
  for (const p of results) if (p.categoryId) byCategory.set(p.categoryId, (byCategory.get(p.categoryId) ?? 0) + 1);
  const chips = categories.filter((c) => byCategory.has(c.id));
  const activeCategory = chips.find((c) => c.slug === category);
  const shown = activeCategory ? results.filter((p) => p.categoryId === activeCategory.id) : results;

  const resultIds = new Set(results.map((p) => p.id));
  const others = [...pool.items]
    .filter((p) => !resultIds.has(p.id) && p.inStock)
    .sort((a, b) => Number(!cutoutOf(a)) - Number(!cutoutOf(b)))
    .slice(0, 6);
  const haystack = pool.items.map((p) => `${p.name} ${p.tagline}`.toLowerCase());
  const tryTerms = TRY_TERMS.filter((term) => haystack.some((h) => h.includes(term.toLowerCase()))).slice(0, 6);
  // «Balki …?» on a search that found nothing: the closest of the catalogue's own words (lib/search/suggest.ts).
  const suggestions =
    q && results.length === 0
      ? suggestTerms(q, [...new Set(pool.items.map((p) => brandOf(p)?.name).filter((n): n is string => Boolean(n))), ...TRY_TERMS, ...pool.items.map((p) => p.name)])
      : [];

  // The side column of the v2 board: what else on the site answers the same words.
  const ingredientHits = q ? ingredients.filter((i) => matchesQuery([i.name], q)).slice(0, 3) : [];
  const articleHits = q ? articles.filter((a) => matchesQuery([a.title], q)).slice(0, 4) : [];
  const programHits = q ? getPrograms(locale).filter((p) => matchesQuery([p.name, p.headline], q)).slice(0, 2) : [];
  const topicHits = topics.filter((topic) => topic.slug !== audienceTopic?.slug && matchesQuery([topic.name], q)).slice(0, 3);
  const hasSide = ingredientHits.length + articleHits.length + programHits.length + topicHits.length > 0;

  const topicCard = audienceTopic && (
    <Link
      href={`${TOPIC_BASE_PATH[audienceTopic.kind]}/${audienceTopic.slug}`}
      className="flex items-center justify-between gap-4 rounded-[20px] bg-tint-peach p-5 transition-colors hover:bg-tile-hover lg:px-7 lg:py-6"
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-[19px] font-bold leading-6 lg:text-xl">{audienceTopic.name}</span>
        <span className="text-[15px] leading-[22px] text-ink-2">{audienceTopic.headline}</span>
      </span>
      <span className="shrink-0 text-[15px] font-bold underline underline-offset-4">{t("v2.topicCta")}</span>
    </Link>
  );

  const crumbs = <Crumbs label={tp("breadcrumbHome")} items={[{ href: "/", label: tp("breadcrumbHome") }, { label: t("title") }]} />;

  const form = (
    <form action={`/${locale}/search`} method="get" role="search" className="flex h-[60px] items-center gap-2 rounded-[16px] border-2 border-ink bg-bg pl-4 pr-1.5 lg:h-[76px] lg:gap-3 lg:rounded-[20px] lg:pl-6 lg:pr-2.5">
      <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 lg:h-6 lg:w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </svg>
      <input
        type="search"
        name="q"
        defaultValue={q}
        aria-label={t("title")}
        placeholder={t("startText")}
        className="h-full min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none placeholder:font-normal placeholder:text-muted lg:text-2xl"
      />
      <button type="submit" className={cn(buttonVariants("primary"), "h-11 shrink-0 px-4 lg:h-[52px] lg:px-6")}>
        {t("v2.submit")}
      </button>
    </form>
  );

  const chip = (on: boolean) =>
    cn(
      "inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-[18px] text-[15px] font-semibold transition-colors",
      on ? "bg-ink text-white" : "bg-tile text-ink hover:bg-tile-hover",
    );

  const tryChips = tryTerms.length > 0 && (
    <div className="flex flex-col gap-3">
      <Kicker>{t("tryTitle")}</Kicker>
      <div className="flex flex-wrap gap-2">
        {tryTerms.map((term) => (
          <Link key={term} href={{ pathname: "/search", query: { q: term } }} className={chip(false)}>
            {term}
          </Link>
        ))}
      </div>
    </div>
  );

  const rail = (title: string, products: Product[]) =>
    products.length > 0 && (
      <section aria-labelledby="search-rail" className="mt-14 flex flex-col gap-6 lg:mt-24 lg:gap-7">
        <SectionHead2 id="search-rail" title={title} aside={<HeadLink href="/products">{t("v2.catalog")}</HeadLink>} />
        <ProductGrid products={products} mobileLimit={4} />
      </section>
    );

  if (results.length === 0) {
    return (
      <div className="wrap flex flex-col pb-12 pt-3 lg:pb-20 lg:pt-[22px]">
        {crumbs}
        <TrackSearch term={q} />
        <div className="mt-1 lg:mt-[18px]">{form}</div>
        <section className="mt-8 grid items-start gap-6 lg:mt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-10">
          <div className="flex flex-col gap-4">
            <h1 className="text-[32px] font-extrabold leading-[36px] tracking-[-0.03em] lg:text-[48px] lg:leading-[52px]">
              {q ? t("emptyTitle", { query: q }) : t("startTitle")}
            </h1>
            <p className="text-base leading-6 text-ink-2 lg:text-lg lg:leading-[27px]">{q ? t("emptyText") : t("startText")}</p>
            {suggestions.length > 0 && (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base">
                <span className="text-ink-2">{t("didYouMean")}</span>
                {suggestions.map((term, i) => (
                  <span key={term}>
                    <Link href={{ pathname: "/search", query: { q: term } }} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline">
                      {term}
                    </Link>
                    {i < suggestions.length - 1 ? "," : "?"}
                  </span>
                ))}
              </p>
            )}
            <div className="mt-3">{tryChips}</div>
          </div>
          {q && (
            <div className="flex flex-col gap-3 rounded-[24px] bg-tint-peri p-5 lg:p-7">
              <h2 className="text-xl font-bold leading-7 lg:text-[22px]">{t("notifyTitle")}</h2>
              <p className="text-[15px] leading-[23px] text-ink-2">{t("notifyText")}</p>
              <OutOfStockNotify
                productId={`search:${q.slice(0, 100)}`}
                productName={`Qidiruv: «${q.slice(0, 180)}»`}
                label=""
                submitLabel={t("notifySubmit")}
                event="search_notify"
                bare
              />
              <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center self-start text-[15px] font-semibold underline-offset-4 hover:underline">
                {t("orTelegram")}
              </a>
            </div>
          )}
        </section>
        {rail(t("maybe"), others)}
      </div>
    );
  }

  return (
    <div className="wrap flex flex-col pb-12 pt-3 lg:pb-20 lg:pt-[22px]">
      {crumbs}
      <TrackSearch term={q} />
      <div className="mt-1 lg:mt-[18px]">{form}</div>
      {chips.length > 1 && (
        <nav aria-label={t("categories")} className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          <Link href={{ pathname: "/search", query: { q } }} aria-current={!activeCategory ? "page" : undefined} className={chip(!activeCategory)}>
            {t("all")}
            <span className={cn("font-medium", !activeCategory ? "text-on-dark-2" : "text-muted")}>{results.length}</span>
          </Link>
          {chips.map((c) => {
            const on = activeCategory?.id === c.id;
            return (
              <Link key={c.id} href={{ pathname: "/search", query: { q, category: c.slug } }} aria-current={on ? "page" : undefined} className={chip(on)}>
                {c.name}
                <span className={cn("font-medium", on ? "text-on-dark-2" : "text-muted")}>{byCategory.get(c.id)}</span>
              </Link>
            );
          })}
        </nav>
      )}

      <div className={cn("mt-7 grid items-start gap-8 lg:mt-9", hasSide && "lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8")}>
        <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
          {topicCard}
          <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.025em] lg:text-[40px] lg:leading-[46px]">
            {t("resultsFor", { query: q })} <span className="text-muted">· {t("count", { count: shown.length })}</span>
          </h1>
          <ul className={cn("grid grid-cols-2 gap-x-2.5 gap-y-5 md:gap-x-4 md:gap-y-6", hasSide ? "md:grid-cols-3" : "md:grid-cols-3 lg:grid-cols-4")}>
            {shown.map((p, i) => (
              <li key={p.id} className="h-full">
                <ProductCard product={p} index={i} />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-[24px] border border-dashed border-line-strong p-5 lg:px-7 lg:py-6">
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="text-[19px] font-bold lg:text-xl">{t("helpTitle")}</h2>
              <p className="text-[15px] leading-[23px] text-ink-2">{t("helpText")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className={buttonVariants("primary")}>
                {tc("telegram")}
              </a>
              <Link href="/quiz" className={cn(buttonVariants("secondary"), "bg-transparent")}>
                {common("quiz")}
              </Link>
            </div>
          </div>
        </div>

        {hasSide && (
          <aside aria-label={t("v2.alsoFound")} className="flex flex-col gap-4">
            {ingredientHits.length > 0 && (
              <div className="flex flex-col gap-3 rounded-[24px] bg-tile p-5 lg:p-[22px]">
                <Kicker>{t("v2.ingredients")}</Kicker>
                <ul className="flex flex-col gap-1">
                  {ingredientHits.map((i) => (
                    <li key={i.slug}>
                      <Link href="/ingredients" className="flex min-h-11 flex-col justify-center py-1 hover:underline">
                        <span className="text-[15px] font-bold leading-5">{i.name}</span>
                        <span className="text-[13px] leading-[18px] text-ink-2">
                          {i.inProducts.length > 0 ? t("v2.inProducts", { count: i.inProducts.length }) : i.role}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {topicHits.length > 0 && (
              <div className="flex flex-col gap-2 rounded-[24px] bg-tile p-5 lg:p-[22px]">
                <Kicker>{t("v2.topics")}</Kicker>
                <ul className="flex flex-col">
                  {topicHits.map((topic) => (
                    <li key={`${topic.kind}/${topic.slug}`}>
                      <Link href={`${TOPIC_BASE_PATH[topic.kind]}/${topic.slug}`} className="flex min-h-11 items-center py-1 text-[15px] font-semibold leading-5 hover:underline">
                        {topic.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {articleHits.length > 0 && (
              <div className="flex flex-col gap-2 rounded-[24px] bg-tile p-5 lg:p-[22px]">
                <Kicker>{t("v2.articles")}</Kicker>
                <ul className="flex flex-col">
                  {articleHits.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/blog/${a.slug}`} className="flex min-h-11 items-center py-1 text-[15px] font-semibold leading-5 hover:underline">
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {programHits.map((p) => (
              <Link key={p.slug} href={`/programs/${p.slug}`} className="group flex flex-col gap-2 rounded-[24px] bg-tint-blue p-5 lg:p-[22px]">
                <Kicker tone="blue">{t("v2.program")}</Kicker>
                <span className="text-lg font-bold leading-6 group-hover:underline">{p.name}</span>
                <span className="text-sm leading-5 text-ink-2">{p.headline}</span>
              </Link>
            ))}
          </aside>
        )}
      </div>

      {rail(home("catalog.title"), others)}
    </div>
  );
}
