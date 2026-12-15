import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatNumber } from "@/lib/utils";
import { COMMERCE } from "@/lib/config/commerce";
import { getCommerceSettings } from "@/lib/commerce/server";
import { getOnlineProviders } from "@/lib/payments/availability";
import { ONLINE_PROVIDER_LABELS } from "@/lib/config/payments";
import { BRAND } from "@/lib/brand";
import { categoryCutout } from "@/lib/content/product-cutouts";
import { JsonLd, faqLd } from "@/lib/seo/jsonld";
import type { Category, Product } from "@/lib/shopflow/types";
import { ProductCard } from "@/components/product/ProductCard";
import { FaqAccordion } from "@/components/product/FaqAccordion";
import { ARROW_UP_RIGHT, ArrowDot, HomeHead, Icon, Marked } from "./home-ui";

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

export async function HomeFaqHelp() {
  const t = await getTranslations("home");
  const footer = await getTranslations("footer");
  /*
    The payment answer said «no online payment» after Payme and Click went
    live; it now follows the same switch as the checkout and /payment.
  */
  const providers = await getOnlineProviders().catch(() => []);
  const raw = t.raw("faq.items") as { question: string; answer: string; answerOnline?: string }[];
  const or = t("faq.or");
  const items = (Array.isArray(raw) ? raw : []).map(({ question, answer, answerOnline }) => ({
    question,
    answer:
      answerOnline && providers.length > 0
        ? answerOnline.replace("{providers}", providers.map((id) => ONLINE_PROVIDER_LABELS[id]).join(` ${or} `))
        : answer,
  }));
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
