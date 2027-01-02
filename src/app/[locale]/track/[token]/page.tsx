import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { verifyOrderTrackToken } from "@/lib/messaging/tokens";
import { trackedLoyalty, trackedOrder } from "@/lib/orders/track";
import { selfCancelVerdict } from "@/lib/orders/cancel-rules";
import { CancelOrder } from "@/components/track/CancelOrder";
import { RememberOrder, ReorderButton, type ReorderLine } from "@/components/track/ReorderButton";
import { ShareCode } from "@/components/checkout/ShareCode";
import { referralLink } from "@/lib/referral/rules";
import { referralRewardKind } from "@/lib/loyalty/model";
import { SITE_URL } from "@/lib/config/site";
import { ORDER_STEPS, orderStepIndex } from "@/lib/account/orders";
import { shopflow } from "@/lib/shopflow";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { BRAND } from "@/lib/brand";
import { buttonVariants } from "@/components/ui/Button";
import { cn, formatDate, formatMoney, formatNumber } from "@/lib/utils";
import { ONLINE_PROVIDER_LABELS, isOnlineProviderId } from "@/lib/config/payments";
import { paymentUrl } from "@/lib/payments/links";
import { shipmentOf } from "@/lib/shipping/bts/server";
import { yandexDeliveryOf } from "@/lib/shipping/yandex/server";
import { CarrierMark } from "@/components/ui/CarrierMark";
import { Kicker } from "@/components/editorial/Editorial";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "track" });
  // A personal page reached by a signed link: never indexed, never passed on as a referrer.
  return { title: t("title"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/*
  One order, opened by its signed link (lib/messaging/tokens.ts). Design:
  OrderDetailV3 — status timeline, lines, totals — without the account shell,
  and without anything personal: no name, phone or address.
*/
export default async function TrackedOrderPage({ params, searchParams }: { params: Promise<{ locale: Locale; token: string }>; searchParams: Promise<{ pay?: string | string[] }> }) {
  const [{ locale, token }, { pay }] = await Promise.all([params, searchParams]);
  const number = verifyOrderTrackToken(decodeURIComponent(token));
  if (!number) notFound();
  const order = await trackedOrder(number).catch(() => null);
  if (!order) notFound();
  setRequestLocale(locale);

  const [t, tv, ts, tc, tl] = await Promise.all([
    getTranslations("track"),
    getTranslations("account.v3"),
    getTranslations("account.status"),
    getTranslations("contact"),
    getTranslations("checkout.success.loyalty"),
  ]);
  const [products, loyalty, shipment, yandex] = await Promise.all([
    Promise.all(order.items.map((i) => shopflow.getProduct(i.slug, locale).catch(() => null))),
    trackedLoyalty(order.number).catch(() => null),
    shipmentOf(order.number).catch(() => null),
    yandexDeliveryOf(order.number).catch(() => null),
  ]);
  const signed = decodeURIComponent(token);
  const canCancel = selfCancelVerdict(order.status, order.paymentStatus) === "ok";
  // «Takrorlash» at today's catalogue prices, only what is still sold; the same product once.
  const reorder: ReorderLine[] = [];
  order.items.forEach((line, i) => {
    const p = products[i];
    if (!p || !p.inStock || p.assortment === "unlisted" || reorder.some((r) => r.productId === p.id)) return;
    reorder.push({ productId: p.id, slug: p.slug, name: p.name, image: cutoutOf(p) ?? p.images[0]?.url ?? "", price: p.price, oldPrice: p.oldPrice, saleEndsAt: p.saleEndsAt, quantity: line.quantity });
  });
  const referralUrl = loyalty?.code ? referralLink(SITE_URL, locale, loyalty.code) : null;
  const step = orderStepIndex(order.status);
  const cancelled = order.status === "cancelled";
  // The courier's own tracking, once BTS has the parcel and while it is on its way.
  const courier = shipment?.providerOrderId && !cancelled && (shipment.state === "created" || shipment.state === "in_transit" || shipment.state === "delivered") ? shipment : null;
  const yandexCourier = yandex && !cancelled && (yandex.state === "active" || yandex.state === "in_transit") ? yandex : null;
  const known = KNOWN.has(order.status) ? (order.status as (typeof ORDER_STEPS)[number] | "cancelled") : null;
  const hint = known ? t(`hint.${known}`, { hours: tc("workHours") }) : null;
  /*
    Payment: the gateways bring the customer back here. Paid and refunded are
    the gateway's word (its callback set them); an online order still waiting
    gets its "pay" link again, built from the saved total.
  */
  const provider = isOnlineProviderId(order.provider) ? order.provider : null;
  const providerLabel = provider ? ONLINE_PROVIDER_LABELS[provider] : "";
  const awaitingPayment = order.payment === "online" && provider && !cancelled && (order.paymentStatus === "pending" || order.paymentStatus === "unpaid");
  const payLink = awaitingPayment && provider ? await paymentUrl(provider, { number: order.number, total: order.total, locale: order.locale }).catch(() => null) : null;
  const paymentLine =
    order.paymentStatus === "paid"
      ? t("paid", { provider: providerLabel || t("payOnline") })
      : order.paymentStatus === "refunded"
        ? t("refunded")
        : awaitingPayment
          ? t("payPending")
          : order.payment === "online"
            ? t("payOnline")
            : t("payCod");

  return (
    <div className="wrap flex max-w-[1180px] flex-col gap-4 pb-12 pt-4 lg:gap-5 lg:pb-24 lg:pt-6">
      <section className="flex flex-col gap-6 rounded-[24px] border border-line p-5 lg:rounded-[32px] lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Kicker>{t("v2.orderKicker")}</Kicker>
            <h1 className="text-[30px] font-extrabold leading-9 tracking-[-0.02em] lg:text-[44px] lg:leading-[48px]">{tv("orderNo", { id: order.number })}</h1>
            <span className="text-sm text-ink-2 lg:text-[15px]">
              {t("placed", { date: formatDate(order.createdAt, locale) })}
              {order.updatedAt !== order.createdAt && ` · ${t("updated", { date: formatDate(order.updatedAt, locale) })}`}
            </span>
          </div>
          <span
            className={cn(
              "inline-flex h-9 items-center rounded-full px-4 text-[15px] font-bold",
              cancelled ? "bg-tile text-ink-2" : order.status === "delivered" ? "bg-ink text-white" : "bg-tint-blue text-pantone-blue",
            )}
          >
            {known ? ts(known) : order.status}
          </span>
        </div>

        {payLink && (
          <div className="flex flex-col gap-3 rounded-[20px] bg-tint-peach p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:p-6">
            <span className="flex min-w-0 flex-col gap-1">
              <span className="text-lg font-bold leading-6 lg:text-xl">{t("payTitle", { total: formatMoney(order.total, locale) })}</span>
              {pay === "failed" ? (
                <span role="alert" className="text-[15px] font-semibold leading-5 text-ink">{t("payFailed")}</span>
              ) : (
                <span className="text-[13px] leading-[18px] text-ink-2">{t("payPendingHint")}</span>
              )}
            </span>
            <a href={payLink} className={cn(buttonVariants("primary"), "w-full shrink-0 lg:w-auto")}>
              {t("payNow", { provider: providerLabel })}
            </a>
          </div>
        )}

        {step >= 0 && (
          <ol className="grid grid-cols-4 gap-2 lg:gap-4">
            {ORDER_STEPS.map((s, i) => {
              const done = i < step || (i === step && s === "delivered");
              const current = i === step && !done;
              return (
                <li key={s} aria-current={i === step ? "step" : undefined} className="flex min-w-0 flex-col gap-2.5 lg:gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold lg:h-9 lg:w-9",
                      done ? "bg-ink text-white" : current ? "bg-pantone-blue text-white" : "bg-tile text-ink-2",
                    )}
                  >
                    {done ? (
                      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span aria-hidden className={cn("h-[3px] rounded-full", done ? "bg-ink" : current ? "bg-pantone-blue" : "bg-chip-strong")} />
                  <span className={cn("text-[13px] leading-4 lg:text-base lg:leading-5", i <= step ? "font-bold" : "text-muted")}>{ts(s)}</span>
                </li>
              );
            })}
          </ol>
        )}

        {hint && <p className="rounded-[16px] bg-tint-blue px-5 py-4 text-base font-semibold leading-6 text-ink">{hint}</p>}

        {courier && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[16px] bg-tint-peach px-5 py-4 text-base leading-6 text-ink">
            <CarrierMark id="bts" height={28} />
            <span>{t("courier", { barcode: courier.barcode ?? String(courier.providerOrderId) })}</span>
            {courier.trackingUrl && (
              <a href={courier.trackingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
                {t("courierTrack")}
              </a>
            )}
          </p>
        )}

        {yandexCourier && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[16px] bg-tint-peach px-5 py-4 text-base leading-6 text-ink">
            <span>{t(yandexCourier.state === "active" ? "yandexComing" : "yandexOnWay")}</span>
            {yandexCourier.trackingUrl && (
              <a href={yandexCourier.trackingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
                {t("yandexTrack")}
              </a>
            )}
          </p>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <ul className="border-t border-line">
            {order.items.map((line, i) => {
              const product = products[i];
              const image = product ? (cutoutOf(product) ?? product.images[0]?.url) : undefined;
              return (
                <li key={`${line.slug}-${i}`} className="flex items-center gap-4 border-b border-line py-4">
                  <span className="relative h-16 w-16 shrink-0 rounded-[16px] bg-tile">
                    {image && <Image src={image} alt="" fill sizes="64px" className="object-contain p-2" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    {product ? (
                      <Link href={`/product/${line.slug}`} className="text-[15px] font-bold hover:underline lg:text-base">{line.name}</Link>
                    ) : (
                      <span className="text-[15px] font-bold lg:text-base">{line.name}</span>
                    )}
                    <span className="text-sm text-muted">× {line.quantity}</span>
                  </span>
                  <span className="whitespace-nowrap text-base font-bold lg:text-[17px]">{formatMoney(line.total, locale)}</span>
                </li>
              );
            })}
          </ul>
          <div aria-label={t("v2.summary")} role="group" className="flex flex-col gap-2.5 rounded-[20px] bg-tile p-5 text-[15px] lg:p-6">
            <span className="flex justify-between gap-3">
              <span className="text-ink-2">{tv("itemsSum")}</span>
              <span>{formatMoney(order.subtotal, locale)}</span>
            </span>
            {order.discount > 0 && (
              <span className="flex justify-between gap-3">
                <span className="text-ink-2">{t("discount")}</span>
                <span>−{formatMoney(order.discount, locale)}</span>
              </span>
            )}
            <span className="flex justify-between gap-3">
              <span className="text-ink-2">{order.method === "pickup" ? t("pickup") : t("shipping")}</span>
              <span>{order.shipping > 0 ? formatMoney(order.shipping, locale) : t("free")}</span>
            </span>
            <span className="flex justify-between gap-3 border-t border-line-strong pt-2.5 text-[22px] font-extrabold">
              <span>{tv("total")}</span>
              <span>{formatMoney(order.total, locale)}</span>
            </span>
            <span className={cn("text-sm", order.paymentStatus === "paid" ? "font-semibold text-ink" : "text-ink-2")}>{paymentLine}</span>
            {awaitingPayment && !payLink && <span className="text-[13px] leading-[18px] text-muted">{t("payPendingHint")}</span>}
          </div>
        </div>

        <p className="text-sm text-ink-2">{t("v2.privacy")}</p>
      </section>

      {canCancel && <CancelOrder token={signed} />}

      {loyalty && (loyalty.balance != null || (loyalty.code && referralUrl)) && (
        <section aria-labelledby="track-loyalty" className="flex flex-col gap-3 rounded-[24px] bg-tint-peri p-5 lg:rounded-[28px] lg:p-8">
          <h2 id="track-loyalty" className="text-[20px] font-extrabold lg:text-2xl">{t("loyaltyTitle")}</h2>
          {loyalty.balance != null && <p className="text-base font-semibold">{t("balance", { points: formatNumber(loyalty.balance) })}</p>}
          {loyalty.code && referralUrl && (
            <>
              <p className="text-base leading-6 text-ink-2">
                {tl("shareText", { code: loyalty.code, percent: loyalty.rules.referral.friendPercent })}{" "}
                {referralRewardKind(loyalty.rules) === "points"
                  ? tl("rewardPoints", { points: formatNumber(loyalty.rules.referral.rewardPoints) })
                  : tl("rewardPromo", { percent: loyalty.rules.referral.rewardPercent })}
              </p>
              <ShareCode
                code={loyalty.code}
                link={referralUrl}
                message={tl("shareMessage", { percent: loyalty.rules.referral.friendPercent, code: loyalty.code, link: referralUrl })}
              />
            </>
          )}
        </section>
      )}

      <RememberOrder
        entry={{ order: order.number, track: signed, total: order.total, at: order.createdAt, items: order.items.map((i) => ({ name: i.name, quantity: i.quantity })) }}
      />

      <div className="flex flex-wrap gap-2.5">
        <ReorderButton lines={reorder} />
        <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className={buttonVariants("primary")}>
          {tv("telegram")}
        </a>
        <a href={`tel:${BRAND.contact.phoneHref}`} className={buttonVariants("secondary")}>
          {BRAND.contact.phone}
        </a>
        <Link href="/guarantee" className={buttonVariants("secondary")}>{tv("returns")}</Link>
        <Link href="/orders" className={cn(buttonVariants("ghost"), "bg-transparent")}>{t("myOrders")}</Link>
        <Link href="/track" className={cn(buttonVariants("ghost"), "bg-transparent")}>{t("another")}</Link>
      </div>
    </div>
  );
}

const KNOWN = new Set<string>([...ORDER_STEPS, "cancelled"]);
