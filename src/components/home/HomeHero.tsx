"use client";

import Image, { getImageProps } from "next/image";
import { isAllowedImageUrl } from "@/lib/security/csp";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatMoney, formatNumber } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/routing";
import { discountPercent, type MenuDeal } from "@/components/layout/menu-deal";
import { DiscountBadge } from "@/components/ui/Price";
import { BannerLink, useUnexpired } from "@/components/marketing/BannerLink";
import { SaleCountdown } from "@/components/marketing/SaleCountdown";
import { AbSlot } from "@/components/marketing/AbSlot";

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
  Design: HomeV3 / HomeMobileV3, first block.

  The slides are the banners the team schedules in admin → Vitrina; with none
  running, the built-in slides (`fallback`) — every one names a real product,
  shows that product's own pack shot and links to its page. A banner leaves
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

  return (
    <div
      className="flex min-w-0 flex-col gap-3 lg:gap-3.5"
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
      <div className="relative overflow-x-clip">
        {slide.experiment && slide.variantB && slide.bannerId && slide.variantB.bannerId ? (
          <AbSlot
            key={slide.key}
            experiment={slide.experiment}
            slot="hero"
            a={{ id: slide.bannerId, title: slide.title, node: <SlideCard slide={slide} priority={index === 0} animate={moved} /> }}
            b={{ id: slide.variantB.bannerId, title: slide.variantB.title, node: <SlideCard slide={slide.variantB} priority={index === 0} animate={moved} /> }}
          />
        ) : (
          <SlideCard key={slide.key} slide={slide} priority={index === 0} animate={moved} />
        )}
        {count > 1 && (
          <>
            <ArrowButton dir="prev" label={t("v3.prevSlide")} onClick={() => go(-1)} className="absolute left-4 top-1/2 hidden -translate-y-1/2 lg:flex" />
            <ArrowButton dir="next" label={t("v3.nextSlide")} onClick={() => go(1)} className="absolute right-4 top-1/2 hidden -translate-y-1/2 lg:flex" />
          </>
        )}
      </div>
      {count > 1 && (
        <div className="flex items-center justify-center" role="group" aria-label={t("v3.slides")}>
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? t("v3.brand.play") : t("v3.brand.pause")}
              aria-pressed={paused}
              className="mr-1 flex h-6 w-6 items-center justify-center rounded-full text-ink-2 hover:text-ink"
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
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={cn(
                  "relative h-1.5 overflow-hidden rounded-full transition-all lg:h-2",
                  i === index ? "w-8 bg-chip-strong lg:w-10" : "w-1.5 bg-on-dark-2 lg:w-2",
                )}
              >
                {i === index && (
                  <span
                    key={`${slide.key}-${paused || reduced}`}
                    className={cn("absolute inset-0 origin-left rounded-full bg-ink", paused || reduced ? "" : "hero-progress")}
                    style={{ animationPlayState: held ? "paused" : "running" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* One slide's card. A slide in an A/B test renders two of these inside an AbSlot. */
function SlideCard({ slide, priority, animate }: { slide: HeroSlide; priority: boolean; animate: boolean }) {
  const dark = slide.theme === "dark";
  const locale = useLocale() as Locale;
  const t = useTranslations("home.v3");
  return (
    <BannerLink
            href={slide.href}
      slot="hero"
      banner={slide.bannerId ? { id: slide.bannerId, title: slide.title } : undefined}
      className={cn(
        animate ? "hero-slide-in" : "hero-still",
        "group/hero relative flex min-h-[360px] flex-col overflow-hidden rounded-3xl px-5 pt-5 transition-colors md:grid md:min-h-[320px] md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] md:items-center md:gap-6 md:px-10 md:py-8 lg:h-[420px] lg:rounded-[28px] lg:px-[88px] lg:py-0",
        dark ? "bg-dark-panel text-white hover:bg-ink" : "bg-tile hover:bg-tile-hover",
      )}
    >
      <span className="hero-stagger relative z-10 flex flex-col items-start gap-3 lg:gap-4">
        {slide.eyebrow && (
          <span className="inline-flex h-6 items-center rounded-pill bg-bg px-2.5 text-xs font-semibold text-ink lg:h-[26px] lg:text-[13px]">
            {slide.eyebrow}
          </span>
        )}
        <span className="text-[25px] font-extrabold leading-[30px] tracking-[-0.01em] lg:text-h-hero lg:leading-[46px] lg:tracking-[-0.02em]">{slide.title}</span>
        {slide.subtitle && (
          <span className={cn("max-w-[520px] text-[15px] leading-[21px] lg:text-[17px] lg:leading-6", dark ? "text-on-dark-2" : "text-ink-2")}>{slide.subtitle}</span>
        )}
        {slide.countdownTo && <SaleCountdown as="span" endsAt={slide.countdownTo} onDark={dark} className="lg:text-[15px]" />}
        {slide.cta && (
          <span className="mt-0.5 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-1.5">
            <span
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-sm px-[18px] text-[15px] font-semibold lg:h-14 lg:rounded-input lg:px-8 lg:text-[17px]",
                dark ? "bg-bg text-ink" : "bg-ink text-white",
              )}
            >
              {slide.cta}
              <span aria-hidden className="transition-transform group-hover/hero:translate-x-1">→</span>
            </span>
            {slide.price ? (
              <span className="flex flex-col leading-tight">
                <span className="text-xs text-muted lg:text-[13px]">{t("price")}</span>
                <span className="text-xl font-extrabold lg:text-[26px]">{formatMoney(slide.price, locale)}</span>
              </span>
            ) : null}
          </span>
        )}
      </span>
      {slide.image && (
        <span className="relative -mr-3.5 mb-1.5 mt-auto h-44 w-44 shrink-0 self-end md:m-0 md:self-center md:aspect-square md:h-auto md:w-full md:max-w-[260px] md:justify-self-center lg:max-w-[330px]">
          {/* Brendbook «Grafika»: the logo's dot, grown — one big dot per composition. */}
          <span aria-hidden className="hero-dot absolute inset-[3%] rounded-full bg-yellow" />
          {slide.imageMobile ? (
            <ArtDirected desktop={slide.image} mobile={slide.imageMobile} priority={priority} />
          ) : (
            <Image
              src={slide.image}
              alt=""
              fill
              priority={priority}
              unoptimized={!isLocal(slide.image)}
              sizes="(max-width: 767px) 176px, 330px"
              className="hero-product object-contain drop-shadow-[0_18px_24px_rgba(23,25,27,0.18)]"
            />
          )}
        </span>
      )}
      {!slide.image && slide.imageMobile && (
        <span className="relative -mr-3.5 mb-1.5 mt-auto h-44 w-44 shrink-0 self-end md:hidden">
          <Image src={slide.imageMobile} alt="" fill priority={priority} unoptimized={!isLocal(slide.imageMobile)} sizes="176px" className="object-contain" />
        </span>
      )}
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

/*
  "Haftaning taklifi": the catalogue's real discounts, deepest first. The arrows
  step through them; with one discount there is nothing to step through and
  with none the tile is not drawn at all.
*/
export function WeeklyDeal({ deals, variant }: { deals: MenuDeal[]; variant: "desktop" | "mobile" }) {
  const t = useTranslations("home.v3");
  const header = useTranslations("header");
  const locale = useLocale() as Locale;
  const [index, setIndex] = useState(0);
  const deal = deals[index];
  if (!deal) return null;
  const href = `/product/${deal.slug}`;

  if (variant === "mobile") {
    return (
      <Link href={href} className="grid grid-cols-[minmax(0,1fr)_120px] items-center gap-2 rounded-3xl bg-tile p-[18px]">
        <span className="flex flex-col items-start gap-1.5">
          <span className="text-lg font-bold">{header("weekOffer")}</span>
          <DiscountBadge percent={discountPercent(deal)} />
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[22px] font-bold">{formatMoney(deal.price, locale)}</span>
            <span className="text-sm text-muted line-through">{formatNumber(deal.oldPrice)}</span>
          </span>
          <span className="text-sm leading-[19px] text-ink-2">{deal.name}</span>
        </span>
        {deal.image && (
          <span className="relative h-[120px] w-[120px]">
            <Image src={deal.image} alt="" fill sizes="120px" className="object-contain" />
          </span>
        )}
      </Link>
    );
  }

  const step = (n: number) => setIndex((i) => (i + n + deals.length) % deals.length);

  return (
    <div className="relative flex h-[420px] flex-col items-start gap-2.5 overflow-hidden rounded-[28px] bg-tile p-7">
      <span className="text-[26px] font-bold leading-8">{header("weekOffer")}</span>
      <DiscountBadge percent={discountPercent(deal)} className="mt-1.5" />
      <span className="flex flex-wrap items-baseline gap-x-2.5">
        <span className="text-[30px] font-bold leading-9">{formatMoney(deal.price, locale)}</span>
        <span className="text-[17px] text-muted line-through">{formatNumber(deal.oldPrice)}</span>
      </span>
      <Link href={href} className="relative z-10 max-w-[200px] text-[17px] leading-[23px] text-ink-2 hover:text-ink hover:underline">
        {deal.name}
      </Link>
      {deal.image && (
        <span className="absolute bottom-3 right-3 h-[180px] w-[clamp(100px,calc(100%-172px),180px)]">
          <Image src={deal.image} alt={deal.name} fill sizes="180px" className="object-contain" />
        </span>
      )}
      {deals.length > 1 && (
        <div className="relative mt-auto flex gap-2.5">
          <ArrowButton dir="prev" label={t("prevOffer")} onClick={() => step(-1)} />
          <ArrowButton dir="next" label={t("nextOffer")} onClick={() => step(1)} />
        </div>
      )}
    </div>
  );
}

export function ArrowButton({
  dir,
  label,
  onClick,
  className,
}: {
  dir: "prev" | "next";
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-bg text-ink shadow-arrow transition-colors hover:bg-tile",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d={dir === "prev" ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
      </svg>
    </button>
  );
}
