"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import { useCart } from "@/lib/cart/store";
import { cartLineId, lineQtyCap } from "@/lib/cart/pricing";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { cartLineOf, type CardProduct } from "@/components/product/card-product";
import { cn, formatMoney } from "@/lib/utils";
import { COUPLES_TONES, type CouplesTone } from "./tones";

export interface ShelfItem {
  product: CardProduct;
  tone: CouplesTone;
  /** The variant word printed on the pack ("Aloe Vera"), drawn in neon until a real photo is uploaded. */
  short: string;
  /** Pack size from the product ("100 ml"). */
  size?: string;
  mood?: string;
  line?: string;
}

export interface ShelfText {
  moodTitle: string;
  moodAll: string;
  more: string;
  bundleTitle: string;
  bundleText: string;
  bundleAdd: string;
  bundleDone: string;
}

/*
  The /couples shelf on the night ground. A mood picker on top: the chosen gel
  glows in its colour, the others step back, and the glow behind the shelf
  takes the same colour. "Savatga" is the same cart line as every other card
  (18+ flag, pricing, tracking: one path); "all four" is the sum of the real
  prices, no invented bundle discount. Until the admin uploads a packshot the
  card shows the variant name as neon type, not a drawn pack.
*/
export function CouplesShelf({ items, text }: { items: ShelfItem[]; text: ShelfText }) {
  const locale = useLocale() as Locale;
  const add = useCart((s) => s.add);
  const lines = useCart((s) => s.lines);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => setMounted(true), []);

  const buyable = items.filter((i) => i.product.inStock);
  const missing = buyable.filter((i) => !lines.some((l) => l.lineId === cartLineId(i.product.id)));
  const total = buyable.reduce((sum, i) => sum + i.product.price, 0);
  const allIn = mounted && buyable.length > 0 && missing.length === 0;
  const activeItem = items.find((i) => i.product.id === active);
  const glow = COUPLES_TONES[activeItem?.tone ?? "magenta"].glow;
  const moods = items.filter((i) => i.mood);

  return (
    <div className="relative flex flex-col gap-5 lg:gap-7">
      <span aria-hidden className="couples-orb -top-10 left-1/4 h-64 w-64 lg:h-[420px] lg:w-[520px]" style={{ backgroundColor: glow }} />

      {moods.length > 1 && (
        <div className="relative flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
          <p className="text-[15px] font-semibold text-white/75 lg:text-base">{text.moodTitle}</p>
          <div role="group" aria-label={text.moodTitle} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            <MoodChip label={text.moodAll} pressed={active === null} onClick={() => setActive(null)} />
            {moods.map((i) => (
              <MoodChip
                key={i.product.id}
                label={i.mood!}
                tone={i.tone}
                pressed={active === i.product.id}
                onClick={() => setActive(active === i.product.id ? null : i.product.id)}
              />
            ))}
          </div>
        </div>
      )}

      <ul className="relative grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        {items.map((item) => (
          <li
            key={item.product.id}
            className={cn("h-full transition-opacity duration-300", active && active !== item.product.id && "opacity-45")}
          >
            <ShelfCard item={item} locale={locale} mounted={mounted} more={text.more} lit={active === item.product.id} />
          </li>
        ))}
      </ul>

      {buyable.length > 1 && (
        <div className="relative flex flex-col gap-4 rounded-[22px] border border-neon-magenta/50 bg-night-2 p-5 lg:flex-row lg:items-center lg:gap-8 lg:px-8 lg:py-6">
          <div aria-hidden className="flex -space-x-2">
            {buyable.map((i) => (
              <span key={i.product.id} className={cn("h-9 w-9 rounded-full border-2 border-night-2", COUPLES_TONES[i.tone].bg)} />
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-[19px] font-extrabold leading-6 lg:text-[22px] lg:leading-7">{text.bundleTitle}</p>
            <p className="text-[15px] leading-[22px] text-white/70">{text.bundleText.replace("{total}", formatMoney(total, locale))}</p>
          </div>
          {allIn ? (
            <Link href="/cart" className="inline-flex h-12 items-center justify-center rounded-sm bg-white px-6 text-base font-bold text-ink hover:bg-white/90 lg:ml-auto">
              {text.bundleDone} →
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => missing.forEach((i) => add(cartLineOf(i.product)))}
              className="inline-flex h-12 items-center justify-center rounded-sm bg-neon-magenta px-6 text-base font-bold text-night transition-colors hover:bg-white lg:ml-auto"
            >
              {text.bundleAdd}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function MoodChip({ label, tone, pressed, onClick }: { label: string; tone?: CouplesTone; pressed: boolean; onClick: () => void }) {
  const t = tone ? COUPLES_TONES[tone] : null;
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-bold transition-colors",
        pressed ? "border-white bg-white text-night" : "border-white/25 text-white hover:border-white/60",
      )}
    >
      {t && <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", t.bg)} />}
      {label}
    </button>
  );
}

function ShelfCard({ item, locale, mounted, more, lit }: { item: ShelfItem; locale: Locale; mounted: boolean; more: string; lit: boolean }) {
  const t = useTranslations("common");
  const tco = useTranslations("checkout");
  const { product, short, size, mood, line } = item;
  const tone = COUPLES_TONES[item.tone];
  const add = useCart((s) => s.add);
  const setQuantity = useCart((s) => s.setQuantity);
  const lineId = cartLineId(product.id);
  const qty = useCart((s) => s.lines.find((l) => l.lineId === lineId)?.quantity ?? 0);
  const maxQty = lineQtyCap({ stockQty: product.stock?.qty });
  const image = cutoutOf(product) ?? product.images[0]?.url;
  const href = `/product/${product.slug}`;

  return (
    <article
      id={`v-${product.slug}`}
      style={{ "--glow": tone.glow } as CSSProperties}
      className={cn(
        "group flex h-full scroll-mt-[calc(var(--header-sticky)+16px)] flex-col gap-2 rounded-[22px] border border-white/10 bg-night-2 p-2 transition-[box-shadow,transform] duration-300 hover:couples-glow lg:gap-3 lg:rounded-[26px] lg:p-3",
        lit && "couples-glow lg:-translate-y-1.5",
      )}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-label={product.name}
        className={cn("relative block aspect-[4/5] overflow-hidden rounded-[16px] lg:rounded-[20px]", image ? "bg-white" : "bg-night")}
      >
        {/* Dolphi's own pack shots: a white studio card with the tube's colour behind it. */}
        {!image && (
          <span aria-hidden className={cn("absolute left-1/2 top-[38%] h-[46%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[38px]", tone.bg)} />
        )}
        {image ? (
          <Image
            src={image}
            alt={product.images[0]?.alt ?? product.name}
            fill
            sizes="(max-width: 1023px) 50vw, 300px"
            className="object-contain transition-transform duration-500 group-hover:scale-[1.06]"
          />
        ) : (
          <span aria-hidden className="absolute inset-0 flex flex-col justify-between p-3.5 lg:p-5">
            <span className="text-[13px] font-bold uppercase tracking-[0.18em] text-white/70 max-lg:invisible">Dolphi</span>
            <span
              className={cn(
                "couples-neon relative break-words text-[28px] font-extrabold leading-[30px] tracking-[-0.03em] transition-transform duration-300 group-hover:-translate-y-1 lg:text-[42px] lg:leading-[44px]",
                tone.text,
              )}
            >
              {short}
            </span>
            <span className="relative text-[13px] font-semibold text-white/75 lg:text-sm">{size}</span>
          </span>
        )}
        {mood && (
          <span
            className={cn(
              "absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold text-white backdrop-blur lg:right-3.5 lg:top-3.5 lg:text-[13px]",
              image ? "bg-night/85" : "bg-white/10",
            )}
          >
            <span aria-hidden className={cn("h-2 w-2 rounded-full", tone.bg)} />
            {mood}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 px-1 lg:gap-2 lg:px-1.5">
        <Link href={href} className="line-clamp-3 text-[15px] font-bold leading-5 hover:underline lg:line-clamp-2 lg:text-[17px] lg:leading-[23px]">
          {product.name}
        </Link>
        {line && <p className="text-[13px] leading-[19px] text-white/70 max-lg:line-clamp-3 lg:text-sm lg:leading-5">{line}</p>}
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-1">
          <span className="text-[18px] font-extrabold lg:text-[20px]">{formatMoney(product.price, locale)}</span>
          <Link href={href} className="hidden min-h-6 items-center text-sm font-semibold text-white/75 underline-offset-4 hover:text-white hover:underline lg:inline-flex">
            {more}
          </Link>
        </div>
        {mounted && qty > 0 ? (
          <div className="flex h-12 items-center justify-between rounded-sm border-2 border-white">
            <button
              type="button"
              onClick={() => setQuantity(lineId, qty - 1)}
              aria-label={tco("decreaseFor", { name: product.name })}
              className="flex h-11 w-11 items-center justify-center"
            >
              <span aria-hidden className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-white/10 text-xl">−</span>
            </button>
            <span className="text-[15px] font-extrabold" aria-live="polite">
              {t("inCartQty", { count: qty })}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(lineId, qty + 1)}
              disabled={qty >= maxQty}
              aria-label={tco("increaseFor", { name: product.name })}
              className="flex h-11 w-11 items-center justify-center disabled:opacity-40"
            >
              <span aria-hidden className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-white/10 text-xl">+</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => add(cartLineOf(product))}
            disabled={!product.inStock}
            className="flex h-12 w-full items-center justify-center rounded-sm bg-white text-[15px] font-bold text-night transition-colors hover:bg-white/85 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/60"
          >
            {product.inStock ? t("addToCartShort") : t("outOfStock")}
          </button>
        )}
      </div>
    </article>
  );
}
