"use client";

import Image, { getImageProps } from "next/image";
import { isAllowedImageUrl } from "@/lib/security/csp";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn, formatMoney } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/routing";
import { BannerLink, useUnexpired } from "@/components/marketing/BannerLink";
import { SaleCountdown } from "@/components/marketing/SaleCountdown";
import { AbSlot } from "@/components/marketing/AbSlot";
import { Link } from "@/lib/i18n/navigation";
import { useCart } from "@/lib/cart/store";
import { useLiveProduct } from "@/lib/shop/useLiveProduct";
import { cartLineOf, type CardProduct } from "@/components/product/card-product";
import { Marked } from "./home-ui";

export type HeroTone = "peach" | "peri" | "blue";

const TONES: Record<HeroTone, { bg: string; kicker: string }> = {
  peach: { bg: "bg-tint-peach", kicker: "text-on-tint-peach" },
  peri: { bg: "bg-tint-peri", kicker: "text-on-tint-peri" },
  blue: { bg: "bg-tint-blue", kicker: "text-pantone-blue" },
};

export interface HeroSlide {
  /** Stable key: "banner-12" for a panel banner, "slide-0" for a built-in one. */
  key: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  cta: string;
  href: string;
  /** Built-in slides: the product's real current price. */
  price?: number;
  /** Built-in slides: a licensed lifestyle photo, with the pack shot on a card over it. */
  photo?: { src: string; position?: string };
  /** Built-in slides: the product the slide names, for that card. */
  product?: { brand: string | null; name: string };
  /** Background tint of the text half (built-in slides). */
  tone?: HeroTone;
  /** Built-in slides: the title's key words, painted yellow. */
  hl?: string;
  /** Built-in slides: the product the pill puts in the cart. */
  buy?: CardProduct;
  /** Background-removed pack shot (built-in slides) or the banner's picture. */
  image: string | null;
  /** Phones only, when the banner has its own picture for them. */
  imageMobile?: string | null;
  theme?: "light" | "dark";
  /** A real end date the slide counts down to. */
  countdownTo?: string | null;
  /** The slide leaves the slider at this moment. */
  endsAt?: string | null;
  /** Set for banners from admin → Vitrina: their clicks are counted. */
  bannerId?: number;
  /** A/B test: this slide is variant A and `variantB` the other (lib/merch/ab.ts). */
  experiment?: string;
  variantB?: HeroSlide;
}

/*
  Design v2: Main / HomeMobile, first block.

  The slides are the banners the team schedules in admin → Vitrina; with none
  running, the built-in slides (`fallback`) — every one names a real product,
  shows a licensed lifestyle photo with that product's own pack shot and price
  on a card over it, and links to its page. A banner leaves
  at its end even on an open page, and if that empties the list the built-in
  slides come back: the hero is never empty. Auto-advance every 7s, off for
  reduced motion; the arrows and dots take over at any time.
*/
export function HeroSlider({ slides: scheduled, fallback }: { slides: HeroSlide[]; fallback: HeroSlide[] }) {
  const t = useTranslations("home");
  const live = useUnexpired(scheduled);
  const slides = live.length > 0 ? live : fallback;
  const [active, setActive] = useState(0);
  // The first slide is painted still: an entrance from opacity 0 kept the
  // hero out of the phone's largest-contentful-paint. Later slides animate in.
  const [moved, setMoved] = useState(false);
  const count = slides.length;
  const go = useCallback((step: number) => {
    setMoved(true);
    setActive((i) => (i + step + count) % count);
  }, [count]);
  // WCAG 2.2.2: moving content can be paused, and it waits while it is being read or used.
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  useEffect(() => {
    if (count < 2 || reduced || paused || held) return;
    const id = window.setInterval(() => go(1), 7000);
    return () => window.clearInterval(id);
  }, [count, go, active, reduced, paused, held]);

  const slide = slides[active] ?? slides[0];
  if (!slide) return null;
  const index = slides.indexOf(slide);

  const dark = slide.theme === "dark";
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      // A photo slide's controls sit over the photo: the ink under them is what they read against.
      className={cn("relative min-w-0 overflow-x-clip", slide.photo && "rounded-3xl bg-ink lg:rounded-[32px] xl:flex xl:flex-col")}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      {/*
        The entering slide is animated from translateX(30px), and for those
        0.5 s it stuck 14 px out of a 390 px screen — the page could be dragged
        sideways until the animation finished. Clipping the rotator (rather than
        the slide, which already clips itself) keeps the motion and the width.
      */}
      {slide.experiment && slide.variantB && slide.bannerId && slide.variantB.bannerId ? (
        <AbSlot
          key={slide.key}
          experiment={slide.experiment}
          slot="hero"
          a={{ id: slide.bannerId, title: slide.title, node: <SlideCard slide={slide} priority={index === 0} animate={moved} /> }}
          b={{ id: slide.variantB.bannerId, title: slide.variantB.title, node: <SlideCard slide={slide.variantB} priority={index === 0} animate={moved} /> }}
        />
      ) : (
        slide.photo ? (
          <PhotoSlide key={slide.key} slide={slide} priority={index === 0} animate={moved} />
        ) : (
          <SlideCard key={slide.key} slide={slide} priority={index === 0} animate={moved} />
        )
      )}
      {count > 1 && slide.photo ? (
        <>
          <div className="pointer-events-none absolute left-5 top-5 z-[3] hidden items-center gap-3 text-sm font-bold text-white md:flex lg:left-10 lg:top-8">
            <span>
              {pad(index + 1)} <span className="text-white/70">/ {pad(count)}</span>
            </span>
            {slide.eyebrow && <span className="rounded-full bg-ink/40 px-3 py-1 text-[13px] font-semibold">{slide.eyebrow}</span>}
          </div>
          <div className="absolute right-4 top-4 z-[3] hidden gap-2 md:flex lg:right-8 lg:top-7">
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? t("v3.brand.play") : t("v3.brand.pause")}
                aria-pressed={paused}
                className="flex h-12 w-12 items-center justify-center rounded-full text-white hover:bg-white/10"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                  <path d={paused ? "M8 5v14l11-7z" : "M7 5h4v14H7zM13 5h4v14h-4z"} />
                </svg>
              </button>
            )}
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t("v3.prevSlide")}
              className="flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-white/60 text-white transition-colors hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            <ArrowButton dir="next" size="sm" label={t("v3.nextSlide")} onClick={() => go(1)} className="h-12 w-12 shadow-none" />
          </div>
          <div className="absolute left-3 top-3 z-[3] flex items-center md:hidden" role="group" aria-label={t("v3.slides")}>
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? t("v3.brand.play") : t("v3.brand.pause")}
                aria-pressed={paused}
                className="flex h-11 w-9 items-center justify-center text-white"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                  <path d={paused ? "M8 5v14l11-7z" : "M7 5h4v14H7zM13 5h4v14h-4z"} />
                </svg>
              </button>
            )}
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  setMoved(true);
                  setActive(i);
                }}
                aria-label={t("slideLabel", { number: i + 1 })}
                aria-current={i === index}
                className="flex h-11 items-center px-[3px]"
              >
                <span className={cn("relative h-1 overflow-hidden rounded-full bg-white/35 transition-all", i === index ? "w-10" : "w-5")}>
                  {i === index && (
                    <span
                      key={`${slide.key}-${paused || reduced}`}
                      className={cn("absolute inset-0 origin-left rounded-full bg-white", paused || reduced ? "" : "hero-progress")}
                      style={{ animationPlayState: held ? "paused" : "running" }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        count > 1 && (
        <>
          {/* Over the text half, outside the link: buttons cannot live inside an <a>. */}
          <div className="pointer-events-none absolute left-8 top-7 hidden w-[calc(50%-64px)] items-center justify-between md:flex lg:left-10 lg:top-9 lg:w-[calc(50%-80px)]">
            <span className={cn("text-sm font-bold", dark ? "text-on-dark-2" : "text-muted")}>
              <span className={dark ? "text-white" : "text-ink"}>{pad(index + 1)}</span> / {pad(count)}
            </span>
            <span className="pointer-events-auto flex gap-2">
              <ArrowButton dir="prev" size="sm" label={t("v3.prevSlide")} onClick={() => go(-1)} />
              <ArrowButton dir="next" size="sm" label={t("v3.nextSlide")} onClick={() => go(1)} />
            </span>
          </div>
          <div className="absolute bottom-4 left-3 flex items-center md:bottom-6 md:left-6 lg:left-8" role="group" aria-label={t("v3.slides")}>
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? t("v3.brand.play") : t("v3.brand.pause")}
                aria-pressed={paused}
                className={cn("mr-1 flex h-6 w-6 items-center justify-center rounded-full", dark ? "text-on-dark-2 hover:text-white" : "text-ink-2 hover:text-ink")}
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                  <path d={paused ? "M8 5v14l11-7z" : "M7 5h4v14H7zM13 5h4v14h-4z"} />
                </svg>
              </button>
            )}
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  setMoved(true);
                  setActive(i);
                }}
                aria-label={t("slideLabel", { number: i + 1 })}
                aria-current={i === index}
                className="flex h-6 items-center px-[3px]"
              >
                <span
                  className={cn(
                    "relative h-1 overflow-hidden rounded-full transition-all",
                    i === index ? "w-12" : "w-7",
                    dark ? "bg-white/25" : "bg-ink/15",
                  )}
                >
                  {i === index && (
                    <span
                      key={`${slide.key}-${paused || reduced}`}
                      className={cn("absolute inset-0 origin-left rounded-full", dark ? "bg-white" : "bg-ink", paused || reduced ? "" : "hero-progress")}
                      style={{ animationPlayState: held ? "paused" : "running" }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        </>
        )
      )}
    </div>
  );
}

/*
  A built-in slide (approved 2026-12-07): the photo fills the card under a dark
  veil, the title's key words in yellow, the pack shot on a white square, and
  the pill puts that product in the cart. The card is a link laid under the
  text, so the pill can be a button of its own.
*/
function PhotoSlide({ slide, priority, animate }: { slide: HeroSlide; priority: boolean; animate: boolean }) {
  const common = useTranslations("common");
  if (!slide.photo) return null;
  return (
    <div
      className={cn(
        animate ? "hero-slide-in" : "hero-still",
        // Beside the two side cards (xl) the slide takes their height, so no ink shows under the photo.
        "relative h-[480px] overflow-hidden rounded-3xl bg-ink text-white md:h-[500px] lg:h-[520px] lg:rounded-[32px] xl:h-auto xl:min-h-[520px] xl:flex-1",
      )}
    >
      <Image
        src={slide.photo.src}
        alt=""
        fill
        priority={priority}
        sizes="(max-width: 1279px) 100vw, 860px"
        className="object-cover"
        style={{ objectPosition: slide.photo.position }}
      />
      <span aria-hidden className="absolute inset-0 bg-ink/50" />
      <Link href={slide.href} aria-label={slide.title} className="absolute inset-0 z-[1]" />
      {slide.image && (
        <span className="pointer-events-none absolute right-4 top-14 z-[2] flex h-[104px] w-[104px] items-center justify-center rounded-[20px] bg-bg md:top-20 lg:bottom-8 lg:right-8 lg:top-auto lg:h-[210px] lg:w-[210px] lg:rounded-[28px]">
          <span className="relative h-[86%] w-[86%]">
            <Image src={slide.image} alt="" fill sizes="(max-width: 1023px) 104px, 190px" className="object-contain" />
          </span>
        </span>
      )}
      <span className="pointer-events-none absolute inset-x-5 bottom-5 z-[2] flex flex-col items-start md:inset-x-8 md:bottom-8 lg:bottom-10 lg:left-10 lg:right-[270px]">
        <span className="max-w-[560px] text-[32px] font-bold leading-[34px] tracking-[-0.03em] md:text-[46px] md:leading-[48px] lg:text-[54px] lg:leading-[56px] lg:tracking-[-0.035em] xl:text-[58px] xl:leading-[58px]">
          <Marked text={slide.title} part={slide.hl} className="text-yellow" />
        </span>
        {slide.subtitle && <span className="mt-3 max-w-[480px] text-[15px] leading-[22px] text-white lg:mt-4 lg:text-base lg:leading-6">{slide.subtitle}</span>}
        <span className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-6">
          {slide.buy ? <HeroBuy product={slide.buy} /> : null}
          <Link href={slide.href} className="pointer-events-auto inline-flex min-h-11 items-center text-[15px] font-semibold underline underline-offset-4 hover:no-underline">
            {common("learnMore")}
          </Link>
        </span>
      </span>
    </div>
  );
}

function HeroBuy({ product: listed }: { product: CardProduct }) {
  const common = useTranslations("common");
  const locale = useLocale() as Locale;
  const product = useLiveProduct(listed);
  const add = useCart((s) => s.add);
  if (!product.inStock) return null;
  return (
    <button
      type="button"
      onClick={() => add(cartLineOf(product))}
      className="pointer-events-auto inline-flex h-12 items-center gap-3 rounded-full bg-bg px-5 text-ink transition-transform hover:-translate-y-0.5 lg:h-14 lg:px-7"
    >
      <span className="whitespace-nowrap text-base font-extrabold lg:text-[17px]">{formatMoney(product.price, locale)}</span>
      <span aria-hidden className="h-[22px] w-px bg-line-strong" />
      <span className="text-[15px] font-bold lg:text-base">{common("addToCartShort")}</span>
    </button>
  );
}

/* One slide's card. A slide in an A/B test renders two of these inside an AbSlot. */
function SlideCard({ slide, priority, animate }: { slide: HeroSlide; priority: boolean; animate: boolean }) {
  const dark = slide.theme === "dark";
  const locale = useLocale() as Locale;
  const tone = TONES[slide.tone ?? "peach"];
  const bg = dark ? "bg-dark-panel text-white" : slide.photo ? tone.bg : "bg-tile";
  return (
    <BannerLink
      href={slide.href}
      slot="hero"
      banner={slide.bannerId ? { id: slide.bannerId, title: slide.title } : undefined}
      className={cn(
        animate ? "hero-slide-in" : "hero-still",
        "group/hero relative grid overflow-hidden rounded-3xl md:min-h-[440px] md:grid-cols-2 lg:min-h-[520px] lg:rounded-[32px]",
        bg,
      )}
    >
      <span className="relative block h-[240px] md:order-last md:h-auto">
        {slide.photo ? (
          <>
            <Image
              src={slide.photo.src}
              alt=""
              fill
              priority={priority}
              sizes="(max-width: 767px) 100vw, 420px"
              className="object-cover"
              style={{ objectPosition: slide.photo.position }}
            />
            {slide.image && (
              <span className="absolute bottom-3 right-3 flex items-center gap-3 rounded-[20px] bg-bg p-2 text-ink shadow-float md:bottom-5 md:left-5 md:right-auto md:max-w-[calc(100%-40px)] md:p-3.5">
                <span className="relative h-16 w-16 shrink-0 md:h-[70px] md:w-[60px]">
                  <Image src={slide.image} alt="" fill sizes="70px" className="object-contain" />
                </span>
                {slide.product && (
                  <span className="hidden min-w-0 flex-col md:flex">
                    {slide.product.brand && <span className="text-xs font-semibold text-muted">{slide.product.brand}</span>}
                    <span className="text-[15px] font-bold leading-5">{slide.product.name}</span>
                    {slide.price ? <span className="mt-0.5 text-[17px] font-extrabold">{formatMoney(slide.price, locale)}</span> : null}
                  </span>
                )}
              </span>
            )}
          </>
        ) : slide.image ? (
          <span className="absolute inset-6 md:inset-10">
            {/* Brendbook «Grafika»: the logo's dot, grown — one big dot per composition. */}
            <span aria-hidden className="hero-dot absolute inset-[8%] rounded-full bg-yellow" />
            {slide.imageMobile ? (
              <ArtDirected desktop={slide.image} mobile={slide.imageMobile} priority={priority} />
            ) : (
              <Image
                src={slide.image}
                alt=""
                fill
                priority={priority}
                unoptimized={!isLocal(slide.image)}
                sizes="(max-width: 767px) 240px, 380px"
                className="hero-product object-contain drop-shadow-[0_18px_24px_rgba(23,25,27,0.18)]"
              />
            )}
          </span>
        ) : slide.imageMobile ? (
          <span className="absolute inset-6 md:hidden">
            <Image src={slide.imageMobile} alt="" fill priority={priority} unoptimized={!isLocal(slide.imageMobile)} sizes="240px" className="object-contain" />
          </span>
        ) : null}
      </span>

      <span className="hero-stagger relative z-10 flex flex-col items-start gap-3 px-5 pb-12 pt-5 md:px-8 md:pb-16 md:pt-[88px] lg:gap-4 lg:px-10 lg:pb-[72px] lg:pt-[100px]">
        {slide.eyebrow && (
          <span className={cn("text-xs font-bold uppercase tracking-[0.08em] lg:text-[13px]", dark ? "text-on-dark-2" : slide.photo ? tone.kicker : "text-ink-2")}>
            {slide.eyebrow}
          </span>
        )}
        <span className="text-[28px] font-extrabold leading-[32px] tracking-[-0.03em] lg:text-[40px] lg:leading-[44px] xl:text-[46px] xl:leading-[50px] xl:tracking-[-0.04em]">
          {slide.title}
        </span>
        {slide.subtitle && (
          <span className={cn("max-w-[400px] text-[15px] leading-[22px] lg:text-base lg:leading-[25px]", dark ? "text-on-dark-2" : "text-ink-2")}>{slide.subtitle}</span>
        )}
        {slide.countdownTo && <SaleCountdown as="span" endsAt={slide.countdownTo} onDark={dark} className="lg:text-[15px]" />}
        {slide.cta && (
          <span className="mt-auto flex w-full flex-wrap items-center gap-x-4 gap-y-3 pt-2">
            {slide.price ? <span className="whitespace-nowrap text-[22px] font-extrabold tracking-[-0.02em] lg:text-2xl">{formatMoney(slide.price, locale)}</span> : null}
            <span
              className={cn(
                "inline-flex h-12 items-center gap-2 rounded-input px-6 text-[15px] font-bold lg:h-[54px] lg:text-base",
                dark ? "bg-bg text-ink" : "bg-ink text-white",
              )}
            >
              {slide.cta}
              <span aria-hidden className="transition-transform group-hover/hero:translate-x-1">
                →
              </span>
            </span>
          </span>
        )}
      </span>
    </BannerLink>
  );
}

/*
  A banner with its own phone picture: one <picture>, so the browser fetches
  only the file for its viewport. Two <Image priority> used to preload both on
  every visit. getImageProps does not preload; the chosen file still gets
  fetchpriority=high when the slide is the first one.
*/
function ArtDirected({ desktop, mobile, priority }: { desktop: string; mobile: string; priority: boolean }) {
  const common = { alt: "", fill: true, className: "object-contain", ...(priority ? { fetchPriority: "high" as const, loading: "eager" as const } : {}) };
  const {
    props: { srcSet: phone },
  } = getImageProps({ ...common, src: mobile, sizes: "176px", unoptimized: !isLocal(mobile) });
  const { props } = getImageProps({ ...common, src: desktop, sizes: "330px", unoptimized: !isLocal(desktop) });
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={phone ?? mobile} />
      <img {...props} alt="" />
    </picture>
  );
}

/*
  Admin uploads (Tigris) are on a host the optimiser proxies, so they get the
  same AVIF/WebP and sizing as the site's own files — a 5 MB hero upload used
  to reach phones as-is and was the LCP image. Only a URL outside the allowed
  hosts (which the admin form refuses anyway) is passed through untouched.
*/
const isLocal = (src: string) => isAllowedImageUrl(src);

export function ArrowButton({
  dir,
  label,
  onClick,
  className,
  size = "md",
}: {
  dir: "prev" | "next";
  label: string;
  onClick: () => void;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-bg text-ink shadow-arrow transition-colors hover:bg-tile",
        size === "sm" ? "h-11 w-11" : "h-14 w-14",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className={size === "sm" ? "h-5 w-5" : "h-6 w-6"} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d={dir === "prev" ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
      </svg>
    </button>
  );
}
