"use client";

import Image, { getImageProps } from "next/image";
import { isAllowedImageUrl } from "@/lib/security/csp";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { TEXT_VEIL } from "./home-ui";
import { useConsent } from "@/lib/analytics/consent";
import { track } from "@/lib/analytics/events";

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
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<React.Touch | null>(null);
  const [visible, setVisible] = useState(false);
  const slide = slides[active] ?? slides[0];
  const key = slide?.key;
  const consent = useConsent();
  const views = useRef(new Set<string>());
  const clicks = useRef(new Set<string>());
  const impression = useCallback(() => {
    if (!key || consent !== "granted" || views.current.has(key)) return;
    views.current.add(key);
    track("home_hero_view", { slide_id: key });
  }, [key, consent]);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReduced(media.matches);
    motion();
    media.addEventListener("change", motion);
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.5;
      update();
    }, { threshold: 0.5 });
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      media.removeEventListener("change", motion);
    };
  }, []);
  useEffect(() => {
    if (!visible || consent !== "granted") return;
    const timer = window.setTimeout(impression, 1000);
    return () => window.clearTimeout(timer);
  }, [impression, visible, consent]);
  useEffect(() => {
    if (count < 2 || reduced || paused || held || !visible) return;
    const id = window.setTimeout(() => go(1), 7000);
    return () => window.clearTimeout(id);
  }, [count, go, active, reduced, paused, held, visible]);

  if (!slide) return null;
  const index = slides.indexOf(slide);

  const dark = slide.theme === "dark";
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      // A photo slide's controls sit over the photo: the veil colour under them is what they read against.
      className={cn("relative min-w-0 overflow-x-clip", slide.photo && "rounded-3xl bg-veil lg:rounded-[32px] flex flex-col")}
      ref={root}
      onClickCapture={(e) => {
        const target = (e.target as Element).closest("a, [data-hero-buy]");
        if (!target || consent !== "granted" || clicks.current.has(slide.key)) return;
        impression();
        clicks.current.add(slide.key);
        track("home_hero_click", { slide_id: slide.key, action: target.hasAttribute("data-hero-buy") ? "add" : "link" });
      }}
      onTouchStart={(e) => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
      onTouchEnd={(e) => {
        const start = touch.current;
        touch.current = null;
        if (!start || count < 2) return;
        const end = e.changedTouches[0];
        const dx = end.clientX - start.clientX;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) go(dx < 0 ? 1 : -1);
      }}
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
          <div className="pointer-events-none absolute left-5 top-5 z-[3] hidden items-center gap-3 rounded-full bg-veil/85 px-3 py-1 text-sm font-bold text-white md:flex lg:left-9 lg:top-8">
            <span>
              {pad(index + 1)} <span className="text-white/85">/ {pad(count)}</span>
            </span>
          </div>
          <div className="absolute right-4 top-4 z-[3] hidden gap-2 md:flex lg:right-8 lg:top-7">
            {!reduced && (
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? t("v3.brand.play") : t("v3.brand.pause")}
                aria-pressed={paused}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-veil/80 text-white hover:bg-veil"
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
              className="flex h-12 w-12 items-center justify-center rounded-full bg-veil/80 text-white transition-colors hover:bg-veil"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            <ArrowButton dir="next" size="sm" label={t("v3.nextSlide")} onClick={() => go(1)} className="h-12 w-12 shadow-none" />
          </div>
          <div className="absolute left-3 top-3 z-[3] isolate flex items-center px-2 before:absolute before:inset-x-0 before:inset-y-[11px] before:-z-10 before:rounded-full before:bg-veil/80 md:hidden" role="group" aria-label={t("v3.slides")}>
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
                      style={{ animationPlayState: held || !visible ? "paused" : "running" }}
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
                      style={{ animationPlayState: held || !visible ? "paused" : "running" }}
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

function PhotoSlide({ slide, priority, animate }: { slide: HeroSlide; priority: boolean; animate: boolean }) {
  const common = useTranslations("common");
  if (!slide.photo) return null;
  return (
    <div className={cn(animate ? "hero-slide-in" : "hero-still", "group relative isolate flex min-h-[300px] flex-1 flex-col justify-end overflow-hidden rounded-3xl bg-veil p-5 pt-14 text-white md:min-h-[356px] md:rounded-[32px] md:p-8 md:pt-24 lg:p-9 lg:pt-24")}>
      <Image quality={88} src={slide.photo.src} alt="" fill priority={priority} sizes="(max-width: 1023px) 100vw, 860px" className="-z-10 object-cover" style={{ objectPosition: slide.photo.position }} />
      {slide.image && (
        <span className="absolute right-[4%] top-[43%] aspect-square w-[31%] -translate-y-1/2 rounded-full bg-yellow md:top-[56%] md:w-[30%]">
          <Image src={slide.image} alt="" fill sizes="(max-width: 767px) 32vw, 250px" className="object-contain drop-shadow-xl motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-105" />
        </span>
      )}
      <div className={cn(TEXT_VEIL, "relative flex flex-col md:w-fit before:-inset-x-5 before:-bottom-5 before:-top-12 before:mask-t-from-[calc(100%-48px)] before:mask-t-to-100% md:before:-bottom-8 md:before:-left-8 md:before:-right-20 md:before:mask-r-from-[calc(100%-80px)] md:before:mask-r-to-100% lg:before:-bottom-9 lg:before:-left-9", slide.image && "md:max-w-[62%]")}>
      <BannerLink href={slide.href} slot="hero" banner={slide.bannerId ? { id: slide.bannerId, title: slide.title } : undefined}
        className="relative flex flex-col items-start gap-3 outline-offset-4 before:absolute before:-inset-[200%] md:gap-4">
        <span className={cn("text-[26px] font-extrabold leading-[1.08] tracking-tight md:text-[40px] xl:text-[46px]", slide.image ? "max-w-[65%] md:max-w-none" : "max-w-[580px]")}>
          {slide.product ? <><span className="mb-1 block text-sm font-bold tracking-normal text-yellow md:text-lg">{slide.product.brand}</span>{slide.product.name}</> : slide.title}
        </span>
        {!slide.buy && slide.subtitle && <span className="max-w-[470px] text-sm font-medium md:text-base">{slide.subtitle}</span>}
        {slide.countdownTo && <SaleCountdown as="span" endsAt={slide.countdownTo} onDark />}
        {!slide.buy && <span className="inline-flex min-h-11 items-center gap-3 rounded-full bg-yellow px-5 text-sm font-bold text-ink md:min-h-12 md:text-base">
          {slide.cta || common("learnMore")} <span aria-hidden className="motion-safe:transition-transform group-hover:translate-x-1">→</span>
        </span>}
      </BannerLink>
      {slide.buy && <div className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 self-start">
        <HeroBuy product={slide.buy} />
        <Link href={slide.href} className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">{common("learnMore")}</Link>
      </div>}
      </div>
    </div>
  );
}

export function QuickBuy({ product, image, index }: { product: CardProduct; image: string; index: number }) {
  return (
    <div className={cn("group relative flex w-[88%] shrink-0 snap-start items-center gap-3 rounded-3xl p-3 text-cocoa md:w-[calc(50%-6px)] lg:w-full lg:gap-4 lg:p-4 xl:p-5", index ? "bg-tint-peach" : "bg-tint-peri")}>
      <div className="relative aspect-square w-[30%] shrink-0">
        <Image src={image} alt="" fill sizes="145px" className="object-contain drop-shadow-lg motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105" />
      </div>
      <div className="flex min-w-0 flex-col items-start gap-2">
        <Link href={`/product/${product.slug}`} className="text-sm font-bold leading-tight after:absolute after:inset-0 md:text-base xl:text-lg">
          {product.name}
        </Link>
        <HeroBuy product={product} compact />
      </div>
    </div>
  );
}

function HeroBuy({ product: listed, compact = false }: { product: CardProduct; compact?: boolean }) {
  const common = useTranslations("common");
  const locale = useLocale() as Locale;
  const product = useLiveProduct(listed);
  const add = useCart((s) => s.add);
  const checkout = useTranslations("checkout");
  const inCart = useCart((s) => s.lines.some((l) => l.productId === product.id));
  if (!product.inStock) return <span>{common("outOfStock")}</span>;
  const style = cn("relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold motion-safe:transition-transform hover:-translate-y-0.5 active:scale-95", compact ? "bg-cocoa text-white" : "bg-yellow text-ink");
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1", compact && "flex-col items-start")}>
      {product.cashOnly && <span className="rounded-lg bg-tint-peach px-2 py-1 text-xs font-bold text-ink">{checkout("cashOnlyItem")}</span>}
      <strong className={cn("whitespace-nowrap font-extrabold tracking-tight", compact ? "text-base xl:text-xl" : "text-xl md:text-2xl")}>{formatMoney(product.price, locale)}</strong>
      {inCart ? (
        <Link href="/cart" className={style}><span aria-hidden className="shop-enter">✓</span>{common("viewCart")}</Link>
      ) : (
        <button type="button" data-hero-buy aria-label={`${common("addToCartShort")} · ${product.name}`} onClick={() => add(cartLineOf(product))} className={style}>
          <span aria-hidden className="text-lg">+</span>{common("addToCartShort")}
        </button>
      )}
    </div>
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
        "group/hero relative grid overflow-hidden rounded-3xl md:min-h-[360px] md:grid-cols-2 lg:rounded-[32px]",
        bg,
      )}
    >
      <span className="relative block h-[172px] md:order-last md:h-auto">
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
  const common = { alt: "", fill: true, quality: 88, className: "object-contain", ...(priority ? { fetchPriority: "high" as const, loading: "eager" as const } : {}) };
  const {
    props: { srcSet: phone },
  } = getImageProps({ ...common, src: mobile, sizes: "176px", unoptimized: !isLocal(mobile) });
  const { props } = getImageProps({ ...common, src: desktop, sizes: "330px", unoptimized: !isLocal(desktop) });
  return (
    <picture>
      <source media="(max-width: 767px)" sizes="176px" srcSet={phone ?? mobile} />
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
