import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { shopflow } from "@/lib/shopflow";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { JsonLd, localBusinessLd, organizationLd, websiteLd } from "@/lib/seo/jsonld";
import { byDeepestDiscount } from "@/lib/shop/discounts";
import { promotable } from "@/lib/shop/curation";
import { productCutout } from "@/lib/content/product-cutouts";
import { SALE_HREF } from "@/components/layout/nav-links";
import { Link } from "@/lib/i18n/navigation";
import { HeroSlider, type HeroSlide, type HeroTone } from "@/components/home/HomeHero";
import { HomeDeliveryCard, HomeQuizCard } from "@/components/home/HomeHeroSide";
import { HomeIntro } from "@/components/home/HomeIntro";
import { HomeGoals } from "@/components/home/HomeGoals";
import { HomeBrands } from "@/components/home/HomeBrands";
import { CuratedTabs, type CuratedItem } from "@/components/home/CuratedTabs";
import {
  HomeAudience,
  HomeCategories,
  HomeFaqHelp,
  HomeSeo,
  HomeServices,
  ProductRow,
  PromoBanner,
  SectionHead,
} from "@/components/home/HomeBlocks";
import { HomeCare } from "@/components/home/HomeCare";
import { HomeArticles } from "@/components/home/HomeArticles";
import { ProductCard } from "@/components/product/ProductCard";
import { isStocked } from "@/lib/shop/categories";
import { brandOf, cutoutOf } from "@/lib/catalog/product-facts";
import { PersonalizedRail } from "@/components/personalization/PersonalizedRail";
import { TrackedRail } from "@/components/personalization/RecoTracking";
import { recoItems } from "@/lib/reco/lists";
import { DealOfDay } from "@/components/home/DealOfDay";
import { getBanners, getDealOfDay } from "@/lib/merch/store";
import { getAllProducts } from "@/lib/shop/all-products";
import type { Product } from "@/lib/shopflow/types";
import { cardProduct, railProduct } from "@/components/product/card-product";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildPageMetadata({
    locale,
    path: "/",
    title: t("homeTitle"),
    description: t("homeDescription"),
  });
}

/*
  Design v2: Main (desktop) / HomeMobile (phones).

  Every product, price and discount on the page comes from the catalogue, and
  everything drawn from it asks for `assortment: "core"` with a real photo, so
  an accessory never headlines the page. The rails, in order:

  - Aksiyadagi mahsulotlar — products whose price really dropped
  - Sara mahsulotlar       — the rest of the catalogue, deals excluded, with
    category chips. The mobile artboard calls this "Xit mahsulotlar"; with no
    sales history behind it, that would be a claim, so it keeps this title.
  - Brendlar               — the lead brand's shelf and the other brands' counts
*/

/* Built-in slides: a licensed photo (public/images/bank) and a tint per product. */
const SLIDE_LOOK: Record<string, { photo: string; position?: string; tone: HeroTone }> = {
  "swiss-energy-immunovit-30": { photo: "/images/bank/season-winter-family.webp", tone: "blue" },
  "swiss-energy-vitamin-c-20": { photo: "/images/bank/fizz-tablet-water.webp", tone: "peach" },
  "swiss-energy-prenatal-forte-60": { photo: "/images/bank/pregnant-heart-hands.webp", position: "50% 30%", tone: "peri" },
};
const SUBSCRIPTION_SAMPLE = "swiss-energy-immunovit-30";
const TRAILING_SHELVES = new Set(["coffee", "devices"]);

/* "Swiss Energy ImmunoVit 30" → "ImmunoVit 30" where the brand is printed just above it. */
function withoutBrand(p: Product): string {
  const brand = brandOf(p)?.name;
  return brand && p.name.startsWith(`${brand} `) ? p.name.slice(brand.length + 1) : p.name;
}
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [categories, listing, everything, promotions, t, heroBanners, dealOfDay] = await Promise.all([
    shopflow.getCategories(locale),
    shopflow.getProducts({ locale, sort: "popular", pageSize: 50, assortment: "core" }),
    getAllProducts({ locale, sort: "popular" }),
    shopflow.getPromotions(locale).catch(() => []),
    getTranslations({ locale, namespace: "home" }),
    getBanners("hero", locale),
    getDealOfDay(locale),
  ]);

  // The supplement lines the design is built around lead every rail; coffee,
  // devices and anything without a cutout pack shot follow.
  const lead = (p: Product) => (cutoutOf(p) && !TRAILING_SHELVES.has(p.categorySlug ?? "") ? 0 : 1);
  const catalogue = [...promotable(listing.items)].sort((a, b) => lead(a) - lead(b));
  const shelves = categories.filter(isStocked);
  const deals = byDeepestDiscount(catalogue).slice(0, 6);
  const dealIds = new Set(deals.map((p) => p.id));
  // Deals have their own rail above; they only top the selection up when the rest is short.
  const pool = [...catalogue.filter((p) => !dealIds.has(p.id)), ...deals];
  const brandCount = new Set(everything.items.map((p) => brandOf(p)?.slug).filter(Boolean)).size;
  const bundle = promotions.find((p) => p.type === "buy_x_get_y");
  // The receipt works the promotion out on the cheapest product it applies to.
  const bundleProduct = bundle
    ? catalogue
        .filter((p) => cutoutOf(p) && (!bundle.productSlugs || bundle.productSlugs.includes(p.slug)))
        .sort((a, b) => a.price - b.price)[0]
    : undefined;
  const subscriptionSample = catalogue.find((p) => p.slug === SUBSCRIPTION_SAMPLE) ?? catalogue.find((p) => cutoutOf(p));

  // "Sara mahsulotlar": all, plus the shelves that can fill a row of their own.
  const CURATED = 8;
  const curatedTabs = shelves
    .map((c) => ({ c, items: pool.filter((p) => p.categorySlug === c.slug) }))
    .filter((x) => x.items.length >= 4)
    .slice(0, 3);
  const curatedAll = pool.slice(0, CURATED);
  const curatedItems: CuratedItem[] = [];
  const seen = new Map<string, CuratedItem>();
  const addCurated = (list: typeof pool, tab: string) =>
    list.slice(0, CURATED).forEach((p) => {
      const known = seen.get(p.id);
      if (known) {
        known.tabs.push(tab);
        return;
      }
      const item: CuratedItem = { id: p.id, tabs: [tab], node: <ProductCard product={p} index={curatedItems.length} /> };
      seen.set(p.id, item);
      curatedItems.push(item);
    });
  addCurated(curatedAll, "all");
  curatedTabs.forEach(({ c, items }) => addCurated(items, c.slug));

  // The built-in slides are the fallback: with no banner running, the hero is exactly what it always was.
  const fallbackSlides: HeroSlide[] = (t.raw("slides") as Pick<HeroSlide, "eyebrow" | "title" | "subtitle" | "cta" | "href">[]).map((s, i) => {
    const slug = s.href.replace(/^\/product\//, "");
    const product = catalogue.find((p) => p.slug === slug);
    const look = SLIDE_LOOK[slug];
    return {
      key: `slide-${i}`,
      eyebrow: s.eyebrow,
      title: s.title,
      subtitle: s.subtitle,
      cta: s.cta,
      href: s.href,
      price: product?.price,
      image: productCutout(slug) ?? null,
      ...(look ? { photo: { src: look.photo, position: look.position }, tone: look.tone } : {}),
      ...(product ? { product: { brand: brandOf(product)?.name ?? null, name: withoutBrand(product) } } : {}),
    };
  });
  const toSlide = (b: (typeof heroBanners)[number]): HeroSlide => ({
    key: `banner-${b.id}`,
    bannerId: b.id,
    eyebrow: "",
    title: b.title,
    subtitle: b.subtitle,
    cta: b.cta,
    href: b.href,
    image: b.image,
    imageMobile: b.imageMobile,
    theme: b.theme,
    countdownTo: b.countdownTo,
    endsAt: b.endsAt,
  });
  // An A/B test is one slide carrying both variants; the visitor's cookie picks one before paint (lib/merch/ab.ts).
  const bannerSlides: HeroSlide[] = heroBanners.map((b) => ({
    ...toSlide(b),
    ...(b.experiment && b.variantB ? { experiment: b.experiment, variantB: toSlide(b.variantB) } : {}),
  }));

  return (
    <>
      <JsonLd data={organizationLd(locale)} />
      <JsonLd data={websiteLd(locale)} />
      <JsonLd data={localBusinessLd(locale)} />
      <div className="flex flex-col gap-12 pb-12 pt-2 lg:gap-[88px] lg:pb-24 lg:pt-5">
        <section className="wrap grid gap-4 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <HeroSlider slides={bannerSlides} fallback={fallbackSlides} />
          <div className="hidden grid-rows-2 gap-4 xl:grid">
            <HomeQuizCard locale={locale} id="home-quiz" />
            <HomeDeliveryCard locale={locale} />
          </div>
        </section>

        <HomeIntro locale={locale} brandCount={brandCount} />

        <HomeGoals locale={locale} />

        <div className="wrap xl:hidden">
          <HomeQuizCard locale={locale} id="home-quiz-m" />
        </div>

        <HomeCare locale={locale} />

        {dealOfDay && <DealOfDay product={cardProduct(dealOfDay.product)} endsAt={dealOfDay.endsAt} />}

        <PersonalizedRail allProducts={catalogue.map(railProduct)} />

        {deals.length > 0 && (
          <section aria-labelledby="home-deals" className="wrap flex flex-col gap-4 lg:gap-7">
            <SectionHead
              id="home-deals"
              kicker={t("v3.kickers.deals")}
              title={t("v3.deals.title")}
              href={SALE_HREF}
              label={t("v3.deals.all")}
              shortLabel={t("v3.all")}
            />
            <TrackedRail list="home_deals" items={recoItems(deals)}>
              <ProductRow products={deals} />
            </TrackedRail>
          </section>
        )}

        {curatedAll.length > 0 && (
          <section aria-labelledby="home-curated" className="wrap flex flex-col gap-4 lg:gap-7">
            <TrackedRail list="home_popular" items={recoItems(curatedAll)}>
              <div className="flex flex-col gap-4 lg:gap-7">
                <CuratedTabs
                  head={<SectionHead id="home-curated" kicker={t("v3.kickers.curated")} title={t("catalog.title")} />}
                  label={t("v3.curated.label")}
                  tabs={[{ key: "all", label: t("v3.curated.all") }, ...curatedTabs.map(({ c }) => ({ key: c.slug, label: c.name }))]}
                  items={curatedItems}
                  limit={CURATED}
                />
              </div>
            </TrackedRail>
            <Link
              href="/products"
              className="flex h-12 items-center justify-center rounded-input bg-tile text-[15px] font-bold transition-colors hover:bg-tile-hover lg:mx-auto lg:px-8"
            >
              {t("v3.popular.allProducts")}
            </Link>
          </section>
        )}

        <HomeBrands locale={locale} catalogue={everything.items} featured={catalogue} categories={categories} />
        <PromoBanner promo={bundle} product={bundleProduct} name={bundleProduct ? withoutBrand(bundleProduct).split(",")[0] : ""} locale={locale} />
        <HomeAudience locale={locale} />
        <HomeCategories categories={shelves} />
        <HomeServices locale={locale} sample={subscriptionSample} />
        <HomeArticles locale={locale} />
        <HomeFaqHelp />
        <HomeSeo />
      </div>
    </>
  );
}
