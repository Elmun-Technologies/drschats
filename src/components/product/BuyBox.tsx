"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import { cn, formatMoney } from "@/lib/utils";
import { DiscountBadge, Price, discountPercent } from "@/components/ui/Price";
import { Button } from "@/components/ui/Button";
import { itemOf, trackViewProduct } from "@/lib/analytics/events";
import type { Expert } from "@/lib/content/experts";
import { ReviewedBy } from "@/components/product/ReviewedBy";
import { OutOfStockNotify } from "@/components/product/OutOfStockNotify";
import { SubscribeToSave } from "@/components/product/SubscribeToSave";
import { takenOnItsOwn } from "@/lib/catalog/sorbent";
import { MAX_QTY, useAddToCart, useBuyNow, usePurchase } from "@/components/product/purchase";
import { brandOf, dailyPriceOf, unitPriceOf } from "@/lib/catalog/product-facts";
import { isOfficialBrand } from "@/lib/content/product-brands";
import { SaleCountdown } from "@/components/marketing/SaleCountdown";
import { DeliveryCutoff } from "@/components/marketing/DeliveryCutoff";
import { useLiveProduct } from "@/lib/shop/useLiveProduct";
import { lowStockLeft, stockCap } from "@/lib/catalog/stock-rules";
import { WishlistButton } from "@/components/product/WishlistButton";
import { useCart } from "@/lib/cart/store";
import { computeTotals } from "@/lib/cart/pricing";
import { usePromotions } from "@/lib/cart/promotions-context";
import { cartLineOf } from "./card-product";
import { buyNowLines } from "@/lib/cart/buy-preview";
import { usePricingRules } from "@/lib/commerce/context";
import { useMiniAppMainButton } from "@/components/telegram/useMiniAppMainButton";
import { haptic } from "@/lib/telegram/mini-app";

/*
  Design: v2 buy column (flat, no card). The two ways to buy, price, quantity
  and the two actions — «Hoziroq sotib olish» first, the cart second — then the free-delivery meter. On a phone the card keeps the price and the choice; the actions move
  to the fixed bar above the tab bar (MobileBuyBar), which adds the same thing.
*/
function useSelectedPrice(product: Product) {
  const subscribed = usePurchase((s) => s.productId === product.id && s.mode === "subscription");
  const { subscriptionFirstPercent } = usePricingRules();
  const price = subscribed ? product.price - Math.round(product.price * subscriptionFirstPercent / 100) : product.price;
  return { price, oldPrice: subscribed && price < product.price ? product.price : product.oldPrice };
}

export function BuyBox({ product: listed, reviewer }: { product: Product; reviewer?: Expert | null }) {
  const product = useLiveProduct(listed);
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const tv = useTranslations("product.v3");
  const tb = useTranslations("product.buyBox");
  const ts = useTranslations("subscription");
  const reset = usePurchase((s) => s.reset);
  const qty = usePurchase((s) => s.qty);
  const setQty = usePurchase((s) => s.setQty);
  const mode = usePurchase((s) => s.mode);
  const addToCart = useAddToCart(product);
  const buyNow = useBuyNow(product);

  const selected = useSelectedPrice(product);
  const discount = discountPercent(selected.price, selected.oldPrice);
  const perUnit = unitPriceOf({ ...product, price: selected.price });
  const perDay = dailyPriceOf({ ...product, price: selected.price });
  // A real, tracked count only (lib/catalog/stock-rules); untracked products never show a number.
  const left = product.inStock ? lowStockLeft(product.stock) : null;
  const maxQty = stockCap(MAX_QTY, product.stock?.qty);

  useEffect(() => reset(product.id), [reset, product.id]);

  useEffect(() => {
    trackViewProduct(itemOf(product));
  }, [product]);

  // In Telegram the native MainButton is the buy action; the phone's fixed
  // bar is hidden there (globals.css) so the two cannot sit on top of each other.
  useMiniAppMainButton({
    text: mode === "subscription" ? ts("addSubscription") : t("addToCart"),
    visible: product.inStock,
    onClick: () => {
      addToCart();
      haptic("success");
    },
  });

  return (
    <div className="flex flex-col gap-4">
      {product.inStock && !takenOnItsOwn(product) && <SubscribeToSave product={product} />}

      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <Price amount={selected.price} oldAmount={selected.oldPrice} locale={locale} size="pdp" layout="inline" className="gap-x-2.5" />
          <DiscountBadge percent={discount} />
          {(perUnit || discount > 0) && (
            <span className="text-sm text-muted">
              {[
                perDay !== null
                  ? t("perDay", { price: formatMoney(Math.round(perDay), locale) })
                  : perUnit && t("perUnit", { price: formatMoney(Math.round(perUnit.amount), locale), unit: t(perUnit.unit === "tablet" ? "unitTablet" : "unitCapsule") }),
                discount > 0 && selected.oldPrice && tv("saving", { amount: formatMoney(selected.oldPrice - selected.price, locale) }),
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
        </div>
        {product.saleEndsAt && <SaleCountdown endsAt={product.saleEndsAt} className="mt-1" />}
      </div>

      {product.inStock && product.cashOnly && (
        <p className="flex items-center gap-2 rounded-xl bg-tint-peach px-4 py-3 text-sm font-semibold text-ink">
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
            <rect x="2" y="5" width="20" height="14" rx="3" />
            <circle cx="12" cy="12" r="3" />
            <path d="M5 12h1m12 0h1" />
          </svg>
          {tv("cashOnlyNote")}
        </p>
      )}
      {product.inStock && <DeliveryCutoff />}

      {product.inStock ? (
        <div id="buybox-cta" className="hidden scroll-mt-40 flex-col gap-2 lg:flex">
          <div className="grid grid-cols-[128px_minmax(0,1fr)_56px] gap-2">
            <div role="group" aria-label={t("quantity")} className="flex h-14 items-center justify-between rounded-input border border-line-strong">
              <button
                type="button"
                onClick={() => setQty(qty - 1)}
                disabled={qty <= 1}
                aria-label={tb("decrease")}
                className="flex h-14 w-11 items-center justify-center text-[22px] font-medium disabled:opacity-40"
              >
                −
              </button>
              <span aria-live="polite" className="text-[17px] font-bold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty(Math.min(maxQty, qty + 1))}
                disabled={qty >= maxQty}
                aria-label={tb("increase")}
                className="flex h-14 w-11 items-center justify-center text-[22px] font-medium disabled:opacity-40"
              >
                +
              </button>
            </div>
            {/* CJM: one clear way to buy for a first visit — the order form; the cart is the second choice. */}
            <Button size="lg" className="h-14 rounded-input px-4" onClick={buyNow}>
              {t("buyNow")}
            </Button>
            <WishlistButton productId={product.id} className="h-14 w-14 rounded-input border border-line-strong" iconClassName="h-5 w-5" />
          </div>
          <Button
            variant="light"
            size="lg"
            className="w-full"
            onClick={() => {
              addToCart();
            }}
          >
            {mode === "subscription" ? ts("addSubscription") : t("addToCart")}
          </Button>
          {qty > 1 && (
            <p className="text-sm text-ink-2">
              {tb("total")}: <span className="font-semibold text-ink">{formatMoney(selected.price * qty, locale)}</span>
            </p>
          )}
        </div>
      ) : (
        <OutOfStockNotify productId={product.id} productName={product.name} />
      )}

      {product.inStock && <FreeShippingMeter product={product} />}

      <span className={cn("flex items-center gap-2 text-[15px] font-medium", !product.inStock && "text-red", left && "font-semibold")}>
        <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d={left ? "m12 3 8 4.5v9L12 21l-8-4.5v-9zM4.5 7.7 12 12l7.5-4.3M12 12v9" : product.inStock ? "M5 12l5 5 9-10" : "M6 6l12 12M18 6L6 18"} />
        </svg>
        {left ? t("stockLeft", { count: left }) : product.inStock ? t("inStock") : t("outOfStock")}
      </span>

      {isOfficialBrand(brandOf(product)?.slug) && (
        <span className="flex items-center gap-2 text-[15px] font-medium">
          <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" />
          </svg>
          {tb("official")}
        </span>
      )}

      {product.inStock && <PriceDropNotify product={product} />}

      {reviewer && <ReviewedBy expert={reviewer} />}

      <MobileBuyBar product={product} />
    </div>
  );
}

/*
  "Narxi tushsa xabar bering": a phone number and the price the customer saw.
  The form is drawn only once opened — no hidden fields in the page.
*/
function PriceDropNotify({ product }: { product: Product }) {
  const t = useTranslations("outOfStock");
  const [open, setOpen] = useState(false);
  // The button that had focus is gone once the form opens; focus goes to the field it opened.
  useEffect(() => {
    if (open) document.getElementById(`notify-${product.id}`)?.focus();
  }, [open, product.id]);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        className="-my-1 flex min-h-11 items-center gap-2 self-start text-[15px] font-semibold text-ink underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 rounded-[8px]"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" />
        </svg>
        {t("priceDrop")}
      </button>
    );
  }
  return (
    <OutOfStockNotify
      productId={product.id}
      productName={product.name}
      kind="price_drop"
      event="price_drop_notify"
      label={t("priceDropNote")}
      successLabel={t("priceDropSuccess")}
    />
  );
}

/*
  Phones: price, a small cart button and «Hoziroq sotib olish» fixed above the tab bar. `data-buy-bar`
  is what makes `--bottom-nav` grow by the bar's height (globals.css), so the
  footer, toasts and the back-to-top button clear it.
*/
function MobileBuyBar({ product: listed }: { product: Product }) {
  const product = useLiveProduct(listed);
  const selected = useSelectedPrice(product);
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const addToCart = useAddToCart(product);
  const buyNow = useBuyNow(product);

  return (
    <div
      data-buy-bar
      className="fixed inset-x-0 bottom-[var(--tab-bar)] z-40 flex h-[var(--buy-bar)] items-center gap-2.5 border-t border-line bg-bg px-4 lg:hidden"
    >
      <Price amount={selected.price} oldAmount={selected.oldPrice} locale={locale} size="bar" className="shrink-0" />
      {product.inStock ? (
        <>
          <button
            type="button"
            onClick={() => addToCart()}
            aria-label={t("addToCart")}
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-input border border-line-strong text-ink"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2M12 12v5M9.5 14.5h5" />
            </svg>
          </button>
          <Button size="lg" className="min-w-0 flex-1 rounded-input" onClick={buyNow}>
            {t("buyNow")}
          </Button>
        </>
      ) : (
        <Button size="lg" className="min-w-0 flex-1 rounded-input" disabled>
          {t("outOfStock")}
        </Button>
      )}
    </div>
  );
}

/** Desktop: price and «Savatga» at the right end of the sticky section tabs (v2). */
export function MiniBuyCard({ product: listed }: { product: Product }) {
  const product = useLiveProduct(listed);
  const selected = useSelectedPrice(product);
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const addToCart = useAddToCart(product);

  return (
    <div className="flex shrink-0 items-center gap-4">
      <span className="text-[17px] font-bold tabular-nums">{formatMoney(selected.price, locale)}</span>
      <Button
        className="h-11 px-[18px]"
        disabled={!product.inStock}
        onClick={() => {
          addToCart();
        }}
      >
        {t("addToCartShort")}
      </Button>
    </div>
  );
}

/*
  «Yana N soʻm — bepul yetkazish»: what is already in the cart plus what this
  button would add, against the same threshold the cart prices with. The cart
  lives in the browser, so the bar reads it only after mount (the server HTML
  and the first client render stay identical).
*/
function FreeShippingMeter({ product }: { product: Product }) {
  const qty = usePurchase((s) => s.qty);
  const mode = usePurchase((s) => s.mode);
  const intervalDays = usePurchase((s) => s.intervalDays);
  const locale = useLocale() as Locale;
  const tv = useTranslations("product.v3");
  const lines = useCart((s) => s.lines);
  const promotions = usePromotions();
  const rules = usePricingRules();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const preview = buyNowLines(mounted ? lines : [], {
    ...cartLineOf(product),
    quantity: qty,
    subscription: mode === "subscription" ? { intervalDays } : undefined,
  });
  const totals = computeTotals(preview, promotions, { rules });
  const threshold = totals.freeShippingThreshold;
  if (threshold <= 0) return null;
  const left = totals.freeShippingRemaining;
  const reached = threshold - left;

  return (
    <div aria-live="polite" className="flex flex-col gap-2 rounded-input bg-tile px-4 py-3">
      <p className="text-sm text-ink-2">
        {left > 0
          ? tv.rich("freeLeft", { amount: formatMoney(left, locale), b: (chunks) => <b className="font-bold text-ink">{chunks}</b> })
          : tv("freeReached")}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-line-strong">
        <div className="h-full rounded-full bg-ink motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${Math.min(100, (reached / threshold) * 100)}%` }} />
      </div>
    </div>
  );
}
