import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { railProduct } from "@/components/product/card-product";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { SupportButton } from "@/components/product/SupportButton";
import { getAllProducts } from "@/lib/shop/all-products";
import { upsellPool } from "@/lib/upsell/pool";
import { PROMO_CODES_ENABLED, firstOrderOffer } from "@/lib/promo/offer";
import { getCartCampaign } from "@/lib/promo/campaign-store";
import { publicLoyalty } from "@/lib/loyalty/settings";
import { checkoutProviders } from "@/lib/payments/octo-test";
import { productIdsWithoutFiscalCodes } from "@/lib/payments/store";
import { ORDERS_IN_DB } from "@/lib/shopflow";
import { firstParam } from "@/lib/search-params";

// Rendered per request: the promo field and the first-order offer depend on the
// database, which the build (Fly builds without one) cannot see. A prerendered
// cart hid the promo field for the first minutes after every deploy.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "cart" });
  return { ...buildPageMetadata({ locale, path: "/cart", title: t("title"), description: t("title") }), robots: { index: false } };
}

/*
  Design: CartV3 — the cart and the order form on one page. /checkout
  redirects here, so older links and the drawer's button keep working.
*/
export default async function CartPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ buy?: string | string[] }>;
}) {
  const { locale } = await params;
  // «Hoziroq sotib olish» on a product page lands here with ?buy=now: the short form.
  const express = firstParam((await searchParams).buy) === "now";
  setRequestLocale(locale);

  // The pool the modal and the order action use, so every offer shown is one the server accepts.
  const [recommended, catalogue, firstOrder, loyalty, onlineProviders, noFiscalIds, campaign] = await Promise.all([
    upsellPool(locale),
    getAllProducts({ locale, adult: "include" }),
    firstOrderOffer(),
    publicLoyalty(),
    checkoutProviders(),
    // Card payment needs a fiscal receipt; products without codes can only be paid in cash (see payments/store.ts).
    ORDERS_IN_DB ? productIdsWithoutFiscalCodes().catch(() => null) : Promise.resolve([] as string[]),
    getCartCampaign(locale),
  ]);
  // Today's prices, so a cart kept for weeks shows what the order will cost.
  const prices = Object.fromEntries(
    catalogue.items.map((p) => [p.id, { price: p.price, oldPrice: p.oldPrice, saleEndsAt: p.saleEndsAt, inStock: p.inStock, stockQty: p.stock?.qty }]),
  );

  return (
    <div className="wrap pb-9 pt-1 lg:pb-[72px] lg:pt-5">
      <CheckoutForm recommended={recommended.map(railProduct)} prices={prices} promoCodes={PROMO_CODES_ENABLED} campaign={campaign} firstOrder={firstOrder} loyalty={loyalty} onlineProviders={noFiscalIds ? onlineProviders : []} noFiscalIds={noFiscalIds ?? []} express={express} />
      <SupportButton />
    </div>
  );
}
