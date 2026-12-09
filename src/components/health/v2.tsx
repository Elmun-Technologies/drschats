import Image from "next/image";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { HealthTopicKind } from "@/lib/content/health-topics";
import type { WorldAccent } from "@/lib/content/topic-worlds";
import type { Product } from "@/lib/shopflow/types";
import { BRAND } from "@/lib/brand";
import { brandOf, cutoutOf } from "@/lib/catalog/product-facts";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatMoney } from "@/lib/utils";

/*
  Shared parts of the v2 health pages (GoalTopic, SymptomTopic, VitaminTopic,
  AudienceWorld, TopicsIndex, Ingredients boards): one light Pantone tint per
  page with a dark partner for kickers and numbers, the big tinted hero, the
  bordered stats row, the dark quiz banner.
*/

export interface Tint {
  /** Light tint for panels. */
  bg: string;
  /** Dark partner for kickers, numbers and highlights (≥ 4.5:1 on the tint and on white). */
  fg: string;
  /** Solid fill under white text. */
  solid: string;
}

export const TINTS = {
  blue: { bg: "bg-tint-blue", fg: "text-pantone-blue", solid: "bg-pantone-blue" },
  flame: { bg: "bg-tint-flame", fg: "text-on-tint-flame", solid: "bg-on-tint-flame" },
  peach: { bg: "bg-tint-peach", fg: "text-on-tint-peach", solid: "bg-on-tint-peach" },
  magenta: { bg: "bg-tint-magenta", fg: "text-pantone-magenta", solid: "bg-pantone-magenta" },
  peri: { bg: "bg-tint-peri", fg: "text-on-tint-peri", solid: "bg-on-tint-peri" },
  mocha: { bg: "bg-tint-mocha", fg: "text-on-tint-mocha", solid: "bg-on-tint-mocha" },
} satisfies Record<string, Tint>;

export type TintName = keyof typeof TINTS;

export const KIND_TINT: Record<HealthTopicKind, TintName> = { goal: "blue", symptom: "flame", vitamin: "peach" };
export const WORLD_TINT: Record<WorldAccent, TintName> = { women: "magenta", kids: "peri", men: "blue", sport: "flame", seniors: "mocha" };

export const KICKER = "text-xs font-bold uppercase tracking-[0.08em] lg:text-[13px]";
export const H2 = "text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[40px] lg:leading-[46px] lg:tracking-[-0.025em]";

/* Ingredient guide slug → the symbol a card shows in its tinted square. */
const SYMBOLS: Record<string, string> = {
  "vitamin-d3": "D3",
  "vitamin-k2": "K2",
  "vitamin-c": "C",
  "vitamin-b12": "B12",
  magnesium: "Mg",
  zinc: "Zn",
  iron: "Fe",
  calcium: "Ca",
  biotin: "B7",
  collagen: "Col",
  "epa-dha": "Ω3",
  probiotics: "Pro",
};

export function ingredientSymbol(slug: string, name: string): string {
  return SYMBOLS[slug] ?? name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2);
}

/** "Vitamin D3 (Xolekalsiferol)" → { name: "Vitamin D3", form: "Xolekalsiferol" }. */
export function splitIngredientName(full: string): { name: string; form: string | null } {
  const m = full.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? { name: m[1], form: m[2] } : { name: full, form: null };
}

export function Arrow({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Breadcrumbs({ label, items }: { label: string; items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted lg:text-sm">
      {items.map((item, i) => (
        <span key={item.name} className="contents">
          {i > 0 && <span aria-hidden>/</span>}
          {item.href ? (
            <Link href={item.href} className="inline-flex min-h-6 items-center hover:text-ink">
              {item.name}
            </Link>
          ) : (
            <span aria-current="page" className="font-semibold text-ink">
              {item.name}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Kicker + heading (+ lead and link), as on every v2 board. */
export function Head({
  id,
  kicker,
  kickerClass,
  title,
  lead,
  href,
  label,
}: {
  id?: string;
  kicker?: string;
  kickerClass?: string;
  title: string;
  lead?: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
      <div className="flex min-w-0 max-w-[760px] flex-col gap-1.5 lg:gap-2">
        {kicker && <span className={cn(KICKER, kickerClass ?? "text-muted")}>{kicker}</span>}
        <h2 id={id} className={H2}>
          {title}
        </h2>
      </div>
      {(lead || (href && label)) && (
        <div className="flex flex-wrap items-end gap-x-10 gap-y-2">
          {lead && <p className="max-w-[420px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{lead}</p>}
          {href && label && (
            <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-[15px] font-bold hover:underline">
              {label}
              <Arrow />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

/** The product that sits on the hero photo: real name and price, one tap to its page. */
export function HeroProductCard({ product, locale, className }: { product: Product; locale: Locale; className?: string }) {
  const cutout = cutoutOf(product) ?? product.images[0]?.url;
  const brand = brandOf(product);
  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn(
        "flex w-[300px] max-w-full items-center gap-3.5 rounded-[20px] bg-bg p-3 text-ink shadow-float transition-transform hover:-translate-y-0.5 lg:w-[320px] lg:p-3.5",
        className,
      )}
    >
      {cutout && (
        <span className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[14px] bg-tile lg:h-[84px] lg:w-[84px]">
          <Image src={cutout} alt="" fill sizes="84px" className="object-contain p-1.5" />
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-0.5">
        {brand && <span className="truncate text-xs font-medium text-muted">{brand.name}</span>}
        <span className="line-clamp-2 text-[15px] font-bold leading-5">{product.name}</span>
        <span className="text-base font-extrabold">{formatMoney(product.price, locale)}</span>
      </span>
    </Link>
  );
}

/*
  An audience world opens like the home page: one photo edge to edge, the line
  about the person in white with its key words in yellow, the page's own name
  as the h1 above it, and the world's first product on a card. The section
  paints ink, so the white text measures against a dark ground while the photo loads.
*/
export function WorldHero({
  kicker,
  title,
  feel,
  feelHl,
  headline,
  image,
  product,
  locale,
  actions,
}: {
  kicker: string;
  title: string;
  feel: string;
  feelHl: string;
  headline: string;
  image: { src: string; alt: string; position?: string };
  product?: Product;
  locale: Locale;
  actions: ReactNode;
}) {
  const at = feel.lastIndexOf(feelHl);
  return (
    <section className="relative isolate overflow-hidden rounded-[24px] bg-ink text-white lg:rounded-[32px]">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority
        sizes="(min-width: 1296px) 1248px, calc(100vw - 32px)"
        className="-z-10 object-cover"
        style={image.position ? { objectPosition: image.position } : undefined}
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-ink/50" />
      <div className="flex min-h-[540px] flex-col p-5 lg:min-h-[600px] lg:p-[52px]">
        <span className="self-start rounded-full bg-ink/40 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] lg:text-[13px]">{kicker}</span>
        <div className="mt-auto flex max-w-[760px] flex-col gap-3 pt-10 lg:gap-4">
          <h1 className="text-[17px] font-bold leading-6 lg:text-[21px] lg:leading-7">{title}</h1>
          <p className="text-[32px] font-extrabold leading-[36px] tracking-[-0.03em] lg:text-[56px] lg:leading-[60px] xl:text-[64px] xl:leading-[68px]">
            {at < 0 ? (
              feel
            ) : (
              <>
                {feel.slice(0, at)}
                <span className="text-yellow">{feelHl}</span>
                {feel.slice(at + feelHl.length)}
              </>
            )}
          </p>
          <p className="max-w-[560px] text-[15px] leading-[22px] lg:text-[17px] lg:leading-[26px]">{headline}</p>
          <div className="flex flex-wrap gap-2.5 pt-2 lg:pt-3">{actions}</div>
        </div>
      </div>
      {product && <HeroProductCard product={product} locale={locale} className="absolute bottom-[52px] right-[52px] hidden xl:flex" />}
    </section>
  );
}

/*
  The tinted hero: text on the left, a full-height photo on the right with the
  topic's first product floating on it.
*/
export function TopicHero({
  tint,
  kicker,
  title,
  headline,
  image,
  product,
  locale,
  actions,
}: {
  tint: Tint;
  kicker: string;
  title: string;
  headline: string;
  image?: { src: string; alt: string; position?: string } | null;
  product?: Product;
  locale: Locale;
  actions: ReactNode;
}) {
  const side = image || product;
  return (
    <section className={cn("relative overflow-hidden rounded-[24px] lg:rounded-[32px]", tint.bg)}>
      <div className={cn("grid", side && "lg:min-h-[560px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]")}>
        <div className="relative z-10 order-2 flex flex-col gap-3 p-5 pb-6 lg:order-1 lg:gap-5 lg:px-[52px] lg:py-[52px]">
          <span className={cn(KICKER, tint.fg)}>{kicker}</span>
          <h1 className="text-[36px] font-extrabold leading-[40px] tracking-[-0.035em] lg:text-[64px] lg:leading-[66px] xl:text-[72px] xl:leading-[74px]">
            {title}
          </h1>
          <p className="max-w-[520px] text-[17px] font-semibold leading-6 lg:text-[21px] lg:leading-[29px]">{headline}</p>
          <div className="flex flex-wrap gap-2.5 pt-2 lg:mt-auto lg:pt-6">{actions}</div>
        </div>
        {side && (
          <div className={cn("relative order-1 lg:order-2", image ? "aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto" : "hidden lg:block")}>
            {image && (
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(min-width: 1296px) 624px, (min-width: 1024px) 48vw, calc(100vw - 32px)"
                className="object-cover"
                style={image.position ? { objectPosition: image.position } : undefined}
              />
            )}
            {product && (
              <HeroProductCard
                product={product}
                locale={locale}
                className={cn("absolute bottom-7 right-7 hidden md:flex", !image && "lg:bottom-auto lg:right-auto lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2")}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function StatsRow({ stats, large }: { stats: { value: string; label: string }[]; large?: boolean }) {
  if (stats.length === 0) return null;
  const cols = stats.length >= 4 ? "lg:grid-cols-4" : stats.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <ul className={cn("grid grid-cols-2 border-y border-line", cols)}>
      {stats.map((s, i) => (
        <li
          key={`${s.value}-${i}`}
          className={cn(
            "flex flex-col gap-1 py-4 pr-3 lg:px-6 lg:py-6",
            i % 2 === 1 && "border-l border-line pl-4",
            i >= 2 && "max-lg:border-t max-lg:border-line",
            i > 0 && "lg:border-l lg:border-line",
            i === 0 && "lg:pl-0",
          )}
        >
          <span className="text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[34px] lg:leading-10">{s.value}</span>
          <span className={cn("text-muted", large ? "text-[15px] leading-[21px]" : "text-[13px] leading-[18px] lg:text-sm lg:leading-5")}>{s.label}</span>
        </li>
      ))}
    </ul>
  );
}

/* Topic copy with the names of its ingredients picked out in the page tint. */
export function highlightTerms(text: string, terms: string[], className: string): ReactNode[] {
  const stems = [...new Set(terms.map((t) => t.trim()).filter((t) => t.length >= 2))]
    .map((t) => (t.length > 5 && !/\d$/.test(t) ? t.slice(0, -1) : t))
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (stems.length === 0) return [text];
  const re = new RegExp(`(?<![\\p{L}\\p{N}])((?:${stems.join("|")})[\\p{L}]*)`, "giu");
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      <span key={at} className={className}>
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** The dark "not sure? the quiz will tell" band. */
export async function QuizBanner({ title, text }: { title?: string; text?: string }) {
  const t = await getTranslations("health.v2.quiz");
  const footer = await getTranslations("footer");
  return (
    <section className="grid overflow-hidden rounded-[24px] bg-ink text-white lg:grid-cols-[minmax(0,1fr)_420px] lg:rounded-[32px]">
      <div className="flex flex-col gap-3 p-6 lg:gap-4 lg:p-12">
        <span className={cn(KICKER, "text-on-dark-2")}>{t("kicker")}</span>
        <h2 className="text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[36px] lg:leading-[42px]">{title ?? t("title")}</h2>
        <p className="max-w-[560px] text-[15px] leading-[23px] text-on-dark-2 lg:text-[17px] lg:leading-[26px]">{text ?? t("text")}</p>
        <div className="mt-2 grid gap-2.5 sm:flex sm:flex-wrap">
          <Link href="/quiz" className="inline-flex h-12 items-center justify-center rounded-input bg-bg px-6 text-[15px] font-bold text-ink transition-colors hover:bg-tile lg:text-base">
            {t("cta")}
          </Link>
          <a
            href={BRAND.social.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-input border border-white/30 px-6 text-[15px] font-bold text-white transition-colors hover:bg-white/10 lg:text-base"
          >
            {footer("writeTelegram")}
          </a>
        </div>
      </div>
      <div className="relative hidden lg:block">
        <Image src="/images/bank/doctor-woman.webp" alt="" fill sizes="420px" className="object-cover" />
      </div>
    </section>
  );
}
