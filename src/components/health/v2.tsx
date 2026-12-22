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
import { H2 as HOME_H2, MARK, Marked, MoreLink, TEXT_VEIL } from "@/components/home/home-ui";

/*
  Shared parts of the v2 health pages (GoalTopic, SymptomTopic, VitaminTopic,
  AudienceWorld, TopicsIndex, Ingredients boards), in the home page's language:
  a photo hero under a dark veil, headings with the peach marker and a round
  arrow link, one light Pantone tint per page with a dark partner for kickers
  and numbers, the dark quiz banner. The figures row is `ui/FactTiles`.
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
export const H2 = HOME_H2;

/** A heading's last word — the part the peach marker sits behind. */
export function lastWord(title: string): string | undefined {
  const words = title.trim().split(/\s+/);
  return words.length > 1 ? words[words.length - 1] : undefined;
}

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

/** Kicker + heading (+ lead and link); `mark` puts the home page's peach marker behind the last word. */
export function Head({
  id,
  kicker,
  kickerClass,
  title,
  mark = false,
  lead,
  href,
  label,
}: {
  id?: string;
  kicker?: string;
  kickerClass?: string;
  title: string;
  mark?: boolean;
  lead?: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
      <div className="flex min-w-0 max-w-[760px] flex-col gap-1.5 lg:gap-2">
        {kicker && <span className={cn(KICKER, kickerClass ?? "text-muted")}>{kicker}</span>}
        <h2 id={id} className={H2}>
          <Marked text={title} part={mark ? lastWord(title) : undefined} className={MARK} />
        </h2>
      </div>
      {(lead || (href && label)) && (
        <div className="flex flex-wrap items-end gap-x-10 gap-y-2">
          {lead && <p className="max-w-[420px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{lead}</p>}
          {href && label && <MoreLink href={href} label={label} />}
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
  A topic opens like the home page: one photo edge to edge under a warm scrim on the text side,
  white text, the topic's first product on a card. An audience world adds the
  line about the person (`feel`, its key words in yellow) and keeps the page's
  own name as a small h1 above it; any other topic's name is the big line.
  The section paints the veil colour, so the white text measures against a dark ground
  while the photo loads.
*/
export function PhotoHero({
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
  feel?: string;
  feelHl?: string;
  headline: string;
  image: { src: string; alt: string; position?: string };
  product?: Product;
  locale: Locale;
  actions: ReactNode;
}) {
  const BIG = "font-extrabold tracking-[-0.03em] text-[32px] leading-[36px] lg:text-[56px] lg:leading-[60px] xl:text-[64px] xl:leading-[68px]";
  return (
    <section className="relative isolate overflow-hidden rounded-[24px] bg-veil text-white lg:rounded-[32px]">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority
        sizes="(min-width: 1296px) 1248px, calc(100vw - 32px)"
        className="-z-10 object-cover max-lg:h-[78%]! max-lg:mask-b-from-75% max-lg:mask-b-to-100% lg:left-auto! lg:w-[66%]! lg:mask-l-from-75% lg:mask-l-to-100%"
        style={image.position ? { objectPosition: image.position } : undefined}
      />
      <div className={cn("flex flex-col p-5 lg:p-[52px]", feel ? "min-h-[580px] lg:min-h-[600px]" : "min-h-[480px] lg:min-h-[520px]")}>
        <span className="self-start rounded-full bg-bg px-3 py-1.5 text-xs font-bold text-ink uppercase tracking-[0.08em] lg:text-[13px]">{kicker}</span>
        <div className={cn(TEXT_VEIL, "relative mt-auto flex max-w-[760px] flex-col gap-3 pt-10 before:-inset-x-5 before:-bottom-5 before:-top-4 before:mask-t-from-[calc(100%-56px)] before:mask-t-to-100% lg:w-fit lg:max-w-[640px] lg:gap-4 lg:before:-bottom-[52px] lg:before:-left-[52px] lg:before:-right-20 lg:before:-top-10 lg:before:mask-t-from-[calc(100%-80px)] lg:before:mask-r-from-[calc(100%-80px)] lg:before:mask-r-to-100%")}>
          {feel ? (
            <>
              <h1 className="text-[17px] font-bold leading-6 lg:text-[21px] lg:leading-7">{title}</h1>
              <p className={BIG}>
                <Marked text={feel} part={feelHl} className="text-yellow" />
              </p>
            </>
          ) : (
            <h1 className={BIG}>{title}</h1>
          )}
          <p className={cn("max-w-[560px]", feel ? "text-[15px] leading-[22px] lg:text-[17px] lg:leading-[26px]" : "text-[17px] font-semibold leading-6 lg:text-[21px] lg:leading-[29px]")}>{headline}</p>
          <div className="flex flex-wrap gap-2.5 pt-2 lg:pt-3">{actions}</div>
        </div>
      </div>
      {product && <HeroProductCard product={product} locale={locale} className="absolute bottom-[52px] right-[52px] hidden xl:flex" />}
    </section>
  );
}

/* A topic that has no photo yet: the same opening on the page's tint, its first product on the right. */
export function TopicHero({
  tint,
  kicker,
  title,
  headline,
  product,
  locale,
  actions,
}: {
  tint: Tint;
  kicker: string;
  title: string;
  headline: string;
  product?: Product;
  locale: Locale;
  actions: ReactNode;
}) {
  return (
    <section className={cn("relative overflow-hidden rounded-[24px] lg:rounded-[32px]", tint.bg)}>
      <div className="flex flex-col gap-3 p-5 pb-6 lg:min-h-[440px] lg:gap-5 lg:p-[52px]">
        <span className={cn(KICKER, tint.fg)}>{kicker}</span>
        <h1 className="max-w-[760px] text-[32px] font-extrabold leading-[36px] tracking-[-0.03em] lg:text-[56px] lg:leading-[60px] xl:text-[64px] xl:leading-[68px]">{title}</h1>
        <p className="max-w-[520px] text-[17px] font-semibold leading-6 lg:text-[21px] lg:leading-[29px]">{headline}</p>
        <div className="flex flex-wrap gap-2.5 pt-2 lg:mt-auto lg:pt-6">{actions}</div>
      </div>
      {product && <HeroProductCard product={product} locale={locale} className="absolute bottom-[52px] right-[52px] hidden xl:flex" />}
    </section>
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
