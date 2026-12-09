import Image from "next/image";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatMoney, formatNumber } from "@/lib/utils";
import { COMMERCE } from "@/lib/config/commerce";
import { getCommerceSettings } from "@/lib/commerce/server";
import { BRAND } from "@/lib/brand";
import { getQuizQuestions } from "@/lib/quiz/questions";
import { AUDIENCE_PAGES, AUDIENCE_PHOTOS, audienceSubtitleKey } from "@/lib/content/audience";
import { categoryCutout, productCutout } from "@/lib/content/product-cutouts";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { localizedOr } from "@/lib/commerce/settings";
import { CLUB_BOT_USERNAME } from "@/lib/config/telegram-login";
import { SUBSCRIPTION_INTERVALS, subscriptionPricing } from "@/lib/subscription/plans";
import { JsonLd, faqLd } from "@/lib/seo/jsonld";
import type { Locale } from "@/lib/i18n/routing";
import type { Category, Product, Promotion } from "@/lib/shopflow/types";
import { ProductCard } from "@/components/product/ProductCard";
import { FaqAccordion } from "@/components/product/FaqAccordion";
import { SALE_HREF } from "@/components/layout/nav-links";
import { ARROW_RIGHT, ARROW_UP_RIGHT, ArrowDot, HomeHead, Icon, Marked, PACK, PHOTO_TILE, VEIL } from "./home-ui";

/*
  The home page blocks that need no state (design v2: Main / HomeMobile).
  Every section opens with SectionHead: a small kicker over the heading.
*/

export function SectionHead({
  id,
  kicker,
  title,
  lead,
  href,
  label,
  shortLabel,
}: {
  id?: string;
  kicker?: string;
  title: string;
  lead?: string;
  href?: string;
  label?: string;
  shortLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
      <div className="flex min-w-0 flex-col gap-1.5 lg:gap-2">
        {kicker && <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted lg:text-sm">{kicker}</span>}
        <h2 id={id} className="text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[40px] lg:leading-[46px] lg:tracking-[-0.025em]">
          {title}
        </h2>
      </div>
      {lead && <p className="max-w-[420px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{lead}</p>}
      {href && label && (
        <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-[15px] font-bold hover:underline">
          <span className="lg:hidden">{shortLabel ?? label}</span>
          <span className="hidden lg:inline">{label}</span>
          <Icon d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export async function HomeCategories({ categories }: { categories: Category[] }) {
  const t = await getTranslations("home");
  // Shelves with a pack shot first, so the tiles read as products, not icons; the eighth tile is the whole catalogue.
  const tiles = [...categories].sort((a, b) => Number(!categoryCutout(a.slug)) - Number(!categoryCutout(b.slug))).slice(0, 7);

  return (
    <section aria-labelledby="home-categories" className="wrap flex flex-col gap-4 lg:gap-5">
      <HomeHead id="home-categories" title={t("categories.title")} href="/products" label={t("categories.viewAll")} short={t("v3.all")} />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
        {tiles.map((c, i) => {
          const img = categoryCutout(c.slug);
          return (
            <Link
              key={c.id}
              href={`/products/${c.slug}`}
              className={cn(
                "group relative block h-[132px] overflow-hidden rounded-[20px] bg-tile p-4 transition-colors hover:bg-tile-hover lg:h-[176px] lg:rounded-3xl lg:p-[18px]",
                i >= 5 && "max-lg:hidden",
              )}
            >
              <span className="relative z-[1] block max-w-[62%] text-[15px] font-bold leading-5 lg:text-base">{c.name}</span>
              {img && (
                <span className="absolute bottom-2.5 right-3 h-[84px] w-[46%] lg:h-[116px]">
                  <Image src={img} alt="" fill sizes="(max-width: 1023px) 90px, 140px" className="object-contain object-right-bottom transition-transform duration-300 group-hover:-translate-y-1" />
                </span>
              )}
            </Link>
          );
        })}
        <Link href="/products" className="relative block h-[132px] overflow-hidden rounded-[20px] bg-ink p-4 text-white lg:h-[176px] lg:rounded-3xl lg:p-[18px]">
          <span className="block text-[15px] font-bold leading-5 lg:text-base">{t("categories.viewAll")}</span>
          <ArrowDot d={ARROW_UP_RIGHT} className="absolute bottom-4 right-4 h-12 w-12 bg-bg lg:bottom-[18px] lg:right-[18px] lg:h-14 lg:w-14" />
        </Link>
      </div>
    </section>
  );
}

const TRUST = [
  { tint: "bg-tint-blue", dot: "bg-pantone-blue text-white", icon: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" },
  { tint: "bg-tint-peri", dot: "bg-pantone-peri text-white", icon: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" },
  { tint: "bg-tint-peach", dot: "bg-pantone-peach text-ink", icon: "M20 12l-8 8-9-9V4h7zM7.5 7.5h.01" },
  { tint: "bg-tint-mocha", dot: "bg-pantone-mocha text-white", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" },
];

/* Four promises the shop can keep, each on its own Pantone tint (approved 2026-12-07). */
export async function HomeTrust() {
  const t = await getTranslations("home.v3");
  const commerce = await getCommerceSettings();
  const items = t.raw("trust") as { title: string; text: string }[];
  return (
    <section className="wrap grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
      {items.map((item, i) => {
        const look = TRUST[i % TRUST.length];
        return (
          <div key={item.title} className={cn("flex items-start gap-3.5 rounded-[20px] p-4 lg:p-[22px]", look.tint)}>
            <span aria-hidden className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full lg:h-12 lg:w-12", look.dot)}>
              <Icon d={look.icon} className="h-[22px] w-[22px]" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-base font-bold leading-5">{item.title}</span>
              <span className="text-sm leading-5 text-ink-2">
                {item.text.replace("{hours}", String(commerce.delivery.tashkentHours)).replace("{importer}", BRAND.legal.importer)}
              </span>
            </span>
          </div>
        );
      })}
    </section>
  );
}

/** Phones: a horizontal rail of 160px cards. Desktop: the design's auto-fill grid. */
export function ProductRow({ products }: { products: Product[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-[repeat(auto-fill,minmax(188px,1fr))] md:gap-x-3 md:gap-y-6 md:overflow-visible md:px-0">
      {products.map((p, i) => (
        <div key={p.id} className="h-full w-40 shrink-0 md:w-auto">
          <ProductCard product={p} index={i} />
        </div>
      ))}
    </div>
  );
}

/*
  `fullRows`: fixed 4 / 6 columns and only as many cards as fill whole rows,
  so a short list never leaves two cards hanging on a mostly empty line.
*/
export function ProductGrid({ products, mobileLimit, fullRows = false }: { products: Product[]; mobileLimit: number; fullRows?: boolean }) {
  const four = products.length >= 4 ? products.length - (products.length % 4) : products.length;
  const six = products.length >= 6 ? products.length - (products.length % 6) : products.length;
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-2.5 gap-y-5 md:gap-x-3 md:gap-y-6",
        fullRows ? "md:grid-cols-4 xl:grid-cols-6" : "md:grid-cols-[repeat(auto-fill,minmax(188px,1fr))]",
      )}
    >
      {products.map((p, i) => (
        <div
          key={p.id}
          className={cn(
            "h-full",
            i >= mobileLimit && "max-md:hidden",
            fullRows && i >= four && "md:max-xl:hidden",
            fullRows && i >= six && "xl:hidden",
          )}
        >
          <ProductCard product={p} index={i} />
        </div>
      ))}
    </div>
  );
}

/*
  The buy-two-get-one banner (approved 2026-12-07), drawn only while the
  catalogue actually runs a buy_x_get_y promotion — its title and wording come
  from that promotion. The receipt is the promotion worked out on one real
  product it applies to, at that product's current price.
*/
export async function PromoBanner({ promo, product, name, locale }: { promo: Promotion | undefined; product?: Product; name: string; locale: Locale }) {
  if (!promo) return null;
  const t = await getTranslations("home.v3.promo");
  const image = product ? cutoutOf(product) : undefined;
  const [head, tail] = promo.title.includes(" — ") ? promo.title.split(" — ", 2) : [null, promo.title];
  const lastWord = tail.split(" ").pop();
  return (
    <section aria-labelledby="home-promo" className="wrap">
      <Link href={SALE_HREF} className="group relative flex flex-col gap-7 overflow-hidden rounded-[28px] bg-tint-flame p-6 md:flex-row md:items-center md:justify-between lg:h-[340px] lg:rounded-[32px] lg:p-10">
        <span aria-hidden className="pointer-events-none absolute left-[34%] top-[-20px] hidden select-none text-[300px] font-extrabold leading-[300px] tracking-[-0.06em] text-tint-flame-strong xl:block">
          2+1
        </span>
        <span className="relative z-[1] flex max-w-[420px] flex-col items-start">
          <span className="rounded-full bg-red px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.04em] text-white">{t("pill")}</span>
          <h2 id="home-promo" className="mt-3.5 text-[34px] font-extrabold leading-[38px] tracking-[-0.035em] lg:text-[50px] lg:leading-[54px]">
            {head && (
              <>
                {head} —<br />
              </>
            )}
            <Marked text={tail} part={lastWord} className="rounded-xl bg-pantone-flame px-2.5 [box-decoration-break:clone]" />
          </h2>
          <span className="mt-3 text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{promo.description}</span>
          <span className="mt-5 inline-flex h-14 items-center gap-3.5 rounded-full bg-ink pl-6 pr-2 text-[15px] font-bold text-white lg:text-base">
            {t("cta")}
            <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-bg text-ink transition-transform group-hover:translate-x-0.5">
              <Icon d={ARROW_RIGHT} className="h-[18px] w-[18px]" />
            </span>
          </span>
        </span>
        {product && image && (
          <>
            <span aria-hidden className="pointer-events-none absolute bottom-0 left-[40%] hidden h-[280px] w-[300px] xl:block">
              {[
                { x: "-80px", r: "-14deg", s: "250px", b: "-6px" },
                { x: "15px", r: "-2deg", s: "270px", b: "8px" },
                { x: "120px", r: "13deg", s: "250px", b: "-6px" },
              ].map((p) => (
                <span key={p.x} className="absolute" style={{ left: p.x, bottom: p.b, width: p.s, height: p.s, transform: `rotate(${p.r})` }}>
                  <Image src={image} alt="" fill sizes="270px" className="object-contain object-bottom" />
                </span>
              ))}
              <span className="absolute left-[280px] top-0 flex h-24 w-24 rotate-12 flex-col items-center justify-center gap-0.5 rounded-full bg-pantone-flame text-[15px] font-extrabold uppercase text-ink shadow-[0_0_0_6px_var(--color-tint-flame)]">
                <Icon d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1zm0 0c1.5-3 5-3 5-1s-3 1-5 1z" className="h-5 w-5" />
                {t("gift")}
              </span>
            </span>
            <span className="relative z-[1] w-full max-w-[300px] self-center md:rotate-3 md:self-auto">
              <span className="relative block rounded-t-[14px] bg-bg px-5 pb-4 pt-[18px] text-ink">
                <span className="flex items-center justify-between text-[13px] font-extrabold uppercase tracking-[0.06em] text-muted">
                  {t("receipt")}
                  <span className="font-semibold normal-case tracking-normal">{BRAND.name}</span>
                </span>
                <span className="mb-1 mt-2.5 block border-t-[1.5px] border-dashed border-line-strong" />
                {[1, 2, 3].map((n) => (
                  <span key={n} className="flex justify-between gap-3 text-sm leading-[30px]">
                    <span className="truncate">
                      {name} · {n}
                    </span>
                    <span className={cn("shrink-0 font-bold", n === 3 && "text-red")}>{n === 3 ? formatMoney(0, locale) : formatNumber(product.price)}</span>
                  </span>
                ))}
                <span className="mb-2 mt-1.5 block border-t-[1.5px] border-dashed border-line-strong" />
                <span className="flex items-baseline justify-between">
                  <span className="text-[15px] font-bold">{t("total")}</span>
                  <span className="text-2xl font-extrabold">{formatMoney(product.price * 2, locale)}</span>
                </span>
                <span className="absolute -bottom-8 right-3.5 flex h-[34px] -rotate-[10deg] items-center rounded-[10px] border-2 border-red bg-bg px-3 text-[13px] font-extrabold text-red">
                  −{formatMoney(product.price, locale)}
                </span>
              </span>
              <svg aria-hidden viewBox="0 0 300 10" preserveAspectRatio="none" className="block h-2.5 w-full text-bg" fill="currentColor">
                <path d="M0 0h300v2l-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8-7.5-8-7.5 8L0 2z" />
              </svg>
            </span>
          </>
        )}
      </Link>
    </section>
  );
}

/*
  The doors are the consultant's first question, read from the quiz so the two
  cannot drift (approved 2026-12-07: big photo tiles, each with one pack shot
  meant for that audience — audience-fit, lib/quiz/audience-fit).
*/
const AUDIENCE_LOOK: Record<string, { photo: string; position: string; pack: string }> = {
  "self-woman": { photo: "/images/bank/woman-portrait-light.webp", position: "72% 30%", pack: "swiss-energy-hair-nail-skin-30" },
  "self-man": { photo: "/images/bank/man-gym-lunges.webp", position: "55% 40%", pack: "swiss-energy-potenton-30" },
  expectant: { photo: "/images/bank/pregnant-heart-hands.webp", position: "center 40%", pack: "swiss-energy-prenatal-forte-60" },
  child: { photo: "/images/bank/kids-hug-smile.webp", position: "center 35%", pack: "dr-frei-kids-multivitamins-20" },
  parent: { photo: "/images/bank/seniors-jogging-park.webp", position: "center 35%", pack: "swiss-energy-calcivit-30" },
  recovery: { photo: "/images/bank/tea-lemon-honey.webp", position: "center", pack: "delical-vanil-200ml" },
};

export async function HomeAudience({ locale }: { locale: Locale }) {
  const t = await getTranslations("home");
  const who = getQuizQuestions(locale).find((q) => q.id === "who");
  if (!who) return null;
  return (
    <section aria-labelledby="home-audience" className="wrap flex flex-col gap-4 lg:gap-5">
      <HomeHead
        id="home-audience"
        title={t("v3.audience.title")}
        mark={t("v3.audience.titleHl")}
        href="/quiz"
        label={t("v3.audience.quiz")}
        short={t("v3.audience.short")}
      />
      <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-3 lg:overflow-visible lg:px-0">
        {who.options.map((o) => {
          const look = AUDIENCE_LOOK[o.id];
          const pack = look ? productCutout(look.pack) : undefined;
          return (
            <Link
              key={o.id}
              href={AUDIENCE_PAGES[o.id] ?? { pathname: "/quiz", query: { who: o.id } }}
              className={cn(PHOTO_TILE, "group h-[260px] w-[280px] shrink-0 snap-start rounded-3xl lg:h-[300px] lg:w-auto lg:rounded-[28px]")}
            >
              {look && (
                <Image
                  src={look.photo}
                  alt=""
                  fill
                  sizes="(max-width: 1023px) 280px, 420px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  style={{ objectPosition: look.position }}
                />
              )}
              <span aria-hidden className={cn(VEIL, "bg-ink/35")} />
              <span className="absolute left-5 right-5 top-5 flex flex-col gap-1 lg:left-6 lg:top-[22px]">
                <span className="text-[26px] font-bold leading-[30px] tracking-[-0.02em] lg:text-[30px] lg:leading-[34px]">{o.label}</span>
                <span className="text-sm leading-5 text-white">{t(`audience.${audienceSubtitleKey(o.id)}`)}</span>
              </span>
              {pack && (
                <span className={cn(PACK, "bottom-4 right-4 h-[84px] w-[84px] lg:h-24 lg:w-24")}>
                  <span className="relative h-[82%] w-[82%]">
                    <Image src={pack} alt="" fill sizes="80px" className="object-contain" />
                  </span>
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const SERVICE_CARD = "relative flex h-[300px] w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl p-5 md:w-auto lg:h-[320px] lg:rounded-[28px] lg:p-6";
const BUBBLE_DOTS = ["bg-pantone-flame", "bg-pantone-peri", "bg-pantone-magenta"];

/*
  Four doors past the shelf (approved 2026-12-07): the Telegram club,
  Subscribe & Save worked out on one real product at today's percentages,
  delivery, and the pharmacy desk.
*/
export async function HomeServices({ locale, sample }: { locale: Locale; sample?: Product }) {
  const t = await getTranslations("home.v3");
  const commerce = await getCommerceSettings();
  const clubHref = CLUB_BOT_USERNAME ? `https://t.me/${CLUB_BOT_USERNAME}` : BRAND.social.telegram;
  const club = t.raw("services.club.items") as string[];
  const pricing = sample ? subscriptionPricing(sample.price, commerce.subscription) : null;
  const sampleImage = sample ? cutoutOf(sample) : undefined;
  const hours = commerce.delivery.tashkentHours;

  return (
    <section aria-label={t("services.title")} className="wrap">
      <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4">
        <a href={clubHref} target="_blank" rel="noopener noreferrer" className={cn(SERVICE_CARD, "bg-tint-blue")}>
          <span className="flex items-center gap-2.5">
            <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-pantone-blue text-white">
              <Icon d="M21 4L3 11l6.5 2.5M21 4l-4 16-7.5-6.5M21 4L9.5 13.5V19l3-3" className="h-5 w-5" />
            </span>
            <span className="text-[22px] font-bold tracking-[-0.02em] lg:text-2xl">{t("services.club.title")}</span>
          </span>
          <span className="mt-4 flex flex-col items-start gap-1.5">
            {club.map((item, i) => (
              <span key={item} className="flex max-w-[250px] items-start gap-2 rounded-[14px_14px_14px_4px] bg-bg px-3 py-2 text-[13px] leading-[17px]">
                <span aria-hidden className={cn("mt-[5px] h-2 w-2 shrink-0 rounded-full", BUBBLE_DOTS[i % BUBBLE_DOTS.length])} />
                {item}
              </span>
            ))}
          </span>
          <span className="mt-auto inline-flex h-12 items-center gap-1.5 self-start rounded-full bg-ink px-5 text-[15px] font-bold text-white">
            {t("services.club.cta")}
            <Icon d={ARROW_RIGHT} className="h-4 w-4" />
          </span>
        </a>

        <Link href={sample ? `/product/${sample.slug}` : "/products"} className={cn(SERVICE_CARD, "bg-tint-peach")}>
          <span className="text-[22px] font-bold leading-7 tracking-[-0.02em] lg:text-2xl lg:leading-7">{t("services.subscription.title")}</span>
          <span className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
            {SUBSCRIPTION_INTERVALS.map((d, i) => (
              <span key={d} className={cn("rounded-full px-2.5 py-1.5 text-[13px] font-bold", i === 0 ? "bg-ink text-white" : "bg-bg")}>
                {i === 0 ? t("services.subscription.days", { n: d }) : d}
              </span>
            ))}
          </span>
          {sample && pricing && (
            <span className="mt-auto flex items-center gap-3 rounded-[18px] bg-bg p-3">
              {sampleImage && (
                <span className="relative h-[84px] w-[72px] shrink-0 rounded-xl bg-tile">
                  <Image src={sampleImage} alt="" fill sizes="72px" className="object-contain p-1.5" />
                </span>
              )}
              <span className="flex min-w-0 flex-col gap-0.5 text-[13px] leading-[18px] text-ink-2">
                <span className="font-semibold text-ink">{sample.name}</span>
                <span>
                  {t("services.subscription.today")} <b className="text-[15px] text-ink">{formatMoney(pricing.firstPrice, locale)}</b>{" "}
                  <b className="text-red">−{pricing.firstPercent}%</b>
                </span>
                <span>
                  {t("services.subscription.next")} <b className="text-[15px] text-ink">{formatMoney(pricing.recurringPrice, locale)}</b>{" "}
                  <b className="text-red">−{pricing.recurringPercent}%</b>
                </span>
              </span>
            </span>
          )}
        </Link>

        <Link href="/delivery" className={cn(PHOTO_TILE, SERVICE_CARD, "group")}>
          <Image src="/images/bank/courier-delivery.webp" alt="" fill sizes="(max-width: 767px) 280px, 320px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span aria-hidden className={VEIL} />
          <span className="relative text-[26px] font-bold tracking-[-0.02em] lg:text-[28px]">{t("services.delivery.title")}</span>
          <span className="relative mt-2 text-sm leading-5 text-white">
            {t("services.delivery.text", { hours, free: formatNumber(commerce.delivery.freeShippingOver) })}
          </span>
          <ArrowDot d={ARROW_UP_RIGHT} className="relative mt-auto h-12 w-12" />
        </Link>

        <Link href="/partners" className={cn(PHOTO_TILE, SERVICE_CARD, "group")}>
          <Image src="/images/bank/pharmacist-counter-smile.webp" alt="" fill sizes="(max-width: 767px) 280px, 320px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span aria-hidden className={VEIL} />
          <span className="relative text-[26px] font-bold tracking-[-0.02em] lg:text-[28px]">{t("services.partners.title")}</span>
          <span className="relative mt-2 text-sm leading-5 text-white">{t("services.partners.text")}</span>
          <ArrowDot d={ARROW_UP_RIGHT} className="relative mt-auto h-12 w-12" />
        </Link>
      </div>
    </section>
  );
}

export async function HomeFaqHelp() {
  const t = await getTranslations("home");
  const footer = await getTranslations("footer");
  const items = t.raw("faq.items") as { question: string; answer: string }[];
  return (
    <section className="wrap grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-8">
      {Array.isArray(items) && items.length > 0 && (
        <div className="flex flex-col gap-2 lg:gap-3">
          <JsonLd data={faqLd(items)} />
          <HomeHead id="home-faq" title={t("faq.title")} mark={t("v3.faqHl")} />
          <FaqAccordion items={items} defaultOpen={null} />
        </div>
      )}
      <div className="flex flex-col rounded-3xl bg-ink p-6 text-white lg:rounded-[28px] lg:p-8">
        <span className="text-[26px] font-bold leading-8 tracking-[-0.02em] lg:text-[30px] lg:leading-[34px]">
          <Marked text={t("v3.help.title")} part={t("v3.help.titleHl")} className="text-pantone-peach" />
        </span>
        <span className="mt-2.5 text-[15px] leading-[22px] text-on-dark-2">{t("v3.help.text")}</span>
        <a href={`tel:${BRAND.contact.phoneHref}`} className="mt-5 text-[26px] font-extrabold tracking-[-0.01em] text-pantone-peach lg:text-[30px]">
          {BRAND.contact.phone}
        </a>
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={BRAND.social.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[52px] items-center justify-center rounded-full bg-bg px-5 text-[15px] font-bold text-ink"
          >
            {footer("writeTelegram")}
          </a>
          <Link href="/quiz" className="inline-flex h-[52px] items-center justify-center rounded-full border-[1.5px] border-white/40 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">
            {t("v3.help.quiz")}
          </Link>
        </div>
      </div>
    </section>
  );
}

export async function HomeSeo() {
  const t = await getTranslations("home.v3.seo");
  const commerce = await getCommerceSettings();
  const text = t
    .raw("text")
    .toString()
    .replace("{hours}", String(COMMERCE.delivery.tashkent.hours))
    .replace("{free}", formatNumber(commerce.delivery.freeShippingOver));
  return (
    <section className="wrap">
      <div className="flex max-w-[820px] flex-col gap-2">
        <h2 className="text-[17px] font-bold leading-6">{t("title")}</h2>
        <p className="text-sm leading-[22px] text-muted">{text}</p>
      </div>
    </section>
  );
}
