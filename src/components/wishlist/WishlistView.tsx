"use client";

import { isAdult } from "@/lib/catalog/adult";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatMoney } from "@/lib/utils";
import { buttonVariants, Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ProductCard } from "@/components/product/ProductCard";
import { Crumbs, HeadLink, Kicker, SectionHead2 } from "@/components/editorial/Editorial";
import { useWishlist } from "@/lib/wishlist/store";
import { useCompare } from "@/lib/compare/store";
import { useCart } from "@/lib/cart/store";
import { useToast } from "@/lib/ui/toast";
import type { CardProduct } from "@/components/product/card-product";

type Filter = "all" | "sale" | "stock";

/*
  Design: the v2 Wishlist board — big title, saved / compared counts, the
  grid, and a link to /compare (the table itself lives on that page).

  Saved products are resolved against a catalogue pool passed in by the page:
  the store holds product ids and the API has no by-ids lookup. A saved
  product outside the pool cannot be rendered; once the catalogue outgrows the
  pool this needs `getProductsByIds` on the backend rather than a bigger pool.

  No "Ulashish" button: the list lives in this browser, so a shared link
  would open the recipient's own (empty) list.

  The heading renders before hydration — only the list depends on
  localStorage, and a page with no h1 until then is an unnamed page.
*/
export function WishlistView({ allProducts, recommended }: { allProducts: CardProduct[]; recommended: CardProduct[] }) {
  const t = useTranslations("wishlist");
  const tf = useTranslations("shop.favorites");
  const ts = useTranslations("shop.v3");
  const tsearch = useTranslations("shop.search");
  const tp = useTranslations("product");
  const locale = useLocale() as Locale;
  const ids = useWishlist((s) => s.items);
  const compared = useCompare((s) => s.items);
  const add = useCart((s) => s.add);
  const notify = useToast((s) => s.notify);
  const [hydrated, setHydrated] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  useEffect(() => setHydrated(true), []);

  const byId = new Map(allProducts.map((p) => [p.id, p]));
  // Most recently saved first: the store appends, so read it backwards.
  const saved = hydrated ? ([...ids].reverse().map((id) => byId.get(id)).filter(Boolean) as CardProduct[]) : [];
  const onSale = saved.filter((p) => p.oldPrice && p.oldPrice > p.price);
  const inStock = saved.filter((p) => p.inStock);
  const shown = filter === "sale" ? onSale : filter === "stock" ? inStock : saved;
  const total = inStock.reduce((sum, p) => sum + p.price, 0);
  const savedIds = new Set(saved.map((p) => p.id));
  const rec = recommended.filter((p) => !savedIds.has(p.id) && p.inStock).slice(0, 6);
  const compareCount = hydrated ? compared.filter((id) => byId.has(id)).length : 0;

  function addAll() {
    for (const p of inStock) {
      // Silent: one confirmation for the whole batch, not one per product.
      add({ productId: p.id, slug: p.slug, name: p.name, image: p.images[0]?.url ?? "", price: p.price, oldPrice: p.oldPrice, saleEndsAt: p.saleEndsAt , ...(isAdult(p) ? { adult: true } : {}) }, 1, { silent: true });
    }
    notify();
  }

  return (
    <div className="wrap flex flex-col gap-6 pb-12 pt-4 lg:gap-8 lg:pb-24 lg:pt-6">
      <Crumbs label={tp("breadcrumbHome")} items={[{ href: "/", label: tp("breadcrumbHome") }, { label: t("title") }]} />

      <div className="grid gap-5 lg:-mt-2 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end lg:gap-10">
        <div className="flex flex-col gap-3 lg:gap-4">
          <h1 className="text-[40px] font-extrabold leading-[44px] tracking-[-0.03em] lg:text-[88px] lg:leading-[88px] lg:tracking-[-0.045em]">{t("title")}</h1>
          <p className="max-w-[620px] text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">
            {tf("deviceTitle")}. {tf("deviceText")}
          </p>
        </div>
        {saved.length > 0 && (
          <dl className="grid grid-cols-2 border-t-2 border-ink pt-4">
            <div className="flex flex-col-reverse gap-0.5 pr-4">
              <dt className="text-sm text-muted">{t("v2.saved")}</dt>
              <dd className="text-[34px] font-extrabold leading-10 lg:text-[40px] lg:leading-[44px]">{saved.length}</dd>
            </div>
            <div className="flex flex-col-reverse gap-0.5 border-l border-line pl-5">
              <dt className="text-sm text-muted">{t("v2.inCompare")}</dt>
              <dd className="text-[34px] font-extrabold leading-10 lg:text-[40px] lg:leading-[44px]">{compareCount}</dd>
            </div>
          </dl>
        )}
      </div>

      {!hydrated ? (
        <div className="min-h-[50vh]" />
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-[24px] bg-tile p-6 lg:rounded-[32px] lg:p-12">
          <p className="text-[22px] font-extrabold leading-7 lg:text-[30px] lg:leading-9">{t("empty")}</p>
          <Link href="/products" className={buttonVariants("primary", "lg")}>
            {t("emptyCta")}
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2.5">
              {inStock.length > 0 && (
                <Button onClick={addAll} size="lg" className="w-full font-bold sm:w-auto">
                  {tf("addAll", { amount: formatMoney(total, locale) })}
                </Button>
              )}
              {compareCount > 0 && (
                <Link href="/compare" className={cn(buttonVariants("light", "lg"), "w-full font-bold sm:w-auto")}>
                  {t("v2.compareCta")}
                </Link>
              )}
            </div>
            <nav aria-label={t("title")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
              <Chip active={filter === "all"} count={saved.length} onClick={() => setFilter("all")}>{tsearch("all")}</Chip>
              {onSale.length > 0 && (
                <Chip active={filter === "sale"} count={onSale.length} onClick={() => setFilter("sale")}>{ts("onSale")}</Chip>
              )}
              <Chip active={filter === "stock"} count={inStock.length} onClick={() => setFilter("stock")}>{ts("inStock")}</Chip>
            </nav>
          </div>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-6 md:grid-cols-3 md:gap-x-4 lg:grid-cols-4 lg:gap-y-8">
            {shown.map((p, i) => (
              <div key={p.id} className="h-full">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </>
      )}

      {compareCount > 0 && (
        <section aria-labelledby="fav-compare" className="flex flex-col gap-4 rounded-[24px] bg-tint-peri p-6 lg:mt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:rounded-[32px] lg:px-10 lg:py-9">
          <div className="flex flex-col gap-2">
            <Kicker tone="peri">{t("v2.compareEyebrow")}</Kicker>
            <h2 id="fav-compare" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-[40px]">
              {t("v2.compareTitle", { count: compareCount })}
            </h2>
            <p className="text-base leading-6 text-ink-2">{t("v2.compareText")}</p>
          </div>
          <Link href="/compare" className={cn(buttonVariants("primary", "lg"), "self-start font-bold lg:self-center")}>
            {t("v2.compareCta")}
          </Link>
        </section>
      )}

      {hydrated && rec.length > 0 && (
        <section aria-labelledby="fav-rec" className="hidden flex-col gap-6 lg:mt-6 lg:flex">
          <SectionHead2 id="fav-rec" title={tf("rec")} aside={<HeadLink href="/products">{t("emptyCta")}</HeadLink>} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(188px,1fr))] gap-x-3 gap-y-6">
            {rec.map((p, i) => (
              <div key={p.id} className="h-full">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
