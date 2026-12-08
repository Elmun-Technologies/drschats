"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import { useCart } from "@/lib/cart/store";
import { cartLineId, lineQtyCap } from "@/lib/cart/pricing";
import { brandOf, cutoutOf, unitPriceOf } from "@/lib/catalog/product-facts";
import { useLiveProduct } from "@/lib/shop/useLiveProduct";
import { WishlistButton } from "@/components/product/WishlistButton";
import { Price } from "@/components/ui/Price";
import { cn, formatMoney } from "@/lib/utils";

/*
  The first product of a care section, drawn large on the page's tint
  (design v2: CareMom / CareBaby "feat" card). Same cart line as ProductCard:
  plain add, then a quantity stepper.
*/
export function CareFeature({ product: listed, note, tint }: { product: Product; note?: string; tint: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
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
  const brand = brandOf(product);
  const perUnit = unitPriceOf(product);
  const inCart = mounted && qty > 0;
  const maxQty = lineQtyCap({ stockQty: product.stock?.qty });

  function handleAdd() {
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0]?.url ?? "",
      price: product.price,
      oldPrice: product.oldPrice,
      saleEndsAt: product.saleEndsAt,
      stockQty: product.stock?.qty,
    });
  }

  return (
    <article data-slug={product.slug} className={cn("relative flex h-full flex-col gap-4 rounded-[24px] p-5 lg:rounded-[28px] lg:p-8", tint)}>
      <WishlistButton productId={product.id} className="absolute right-4 top-4 h-10 w-10 bg-bg lg:right-6 lg:top-6" />
      <Link href={href} tabIndex={-1} aria-label={product.name} className="relative block h-[220px] lg:h-auto lg:min-h-[280px] lg:flex-1">
        {image && (
          <Image
            src={image}
            alt={product.images[0]?.alt ?? product.name}
            fill
            sizes="(max-width: 1023px) 90vw, 440px"
            className="object-contain"
          />
        )}
      </Link>
      <div className="flex flex-col gap-1.5">
        {brand && <span className="text-[13px] font-semibold text-ink-2">{brand.name}</span>}
        <Link href={href} className="text-[22px] font-bold leading-7 hover:underline lg:text-[26px] lg:leading-8">
          {product.name}
        </Link>
        {note && <p className="text-[15px] leading-[22px] text-ink-2">{note}</p>}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <Price amount={product.price} oldAmount={product.oldPrice} locale={locale} layout="inline" />
          {perUnit && (
            <span className="text-[13px] text-ink-2">
              {t("perUnit", {
                price: formatMoney(perUnit.amount, locale),
                unit: t(perUnit.unit === "tablet" ? "unitTablet" : "unitCapsule"),
              })}
            </span>
          )}
        </div>
        {inCart ? (
          <div className="flex h-12 items-center rounded-sm bg-ink text-white">
            <button
              type="button"
              onClick={() => setQuantity(lineId, qty - 1)}
              aria-label={tco("decreaseFor", { name: product.name })}
              className="flex h-12 w-12 items-center justify-center text-xl"
            >
              −
            </button>
            <span className="px-1 text-[15px] font-semibold" aria-live="polite">
              {t("inCartQty", { count: qty })}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(lineId, qty + 1)}
              disabled={qty >= maxQty}
              aria-label={tco("increaseFor", { name: product.name })}
              className="flex h-12 w-12 items-center justify-center text-xl disabled:opacity-40"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.inStock}
            className="h-12 rounded-sm bg-ink px-6 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {product.inStock ? t("addToCartShort") : t("outOfStock")}
          </button>
        )}
      </div>
    </article>
  );
}
