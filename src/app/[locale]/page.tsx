import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { isFormulaSlug } from "@/lib/catalog/formula";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n/routing";
import { shopflow } from "@/lib/shopflow";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { JsonLd, localBusinessLd, organizationLd, websiteLd } from "@/lib/seo/jsonld";
import { byDeepestDiscount } from "@/lib/shop/discounts";
import { isAdult } from "@/lib/catalog/adult";
import { promotable } from "@/lib/shop/curation";
import { productCutout } from "@/lib/content/product-cutouts";
import { SALE_HREF } from "@/components/layout/nav-links";
import { QuickBuy, HeroSlider, type HeroSlide, type HeroTone } from "@/components/home/HomeHero";
import { HomeDeliveryCard, HomeQuizCard } from "@/components/home/HomeHeroSide";
import { HomeIntro } from "@/components/home/HomeIntro";
import { HomeBrands } from "@/components/home/HomeBrands";
import { CuratedTabs, type CuratedItem } from "@/components/home/CuratedTabs";
import { HomeCategories, HomeFaqHelp, HomeSeo, HomeTrust, ProductRow } from "@/components/home/HomeBlocks";
import { HomeHead, MoreLink } from "@/components/home/home-ui";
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
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildPageMetadata({
    locale,
    path: "/",
    title: t("homeTitle"),
    description: t("homeDescription"),
  });
}

/*
  The home page, cut down in CJM phase 1 (2026-12-15) from the 2026-12-07
  design: photo hero, the intro, categories, the quiz, deals, the lead brand,
  the curated rail, trust, FAQ. Two doors — the shelves and the quiz — instead
  of eight; goals, care, 2+1, audiences, services and articles left the page
  (their pages stay linked from the menu, footer and product pages).

  Every product, price and discount on the page comes from the catalogue, and
  everything drawn from it asks for `assortment: "core"` with a real photo, so
  an accessory never headlines the page. The rails, in order:

  - Aksiyadagi mahsulotlar — products whose price really dropped
  - Sara mahsulotlar       — the rest of the catalogue, deals excluded, with
    category chips. The mobile artboard calls this "Xit mahsulotlar"; with no
    sales history behind it, that would be a claim, so it keeps this title.
  - Swiss Energy           — the lead brand's panel with four of its products
*/

/* Built-in slides: a licensed photo (public/images/bank, docs/IMAGE-BANK.md) per product. */
const SLIDE_LOOK: Record<string, { photo: string; position?: string; tone: HeroTone }> = {
  "swiss-energy-prenatal-forte-60": { photo: "/images/bank/pregnant-couple-window-light.webp", position: "50% 35%", tone: "peri" },
  "swiss-energy-immunovit-30": { photo: "/images/bank/family-hug-sofa.webp", position: "50% 30%", tone: "blue" },
  "swiss-energy-vitamin-c-20": { photo: "/images/bank/family-breakfast-juice.webp", tone: "peach" },
};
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
  // Layout and page render in parallel: "/foo.txt" reaches here as locale "foo.txt"
  // before the layout's notFound() lands, and localeCompare below threw a 500.
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const [categories, listing, everything, t, heroBanners, dealOfDay] = await Promise.all([
    shopflow.getCategories(locale),
    shopflow.getProducts({ locale, sort: "popular", pageSize: 50, assortment: "core" }),
    getAllProducts({ locale, sort: "popular" }),
    getTranslations({ locale, namespace: "home" }),
    getBanners("hero", locale),
    getDealOfDay(locale),
  ]);

  // The supplement lines the design is built around lead every rail; coffee,
  // devices and anything without a cutout pack shot follow.
  const heroImage = (p: Product) => cutoutOf(p) ?? productCutout(p.slug);
  const lead = (p: Product) => (p.inStock && heroImage(p) && !TRAILING_SHELVES.has(p.categorySlug ?? "") ? 0 : 1);
  const catalogue = [...promotable(listing.items).filter((p) => !isAdult(p) && p.categorySlug !== "baby-formula")].sort((a, b) => lead(a) - lead(b));
  const shelves = categories.filter(isStocked);
  // Separate catalogue navigation. Never include formula in deals or recommendations.
  const picot = everything.items.filter((p) => isFormulaSlug(p.slug) && p.categorySlug === "baby-formula")
    .sort((a, b) => a.name.localeCompare(b.name, locale, { numeric: true }));
  const deals = byDeepestDiscount(catalogue).slice(0, 6);
  const dealIds = new Set(deals.map((p) => p.id));
  // Deals have their own rail above; they only top the selection up when the rest is short.
  const pool = [...catalogue.filter((p) => !dealIds.has(p.id)), ...deals];

  // "Sara mahsulotlar": all, plus the shelves that can fill a row of their own.
  const CURATED = 8;
  const curatedTabs = shelves
    .map((c) => ({ c, items: pool.filter((p) => p.categorySlug === c.slug) }))
    .filter((x) => x.items.length >= 4)
    .slice(0, 3);
  const heroHrefs = new Set((t.raw("slides") as HeroSlide[]).map((s) => s.href));
  const quick = pool.filter((p) => lead(p) === 0 && !heroHrefs.has(`/product/${p.slug}`)).slice(0, 2);
  const curatedAll = [...catalogue.filter((p) => !quick.includes(p)), ...quick].slice(0, CURATED);
  const curatedItems: CuratedItem[] = [];
  const seen = new Map<string, CuratedItem>();
  const addCurated = (list: typeof pool, tab: string) =>
    list.slice(0, CURATED).forEach((p) => {
      const known = seen.get(p.id);
      if (known) {
        known.tabs.push(tab);
        return;
      }
      const item: CuratedItem = { id: p.id, tracking: recoItems([p])[0], tabs: [tab], node: <ProductCard product={p} index={curatedItems.length} /> };
      seen.set(p.id, item);
      curatedItems.push(item);
    });
  addCurated(curatedAll, "all");
  curatedTabs.forEach(({ c, items }) => addCurated(items, c.slug));

  // The built-in slides are the fallback: with no banner running, the hero is exactly what it always was.
  const fallbackSlides: HeroSlide[] = (t.raw("slides") as Pick<HeroSlide, "eyebrow" | "title" | "subtitle" | "cta" | "href" | "hl">[]).map((s, i) => {
    const slug = s.href.replace(/^\/product\//, "");
    const product = catalogue.find((p) => p.slug === slug);
    const look = SLIDE_LOOK[slug];
    return {
      key: `slide-${i}`,
      eyebrow: s.eyebrow,
      title: s.title,
      hl: s.hl,
      subtitle: s.subtitle,
      cta: s.cta,
      href: s.href,
      price: product?.price,
      ...(product ? { buy: cardProduct(product) } : {}),
      image: productCutout(slug) ?? null,
      ...(look ? { photo: { src: look.photo, position: look.position }, tone: look.tone } : {}),
      ...(product ? { product: { brand: brandOf(product)?.name ?? null, name: withoutBrand(product) } } : {}),
    };
  });
  // A banner whose picture is a licensed photo from the image bank fills its side of the card; any other picture is a pack shot on the brand dot.
  const toSlide = (b: (typeof heroBanners)[number]): HeroSlide => {
    const photo = b.image?.startsWith("/images/bank/") ? b.image : null;
    return {
      key: `banner-${b.id}`,
      bannerId: b.id,
      eyebrow: "",
      title: b.title,
      subtitle: b.subtitle,
      cta: b.cta,
      href: b.href,
      image: photo ? null : b.image,
      ...(photo ? { photo: { src: photo, position: "80% 40%" }, tone: "peach" as const } : {}),
      imageMobile: photo ? null : b.imageMobile,
      theme: b.theme,
      countdownTo: b.countdownTo,
      endsAt: b.endsAt,
    };
  };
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
      <div className="flex flex-col gap-8 pb-12 pt-2 lg:gap-10 lg:pb-24 lg:pt-4">
        <h1 className="sr-only">{t("v3.intro.title")}</h1>
        <section className={quick.length ? "wrap grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:gap-4" : "wrap"}>
          <HeroSlider slides={bannerSlides} fallback={fallbackSlides} />
          {quick.length > 0 && (
            <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto lg:grid lg:auto-rows-fr lg:gap-4">
              {quick.map((p, i) => (
                <QuickBuy key={p.id} product={cardProduct(p)} image={heroImage(p)!} index={i} />
              ))}
            </div>
          )}
        </section>

        {curatedAll.length > 0 && (
          <section aria-labelledby="home-curated" className="wrap">
            <div className="flex flex-col gap-4 lg:gap-5">
              <CuratedTabs
                head={<HomeHead id="home-curated" title={t("storefront")} />}
                more={<MoreLink href="/products" label={t("v3.all")} />}
                label={t("v3.curated.label")}
                tabs={[{ key: "all", label: t("v3.curated.all") }, ...curatedTabs.map(({ c }) => ({ key: c.slug, label: c.name }))]}
                items={curatedItems}
                limit={CURATED}
              />
            </div>
          </section>
        )}

        <HomeCategories categories={shelves} />

        {picot.length > 0 && (
          <section aria-labelledby="home-picot" className="wrap flex flex-col gap-4">
            <HomeHead id="home-picot" title={t("picotShelf")} href="/brands/picot" label={t("v3.all")} />
            <Disclaimer variant="formula" />
            <ul className="grid grid-flow-col auto-cols-[calc(50%_-_6px)] grid-rows-2 gap-3 overflow-x-auto snap-x pb-2 sm:auto-cols-[calc(33.333%_-_8px)] lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible">
              {picot.map((p) => {
                const src = productCutout(p.slug) ?? p.images[0]?.url;
                return (
                  <li key={p.id} className="min-w-0 snap-start">
                    <Link href={`/product/${p.slug}`} prefetch={false}
                      className="flex h-full flex-col items-center gap-2 rounded-2xl border border-black/10 p-3 text-center text-sm font-semibold xl:flex-row xl:text-left hover:border-ink focus-visible:outline-offset-2">
                      {src && <Image alt="" src={src} width={64} height={80} quality={88} className="h-20 w-16 shrink-0 object-contain" />}
                      <span className="min-w-0 break-words">{p.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="wrap grid gap-4 md:grid-cols-2">
          <HomeQuizCard locale={locale} id="home-quiz" />
          <HomeDeliveryCard locale={locale} />
        </div>

        {dealOfDay && <DealOfDay product={cardProduct(dealOfDay.product)} endsAt={dealOfDay.endsAt} />}

        <PersonalizedRail allProducts={catalogue.map(railProduct)} />

        {deals.length > 0 && (
          <section aria-labelledby="home-deals" className="wrap flex flex-col gap-4 lg:gap-5">
            <HomeHead id="home-deals" title={t("v3.deals.title")} href={SALE_HREF} label={t("v3.deals.all")} short={t("v3.all")} />
            <TrackedRail list="home_deals" items={recoItems(deals)}>
              <ProductRow products={deals} />
            </TrackedRail>
          </section>
        )}

        <HomeBrands locale={locale} catalogue={everything.items} featured={catalogue} />

        <div className="wrap"><HomeIntro locale={locale} /></div>
        <HomeTrust />
        <HomeFaqHelp />
        <HomeSeo />
      </div>
    </>
  );
}
