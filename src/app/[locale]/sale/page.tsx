import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { shopflow } from "@/lib/shopflow";
import { getAllProducts } from "@/lib/shop/all-products";
import { BRAND } from "@/lib/brand";
import { cn, formatMoney } from "@/lib/utils";
import { byDeepestDiscount, discountPercent } from "@/lib/shop/discounts";
import { getCommerceSettings } from "@/lib/commerce/server";
import { localizedOr } from "@/lib/commerce/settings";
import { getPrograms } from "@/lib/content/programs";
import { buttonVariants } from "@/components/ui/Button";
import { SaleDeals } from "@/components/shop/SaleDeals";
import { Crumbs, DarkBand, HeadLink, Kicker, NoteBand, ON_DARK_BUTTON, SectionHead2, TONES, type Tone } from "@/components/editorial/Editorial";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { cutoutOf } from "@/lib/catalog/product-facts";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "sale", "/sale");
}

/*
  Design: Sale (v2). Only offers the checkout really applies: a buy_x_get_y
  promotion while the catalogue runs one (the big panel), the free-shipping
  threshold, the subscription discount and the programme sets — then the
  discounted products with shelf chips, the rules and the BAD note. The
  design's "Birinchi buyurtma −10%" card stays out — in `computeTotals` that
  −10% belongs to subscriptions only, so promising it to every first order
  would be a price the cart never charges — and so does its "Uchtasi —
  132 000 soʻm" heading, a sum no single cart is guaranteed to reach.
*/
export default async function SalePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tp, td, legal, listing, promotions, commerce, categories] = await Promise.all([
    getTranslations("shop.sale"),
    getTranslations("product"),
    getTranslations("delivery"),
    getTranslations("legal"),
    getAllProducts({ locale, sort: "popular", assortment: "core" }),
    shopflow.getPromotions(locale).catch(() => []),
    getCommerceSettings(),
    shopflow.getCategories(locale).catch(() => []),
  ]);
  const { firstPercent, recurringPercent } = commerce.subscription;

  const withCutout = [...listing.items].sort((a, b) => Number(!cutoutOf(a)) - Number(!cutoutOf(b)));
  const deals = byDeepestDiscount(withCutout);
  const deepest = deals.length > 0 ? discountPercent(deals[0]) : 0;
  const bundle = promotions.find((p) => p.type === "buy_x_get_y");
  // A 2+1 without a product list applies to every product: the most popular ones stand for it.
  const bundleProducts = bundle
    ? bundle.productSlugs
      ? withCutout.filter((p) => p.inStock && bundle.productSlugs!.includes(p.slug))
      : oneShelfFirst(withCutout.filter((p) => p.inStock)).slice(0, 8)
    : [];
  const showBundle = !!bundle && bundleProducts.length > 0;
  const showDeals = deals.length > 0 || !showBundle;
  const free = formatMoney(commerce.delivery.freeShippingOver, locale);
  const freeNoBreak = free.replace(/ /g, "\u00a0");
  const programs = getPrograms(locale);
  const programPercent = programs.length > 0 && programs.every((p) => p.discountPercent === programs[0].discountPercent) ? programs[0].discountPercent : 0;
  const programDays = programs.length > 0 && programs.every((p) => p.durationDays === programs[0].durationDays) ? programs[0].durationDays : 0;

  const heroPacks = (bundleProducts.length > 0 ? bundleProducts : deals.length > 0 ? deals : withCutout).filter((p) => cutoutOf(p)).slice(0, bundle ? 2 : 3);

  const offers: { kicker: string; tone: Tone; title: string; text: string; href: string }[] = [
    { kicker: t("v2.freeKicker"), tone: "blue", title: t("v2.freeBig", { amount: freeNoBreak }), text: t("v2.freeNote"), href: "/delivery" },
    {
      kicker: t("subTitle"),
      tone: "mocha",
      title: t("v2.subBig", { first: firstPercent, recurring: recurringPercent }),
      text: t("v2.subNote"),
      href: "/products",
    },
    ...(programPercent > 0 && programDays > 0
      ? [{ kicker: t("v2.programsKicker"), tone: "peri" as Tone, title: t("v2.programsBig", { days: programDays, percent: programPercent }), text: t("v2.programsNote", { count: programs.length }), href: "/programs" }]
      : []),
  ];

  const rules = [
    { title: t("v2.ruleHead1"), text: t("rule1", { amount: free }) },
    { title: t("v2.ruleHead2"), text: t("rule2", { hours: commerce.delivery.tashkentHours, days: localizedOr(commerce.delivery.regionsNote, locale, td("regionsTime")) }) },
    { title: t("v2.ruleHead3"), text: t("rule3") },
  ];

  return (
    <div className="wrap flex flex-col pb-12 pt-3 lg:pb-20 lg:pt-[22px]">
      <JsonLd data={breadcrumbLd([{ name: t("title"), url: `${SITE_URL}/${locale}/sale` }])} />
      <Crumbs label={tp("breadcrumbHome")} items={[{ href: "/", label: tp("breadcrumbHome") }, { label: t("short") }]} />

      <div className="mt-1 grid gap-3 lg:mt-[18px] lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-5">
        <section className="relative flex flex-col gap-3.5 overflow-hidden rounded-[24px] bg-tint-peach p-6 lg:min-h-[440px] lg:gap-4 lg:rounded-[32px] lg:p-12">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[15px] font-bold leading-5">{t("title")}</h1>
            {deepest > 0 && (
              <span className="inline-flex h-7 items-center rounded-pill bg-red px-3 text-[13px] font-extrabold text-white">{t("v2.upTo", { percent: deepest })}</span>
            )}
          </div>
          <p className="max-w-[620px] text-[44px] font-extrabold leading-[44px] tracking-[-0.045em] lg:text-[88px] lg:leading-[84px] lg:tracking-[-0.05em]">
            {bundle ? bundle.title : t("short")}
          </p>
          <p className="max-w-[420px] text-base leading-6 text-ink-2 lg:text-lg lg:leading-[27px]">
            {bundle ? `${bundle.description} ${t("v2.autoApplied")}` : t("lead")}
          </p>
          <a href={showBundle ? "#sale-bundle-list" : "#sale-deals"} className={cn(buttonVariants("primary", "lg"), "mt-2 self-start lg:mt-auto")}>
            {t("v2.cta")}
          </a>
          {heroPacks.length > 0 && (
            <div aria-hidden className="pointer-events-none absolute bottom-9 right-9 hidden items-end gap-2 xl:flex">
              {heroPacks.map((p) => (
                <span key={p.id} className="relative h-[120px] w-[84px] rounded-[20px] bg-bg">
                  <Image src={cutoutOf(p)!} alt="" fill sizes="84px" className="object-contain p-2" />
                </span>
              ))}
              {bundle && heroPacks[0] && (
                <span className="flex h-[120px] w-[84px] flex-col items-center justify-center gap-1.5 rounded-[20px] border-2 border-dashed border-ink-2 text-[13px] font-extrabold">
                  <span className="relative h-[64px] w-[60px]">
                    <Image src={cutoutOf(heroPacks[0])!} alt="" fill sizes="60px" className="object-contain" />
                  </span>
                  {t("v2.gift")}
                </span>
              )}
            </div>
          )}
        </section>

        <ul className="flex flex-col gap-3 lg:gap-4">
          {offers.map((o) => (
            <li key={o.kicker} className="flex flex-1">
              <Link href={o.href} className={cn("group flex flex-1 flex-col gap-2 rounded-[24px] p-5 lg:rounded-[28px] lg:p-7", TONES[o.tone].tint)}>
                <Kicker tone={o.tone}>{o.kicker}</Kicker>
                <span className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] group-hover:underline lg:text-[28px] lg:leading-8">{o.title}</span>
                <span className="text-sm leading-5 text-ink-2 lg:text-[15px] lg:leading-[21px]">{o.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {showBundle && (
        <section aria-labelledby="sale-bundle" id="sale-bundle-list" className="mt-14 flex scroll-mt-[calc(var(--header-sticky)+24px)] flex-col gap-6 lg:mt-24 lg:gap-7">
          <SectionHead2
            id="sale-bundle"
            eyebrow="2+1"
            title={bundle!.title}
            aside={bundle!.productSlugs ? undefined : <HeadLink href="/products">{t("v2.allProducts")}</HeadLink>}
          />
          <SaleDeals products={bundleProducts} shelves={[]} allLabel={t("v2.all")} label={t("v2.shelves")} />
        </section>
      )}

      {showDeals && (
        <section aria-labelledby="sale-deals-title" id="sale-deals" className="mt-14 flex scroll-mt-[calc(var(--header-sticky)+24px)] flex-col gap-6 lg:mt-24 lg:gap-7">
          <SectionHead2 id="sale-deals-title" eyebrow={deals.length > 0 ? t("dealsCount", { count: deals.length }) : undefined} title={t("deals")} />
          {deals.length > 0 ? (
            <SaleDeals
              products={deals}
              shelves={categories.map((c) => ({ slug: c.slug, name: c.name }))}
              allLabel={t("v2.all")}
              label={t("v2.shelves")}
            />
          ) : (
            <p className="rounded-[20px] bg-tile p-6 text-base text-ink-2">{t("empty")}</p>
          )}
        </section>
      )}

      <section aria-labelledby="sale-rules" className="mt-14 flex flex-col gap-6 lg:mt-24 lg:gap-7">
        <SectionHead2 id="sale-rules" eyebrow={t("v2.rulesEyebrow")} title={t("rulesTitle")} />
        <ul className="grid border-t-2 border-ink md:grid-cols-3 md:gap-8">
          {rules.map((r) => (
            <li key={r.title} className="flex flex-col gap-2 border-b border-line py-5 md:border-0 md:pt-7">
              <h3 className="text-lg font-bold leading-6 lg:text-xl">{r.title}</h3>
              <p className="text-[15px] leading-[23px] text-ink-2">{r.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14 lg:mt-24">
        <DarkBand id="sale-club" title={t("clubTitle")} text={t("clubText")} image="/images/bank/woman-phone-sofa.webp">
          <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className={ON_DARK_BUTTON}>
            {t("clubCta")}
          </a>
        </DarkBand>
      </div>

      <NoteBand className="mt-8 lg:mt-14">
        <span className="font-medium text-ink">{legal("warning")}</span>
      </NoteBand>
    </div>
  );
}

/** One product per shelf first, then the rest — a sample that is not four coffees in a row. */
function oneShelfFirst<T extends { categorySlug?: string | null }>(items: T[]): T[] {
  const seen = new Set<string | null | undefined>();
  const first: T[] = [];
  const rest: T[] = [];
  for (const item of items) {
    (seen.has(item.categorySlug) ? rest : first).push(item);
    seen.add(item.categorySlug);
  }
  return [...first, ...rest];
}
