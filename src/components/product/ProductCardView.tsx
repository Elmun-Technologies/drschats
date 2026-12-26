"use client";

import { isCardPhoto, isPortraitPhoto } from "./portrait";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { Reveal } from "@/components/animation/Reveal";
import type { Locale } from "@/lib/i18n/routing";
import { cartLineOf, type CardProduct } from "./card-product";
import { cn, formatMoney } from "@/lib/utils";
import { DiscountBadge, Price, discountPercent } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { useCart } from "@/lib/cart/store";
import { useCommerce } from "@/lib/commerce/context";
import { cartLineId, lineQtyCap } from "@/lib/cart/pricing";
import { lowStockLeft } from "@/lib/catalog/stock-rules";
import { WishlistButton } from "@/components/product/WishlistButton";
import { brandOf, cutoutOf, unitPriceOf } from "@/lib/catalog/product-facts";
import { subscriptionPricing } from "@/lib/subscription/plans";
import { isFormula } from "@/lib/catalog/formula";
import { takenOnItsOwn } from "@/lib/catalog/sorbent";
import { SaleCountdownChip } from "@/components/marketing/SaleCountdown";
import { useLiveProduct } from "@/lib/shop/useLiveProduct";

/*
  The catalogue card (design v2 `.pc`).

  Tile-grey image block with the pack shot contained, heart top-right, "Xit" and
  "−N%" pills top-left; brand, a two-line name, price with the per-unit price,
  the real subscription price, and a cocoa "Savatga" (no black on product cards) — which turns into a
  quantity stepper once the product is in the cart.

  "Xit" shows only when the catalogue itself says bestseller; the design's
  sample data is not a source of claims.
*/
const HIT_BADGES = new Set(["Bestseller", "Хит продаж", "Xit", "Хит"]);

export function ProductCardView({
  product: listed,
  index = 0,
  onCard = false,
  priority = false,
}: {
  product: CardProduct;
  index?: number;
  /** The first row of a listing: its picture is the page's largest paint, so it loads eagerly. */
  priority?: boolean;
  /** White card with its own padding, for rails set on a dark panel. */
  onCard?: boolean;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const subscription = useCommerce().subscription;
  // Stepper labels name the product: a grid of 24 identical "Increase" buttons tells a screen reader nothing.
  const tco = useTranslations("checkout");
  const product = useLiveProduct(listed);
  const add = useCart((s) => s.add);
  const setQuantity = useCart((s) => s.setQuantity);
  const lineId = cartLineId(product.id);
  const qty = useCart((s) => s.lines.find((l) => l.lineId === lineId)?.quantity ?? 0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const href = `/product/${product.slug}`;
  const image = cutoutOf(product) ?? product.images[0]?.url;
  const portrait = isPortraitPhoto(image);
  const poster = portrait && !isCardPhoto(image);
  const discount = discountPercent(product.price, product.oldPrice);
  const hit = product.badges?.some((b) => HIT_BADGES.has(b));
  const perUnit = unitPriceOf(product);
  const brand = brandOf(product);
  const inCart = mounted && qty > 0;
  const left = product.inStock ? lowStockLeft(product.stock) : null;
  const maxQty = lineQtyCap({ stockQty: product.stock?.qty });

  function handleAdd() {
    add(cartLineOf(product));
  }

  return (
    <Reveal
      as="article"
      data-slug={product.slug}
      index={index % 4}
      className={cn(
        "group flex h-full flex-col gap-1.5 text-cocoa lg:gap-2",
        onCard && "rounded-[20px] bg-bg px-2.5 pb-3.5 pt-2.5",
      )}
    >
      <div className="relative">
        {/* One tab stop per card: the name link below goes to the same page. */}
        <Link
          href={href}
          tabIndex={-1}
          aria-label={product.name}
          className={cn(
            "relative block overflow-hidden rounded-[16px] md:rounded-[20px]",
            portrait ? "aspect-[3/4]" : "aspect-square bg-tile md:aspect-[6/5]",
          )}
        >
          {image ? (
            <Image
              src={image}
              alt={product.images[0]?.alt ?? product.name}
              fill
              priority={priority}
              quality={88}
              sizes="(max-width: 640px) 50vw, (max-width: 1023px) 33vw, 310px"
              className={poster ? "object-contain" : portrait ? "object-cover motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-[1.03]" : "object-contain p-[10%] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-[1.03]"}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center p-4 text-center text-[13px] text-muted">
              {product.name}
            </span>
          )}
        </Link>

        <div className={poster ? "relative" : undefined}>
          {poster && (
            <span className="flex min-h-11 items-center pl-0.5 pr-11 text-[13px] font-semibold text-muted">{brand?.name}</span>
          )}
          <WishlistButton
            productId={product.id}
            tone="cocoa"
            className={poster ? "absolute -right-1 top-0 h-11 w-11" : "absolute right-2 top-2 h-11 w-11 bg-bg md:right-2.5 md:top-2.5"}
          />

        </div>
        {(discount > 0 || hit || !product.inStock) && (
          <div
            className={cn(
              "flex flex-wrap gap-1",
              // A card photo has its headline on top (formula: its age at the bottom), so the badges take the other end.
              !poster && "pointer-events-none absolute left-2 pr-14 md:left-3",
              !poster && (portrait && !isFormula(product) ? "bottom-2 md:bottom-3" : "top-2 md:top-3"),
            )}
          >
            {hit && <Badge tone="hit" className="h-6 px-2.5 text-xs font-extrabold">{t("hit")}</Badge>}
            <DiscountBadge percent={discount} />
            {!product.inStock && <Badge className="h-6 px-[9px]">{t("outOfStock")}</Badge>}
          </div>
        )}
      </div>

      {!poster && brand && <span className="mt-1 px-0.5 text-[13px] font-semibold text-muted">{brand.name}</span>}
      <Link
        href={href}
        className={cn(
          "line-clamp-2 min-h-10 px-0.5 text-[15px] font-semibold leading-5 hover:underline md:min-h-[42px] md:text-base md:leading-[21px]",
          !brand && "mt-1",
        )}
      >
        {product.name}
      </Link>
      <div className="flex flex-col gap-0.5 px-0.5 pt-1 md:flex-row md:flex-wrap md:items-baseline md:gap-x-1.5">
        <Price amount={product.price} oldAmount={product.oldPrice} locale={locale} layout="inline" className="[&>span:first-child]:text-cocoa" />
        {perUnit && (
          <span className="text-caption text-muted">
            <span aria-hidden className="max-md:hidden">· </span>
            {t("perUnit", {
              price: formatMoney(perUnit.amount, locale),
              unit: t(perUnit.unit === "tablet" ? "unitTablet" : "unitCapsule"),
            })}
          </span>
        )}
      </div>
      {/* A real sale end or a real low stock count wins the chip slot; otherwise the subscription price. */}
      {product.saleEndsAt ? (
        <span className="flex items-center px-0.5">
          <SaleCountdownChip endsAt={product.saleEndsAt} />
        </span>
      ) : left ? (
        <span className="inline-flex items-center gap-1.5 self-start rounded-[9px] bg-tile px-2.5 py-1.5 text-caption font-semibold">
          {t("stockLeft", { count: left })}
        </span>
      ) : product.inStock && !takenOnItsOwn(product) ? (
        <span className="inline-flex items-center gap-1.5 self-start rounded-[9px] bg-tile px-2 py-1 text-xs text-cocoa md:px-2.5 md:py-1.5 md:text-[13px]">
          <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5 shrink-0 max-md:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4" />
          </svg>
          {t("onSubscription", { price: formatMoney(subscriptionPricing(product.price, subscription).firstPrice, locale) })}
        </span>
      ) : null}

      {product.cashOnly && product.inStock && (
        <span className="self-start rounded-lg bg-tint-peach px-2 py-1 text-xs font-semibold text-cocoa">{tco("cashOnlyItem")}</span>
      )}
      <div className="mt-auto pt-1.5">
        {inCart ? (
          <div className="flex h-12 items-center justify-between rounded-sm border-2 border-cocoa">
            <button
              type="button"
              onClick={() => setQuantity(lineId, qty - 1)}
              aria-label={tco("decreaseFor", { name: product.name })}
              className="flex h-11 w-11 items-center justify-center"
            >
              <span aria-hidden className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-tile text-xl md:h-[38px] md:w-[38px]">−</span>
            </button>
            <span className="text-[15px] font-extrabold md:text-base" aria-live="polite">
              {t("inCartQty", { count: qty })}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(lineId, qty + 1)}
              disabled={qty >= maxQty}
              aria-label={tco("increaseFor", { name: product.name })}
              className="flex h-11 w-11 items-center justify-center disabled:opacity-40"
            >
              <span aria-hidden className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-tile text-xl md:h-[38px] md:w-[38px]">+</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.inStock}
            aria-label={product.inStock ? `${t("addToCartShort")} · ${product.name}` : undefined}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cocoa text-[15px] font-bold text-white hover:bg-cocoa-hover motion-safe:transition motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-tile disabled:text-muted"
          >
            {product.inStock && (
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 8h14l1.5 12H3.5L5 8Zm4 0V6a3 3 0 0 1 6 0v2M9 14h6m-3-3v6" />
              </svg>
            )}
            {product.inStock ? t("addToCartShort") : t("outOfStock")}
          </button>
        )}
      </div>
    </Reveal>
  );
}
