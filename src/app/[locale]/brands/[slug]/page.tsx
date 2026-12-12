import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { shopflow } from "@/lib/shopflow";
import { getAllProducts } from "@/lib/shop/all-products";
import { getCommerceSettings } from "@/lib/commerce/server";
import { SITE_URL } from "@/lib/seo/metadata";
import { listingMetadata } from "@/lib/seo/page-meta";
import { BRAND_VARIANT_PARAMS, isVariantQuery } from "@/lib/seo/query-params";
import type { RawSearchParams } from "@/lib/search-params";
import { JsonLd, breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { brandBySlug } from "@/lib/content/product-brands";
import { getBrandInfos } from "@/lib/content/brand-info";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { type DoseUnit } from "@/lib/content/product-units";
import { Chip } from "@/components/ui/Chip";
import { ProductGrid } from "@/components/home/HomeBlocks";
import { cutoutOf, unitOf } from "@/lib/catalog/product-facts";
import { cn, formatMoney, formatNumber } from "@/lib/utils";
import { ArrowIcon, BrandMark, BrandShelf, Kicker, LineList, brandLines, lineHref } from "@/components/brands/BrandParts";
import { FactTiles } from "@/components/ui/FactTiles";
import { PicotLanding } from "@/components/brands/PicotLanding";

export const revalidate = 300;

type Params = Promise<{ locale: Locale; slug: string }>;

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Promise<RawSearchParams> }): Promise<Metadata> {
  const [{ locale, slug }, query] = await Promise.all([params, searchParams]);
  const [t, listing] = await Promise.all([
    getTranslations({ locale, namespace: "shop.brands" }),
    getAllProducts({ locale, sort: "popular" }),
  ]);
  const info = (await getBrandInfos(locale, listing.items)).find((b) => b.slug === slug);
  const brand = info ?? brandBySlug(slug);
  if (!brand) return {};
  return listingMetadata({
    locale,
    kind: slug === "picot" ? "picot" : "brand",
    name: brand.name,
    path: `/brands/${slug}`,
    products: info?.products ?? [],
    fallbackDescription: t("products", { brand: brand.name }),
    filtered: isVariantQuery(query, BRAND_VARIANT_PARAMS),
  });
}

const LINE_TINTS = ["bg-tile", "bg-tint-mocha"] as const;
const GOAL_TINTS = ["bg-tint-blue", "bg-tint-peach", "bg-tint-peri", "bg-tint-magenta", "bg-tile", "bg-tint-peach", "bg-tint-blue", "bg-tint-mocha"] as const;

/*
  Design v2: BrandPage. Every figure is the catalogue's own: how many of the
  brand's products are listed, on which shelves, their price span, which goal
  pages recommend them, and the Tashkent delivery promise from COMMERCE. Form
  chips (?form=) appear only for forms the catalogue knows.
*/
export default async function BrandPage({ params, searchParams }: { params: Params; searchParams: Promise<{ form?: string }> }) {
  const { locale, slug } = await params;
  const { form } = await searchParams;
  setRequestLocale(locale);

  const [t, tb, tp, ts, listing, categories, goals, commerce] = await Promise.all([
    getTranslations("pages.brands"),
    getTranslations("shop.brands"),
    getTranslations("product"),
    getTranslations("shop.v3"),
    getAllProducts({ locale, sort: "popular" }),
    shopflow.getCategories(locale),
    getHealthTopics(locale, "goal").catch(() => []),
    getCommerceSettings(),
  ]);
  const brand = (await getBrandInfos(locale, listing.items)).find((b) => b.slug === slug);
  if (!brand || brand.products.length === 0) notFound();

  const products = [...brand.products].sort((a, b) => Number(!cutoutOf(a)) - Number(!cutoutOf(b)));
  const forms = new Map<DoseUnit, number>();
  for (const p of products) {
    const unit = unitOf(p)?.unit;
    if (unit) forms.set(unit, (forms.get(unit) ?? 0) + 1);
  }
  const activeForm = form === "tablet" || form === "capsule" ? form : null;
  const shown = activeForm ? products.filter((p) => unitOf(p)?.unit === activeForm) : products;
  const lines = brandLines(products, categories);
  const count = (n: number) => tb("v2.productsCount", { n });

  const goalTiles = goals
    .map((g) => ({ goal: g, products: products.filter((p) => g.productSlugs.includes(p.slug)) }))
    .filter((g) => g.products.length > 0)
    .sort((a, b) => b.products.length - a.products.length)
    .slice(0, 8);

  const facts = [
    { value: String(products.length), label: tb("inCatalog") },
    ...(lines.length > 1 ? [{ value: String(lines.length), label: tb("v2.linesLabel", { n: lines.length, list: lines.map((l) => l.category.name).join(", ") }) }] : []),
    ...(brand.country ? [{ value: brand.country, label: tb("v2.countryLabel") }] : []),
    { value: tb("hours", { hours: commerce.delivery.tashkentHours }), label: tb("delivery") },
  ];

  const why = [
    { title: tb("importTitle"), text: tb("importText", { brand: brand.name }) },
    { title: tb("docsFactTitle"), text: tb("docsFactText") },
    { title: tb("originTitle"), text: tb("originText") },
  ];

  return (
    <div className="wrap flex flex-col pb-12 pt-1 lg:pb-24 lg:pt-[22px]">
      <JsonLd
        data={breadcrumbLd([
          { name: t("crumb"), url: `${SITE_URL}/${locale}/brands` },
          { name: brand.name, url: `${SITE_URL}/${locale}/brands/${slug}` },
        ])}
      />
      <JsonLd data={collectionLd({ name: brand.name, url: `${SITE_URL}/${locale}/brands/${slug}`, products })} />
      <nav aria-label={tp("breadcrumbHome")} className="hidden gap-2 text-sm text-muted lg:flex">
        <Link href="/" className="hover:text-ink">{tp("breadcrumbHome")}</Link>
        <span aria-hidden>/</span>
        <Link href="/brands" className="hover:text-ink">{t("crumb")}</Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-ink">{brand.name}</span>
      </nav>

      {slug === "picot" ? (
        <PicotLanding products={products} locale={locale} hours={commerce.delivery.tashkentHours} />
      ) : (
        <>
        <section className="mt-2 grid overflow-hidden rounded-[24px] border border-line lg:mt-[18px] lg:grid-cols-[520px_minmax(0,1fr)] lg:rounded-[32px]">
          <div className="flex flex-col gap-4 p-5 lg:gap-5 lg:p-[52px]">
            <div className="flex items-center gap-3.5">
              <BrandMark slug={brand.slug} size="lg" />
              {brand.country && (
                <span className="max-w-[260px] text-xs font-bold uppercase leading-[18px] tracking-[0.08em] text-muted lg:text-sm">
                  {tb("eyebrow", { country: brand.country })}
                </span>
              )}
            </div>
            <h1 className="break-words text-[48px] font-extrabold leading-[48px] tracking-[-0.04em] lg:text-[88px] lg:leading-[84px] lg:tracking-[-0.045em]">{brand.name}</h1>
            {brand.text && <p className="text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">{brand.text}</p>}
            <LineList lines={lines} brandSlug={brand.slug} />
          </div>
          <BrandShelf
            lines={lines}
            className="lg:min-h-[480px]"
            footer={
              <>
                <span>{count(products.length)}</span>
                {brand.country && <span>{brand.country}</span>}
              </>
            }
          />
        </section>

        <div className="mt-6 lg:mt-7">
          <FactTiles facts={facts} />
        </div>

        {lines.length > 1 && (
          <section aria-labelledby="brand-lines" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
            <div className="flex flex-col gap-1.5 lg:gap-2">
              <Kicker>{tb("v2.linesKicker")}</Kicker>
              <h2 id="brand-lines" className={H2}>{tb("v2.linesTitle", { brand: brand.name })}</h2>
            </div>
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-5">
              {lines.slice(0, 2).map((l, i) => {
                const shots = l.products.map((p) => cutoutOf(p)).filter((s): s is string => Boolean(s)).slice(0, 4);
                const prices = l.products.map((p) => p.price);
                const min = Math.min(...prices);
                const max = Math.max(...prices);
                return (
                  <article key={l.category.id} className={cn("flex flex-col gap-3 rounded-[24px] p-5 lg:rounded-[28px] lg:p-9", LINE_TINTS[i])}>
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-ink-2 lg:text-[13px]">{count(l.products.length)}</span>
                    <h3 className="text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[32px] lg:leading-[38px]">{l.category.name}</h3>
                    {shots.length > 0 && (
                      <span aria-hidden className="flex h-[150px] items-end justify-around gap-2 py-2 lg:h-[230px] lg:gap-4">
                        {shots.map((src) => (
                          <span key={src} className="relative aspect-square max-h-full min-w-0 flex-1">
                            <Image src={src} alt="" fill sizes="(max-width: 1023px) 25vw, 160px" className="origin-bottom scale-[1.2] object-contain object-bottom" />
                          </span>
                        ))}
                      </span>
                    )}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                      <span className="text-[15px] font-bold lg:text-base">
                        {min === max ? formatMoney(min, locale) : `${formatNumber(min)} – ${formatMoney(max, locale)}`}
                      </span>
                      <Link href={lineHref(l, brand.slug)} className="inline-flex h-12 items-center gap-2 rounded-sm bg-ink px-5 text-[15px] font-bold text-white transition-opacity hover:opacity-90">
                        {count(l.products.length)}
                        <ArrowIcon />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {goalTiles.length > 1 && (
          <section aria-labelledby="brand-goals" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
              <div className="flex flex-col gap-1.5 lg:gap-2">
                <Kicker>{tb("v2.goalsKicker")}</Kicker>
                <h2 id="brand-goals" className={H2}>{tb("v2.goalsTitle")}</h2>
              </div>
              <p className="max-w-[420px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{tb("v2.goalsLead", { brand: brand.name })}</p>
            </div>
            <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
              {goalTiles.map(({ goal, products: picks }, i) => {
                const shot = picks.map((p) => cutoutOf(p)).find(Boolean);
                return (
                  <li key={goal.slug} className="h-full">
                    <Link
                      href={`${TOPIC_BASE_PATH.goal}/${goal.slug}`}
                      className={cn("relative flex h-full min-h-[200px] flex-col gap-1.5 overflow-hidden rounded-[20px] p-4 transition-opacity hover:opacity-90 lg:min-h-[280px] lg:rounded-[24px] lg:p-[22px]", GOAL_TINTS[i % GOAL_TINTS.length])}
                    >
                      <span className="text-[17px] font-bold leading-[22px] lg:text-[22px] lg:leading-7">{goal.name}</span>
                      <span className="line-clamp-2 text-[13px] leading-[18px] text-ink-2 lg:text-sm lg:leading-5">{picks.map((p) => (p.name.startsWith(`${brand.name} `) ? p.name.slice(brand.name.length + 1) : p.name)).join(" · ")}</span>
                      {shot && (
                        <span aria-hidden className="relative mt-auto ml-auto h-[96px] w-[96px] lg:h-[140px] lg:w-[140px]">
                          <Image src={shot} alt="" fill sizes="140px" className="object-contain object-bottom" />
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="brand-catalog" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
          <div className="flex flex-col gap-1.5 lg:gap-2">
            <Kicker>{tb("v2.catalogKicker")}</Kicker>
            <h2 id="brand-catalog" className={H2}>{tb("products", { brand: brand.name })}</h2>
          </div>
          {forms.size > 1 && (
            <nav aria-label={ts("form")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
              <Chip href={`/brands/${slug}`} active={!activeForm} count={products.length}>{tb("all")}</Chip>
              {[...forms].map(([unit, n]) => (
                <Chip key={unit} href={`/brands/${slug}?form=${unit}`} active={activeForm === unit} count={n}>
                  {ts(unit === "tablet" ? "formTablet" : "formCapsule")}
                </Chip>
              ))}
            </nav>
          )}
          <ProductGrid products={shown} mobileLimit={shown.length} />
        </section>

        <section aria-labelledby="brand-why" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
          <div className="flex flex-col gap-1.5 lg:gap-2">
            <Kicker>{tb("v2.whyKicker")}</Kicker>
            <h2 id="brand-why" className={H2}>{tb("v2.whyTitle")}</h2>
          </div>
          <ul className="grid border-t-2 border-ink md:grid-cols-3">
            {why.map((f) => (
              <li key={f.title} className="flex flex-col gap-2 border-b border-line py-5 md:border-b-0 md:pr-10 md:pt-7 lg:gap-3">
                <h3 className="text-lg font-bold leading-6 lg:text-[22px] lg:leading-7">{f.title}</h3>
                <p className="text-[15px] leading-[23px] text-ink-2">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>
        </>
      )}
    </div>
  );
}

const H2 = "text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px] lg:tracking-[-0.025em]";
