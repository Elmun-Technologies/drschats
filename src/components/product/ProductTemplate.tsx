import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatMoney } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/routing";
import type { Category, Product, UpsellOffer } from "@/lib/shopflow/types";
import type { Expert } from "@/lib/content/experts";
import type { HealthTopic } from "@/lib/content/health-topics";
import { getCommerceSettings } from "@/lib/commerce/server";
import { localizedOr } from "@/lib/commerce/settings";
import { ONLINE_PROVIDER_LABELS, paymentMarks } from "@/lib/config/payments";
import { getOnlineProviders } from "@/lib/payments/availability";
import { PaymentMarks } from "@/components/ui/PaymentMarks";
import { discountPercent } from "@/components/ui/Price";
import { buttonVariants } from "@/components/ui/Button";
import { chipClass } from "@/components/ui/Chip";
import { ProductRow } from "@/components/home/HomeBlocks";
import { ProductGallery } from "@/components/product/ProductGallery";
import { BuyBox, MiniBuyCard } from "@/components/product/BuyBox";
import { WishlistButton } from "@/components/product/WishlistButton";
import { ShareButton } from "@/components/product/ShareButton";
import { CompareButton } from "@/components/product/CompareButton";
import { Collapsible, MobileFold, RowsFold, SectionNav } from "@/components/product/ProductSections";
import { ProductReviews } from "@/components/product/ProductReviews";
import { ReviewForm } from "@/components/product/ReviewForm";
import { SupportButton } from "@/components/product/SupportButton";
import { FormulaStageNav } from "@/components/shop/FormulaStageNav";
import { HealthContext } from "@/components/product/HealthContext";
import { DoctorVideo } from "@/components/product/DoctorVideo";
import { UpsellRail } from "@/components/product/UpsellRail";
import { RecentlyViewed } from "@/components/personalization/RecentlyViewed";
import { cutoutOf, unitOf, brandOf } from "@/lib/catalog/product-facts";
import { COUPLES_HREF, isAdult } from "@/lib/catalog/adult";
import { isFormula } from "@/lib/catalog/formula";
import { BRAND } from "@/lib/brand";
import { reviewsAvailable } from "@/lib/reviews/server";
import { TrackedRail } from "@/components/personalization/RecoTracking";
import { recoItems } from "@/lib/reco/lists";
import { splitAmount } from "@/lib/catalog/amount";
import { cardProduct } from "@/components/product/card-product";
import { productNotice } from "@/lib/catalog/product-notice";

/*
  Design: v2 Product / ProductMobile (2026-12; earlier ProductV3).

  One DOM for both: gallery, then the buy column; on a phone the composition
  comes before the description, so the sections carry an `order-*` that
  desktop resets. Everything printed is the product's own data: rows
  without a value are dropped rather than filled ("Kunlik doza", "Yosh" have
  no field in the catalogue, so they are not on the page).
*/
export async function ProductTemplate({
  product,
  category,
  upsells,
  similar,
  allProducts,
  locale,
  reviewer,
  topics = [],
  articles = [],
}: {
  product: Product;
  category?: Category;
  upsells: UpsellOffer[];
  similar: Product[];
  allProducts: Product[];
  locale: Locale;
  reviewer?: Expert | null;
  /** Health topics this product belongs to; empty hides the block. */
  topics?: HealthTopic[];
  /** Blog articles that name this product as related (internal links back from the shelf to the guides). */
  articles?: { slug: string; title: string }[];
}) {
  const t = await getTranslations("product");
  const tv = await getTranslations("product.v3");
  const tc = await getTranslations("common");
  const legal = await getTranslations("legal");
  const td = await getTranslations("delivery");
  const commerce = await getCommerceSettings();

  const brand = brandOf(product);
  const pack = unitOf(product);
  const cutout = cutoutOf(product);
  const images = cutout ? [{ url: cutout, alt: product.name }, ...product.images.slice(1)] : product.images;
  const discount = discountPercent(product.price, product.oldPrice);
  const guaranteeLabel = product.badges.find((b) => /kafolat|гарантия/i.test(b));
  const dose = tv(pack?.unit === "tablet" ? "doseTablet" : pack?.unit === "capsule" ? "doseCapsule" : "doseServing");
  const descriptionImage = product.images[2] ?? product.images[1];
  // The 18+ shelf has no catalogue page (/products/adult is a 404): its home is /couples.
  const backHref = isAdult(product) ? COUPLES_HREF : category ? `/products/${category.slug}` : "/products";

  const specs = [
    brand && { k: tv("specBrand"), v: brand.name },
    product.origin && { k: tv("specOrigin"), v: product.origin },
    pack && { k: tv("specForm"), v: tv(pack.unit === "tablet" ? "formTablet" : "formCapsule") },
    product.servings != null && { k: tv("specPack"), v: String(product.servings) },
    pack && { k: tv("specType"), v: tv("typeSupplement") },
    // Package facts (admin form, 0018) — a row only when the admin filled it.
    product.facts?.shelfLife && { k: tv("specShelfLife"), v: product.facts.shelfLife },
    product.facts?.storage && { k: tv("specStorage"), v: product.facts.storage },
    product.facts?.registrationNumber && { k: tv("specRegistration"), v: product.facts.registrationNumber },
  ].filter((s): s is { k: string; v: string } => Boolean(s));

  const free = formatMoney(commerce.delivery.freeShippingOver, locale);
  const fee = formatMoney(commerce.delivery.courierFee, locale);
  const regionsTime = localizedOr(commerce.delivery.regionsNote, locale, td("regionsTime"));
  const notice = productNotice(product);
  const onlineProviders = product.cashOnly === false ? await getOnlineProviders().catch(() => []) : [];
  const delivery = [
    { icon: ICON.truck, title: tv("courier"), price: fee, note: tv("courierNote", { hours: commerce.delivery.tashkentHours, amount: free }) },
    { icon: ICON.home, title: tv("pickup"), price: tv("free"), note: tv("pickupNote", { address: locale === "ru" ? BRAND.legal.addressRu : BRAND.legal.address }) },
    { icon: ICON.box, title: tv("regions"), price: fee, note: tv("regionsNote", { days: regionsTime, amount: free }) },
    {
      icon: ICON.card,
      title: tv("payment"),
      price: "",
      note: onlineProviders.length
        ? tv("paymentOnline", { providers: onlineProviders.map((p) => ONLINE_PROVIDER_LABELS[p]).join(", ") })
        : product.cashOnly === undefined ? tv("paymentAtCheckout") : tv("paymentCod"),
      marks: paymentMarks(onlineProviders),
    },
  ];

  const sections = [
    { id: "tavsif", label: tv("description") },
    product.ingredients.length > 0 && { id: "tarkib", label: tv("composition") },
    (product.howToUse || product.facts?.contraindications) && { id: "qabul", label: tv("usage") },
    specs.length > 0 && { id: "xususiyatlar", label: tv("specs") },
    { id: "savollar", label: product.faq.length ? `${tv("qa")} · ${product.faq.length}` : tv("qa") },
    { id: "sharhlar", label: `${tv("reviews")} · ${product.reviewCount}` },
    { id: "hujjatlar", label: tv("documents") },
  ].filter((s): s is { id: string; label: string } => Boolean(s));

  const reviewsLabel = product.reviewCount > 0 ? tc("reviews", { count: product.reviewCount }) : tv("noReviews");

  return (
    <div className="flex flex-col gap-10 pb-9 pt-3 lg:gap-14 lg:pb-[72px] lg:pt-5">
      <div className="wrap flex flex-col gap-3 lg:gap-5">
        <div className="-my-1 -mr-2 flex items-center justify-between lg:hidden">
          <Link href={backHref} className="inline-flex min-h-11 items-center gap-1 text-sm text-ink-2">
            <Icon d="M15 6l-6 6 6 6" className="h-4 w-4" />
            {category?.name ?? tc("viewAll")}
          </Link>
          <div className="flex">
            <CompareButton productId={product.id} iconOnly className="h-11 w-11 justify-center" />
            <WishlistButton productId={product.id} className="h-11 w-11" iconClassName="h-6 w-6" />
            <ShareButton name={product.name} iconOnly className="h-11 w-11 justify-center" />
          </div>
        </div>

        <nav aria-label={t("breadcrumbHome")} className="hidden min-w-0 gap-2 text-sm text-muted lg:flex">
          <Link href="/" className="shrink-0 hover:text-ink">{t("breadcrumbHome")}</Link>
          {category && (
            <>
              <span aria-hidden>/</span>
              <Link href={backHref} className="shrink-0 hover:text-ink">{category.name}</Link>
            </>
          )}
          <span aria-hidden>/</span>
          <span aria-current="page" className="truncate font-medium text-ink">{product.name}</span>
        </nav>

        {/* v2: gallery on the left, everything needed to buy on the right. One DOM for phones too —
            the gallery simply comes first. */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start lg:gap-x-12 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:gap-x-16">
          <div className="md:max-lg:mx-auto md:max-lg:w-full md:max-lg:max-w-[520px] lg:sticky lg:top-[calc(var(--header-sticky)+20px)]">
            <ProductGallery
              images={images}
              cutout={Boolean(cutout)}
              discountPercent={discount}
              guaranteeLabel={guaranteeLabel}
              outOfStockLabel={product.inStock ? undefined : tc("outOfStock")}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
            <div className="flex flex-col gap-2 lg:gap-2.5">
              {brand && (
                <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
                  <span className="sr-only">{tv("brand")}:</span>
                  {/* An 18+ brand has no public page (its products never list there): name only, no link to a 404. */}
                  {isAdult(product) ? (
                    <span className="font-semibold text-ink">{brand.name}</span>
                  ) : (
                    <Link href={`/brands/${brand.slug}`} className="font-semibold text-ink hover:underline">
                      {brand.name}
                    </Link>
                  )}
                  {product.origin && <span>· {product.origin}</span>}
                </p>
              )}
              <h1 className="text-[22px] font-extrabold leading-7 tracking-[-0.01em] lg:text-[34px] lg:leading-[40px]">
                {product.name}
                {/* The space keeps «name keyword» two words for search engines and screen readers. */}
                {product.keyword && " "}
                {product.keyword && (
                  <span className="mt-1 block text-[15px] font-medium leading-5 tracking-normal text-ink-2 lg:mt-1.5 lg:text-[17px] lg:leading-6">{product.keyword}</span>
                )}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
                <a href="#sharhlar" className={META}>
                  <Icon d={ICON.star} className="h-4 w-4" />
                  {reviewsLabel}
                </a>
                {product.reviewCount === 0 && (
                  <a href="#sharhlar" className="font-semibold text-ink underline underline-offset-4 hover:no-underline">
                    {tv("writeReview")}
                  </a>
                )}
                {product.faq.length > 0 && (
                  <a href="#savollar" className={META}>
                    <Icon d={ICON.chat} className="h-4 w-4" />
                    {tv("questions", { count: product.faq.length })}
                  </a>
                )}
                <span className="hidden flex-1 lg:block" />
                <CompareButton productId={product.id} iconOnly className="-my-2 hidden h-11 w-11 justify-center hover:text-ink lg:inline-flex" />
                <ShareButton name={product.name} iconOnly className="-my-2 hidden h-11 w-11 justify-center hover:text-ink lg:inline-flex" />
              </div>
            </div>

            <BuyBox product={product} reviewer={reviewer} />

            {/* CJM 2: on a phone the four delivery rows fold behind one line — the buy button comes first. */}
            <MobileFold id="pdp-delivery" label={tv("deliveryPay")} summary={tv("courierNote", { hours: commerce.delivery.tashkentHours, amount: free })}>
            <ul className="flex flex-col border-line lg:border-t">
              {delivery.map((d) => (
                <li key={d.title} className="flex gap-3.5 border-b border-line py-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-input bg-tile">
                    <Icon d={d.icon} className="h-5 w-5" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex justify-between gap-2 text-[15px] font-semibold">
                      <span>{d.title}</span>
                      {d.price && <span className="whitespace-nowrap">{d.price}</span>}
                    </div>
                    <span className="text-sm leading-[19px] text-ink-2">{d.note}</span>
                    {"marks" in d && d.marks && <PaymentMarks ids={d.marks} size="sm" label={d.title} className="mt-1.5" />}
                  </div>
                </li>
              ))}
            </ul>
            </MobileFold>
          </div>
        </div>
      </div>

      {notice && (
        <div className="wrap">
          <p role="note" className="flex items-start gap-3 rounded-[20px] bg-tile px-4 py-3.5 text-sm leading-5 text-ink-2 lg:items-center lg:px-6 lg:py-4">
            <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-bg text-sm font-bold text-ink">
              i
            </span>
            {legal(notice)}
          </p>
        </div>
      )}

      <SectionNav label={tv("sections")} items={sections} aside={<MiniBuyCard product={product} />} />

      <div className="wrap lg:-mt-4">
        <div className="flex min-w-0 flex-col gap-8 lg:gap-16">
          <Collapsible id="tavsif" title={tv("description")} className="order-3 lg:order-none">
            <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_260px]">
              <div className="flex flex-col gap-4">
                <p className="text-base leading-6 text-ink-2 lg:text-[17px] lg:leading-[26px]">{product.description}</p>
                {product.highlights.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {product.highlights.map((h) => (
                      <li key={h} className={chipClass()}>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                <HealthContext topics={topics} articles={articles} />
                {isFormula(product) && <FormulaStageNav locale={locale} />}
              </div>
              {descriptionImage && (
                <span className="relative hidden aspect-[3/4] overflow-hidden rounded-[20px] bg-tile xl:block">
                  <Image src={descriptionImage.url} alt={descriptionImage.alt} fill sizes="260px" className="object-cover" />
                </span>
              )}
            </div>
            {/* Renders nothing until a clip has consent and an OTC product behind
                it — see lib/content/doctor-videos.ts. */}
            {await DoctorVideo({ slug: product.slug, locale })}
          </Collapsible>

          {product.ingredients.length > 0 && (
            <Section id="tarkib" className="order-1 lg:order-none">
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-1.5">
                <div className="flex flex-col gap-1.5">
                  <span className={KICKER}>{tv("inDose", { dose })}</span>
                  <h2 className={H2}>{tv("composition")}</h2>
                </div>
                {product.ingredients.some((r) => r.dailyValue) && (
                  <p className="max-w-[360px] text-sm leading-5 text-muted">{tv("dailyValueNote")}</p>
                )}
              </div>
              {product.ingredients.length <= TILE_LIMIT ? (
                /* v2: one tinted tile per ingredient — the amount as the big number. */
                <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
                  {product.ingredients.map((r, i) => {
                    const tone = TONES[i % TONES.length];
                    const amount = splitAmount(r.amount);
                    return (
                      <li key={r.name} className={cn("flex min-h-[150px] flex-col gap-3 rounded-[20px] p-4 lg:min-h-[200px] lg:p-5", tone.bg)}>
                        {r.dailyValue && (
                          <span className="self-start rounded-full bg-bg px-2.5 py-1 text-xs font-bold text-ink">
                            <span className="sr-only">{tv("dailyValue")}: </span>
                            {r.dailyValue}
                          </span>
                        )}
                        <span className={cn("flex flex-wrap items-baseline gap-x-1 font-extrabold leading-none tracking-[-0.02em]", tone.fg)}>
                          {amount ? (
                            <>
                              <span className="text-[36px] lg:text-[52px]">{amount.value}</span>
                              <span className="text-[19px] lg:text-[22px]">{amount.unit}</span>
                            </>
                          ) : (
                            <span className="text-[22px] lg:text-[26px]">{r.amount}</span>
                          )}
                        </span>
                        <span className="mt-auto text-[15px] font-bold leading-5 lg:text-[17px] lg:leading-6">{r.name}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div>
                  <div className={cn(ING_ROW, "hidden pb-4 pt-1 text-sm text-muted lg:grid")}>
                    <span className="first-letter:uppercase">{dose}</span>
                    <span>{tv("amount")}</span>
                    <span>{tv("dailyValue")}</span>
                  </div>
                  <RowsFold
                    limit={ROWS_MOBILE}
                    moreLabel={tv("moreRows", { count: product.ingredients.length - ROWS_MOBILE })}
                    rows={product.ingredients.map((r) => (
                      <div key={r.name} className={ING_ROW}>
                        <span className="font-semibold">{r.name}</span>
                        <span>{r.amount}</span>
                        <span className="text-right text-ink-2 lg:text-left lg:text-ink">{r.dailyValue ?? "—"}</span>
                      </div>
                    ))}
                  />
                </div>
              )}
            </Section>
          )}

          {(product.howToUse || product.facts?.contraindications) && (
            <Section id="qabul" className="order-2 lg:order-none">
              <h2 className={cn(H2, "border-b-2 border-ink pb-4 lg:pb-5")}>{tv("usage")}</h2>
              {product.howToUse && (
                <p className="max-w-[820px] text-base leading-[24px] lg:text-[19px] lg:leading-[30px]">{product.howToUse}</p>
              )}
              {product.facts?.contraindications && (
                <div className="flex max-w-[820px] flex-col gap-1.5 rounded-[20px] bg-tint-peri px-[18px] py-4 lg:px-6 lg:py-5">
                  <h3 className="text-[17px] font-bold">{tv("contraindications")}</h3>
                  <p className="text-base leading-[23px] text-ink lg:text-[17px] lg:leading-[26px]">{product.facts.contraindications}</p>
                </div>
              )}
            </Section>
          )}

          {specs.length > 0 && (
            <Collapsible id="xususiyatlar" title={tv("specs")} mobileTitle={tv("allSpecs")} className="order-4 lg:order-none">
              <div className="grid gap-x-14 gap-y-3 lg:grid-cols-2">
                {specs.map((s) => (
                  <SpecRow key={s.k} label={s.k} value={s.v} large />
                ))}
              </div>
            </Collapsible>
          )}

          <Collapsible id="savollar" title={tv("qa")} mobileTitle={sections.find((s) => s.id === "savollar")!.label} className="order-5 lg:order-none">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
              <div className="order-2 lg:order-none">
                <Link href="/contact" className={buttonVariants("secondary")}>
                  {tv("askQuestion")}
                </Link>
              </div>
              {product.faq.length > 0 && (
                <div className="border-t border-line">
                  {product.faq.map((q) => (
                    <div key={q.question} className="flex flex-col gap-1.5 border-b border-line py-[18px]">
                      <span className="text-[17px] font-bold">{q.question}</span>
                      <span className="text-base leading-6 text-ink-2">{q.answer}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Collapsible>

          <Section id="sharhlar" className="order-7 lg:order-none">
            {product.reviews.length > 0 ? (
              <>
                <h2 className={H2}>{tv("reviews")}</h2>
                <ProductReviews reviews={product.reviews} rating={product.rating} reviewCount={product.reviewCount} />
                {reviewsAvailable && (
                  <div className="flex">
                    <ReviewForm slug={product.slug} cta={tv("writeReview")} />
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-5 rounded-[20px] border-[1.5px] border-dashed border-line-strong p-5 lg:p-8">
                <div className="flex max-w-[560px] flex-col gap-1.5">
                  <h2 className="text-[19px] font-bold lg:text-[22px]">{tv("reviews")}</h2>
                  <p className="text-base leading-6 text-ink-2">{tv("reviewsEmpty")}</p>
                </div>
                {/* Reviews are stored for moderation (lib/reviews); without a database there is nowhere to keep one. */}
                {reviewsAvailable ? (
                  <ReviewForm slug={product.slug} cta={tv("writeReview")} />
                ) : (
                  <Link href="/contact" className={cn(buttonVariants("primary"), "h-11 lg:h-12")}>
                    {tv("writeReview")}
                  </Link>
                )}
              </div>
            )}
          </Section>

          <Collapsible id="hujjatlar" title={tv("documents")} className="order-6 lg:order-none">
            <div className="flex flex-wrap items-center justify-between gap-5 rounded-[20px] border border-line p-5 lg:p-7">
              <div className="flex max-w-[560px] items-start gap-4">
                <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-tile">
                  <Icon d={ICON.doc} className="h-6 w-6" />
                </span>
                <div className="flex flex-col gap-1.5">
                  <span className="text-lg font-bold lg:text-xl">{tv("docsTitle")}</span>
                  <span className="text-base leading-6 text-ink-2">{tv("docsText")}</span>
                </div>
              </div>
              <Link href={{ pathname: "/contact", query: { about: product.name }, hash: "contact-form" }} className={buttonVariants("secondary")}>
                {tv("docsCta")}
              </Link>
            </div>
          </Collapsible>
        </div>
      </div>

      <UpsellRail offers={upsells} title={tv("upsell")} />

      {similar.length > 0 && (
        /* CJM 2: one cross-sell on a phone — with a bundle offer above, the similar rail is desktop only. */
        <section aria-labelledby="pdp-similar" className={cn("wrap flex-col gap-3.5 lg:flex lg:gap-6", upsells.length > 0 ? "hidden" : "flex")}>
          <h2 id="pdp-similar" className="text-[22px] font-bold leading-7 lg:text-h-section lg:leading-9">
            {tv("similar")}
          </h2>
          <TrackedRail list="pdp_similar" items={recoItems(similar)}>
            <ProductRow products={similar} />
          </TrackedRail>
        </section>
      )}

      <RecentlyViewed allProducts={allProducts.map(cardProduct)} title={tv("seen")} excludeSlug={product.slug} />
      <SupportButton about={product.name} />
    </div>
  );
}

function Section({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("flex scroll-mt-4 flex-col gap-3 lg:scroll-mt-[calc(var(--header-sticky)+72px)] lg:gap-4", className)}>
      {children}
    </section>
  );
}

function SpecRow({ label, value, large = false }: { label: string; value: string; large?: boolean }) {
  return (
    <div className={cn("flex gap-2 text-[15px] leading-[22px]", large && "lg:text-base")}>
      <span className="shrink-0 text-muted">{label}</span>
      <i aria-hidden className="flex-1 -translate-y-1.5 border-b border-dotted border-on-dark-2" />
      <span className="text-right">{value}</span>
    </div>
  );
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const META = "inline-flex items-center gap-1.5 hover:text-ink";
const H2 = "text-[21px] font-bold leading-[26px] lg:text-[30px] lg:leading-9";
const KICKER = "text-xs font-bold uppercase tracking-[0.08em] text-muted";

/* Past eight ingredients (multivitamins) the tiles become a wall; the table reads better. */
const TILE_LIMIT = 8;
/* A multivitamin table on a phone: the first rows, then «show N more». */
const ROWS_MOBILE = 6;
const TONES = [
  { bg: "bg-tint-blue", fg: "text-pantone-blue" },
  { bg: "bg-tile", fg: "text-ink" },
  { bg: "bg-tint-peri", fg: "text-pantone-peri" },
  { bg: "bg-tint-peach", fg: "text-on-tint-peach" },
  { bg: "bg-tint-magenta", fg: "text-pantone-magenta" },
  { bg: "bg-tint-mocha", fg: "text-on-tint-mocha" },
];

const ING_ROW =
  "grid grid-cols-[minmax(0,1fr)_76px_52px] gap-2 border-b border-line py-3 text-[15px] lg:grid-cols-[minmax(0,1fr)_140px_160px] lg:gap-3 lg:px-1 lg:py-4 lg:text-base";

const ICON = {
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  chat: "M4 5h16v11H9l-5 4z",
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  home: "M4 10l8-6 8 6v10H4zM10 20v-6h4v6",
  box: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10",
  card: "M3 7h18v10H3zM3 11h18",
  doc: "M6 3h8l4 4v14H6zM14 3v4h4M9 13l2 2 4-4",
};
