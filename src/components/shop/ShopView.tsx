import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { shopflow } from "@/lib/shopflow";
import { getAllProducts } from "@/lib/shop/all-products";
import { Link } from "@/lib/i18n/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { categoryCutout } from "@/lib/content/product-cutouts";
import { getCommerceSettings } from "@/lib/commerce/server";
import { topicImage, topicImageSrc } from "@/lib/content/topic-images";
import { getBrandInfos } from "@/lib/content/brand-info";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { BRAND } from "@/lib/brand";
import {
  activeFilterCount,
  applyFilters,
  filtersToQuery,
  promotedSlugs,
  sortByEnding,
  toFacts,
  toggle,
  EMPTY_FILTERS,
  type CatalogFilters,
} from "@/lib/shop/catalog-filters";
import { cn, formatMoney, formatNumber } from "@/lib/utils";
import { SORT_ORDER, sortKey, type CatalogSort } from "@/lib/shop/catalog-sort";
import { CatalogSidebar, MobileFilterBar, SortMenu, type PanelContext } from "./CatalogFilterPanel";
import { isStocked } from "@/lib/shop/categories";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { categorySeoCopy } from "@/lib/content/category-seo";
import { FormulaStageNav } from "@/components/shop/FormulaStageNav";
import { FORMULA_CATEGORY } from "@/lib/catalog/formula";
import { cutoutOf, brandOf } from "@/lib/catalog/product-facts";
import { FactTiles } from "@/components/ui/FactTiles";
import { getBanners } from "@/lib/merch/store";
import { CategoryBanner } from "@/components/marketing/CategoryBanner";

/** Shopflow filters by category and search; the rest runs over every matching product. */
const PAGE_SIZE = 24;

/*
  Design: CatalogV3 / CatalogMobileV3 / FiltersMobileV3.

  `page` is cumulative ("Yana N ta koʻrsatish" shows the first page × 24), so
  every listing state is still a plain URL a crawler and the back button can
  reach.
*/
export async function ShopView({
  locale,
  activeCategory,
  sort = "popular",
  search,
  filters = EMPTY_FILTERS,
  page = 1,
}: {
  locale: Locale;
  activeCategory?: string;
  sort?: CatalogSort;
  search?: string;
  filters?: CatalogFilters;
  page?: number;
}) {
  // "Tez tugaydi" is ordered here; the source lists in its curated order for it.
  const sourceSort = sort === "ending" ? "popular" : sort;
  const [t, v3, nav, prod, header, categories, pool, topics, promotions, banners] = await Promise.all([
    getTranslations("shop"),
    getTranslations("shop.v3"),
    getTranslations("nav"),
    getTranslations("product"),
    getTranslations("header"),
    shopflow.getCategories(locale),
    getAllProducts({ locale, category: activeCategory, search, sort: sourceSort }),
    getHealthTopics(locale, "goal"),
    shopflow.getPromotions(locale).catch(() => []),
    search ? Promise.resolve([]) : getBanners("category", locale),
  ]);

  // "Ommabop" has no sales history to rank by, so the supplement lines with a
  // cutout pack shot lead and coffee and devices follow — as on the home page.
  const curated =
    sourceSort === "popular"
      ? [...pool.items].sort((a, b) => Number(!cutoutOf(a)) - Number(!cutoutOf(b)))
      : pool.items;
  const items = sort === "ending" ? sortByEnding(curated) : curated;
  const promoted = promotedSlugs(promotions);
  const facts = items.map((p) => toFacts(p, topics, { promoted }));
  const matchIds = new Set(applyFilters(facts, filters).map((f) => f.id));
  const matched = items.filter((p) => matchIds.has(p.id));
  const visible = matched.slice(0, page * PAGE_SIZE);
  const remaining = matched.length - visible.length;

  const active = activeCategory ? categories.find((c) => c.slug === activeCategory) : undefined;
  const shelves = categories.filter(isStocked);
  const basePath = activeCategory ? `/products/${activeCategory}` : "/products";
  const keep: Record<string, string> = search ? { q: search } : {};
  const heading = search ? t("searchResults", { query: search }) : active ? active.name : t("title");

  const brandNames = Object.fromEntries(
    pool.items.map((p) => brandOf(p)).filter(Boolean).map((b) => [b!.slug, b!.name]),
  );
  const goalNames = Object.fromEntries(topics.map((topic) => [topic.slug, topic.name]));
  const ctx: PanelContext = { facts, filters, sort, basePath, keep, brandNames, goalNames };

  function href(next: CatalogFilters, nextSort: CatalogSort = sort, nextPage = 1) {
    const query: Record<string, string> = { ...keep, ...filtersToQuery(next) };
    if (nextSort !== "popular") query.sort = nextSort;
    if (nextPage > 1) query.page = String(nextPage);
    return { pathname: basePath, query };
  }

  /*
    Every brand × form × origin × price × sort combination is a URL; followed,
    they are a crawl trap of noindex pages. Only the clean shelf and its plain
    page numbers are followed (lib/seo/query-params.ts plainPageNumber).
  */
  function rel(next: CatalogFilters, nextSort: CatalogSort = sort) {
    return search || nextSort !== "popular" || activeFilterCount(next) > 0 ? "nofollow" : undefined;
  }

  const priceLabel =
    filters.min != null && filters.max != null
      ? `${formatNumber(filters.min)} – ${formatMoney(filters.max, locale)}`
      : filters.min != null
        ? t("priceFromValue", { value: formatMoney(filters.min, locale) })
        : filters.max != null
          ? t("priceToValue", { value: formatMoney(filters.max, locale) })
          : null;
  const formLabel = { capsule: v3("formCapsule"), tablet: v3("formTablet") };

  const chips = [
    filters.stock && { key: "stock", label: v3("inStock"), next: { ...filters, stock: false } },
    filters.sale && { key: "sale", label: v3("onSale"), next: { ...filters, sale: false } },
    filters.ending && { key: "ending", label: v3("endingSoon"), next: { ...filters, ending: false } },
    filters.goal && { key: "goal", label: goalNames[filters.goal] ?? filters.goal, next: { ...filters, goal: null } },
    ...filters.brands.map((b) => ({ key: `b-${b}`, label: brandNames[b] ?? b, next: { ...filters, brands: toggle(filters.brands, b) } })),
    ...filters.forms.map((f) => ({ key: `f-${f}`, label: formLabel[f], next: { ...filters, forms: toggle(filters.forms, f) } })),
    ...filters.origins.map((o) => ({ key: `o-${o}`, label: o, next: { ...filters, origins: toggle(filters.origins, o) } })),
    priceLabel && { key: "price", label: priceLabel, next: { ...filters, min: null, max: null } },
  ].filter((c): c is { key: string; label: string; next: CatalogFilters } => Boolean(c));

  const activeCount = activeFilterCount(filters);
  const commerce = await getCommerceSettings();
  const hours = String(commerce.delivery.tashkentHours);
  const clean = !active && !search && activeCount === 0 && sort === "popular";
  const brands = !active && !search
    ? (await getBrandInfos(locale, pool.items)).filter((b) => b.products.length > 0).sort((a, b) => b.products.length - a.products.length)
    : [];
  const brandCount = new Set(pool.items.map((p) => brandOf(p)?.slug).filter(Boolean)).size;
  const inStock = pool.items.filter((p) => p.inStock).length;
  const totalCount = shelves.reduce((n, c) => n + (c.productCount ?? 0), 0) || pool.items.length;

  /*
    The season banner names the goal the month asks for (cold months → immunity)
    and shows three real products the catalogue matches to that goal.
  */
  const month = Number(new Intl.DateTimeFormat("en", { month: "numeric", timeZone: "Asia/Tashkent" }).format(new Date()));
  const seasonSlug = month >= 3 && month <= 5 ? "energy" : month >= 6 && month <= 8 ? "beauty" : "immunity";
  const seasonTopic = clean ? topics.find((topic) => topic.slug === seasonSlug) : undefined;
  const seasonIds = new Set(facts.filter((f) => f.goals.includes(seasonSlug)).map((f) => f.id));
  const seasonPicks = items.filter((p) => seasonIds.has(p.id) && p.inStock && cutoutOf(p)).slice(0, 3);
  const season = seasonTopic && seasonPicks.length > 0 ? { topic: seasonTopic, picks: seasonPicks } : null;
  const monthName = new Intl.DateTimeFormat(locale === "uz" ? "uz-Latn" : "ru", { month: "long", timeZone: "Asia/Tashkent" }).format(new Date());

  return (
    <div className="wrap flex flex-col gap-4 pb-9 pt-1 lg:gap-6 lg:pb-[72px] lg:pt-5">
      {!search && <ShelfJsonLd />}
      <div className="flex flex-col gap-1 lg:gap-4">
        <nav aria-label={prod("breadcrumb")} className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted lg:text-sm">
          <Link href="/" className="inline-flex min-h-6 items-center hover:text-ink">{prod("breadcrumbHome")}</Link>
          <span aria-hidden>/</span>
          {active || search ? (
            <Link href="/products" className="inline-flex min-h-6 items-center hover:text-ink">{header("catalog")}</Link>
          ) : (
            <span aria-current="page" className="text-ink">{header("catalog")}</span>
          )}
          {active && (
            <>
              <span aria-hidden>/</span>
              <span aria-current="page" className="text-ink">{active.name}</span>
            </>
          )}
        </nav>
        {search || active ? (
          <div className="flex flex-col gap-1 lg:flex-row lg:flex-wrap lg:items-baseline lg:gap-3.5">
            <h1 className={cn("font-extrabold", active ? "text-[34px] leading-[38px] tracking-[-0.03em] lg:text-[64px] lg:leading-[64px] lg:tracking-[-0.04em]" : "text-[26px] leading-8 lg:text-h-page")}>
              {heading}
            </h1>
            <span className="text-[15px] text-muted lg:text-[17px]">{v3("count", { count: matched.length })}</span>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,564px)] lg:items-end lg:gap-10">
            <div className="flex flex-col gap-2 lg:gap-4">
              <h1 className="text-[44px] font-extrabold leading-[44px] tracking-[-0.04em] lg:text-[72px] lg:leading-[72px] lg:tracking-[-0.045em]">{heading}</h1>
              <p className="max-w-[640px] text-[15px] leading-[22px] text-ink-2 lg:text-lg lg:leading-[27px]">{v3("lead")}</p>
            </div>
            {/* CJM 2: on a phone the facts pushed the shelves and products a screen down. */}
            <div className="hidden lg:block">
            <FactTiles
              facts={[
                { value: formatNumber(inStock), label: v3("factProducts") },
                { value: formatNumber(brandCount), label: v3("factBrands", { count: brandCount }) },
                { value: v3("factHours", { hours }), label: v3("factHoursText") },
              ]}
            />
            </div>
          </div>
        )}
      </div>

      <nav aria-label={v3("categories")} className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-3 lg:overflow-visible lg:px-0">
        <ShelfTile href="/products" current={!activeCategory} name={v3("all")} count={v3("count", { count: totalCount })} tone="bg-dark-panel text-white" all />
        {shelves.map((c, i) => (
          <ShelfTile
            key={c.id}
            href={`/products/${c.slug}`}
            current={c.slug === activeCategory}
            name={c.name}
            count={c.productCount != null ? v3("count", { count: c.productCount }) : undefined}
            img={categoryCutout(c.slug)}
            tone={SHELF_TINTS[i % SHELF_TINTS.length]}
          />
        ))}
      </nav>

      {activeCategory === FORMULA_CATEGORY && !search && <FormulaStageNav locale={locale} />}

      <div className="grid items-start gap-8 lg:grid-cols-[272px_minmax(0,1fr)]">
        <aside aria-label={t("filters")} className="hidden flex-col lg:flex">
          <CatalogSidebar key={JSON.stringify(filters)} {...ctx} />
          <QuizTile
            className="mt-8 bg-tint-peri"
            kicker={v3("quizKicker")}
            title={v3("quizTitle")}
            text={v3("quizText")}
            cta={v3("quizCta")}
          />
          <a href={`tel:${BRAND.contact.phoneHref}`} className="mt-3 flex flex-col gap-1 rounded-[20px] border border-line p-5 hover:border-ink">
            <span className="text-sm text-muted">{v3("help")}</span>
            <span className="text-lg font-bold">{BRAND.contact.phone}</span>
          </a>
        </aside>

        <section aria-label={heading} className="flex min-w-0 flex-col gap-4 lg:gap-5">
          <MobileFilterBar key={JSON.stringify(filters) + sort} ctx={ctx} activeCount={activeCount} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="no-scrollbar -mx-4 flex min-w-0 items-center gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
              {chips.map((c) => (
                <Link
                  key={c.key}
                  href={href(c.next)}
                  rel={rel(c.next)}
                  aria-label={t("removeFilter", { name: c.label })}
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-sm bg-tile px-3.5 text-sm font-semibold hover:bg-tile-hover lg:h-10"
                >
                  {c.label}
                  <Icon d="M6 6l12 12M18 6L6 18" className="h-3.5 w-3.5" />
                </Link>
              ))}
              {chips.length > 1 && (
                <Link href={href(EMPTY_FILTERS)} className="inline-flex h-11 shrink-0 items-center px-1 text-sm underline lg:h-10">
                  {v3("clearAll")}
                </Link>
              )}
              <span className="shrink-0 text-sm text-muted lg:text-[15px]">{v3("count", { count: matched.length })}</span>
            </div>
            <div className="hidden lg:block">
              <SortMenu key={sort} ctx={ctx} />
            </div>
          </div>

          {banners.length > 0 && <CategoryBanner banners={banners} />}

          {matched.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
              <p className="text-lead text-ink-2">{t("empty")}</p>
              {activeCount > 0 && (
                <Link href={href(EMPTY_FILTERS)} className="inline-flex h-12 items-center rounded-sm bg-ink px-6 text-button font-semibold text-white">
                  {t("clearFilters")}
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-6 md:grid-cols-3 md:gap-x-4 md:gap-y-8">
              {visible.map((p, i) => (
                <ListingSlot key={p.id} index={i}>
                  <ProductCard product={p} index={i} priority={i < 4} />
                </ListingSlot>
              ))}
            </div>
          )}

          {matched.length > 0 && (
            <div className="flex flex-col items-center gap-2.5 pt-2">
              <span className="text-sm text-ink-2 lg:text-[15px]">{v3("shown", { total: matched.length, shown: visible.length })}</span>
              <div className="h-1 w-full max-w-[280px] overflow-hidden rounded-full bg-line" aria-hidden>
                <div className="h-1 rounded-full bg-ink" style={{ width: `${Math.round((visible.length / matched.length) * 100)}%` }} />
              </div>
              {remaining > 0 && (
                <Link
                  href={href(filters, sort, page + 1)}
                  rel={rel(filters)}
                  scroll={false}
                  className="mt-1 flex h-12 w-full max-w-[360px] items-center justify-center rounded-sm border-2 border-ink text-button font-bold transition-colors hover:bg-tile"
                >
                  {v3("more", { count: Math.min(remaining, PAGE_SIZE) })}
                </Link>
              )}
            </div>
          )}

        </section>
      </div>

      {brands.length > 0 && (
        /* CJM 2: desktop only — on a phone brands are a filter and /brands, not another screen of tiles. */
        <section aria-labelledby="catalog-brands" className="hidden flex-col gap-4 pt-6 lg:flex lg:gap-6 lg:pt-10">
          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted lg:text-[13px]">{v3("brandsKicker")}</span>
              <h2 id="catalog-brands" className="text-[22px] font-bold leading-7 lg:text-[30px] lg:leading-9">{v3("brandsTitle", { count: brands.length })}</h2>
            </div>
            <Link href="/brands" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[15px] font-semibold hover:underline">
              {v3("brandsAll")}
              <Icon d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-6 lg:gap-3">
            {brands.map((b) => {
              const swiss = b.slug === "swiss-energy";
              return (
                <li key={b.slug}>
                  <Link
                    href={`/brands/${b.slug}`}
                    className={cn(
                      "flex h-[104px] flex-col justify-between rounded-[20px] p-4 transition-colors",
                      swiss ? "border-[1.5px] border-line-strong bg-bg hover:border-ink" : "bg-tile hover:bg-tile-hover",
                    )}
                  >
                    <span className="flex items-center gap-2 text-base font-extrabold leading-5">
                      {swiss && (
                        <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-swiss">
                          <svg viewBox="0 0 32 32" className="h-3.5 w-3.5 text-white" fill="currentColor"><path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z" /></svg>
                        </span>
                      )}
                      {b.name}
                    </span>
                    <span className="text-[13px] text-muted">{v3("brandCount", { count: b.products.length })}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {!search && (
        <section className="grid gap-3 border-t border-line pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:pt-10">
          <h2 className="text-[22px] font-bold leading-7 lg:text-[30px] lg:leading-9">
            {active ? v3("seoTitle", { name: active.name }) : v3("catalogSeoTitle")}
          </h2>
          <div className="flex flex-col gap-3 text-[15px] leading-6 text-ink-2 lg:text-base lg:leading-[26px]">
            {active && categorySeoCopy(active.slug, locale).map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
            <p>
              {active
                ? v3("seoText", {
                    name: active.name,
                    count: active.productCount ?? matched.length,
                    hours,
                    free: formatNumber(commerce.delivery.freeShippingOver),
                  })
                : v3("catalogSeoText", {
                    count: pool.items.length,
                    hours,
                    free: formatNumber(commerce.delivery.freeShippingOver),
                  })}
            </p>
            {!active && topics.length > 0 && (
              <Link href="/goals" className="inline-flex min-h-11 items-center gap-1.5 self-start font-semibold text-ink hover:underline">
                {v3("catalogSeoGoals")}
                <Icon d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
              </Link>
            )}
          </div>
        </section>
      )}

      <Disclaimer variant={activeCategory === FORMULA_CATEGORY ? "formula" : "product"} />
    </div>
  );

  /** Only the clean shelf URL carries it; a search result is not a page of its own. */
  function ShelfJsonLd() {
    const url = `${SITE_URL}/${locale}${basePath}`;
    const crumbs = [
      { name: prod("breadcrumbHome"), url: `${SITE_URL}/${locale}` },
      { name: header("catalog"), url: `${SITE_URL}/${locale}/products` },
      ...(active ? [{ name: active.name, url }] : []),
    ];
    return (
      <>
        <JsonLd data={breadcrumbLd(crumbs)} />
        <JsonLd data={collectionLd({ name: heading, url, products: visible })} />
      </>
    );
  }

  /*
    Two editorial tiles live in the grid itself, as in the design: the quiz on
    phones (the sidebar holds it on desktop) and the season banner after the
    first two rows, across the full row.
  */
  function ListingSlot({ index, children }: { index: number; children: React.ReactNode }) {
    return (
      <>
        {index === 8 && (
          <QuizTile
            className="col-span-full bg-tint-peri lg:hidden"
            kicker={v3("quizKicker")}
            title={v3("quizTitle")}
            text={v3("quizText")}
            cta={v3("quizCta")}
          />
        )}
        {/* CJM 2: a phone gets one editorial break (the quiz); the season banner is tablet/desktop only. */}
        {season && index === 6 && <SeasonBanner className="max-md:hidden" />}
        <div className="h-full">{children}</div>
      </>
    );
  }

  function SeasonBanner({ className }: { className?: string }) {
    if (!season) return null;
    const image = topicImage("goal", season.topic.slug);
    return (
      <section aria-label={season.topic.name} className={cn("col-span-full grid overflow-hidden rounded-[24px] bg-tint-blue md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:rounded-[28px]", className)}>
        {image && (
          <div className="relative h-[180px] md:h-auto md:min-h-[300px]">
            <Image src={topicImageSrc(image)} alt={image.alt[locale]} fill sizes="(max-width: 767px) 100vw, 400px" className="object-cover" />
          </div>
        )}
        <div className="flex flex-col gap-3 p-5 lg:gap-4 lg:p-8">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-pantone-blue lg:text-[13px]">
            {v3("seasonKicker", { month: monthName })}
          </span>
          <h2 className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-10">{season.topic.name}</h2>
          <p className="text-[15px] leading-[22px] text-ink-2">{v3("seasonText")}</p>
          <ul className="grid grid-cols-3 gap-2 lg:gap-3">
            {season.picks.map((p) => (
              <li key={p.id}>
                <Link href={`/product/${p.slug}`} className="flex h-full flex-col gap-2 rounded-[18px] bg-bg p-2.5 hover:shadow-arrow lg:p-3">
                  <span className="relative block aspect-square">
                    <Image src={cutoutOf(p)!} alt={p.name} fill sizes="120px" className="object-contain p-[6%]" />
                  </span>
                  <span className="line-clamp-2 text-[13px] font-semibold leading-4 lg:text-sm lg:leading-[18px]">{p.name}</span>
                  <span className="mt-auto text-sm font-extrabold">{formatMoney(p.price, locale)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`/goals/${season.topic.slug}`} className="inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-bold hover:underline">
            {v3("seasonLink", { name: season.topic.name })}
            <Icon d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    );
  }
}

const SHELF_TINTS = ["bg-tint-peach", "bg-tile", "bg-tint-mocha", "bg-tint-blue", "bg-tint-peri", "bg-tile", "bg-tint-magenta", "bg-tint-blue"];

function ShelfTile({
  href,
  current,
  name,
  count,
  img,
  tone,
  all = false,
}: {
  href: string;
  current: boolean;
  name: string;
  count?: string;
  img?: string | null;
  tone: string;
  all?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "relative flex h-[120px] w-[112px] shrink-0 flex-col overflow-hidden rounded-[18px] p-3 transition-[box-shadow] lg:h-[150px] lg:w-auto lg:rounded-[22px] lg:p-4",
        tone,
        current ? "ring-2 ring-ink ring-offset-2" : "hover:shadow-arrow",
      )}
    >
      <span className="relative z-10 hyphens-auto break-words text-[13px] font-bold leading-4 lg:text-[15px] lg:leading-5">{name}</span>
      {count && <span className={cn("relative z-10 text-xs lg:text-[13px]", all ? "text-on-dark-2" : "text-ink-2")}>{count}</span>}
      {all ? (
        <span aria-hidden className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-[12px] bg-yellow text-ink lg:bottom-3.5 lg:right-3.5 lg:h-[52px] lg:w-[52px] lg:rounded-[14px]">
          <Icon d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" className="h-5 w-5 lg:h-6 lg:w-6" />
        </span>
      ) : (
        img && (
          <span className="absolute bottom-1.5 right-1 h-[60px] w-[60px] lg:bottom-2 lg:right-2 lg:h-[84px] lg:w-[84px]">
            <Image src={img} alt="" fill sizes="(max-width: 1023px) 60px, 84px" className="object-contain object-bottom" />
          </span>
        )
      )}
    </Link>
  );
}

function QuizTile({
  kicker,
  title,
  text,
  cta,
  className,
}: {
  kicker: string;
  title: string;
  text: string;
  cta: string;
  className?: string;
}) {
  return (
    <Link href="/quiz" className={cn("flex flex-col gap-2 rounded-[20px] p-5 lg:p-[22px]", className)}>
      <span className="text-xs font-bold uppercase tracking-[0.08em] text-on-tint-peri">{kicker}</span>
      <span className="text-[19px] font-bold leading-6 lg:text-lg lg:leading-[23px]">{title}</span>
      <span className="text-sm leading-5 text-ink-2">{text}</span>
      <span className="mt-1.5 inline-flex h-11 items-center self-start rounded-sm bg-ink px-[18px] text-[15px] font-semibold text-white">
        {cta}
      </span>
    </Link>
  );
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
