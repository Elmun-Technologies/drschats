import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { BRAND } from "@/lib/brand";
import { cn, formatNumber } from "@/lib/utils";
import Image from "next/image";
import { getCommerceSettings } from "@/lib/commerce/server";
import { firstParam } from "@/lib/search-params";
import { SITE_URL } from "@/lib/config/site";
import { readReceipt } from "@/lib/loyalty/receipt";
import { getLoyaltyRules } from "@/lib/loyalty/settings";
import { referralRewardKind } from "@/lib/loyalty/model";
import { referralLink } from "@/lib/referral/rules";
import { displayOrderNumber } from "@/lib/orders/number";
import { verifyOrderTrackToken } from "@/lib/messaging/tokens";
import { ShareCode } from "@/components/checkout/ShareCode";
import { OrderSummary } from "@/components/checkout/OrderSummary";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checkout.success" });
  // The layout's template adds "— govita".
  return { title: t("title"), robots: { index: false } };
}

/*
  Design: OrderSuccessV3 / OrderSuccessMobileV3.

  The server knows the order number and nothing else — the cart is cleared
  before the redirect — so it shows what it can stand behind; the items and
  total come from the tab's own summary (OrderSummary). The design's
  "Payme · toʻlandi" card and a first step saying the payment went through
  are left out: a cash-on-delivery order has not been paid, and an online
  one is confirmed by the provider, not by this page.
*/
export default async function SuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ order?: string | string[]; k?: string | string[]; m?: string | string[]; t?: string | string[] }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const order = firstParam(query.order);
  // Points and the referral code come only from a receipt the order action signed (lib/loyalty/receipt.ts).
  const receipt = readReceipt(firstParam(query.k), order ?? null);
  const rules = receipt ? await getLoyaltyRules() : null;
  const tl = await getTranslations("checkout.success.loyalty");
  setRequestLocale(locale);
  const t = await getTranslations("checkout.success");
  const tv = await getTranslations("cart.v3");
  const tc = await getTranslations("contact");
  const pickup = firstParam(query.m) === "pickup";
  // Only a token signed for this very order: the number alone in the URL proves nothing.
  const trackToken = firstParam(query.t);
  const trackable = Boolean(order && trackToken && verifyOrderTrackToken(trackToken) === order);
  const tt = await getTranslations("track");

  const orderLabel = displayOrderNumber(order);
  const hours = (await getCommerceSettings()).delivery.tashkentHours;
  const steps = [
    { title: tv("step1Title"), text: tv("step1") },
    { title: tv("step2Title"), text: tv("step2") },
    pickup ? { title: tv("step3PickupTitle"), text: tv("step3Pickup") } : { title: tv("step3Title"), text: tv("step3") },
    { title: tv("step4Title"), text: tv("step4") },
  ];

  return (
    <div className="wrap flex flex-col gap-8 pb-9 pt-3 lg:gap-14 lg:pb-[72px] lg:pt-6">
      <section className="grid overflow-hidden rounded-[24px] bg-tint-blue lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:rounded-[32px]">
        <div className="flex flex-col gap-4 p-5 lg:gap-5 lg:p-[52px]">
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-ink text-white lg:h-[72px] lg:w-[72px]">
            <svg viewBox="0 0 24 24" aria-hidden className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12l5 5 9-10" />
            </svg>
            <span aria-hidden className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-tint-blue bg-yellow" />
          </span>
          <h1 className="text-[32px] font-extrabold leading-9 tracking-[-0.03em] lg:text-[52px] lg:leading-[56px] lg:tracking-[-0.04em]">{t("title")}</h1>
          <p className="max-w-[520px] text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">{t("subtitle", { hours: tc("workHours") })}</p>
          {orderLabel && (
            <span className="flex flex-col gap-0.5 self-start rounded-[16px] bg-bg px-4 py-3 lg:px-5">
              <span className="text-[13px] text-muted">{t("orderId")}</span>
              <span className="text-xl font-extrabold tabular-nums lg:text-[22px]">№ {orderLabel}</span>
            </span>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-2.5">
            {trackable && (
              <Link href={`/track/${trackToken}`} className="flex h-[52px] items-center justify-center rounded-sm bg-ink px-6 text-base font-bold text-white hover:bg-black lg:h-14">
                {tt("cta")}
              </Link>
            )}
            <Link
              href="/products"
              className={cn(
                "flex h-[52px] items-center justify-center rounded-sm px-6 text-base font-bold lg:h-14",
                trackable ? "bg-bg text-ink hover:bg-tile" : "bg-ink text-white hover:bg-black",
              )}
            >
              {t("continueShopping")}
            </Link>
          </div>
        </div>
        <div className="relative hidden min-h-[420px] lg:block">
          <Image src="/images/bank/courier-parcel-doorway.webp" alt="" fill priority sizes="560px" className="object-cover" />
          {!pickup && (
            <span className="absolute inset-x-6 bottom-6 flex items-center gap-3 rounded-[18px] bg-bg p-4 text-[15px] font-bold">
              <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-tile">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z" /></svg>
              </span>
              {tv("courierNote", { hours })}
            </span>
          )}
        </div>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-8 lg:gap-12">
          <section aria-labelledby="next-steps" className="flex flex-col gap-4 lg:gap-6">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted lg:text-[13px]">{tv("nextSteps")}</span>
              <h2 id="next-steps" className="text-[24px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]">{tv("whereTitle")}</h2>
            </div>
            <ol className="grid gap-5 border-t-2 border-ink pt-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-3.5 lg:flex-col lg:gap-3">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-bold",
                      i === 0 ? "bg-ink text-white" : i === 1 ? "bg-tint-blue text-pantone-blue" : "bg-tile text-ink-2",
                    )}
                  >
                    {i === 0 ? (
                      <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="flex flex-col gap-1">
                    {i === 0 && <span className="self-start rounded-pill bg-yellow px-2 py-0.5 text-xs font-extrabold">{tv("now")}</span>}
                    <span className="text-[17px] font-bold leading-6 lg:text-lg">{s.title}</span>
                    <span className="text-sm leading-5 text-ink-2">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {receipt && rules && (receipt.e > 0 || receipt.s > 0) && (
            <section aria-labelledby="order-points" className="flex flex-col gap-1.5 rounded-[24px] bg-tint-peach p-5 lg:p-8">
              <h2 id="order-points" className="text-[19px] font-bold lg:text-2xl">{tl("pointsTitle")}</h2>
              {receipt.s > 0 && <p className="text-base leading-6 text-ink-2">{tl("spent", { points: formatNumber(receipt.s) })}</p>}
              {receipt.e > 0 && <p className="text-base font-semibold leading-6">{tl("earn", { points: formatNumber(receipt.e) })}</p>}
            </section>
          )}

          {receipt?.r && rules?.referral.enabled && (
            <section aria-labelledby="order-share" className="flex flex-col gap-3 rounded-[24px] bg-tint-peri p-5 lg:gap-4 lg:p-8">
              <div className="flex flex-col gap-1.5">
                <h2 id="order-share" className="text-[19px] font-bold lg:text-2xl">{tl("shareTitle")}</h2>
                <p className="text-base leading-6 text-ink-2">
                  {tl("shareText", { code: receipt.r, percent: rules.referral.friendPercent })}{" "}
                  {referralRewardKind(rules) === "points"
                    ? tl("rewardPoints", { points: formatNumber(rules.referral.rewardPoints) })
                    : tl("rewardPromo", { percent: rules.referral.rewardPercent })}
                </p>
              </div>
              <ShareCode
                code={receipt.r}
                link={referralLink(SITE_URL, locale, receipt.r)}
                message={tl("shareMessage", { percent: rules.referral.friendPercent, code: receipt.r, link: referralLink(SITE_URL, locale, receipt.r) })}
              />
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-3">
          {order && <OrderSummary order={order} />}
          <div className="flex flex-col gap-1 rounded-[24px] bg-dark-panel p-5 text-white lg:p-6">
            <span className="text-sm text-on-dark-2">{tv("operator")}</span>
            <a href={`tel:${BRAND.contact.phoneHref}`} className="text-2xl font-extrabold hover:underline">{BRAND.contact.phone}</a>
            <span className="text-sm text-on-dark-2">{tc("workHours")}</span>
            <a
              href={BRAND.social.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-12 items-center justify-center gap-2 rounded-sm bg-bg text-[15px] font-bold text-ink hover:bg-tile"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 4L3 11l6 2 2 6 3-4 5 4zM9 13l12-9" />
              </svg>
              {tv("telegram")}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
