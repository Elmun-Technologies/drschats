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
import { categoryCutout } from "@/lib/content/product-cutouts";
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

/*
  The home page blocks that need no state (design v2: Main / HomeMobile).
  Every section opens with SectionHead: a small kicker over the heading.
*/

const ARROW_UP_RIGHT = "M7 17L17 7M9 7h8v8";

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
  // Shelves with a pack shot first, so the tiles read as products, not icons.
  const tiles = [...categories].sort((a, b) => Number(!categoryCutout(a.slug)) - Number(!categoryCutout(b.slug))).slice(0, 8);

  return (
    <section aria-labelledby="home-categories" className="wrap flex flex-col gap-4 lg:gap-7">
      <SectionHead
        id="home-categories"
        kicker={t("v3.kickers.categories")}
        title={t("categories.title")}
        href="/products"
        label={t("categories.viewAll")}
        shortLabel={t("v3.all")}
      />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
        {tiles.map((c, i) => {
          const img = categoryCutout(c.slug);
          return (
            <Link
              key={c.id}
              href={`/products/${c.slug}`}
              className={cn(
                "relative flex h-[120px] flex-col justify-between overflow-hidden rounded-[20px] bg-tile p-4 transition-colors hover:bg-tile-hover lg:h-[150px] lg:p-5",
                i >= 6 && "max-lg:hidden",
              )}
            >
              <span className="relative z-[1] text-[15px] font-bold leading-5 lg:max-w-[60%] lg:text-lg lg:leading-[23px]">{c.name}</span>
              <Icon d="M5 12h14M13 6l6 6-6 6" className="relative z-[1] h-4 w-4" />
              {img && (
                <span className="absolute bottom-3 right-2 h-[64px] w-[64px] lg:h-[100px] lg:w-[110px]">
                  <Image src={img} alt="" fill sizes="(max-width: 1023px) 72px, 110px" className="object-contain object-bottom" />
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const TRUST_ICONS = [
  "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  "M6 3h8l4 4v14H6zM14 3v4h4M9 13l2 2 4-4",
  "M20 12l-8 8-9-9V4h7zM7.5 7.5h.01",
  "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
];

export async function HomeTrust() {
  const t = await getTranslations("home.v3");
  const items = t.raw("trust") as { title: string; text: string }[];
  return (
    <section className="wrap grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-2 md:gap-6 lg:grid-cols-4">
      {items.map((item, i) => (
        <div key={item.title} className="flex flex-col items-start gap-2 md:flex-row md:gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tile md:h-[52px] md:w-[52px]">
            <Icon d={TRUST_ICONS[i] ?? TRUST_ICONS[0]} className="h-5 w-5 md:h-6 md:w-6" />
          </span>
          <span className="flex flex-col gap-1 md:pt-0.5">
            <span className="text-[15px] font-bold leading-5 md:text-[17px]">{item.title}</span>
            <span className="text-[13px] leading-[18px] text-ink-2 md:text-sm md:leading-5">
              {item.text.replace("{hours}", String(COMMERCE.delivery.tashkent.hours))}
            </span>
          </span>
        </div>
      ))}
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
  The buy-two-get-one banner, drawn only while the catalogue actually runs a
  buy_x_get_y promotion — its title and wording come from that promotion.
  The receipt beside it is the promotion worked out on one real product it
  applies to, at that product's current price.
*/
export async function PromoBanner({ promo, product, name, locale }: { promo: Promotion | undefined; product?: Product; name: string; locale: Locale }) {
  if (!promo) return null;
  const t = await getTranslations("home.v3.promo");
  const image = product ? cutoutOf(product) : undefined;
  return (
    <section aria-labelledby="home-promo" className="wrap">
      <div className="grid items-center gap-6 rounded-[28px] bg-tint-flame p-6 md:grid-cols-[minmax(0,1fr)_280px] lg:rounded-[32px] lg:p-11 xl:grid-cols-[minmax(0,1fr)_300px_280px]">
        <div className="flex flex-col items-start">
          <span className="rounded-pill bg-red px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-white">{t("pill")}</span>
          <h2 id="home-promo" className="mt-4 text-[30px] font-extrabold leading-[34px] tracking-[-0.03em] lg:text-[52px] lg:leading-[54px] lg:tracking-[-0.035em]">
            {promo.title}
          </h2>
          <p className="mt-2.5 max-w-[380px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{promo.description}</p>
          <Link href={SALE_HREF} className="mt-5 inline-flex h-12 items-center gap-2 rounded-input bg-ink px-6 text-[15px] font-bold text-white lg:h-[54px] lg:text-base">
            {t("cta")}
            <Icon d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
          </Link>
        </div>
        {product && image && (
          <>
            <div aria-hidden className="hidden items-end justify-between pt-4 xl:flex">
              {[1, 2, 3].map((n) => (
                <span key={n} className="relative h-[220px] w-[84px]">
                  <Image src={image} alt="" fill sizes="84px" className="object-cover object-bottom" />
                  <span
                    className={cn(
                      "absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-pill px-2.5 py-1 text-xs font-extrabold",
                      n === 3 ? "bg-red text-white" : "bg-bg",
                    )}
                  >
                    {n === 3 ? `3 · ${t("gift")}` : n}
                  </span>
                </span>
              ))}
            </div>
            <div className="hidden rounded-[20px] bg-bg p-5 shadow-float md:block">
              <div className="mb-2.5 flex justify-between text-xs font-bold uppercase tracking-[0.08em] text-muted">
                <span>{t("receipt")}</span>
                <span>{BRAND.name}</span>
              </div>
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex justify-between gap-3 border-b border-dashed border-line py-2 text-[15px]">
                  <span className="truncate">
                    {name} · {n}
                  </span>
                  <span className={cn("shrink-0", n === 3 && "font-bold text-red")}>{n === 3 ? formatMoney(0, locale) : formatNumber(product.price)}</span>
                </div>
              ))}
              <div className="flex items-baseline justify-between pt-3 font-extrabold">
                <span>{t("total")}</span>
                <span className="text-[22px]">{formatMoney(product.price * 2, locale)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/*
  The doors are the consultant's first question, read from the quiz so the two
  cannot drift; each deep-links into the quiz with that answer filled in.
*/
export async function HomeAudience({ locale }: { locale: Locale }) {
  const t = await getTranslations("home");
  const who = getQuizQuestions(locale).find((q) => q.id === "who");
  if (!who) return null;
  return (
    <section aria-labelledby="home-audience" className="wrap flex flex-col gap-4 lg:gap-7">
      <SectionHead
        id="home-audience"
        kicker={t("v3.kickers.audience")}
        title={t("v3.audience.title")}
        href="/quiz"
        label={t("v3.audience.quiz")}
        shortLabel={t("v3.audience.short")}
      />
      <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-3.5 lg:overflow-visible lg:px-0">
        {who.options.map((o) => {
          const photo = AUDIENCE_PHOTOS[o.id];
          return (
            <Link
              key={o.id}
              href={AUDIENCE_PAGES[o.id] ?? { pathname: "/quiz", query: { who: o.id } }}
              className="group flex w-[150px] shrink-0 flex-col gap-2.5 lg:w-auto lg:gap-3"
            >
              <span className="relative block h-[190px] overflow-hidden rounded-[20px] bg-tile lg:h-[260px] lg:rounded-3xl">
                {photo && (
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    sizes="(max-width: 1023px) 150px, 210px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    style={{ objectPosition: photo.position }}
                  />
                )}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-base font-bold leading-[21px] lg:text-[19px] lg:leading-6">{o.label}</span>
                <span className="text-[13px] leading-[18px] text-muted lg:text-sm lg:leading-5">{t(`audience.${audienceSubtitleKey(o.id)}`)}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const KICKER = "text-xs font-bold uppercase tracking-[0.08em] lg:text-[13px]";
const SERVICE_CARD =
  "flex w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl transition-colors md:w-auto lg:min-h-[320px] lg:rounded-[28px]";
const SERVICE_TITLE = "text-[21px] font-extrabold leading-[26px] tracking-[-0.02em] lg:text-2xl lg:leading-[29px]";

/*
  Four doors past the shelf: the Telegram club, Subscribe & Save worked out on
  one real product at today's percentages, delivery, and the pharmacy desk.
*/
export async function HomeServices({ locale, sample }: { locale: Locale; sample?: Product }) {
  const t = await getTranslations("home.v3");
  const commerce = await getCommerceSettings();
  const clubHref = CLUB_BOT_USERNAME ? `https://t.me/${CLUB_BOT_USERNAME}` : BRAND.social.telegram;
  const club = t.raw("services.club.items") as string[];
  const pricing = sample ? subscriptionPricing(sample.price, commerce.subscription) : null;
  const sampleImage = sample ? cutoutOf(sample) : undefined;
  const regions = localizedOr(commerce.delivery.regionsNote, locale, t("payDelivery.regionsDefault"));
  const hours = commerce.delivery.tashkentHours;

  return (
    <section aria-labelledby="home-services" className="wrap flex flex-col gap-4 lg:gap-7">
      <SectionHead id="home-services" kicker={t("kickers.services")} title={t("services.title")} />
      <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4 lg:gap-4">
        <a href={clubHref} target="_blank" rel="noopener noreferrer" className={cn(SERVICE_CARD, "bg-tint-peri")}>
          <span className="flex flex-1 flex-col gap-2.5 p-5 lg:p-6">
            <span className={cn(KICKER, "text-on-tint-peri")}>{t("services.club.kicker")}</span>
            <span className={SERVICE_TITLE}>{t("services.club.title")}</span>
            <span className="mt-1 flex flex-col gap-2">
              {club.map((item) => (
                <span key={item} className="rounded-sm bg-bg px-3 py-2 text-sm font-semibold leading-[18px]">
                  {item}
                </span>
              ))}
            </span>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[15px] font-bold">
              {t("services.club.cta")}
              <Icon d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
            </span>
          </span>
        </a>

        <Link href={sample ? `/product/${sample.slug}` : "/products"} className={cn(SERVICE_CARD, "bg-tint-peach")}>
          <span className="flex flex-1 flex-col gap-2.5 p-5 lg:p-6">
            <span className={cn(KICKER, "text-on-tint-peach")}>{t("services.subscription.kicker")}</span>
            <span className={SERVICE_TITLE}>{t("services.subscription.title")}</span>
            <span className="flex flex-wrap gap-1.5" aria-hidden>
              {SUBSCRIPTION_INTERVALS.map((d, i) => (
                <span key={d} className={cn("rounded-[10px] px-2.5 py-1.5 text-[13px] font-bold", i === 0 ? "bg-ink text-white" : "bg-bg")}>
                  {i === 0 ? t("services.subscription.days", { n: d }) : d}
                </span>
              ))}
            </span>
            {sample && pricing && (
              <span className="mt-auto flex items-center gap-2.5 rounded-2xl bg-bg p-3">
                {sampleImage && (
                  <span className="relative h-[54px] w-[54px] shrink-0">
                    <Image src={sampleImage} alt="" fill sizes="54px" className="object-contain" />
                  </span>
                )}
                <span className="flex min-w-0 flex-col text-[13px] leading-[18px]">
                  <span className="font-bold">{sample.name}</span>
                  <span className="text-ink-2">
                    {t("services.subscription.today", { price: formatMoney(pricing.firstPrice, locale), percent: pricing.firstPercent })}
                  </span>
                  <span className="text-ink-2">
                    {t("services.subscription.next", { price: formatMoney(pricing.recurringPrice, locale), percent: pricing.recurringPercent })}
                  </span>
                </span>
              </span>
            )}
          </span>
        </Link>

        <Link href="/delivery" className={cn(SERVICE_CARD, "bg-tile hover:bg-tile-hover")}>
          <span className="relative block h-[130px] shrink-0 lg:h-[150px]">
            <Image src="/images/bank/courier-delivery.webp" alt="" fill sizes="(max-width: 767px) 280px, 320px" className="object-cover" />
          </span>
          <span className="flex flex-1 flex-col gap-2.5 p-5 lg:p-6">
            <span className={cn(KICKER, "text-muted")}>{t("services.delivery.kicker")}</span>
            <span className={SERVICE_TITLE}>{t("services.delivery.title", { hours })}</span>
            <span className="text-sm leading-[21px] text-ink-2">
              {t("services.delivery.text", { hours, regions, free: formatNumber(commerce.delivery.freeShippingOver) })}
            </span>
          </span>
        </Link>

        <Link href="/partners" className={cn(SERVICE_CARD, "bg-tile hover:bg-tile-hover")}>
          <span className="relative block h-[130px] shrink-0 lg:h-[150px]">
            <Image src="/images/bank/pharmacist-counter-smile.webp" alt="" fill sizes="(max-width: 767px) 280px, 320px" className="object-cover" />
          </span>
          <span className="flex flex-1 flex-col gap-2.5 p-5 lg:p-6">
            <span className={cn(KICKER, "text-muted")}>{t("services.partners.kicker")}</span>
            <span className={SERVICE_TITLE}>{t("services.partners.title")}</span>
            <span className="text-sm leading-[21px] text-ink-2">{t("services.partners.text")}</span>
          </span>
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
    <section className="wrap grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10">
      {Array.isArray(items) && items.length > 0 && (
        <div className="flex flex-col gap-2 lg:gap-4">
          <JsonLd data={faqLd(items)} />
          <SectionHead id="home-faq" kicker={t("v3.kickers.faq")} title={t("faq.title")} />
          <FaqAccordion items={items} defaultOpen={null} />
        </div>
      )}
      <div className="flex flex-col gap-3 rounded-3xl bg-ink p-6 text-white lg:gap-3.5 lg:rounded-[28px] lg:p-8">
        <span className="text-xs font-bold uppercase tracking-[0.08em] text-on-dark-2 lg:text-[13px]">{t("v3.kickers.help")}</span>
        <span className="text-[22px] font-extrabold leading-7 lg:text-[28px] lg:leading-[34px]">{t("v3.help.title")}</span>
        <span className="text-[15px] leading-[23px] text-on-dark-2">{t("v3.help.text")}</span>
        <a href={`tel:${BRAND.contact.phoneHref}`} className="text-2xl font-extrabold tracking-[-0.02em] lg:text-[30px]">
          {BRAND.contact.phone}
        </a>
        <div className="grid gap-2.5 sm:flex sm:flex-wrap">
          <a
            href={BRAND.social.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 flex-1 items-center justify-center rounded-input bg-bg px-5 text-[15px] font-bold text-ink lg:flex-none lg:text-base"
          >
            {footer("writeTelegram")}
          </a>
          <Link
            href="/quiz"
            className="inline-flex h-12 flex-1 items-center justify-center rounded-input border border-white/30 px-5 text-[15px] font-bold text-white transition-colors hover:bg-white/10 lg:flex-none lg:text-base"
          >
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

export function ArrowCircle({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-chip-strong", className)}>
      <Icon d={ARROW_UP_RIGHT} className="h-5 w-5" />
    </span>
  );
}

function Icon({ d, className }: { d: string; className?: string }): ReactNode {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
