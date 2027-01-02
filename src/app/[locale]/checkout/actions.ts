"use server";

import { isAdult } from "@/lib/catalog/adult";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { ORDERS_IN_DB, SHOPFLOW_IS_MOCK, shopflow } from "@/lib/shopflow";
import { verifyInitData } from "@/lib/bot/webapp";
import { sessionFromCookies } from "@/lib/customer/current";
import { attachOrderChat } from "@/lib/bot/store";
import { notifyCustomerOfOrder } from "@/lib/sms/transactional-server";
import { isLiveDeployment } from "@/lib/config/live";
import { isOperatorChannelConfigured } from "@/lib/notifications/operator";
import { orderRequestSchema } from "@/lib/shopflow/schemas";
import { repriceOrder, type OfferContext } from "@/lib/cart/reprice";
import { lineTotal } from "@/lib/cart/pricing";
import { getPrograms } from "@/lib/content/programs";
import { checkoutProviders } from "@/lib/payments/octo-test";
import { paymentUrl } from "@/lib/payments/links";
import { productIdsWithoutFiscalCodes } from "@/lib/payments/store";
import { isOnlineProviderId } from "@/lib/config/payments";
import type { OrderRequest, OrderResult, Product } from "@/lib/shopflow/types";
import { clientIp } from "@/lib/rate-limit";
import { hitRateLimit } from "@/lib/rate-limit-store";
import { logServerError } from "@/lib/request-id-server";
import { siteOrigin } from "@/lib/email/config";
import { sendCampaign } from "@/lib/email/send";
import { requestEmailOptIn } from "@/app/actions/emailOptIn";
import { formatMoney } from "@/lib/utils";
import { upsellPool } from "@/lib/upsell/pool";
import { getCommerceSettings } from "@/lib/commerce/server";
import { pricingRulesOf } from "@/lib/commerce/settings";
import { linkOrderToVisitor, visitorIdFrom, VISITOR_COOKIE } from "@/lib/journey/collect";
import { placeOrder } from "@/lib/promo/server";
import { DOCTOR_COOKIE } from "@/lib/doctors/rules";
import { creditOrderToDoctor } from "@/lib/doctors/store";
import { discountAdjustment, phone9Of, pointsSpent, type PromoReason } from "@/lib/promo/rules";
import { notifyOperatorOfOrder } from "@/lib/orders/notify";
import { readLoyaltyRules } from "@/lib/loyalty/settings";
import { signReceipt } from "@/lib/loyalty/receipt";
import { both, earnLaterLine, joinLines, spentLine } from "@/lib/loyalty/messages";
import { ensureReferralCode } from "@/lib/referral/server";
import { orderTrackToken } from "@/lib/messaging/tokens";
import { getDb } from "@/lib/db/client";
import { sql } from "drizzle-orm";
import { composeAddress, hasAddressParts } from "@/lib/checkout/address";
import { matchDistrict } from "@/lib/checkout/districts";
import { inUzbekistan, normalisePoint } from "@/lib/checkout/location";
import { isRegionKey } from "@/lib/checkout/regions";
import { recordSubscriptions } from "@/lib/subscription/server";
import { recordSmsConsent } from "@/lib/messaging/consent";

/*
  Shared across machines and deploys (lib/rate-limit-store.ts). Per address
  with a high ceiling — a mobile operator puts a whole district behind one
  address — and per phone, which is what one shopper actually is.
*/
const IP_RATE = { limit: 30, windowMs: 10 * 60 * 1000 };
const PHONE_RATE = { limit: 8, windowMs: 10 * 60 * 1000 };

/**
 * The customer's copy of the order.
 *
 * Transactional, so it goes out on the strength of the order itself and does
 * not consult any marketing consent — and carries no unsubscribe link, because
 * there is nothing here to unsubscribe from.
 */
function trackUrl(locale: string, orderId: string): string {
  return `${siteOrigin()}/${locale}/track/${orderTrackToken(orderId)}`;
}

async function emailOrderConfirmation(order: OrderRequest, orderId: string, adultSlugs: Set<string>) {
  const email = order.customer.email;
  if (!email) return;

  await sendCampaign({
    to: email,
    locale: order.locale,
    campaign: {
      type: "order",
      orderId,
      // An 18+ line is not named in the mail: an inbox is often read over a shoulder.
      items: order.items.map((item) => ({
        name: `${adultSlugs.has(item.slug) ? "18+" : item.name} × ${item.quantity}`,
        url: adultSlugs.has(item.slug) ? trackUrl(order.locale, orderId) : `${siteOrigin()}/${order.locale}/product/${item.slug}`,
        price: formatMoney(lineTotal({ price: item.unitPrice, quantity: item.quantity, upsellDiscountPercent: item.upsellDiscountPercent }), order.locale),
      })),
      total: formatMoney(order.totals.total, order.locale),
      // The tracking page when orders are ours (signed link); otherwise the success page as before.
      orderUrl: ORDERS_IN_DB
        ? trackUrl(order.locale, orderId)
        : `${siteOrigin()}/${order.locale}/checkout/success?order=${encodeURIComponent(orderId)}`,
    },
  });
}

/*
  The offers this order could have come from: programmes (static content) and
  the product-page upsell rail beside each full-price line. Read from the same
  sources the pages that made the offers read, so a discount is accepted only
  where the shop actually showed it.
*/
async function offerContext(order: OrderRequest, products: Product[]): Promise<OfferContext> {
  const programs = new Map<string, Set<number>>();
  for (const program of getPrograms(order.locale)) {
    if (!program.discountPercent) continue;
    for (const slug of program.productSlugs) {
      if (!programs.has(slug)) programs.set(slug, new Set());
      programs.get(slug)!.add(program.discountPercent);
    }
  }

  const rail = new Map<string, Set<number>>();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const anchors = order.items.filter((i) => !i.upsellDiscountPercent).map((i) => bySlug.get(i.slug)?.id).filter(Boolean) as string[];
  const [lists, pool] = await Promise.all([
    Promise.all(anchors.map((id) => shopflow.getUpsells(id, order.locale).catch(() => []))),
    upsellPool(order.locale).catch(() => [] as Product[]),
  ]);
  for (const offer of lists.flat()) {
    if (!rail.has(offer.product.slug)) rail.set(offer.product.slug, new Set());
    rail.get(offer.product.slug)!.add(offer.discountPercent);
  }
  const ladderPool = new Set(pool.map((p) => p.slug));
  return { programs, rail, ladderPool };
}

/*
  The club bot's "order received" message. An order placed inside the
  Telegram Mini App carries signed initData: its chat id is kept on the order
  so the customer is told about every status change there. Orders from the
  website reach Telegram too when their phone is linked to the bot.
*/
async function clubBotReceipt(
  orderId: string,
  chatId: number | null,
  loyalty: { earn: number; spent: number },
): Promise<void> {
  if (!ORDERS_IN_DB) return;
  try {
    if (chatId) await attachOrderChat(orderId, chatId);
    const extra = joinLines(
      loyalty.spent > 0 ? both((l) => spentLine(loyalty.spent, l)) : null,
      loyalty.earn > 0 ? both((l) => earnLaterLine(loyalty.earn, l)) : null,
    );
    await notifyCustomerOfOrder(orderId, "new", extra);
  } catch (err) {
    console.error("[checkout] club bot receipt failed:", (err as Error).message);
  }
}

/*
  The success page's signed note about this order's points and the
  customer's referral code (lib/loyalty/receipt.ts). A code exists only for a
  phone with a delivered order — a first-time customer gets theirs after delivery.
*/
async function loyaltyReceipt(orderId: string, order: OrderRequest, earn: number, phoneProven: boolean): Promise<string | undefined> {
  try {
    const rules = await readLoyaltyRules();
    const phone9 = phone9Of(order.customer.phone);
    // Someone else's number typed into the form must not reveal that person's referral code.
    const code = rules.referral.enabled && phone9 && phoneProven ? await ensureReferralCode(phone9) : null;
    const spent = pointsSpent(order.totals.adjustments);
    if (!earn && !spent && !code) return undefined;
    return signReceipt({ o: orderId, e: earn, s: spent, ...(code ? { r: code } : {}) });
  } catch (err) {
    console.error("[checkout] loyalty receipt skipped:", (err as Error).message);
    return undefined;
  }
}

/*
  A retry of an order that already exists (same form-session key): the first
  order's answer again, and nothing is sent twice.
*/
async function orderForKey(key: string | undefined): Promise<{ number: string; total: number; payment: OrderRequest["payment"] | null; paymentStatus: string } | null> {
  if (!ORDERS_IN_DB || !key) return null;
  const [row] = (await getDb().execute(sql`
    select number, total, payment, payment_status from orders where idempotency_key = ${key} limit 1`)) as unknown as {
    number: string;
    total: number;
    payment: OrderRequest["payment"] | null;
    payment_status: string;
  }[];
  return row ? { number: row.number, total: Number(row.total), payment: row.payment, paymentStatus: row.payment_status } : null;
}

async function replay(existing: NonNullable<Awaited<ReturnType<typeof orderForKey>>>, locale: OrderRequest["locale"]) {
  const provider = existing.payment?.provider;
  const payUrl =
    existing.payment?.method === "online" && existing.paymentStatus !== "paid" && isOnlineProviderId(provider)
      ? await paymentUrl(provider, { number: existing.number, total: existing.total, locale }).catch(() => null)
      : null;
  return { ok: true as const, orderId: existing.number, total: existing.total, payUrl: payUrl ?? undefined, track: orderTrackToken(existing.number) };
}

export type OrderError =
  | "rate_limited" | "invalid" | "unknown_product" | "out_of_stock" | "insufficient_stock" | "invalid_offer" | "payment_unavailable" | "promo_invalid" | "points_invalid" | "failed";

export async function submitOrder(
  payload: OrderRequest,
): Promise<OrderResult & { error?: OrderError; total?: number; slug?: string; coupon?: string; promoReason?: PromoReason; receipt?: string; track?: string; payUrl?: string }> {
  /*
    Validation first: a form sent back for a typo costs nothing, so it must not
    use up one of the ten orders an address may place. Mobile operators put
    many customers behind one address, and a few corrected typos used to lock
    the whole block out for ten minutes.
  */
  const parsed = orderRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: "invalid" };
  }
  const hdrs = await headers();
  if (
    !(await hitRateLimit("checkout", clientIp(hdrs), IP_RATE)) ||
    !(await hitRateLimit("checkout-phone", phone9Of(parsed.data.customer.phone) ?? "none", PHONE_RATE))
  ) {
    return { ok: false, error: "rate_limited" };
  }
  const { telegram, ...request } = parsed.data as OrderRequest;
  /*
    A signed Mini App launch makes this a Telegram order: the chat id is kept
    on the order (status messages go there) and the source is set here, never
    from the payload. An unsigned `telegram` string changes nothing.
  */
  const telegramUser = verifyInitData(telegram);
  /*
    Signed in through the club bot (lib/customer) with the same number the
    form carries: the phone is proven, like an SMS code, and the order's
    status messages go to that Telegram chat.
  */
  const session = ORDERS_IN_DB ? await sessionFromCookies() : null;
  const sessionChat = session && phone9Of(parsed.data.customer.phone) === session.p ? session.c : null;
  // The channel is decided here, never trusted from the payload: without a
  // signed Mini App launch a browser order is a site order.
  request.source = telegramUser ? "telegram_mini" : "site";
  if (telegramUser) {
    request.attribution = {
      ...(request.attribution ?? {}),
      utmSource: request.attribution?.utmSource || "telegram",
      utmMedium: request.attribution?.utmMedium || "mini_app",
    };
  }

  /*
    The courier address arrives in parts; the readable line every older
    reader shows is composed here, so it does not depend on the browser. A
    region is a key (translated on display), never the name in one language.
  */
  if (request.delivery.method === "courier") {
    if (request.delivery.location) {
      if (inUzbekistan(request.delivery.location)) request.delivery.location = normalisePoint(request.delivery.location);
      else delete request.delivery.location;
    }
    // One spelling for BTS and the operator; a page opened before a deploy may still send a typed town.
    request.delivery.district = matchDistrict(request.delivery.region, request.delivery.district) ?? request.delivery.district;
    if (hasAddressParts(request.delivery)) request.delivery.address = composeAddress(request.delivery);
    if (!isRegionKey(request.delivery.region) || request.delivery.address.trim().length < 3) return { ok: false, error: "invalid" };
  } else {
    request.delivery = { region: "tashkentCity", address: request.delivery.address, method: "pickup", ...(request.delivery.note ? { note: request.delivery.note } : {}) };
  }

  const earlier = await orderForKey(request.idempotencyKey).catch(() => null);
  if (earlier) return replay(earlier, request.locale);

  // Reject online payment unless the provider has a complete, verified flow.
  const provider = request.payment?.provider;
  if (request.payment?.method === "online" && !(isOnlineProviderId(provider) && (await checkoutProviders()).includes(provider))) {
    return { ok: false, error: "payment_unavailable" };
  }

  /*
    Without the real backend the operator's Telegram message is the only record
    of an order. On the live site an order that cannot reach anyone is refused
    up front, so the customer is told to call instead of being thanked for an
    order nobody will see.
  */
  const telegramIsTheRecord = SHOPFLOW_IS_MOCK && isLiveDeployment();
  if (telegramIsTheRecord && !(await isOperatorChannelConfigured())) {
    console.error("[checkout] refused: no order backend and no operator channel configured");
    return { ok: false, error: "failed" };
  }

  try {
    /*
      Prices, discounts and totals are the server's, not the browser's: each
      product is read from the catalogue and the order is priced again
      (lib/cart/reprice.ts). The request only says what to buy.
    */
    const slugs = [...new Set(request.items.map((i) => i.slug))];
    const [products, promotions, commerce] = await Promise.all([
      Promise.all(slugs.map((slug) => shopflow.getProduct(slug, request.locale))),
      shopflow.getPromotions(request.locale).catch(() => []),
      getCommerceSettings(),
    ]);
    const found = products.filter((p): p is NonNullable<typeof p> => p !== null);
    // The admin's commerce rules: the same cached value the cart was rendered with.
    const priced = repriceOrder(request, found, promotions, await offerContext(request, found), {
      pricing: pricingRulesOf(commerce),
      ladder: commerce.ladder,
    });
    if (!priced.ok) return { ok: false, error: priced.error, slug: priced.slug };
    let order = priced.order;
    if (order.payment?.method === "online") {
      const unfiscal = new Set(await productIdsWithoutFiscalCodes().catch(() => null as string[] | null) ?? found.map((p) => p.id));
      if (found.some((p) => unfiscal.has(p.id))) return { ok: false, error: "payment_unavailable" };
    }
    // 18+ (lib/catalog/adult.ts): the package is discreet, decided here and not by the browser.
    const adultSlugs = new Set(found.filter(isAdult).map((p) => p.slug));
    order = { ...order, delivery: { ...order.delivery, discreet: adultSlugs.size > 0 || undefined } };

    /*
      Orders kept in our own database go through the promo transaction: the
      code is re-validated with its row locked and redeemed with the order,
      and the first-order discount is decided there too. An external backend
      or no backend at all takes the order as before, without codes.
    */
    let result: OrderResult;
    let pointsEarn = 0;
    let phoneProven = false;
    if (ORDERS_IN_DB) {
      const placed = await placeOrder(order, promotions, { phoneVerified: sessionChat !== null });
      if (!placed.ok) {
        if (placed.error === "points_invalid") return { ok: false, error: "points_invalid" };
        if (placed.error === "promo_invalid") return { ok: false, error: "promo_invalid", promoReason: placed.rejection.reason };
        if (placed.error === "insufficient_stock") return { ok: false, error: "insufficient_stock", slug: placed.slug, shortage: { slug: placed.slug, available: placed.available } };
        // Two submits raced: the unique key refused the second insert, and the first order is the answer.
        const raced = await orderForKey(request.idempotencyKey).catch(() => null);
        if (raced) return replay(raced, request.locale);
        return { ok: false, error: "failed" };
      }
      order = placed.order;
      pointsEarn = placed.pointsEarn;
      phoneProven = placed.phoneProven;
      result = { ok: true, orderId: placed.orderId };
      // The doctor who recommended it (lib/doctors): typed code, the QR scan's cookie, or the phone's doctor. Never fails the order.
      await creditOrderToDoctor({
        orderNumber: placed.orderId,
        phone9: phone9Of(order.customer.phone),
        typed: request.doctorCode ?? null,
        cookie: (await cookies()).get(DOCTOR_COOKIE)?.value ?? null,
      });
    } else {
      order = { ...order, promoCode: undefined, pointsToken: undefined, phoneToken: undefined, doctorCode: undefined };
      result = await shopflow.createOrder(order);
    }
    if (result.ok && result.orderId) {
      /*
        The operator goes first. When Telegram is the only record of the order
        (no real backend yet), a failed delivery means there is no order, so the
        customer is told and no confirmation goes out — that path is awaited.

        With our own database the order already exists and a missed ping is
        retried by the worker (retryOperatorPings), so the ping and the other
        side steps run after the response (next/server `after`): the customer
        no longer waits out Telegram retries, e-mail and the bot before the
        button answers. From here a failing step is logged, never returned as
        "failed": the customer would submit again and the shop would get the
        same order twice.
      */
      const placedOrder = order;
      const orderId = result.orderId;
      const visitorId = ORDERS_IN_DB ? visitorIdFrom((await cookies()).get(VISITOR_COOKIE)?.value) : null;
      const sideStepsFor = async () => {
        const sideSteps = await Promise.allSettled([
          ORDERS_IN_DB
            ? linkOrderToVisitor(visitorId, {
                number: orderId,
                total: placedOrder.totals.total,
                phone: placedOrder.customer.phone,
                name: placedOrder.customer.name,
                // The journey never holds an 18+ product by name (lib/catalog/adult.ts); the order itself does.
                items: placedOrder.items.map((i) => (adultSlugs.has(i.slug) ? { ...i, slug: "adult", name: "18+" } : i)),
              })
            : Promise.resolve(),
          clubBotReceipt(orderId, telegramUser?.id ?? sessionChat, { earn: pointsEarn, spent: pointsSpent(placedOrder.totals.adjustments) }),
          emailOrderConfirmation(placedOrder, orderId, adultSlugs),
          ORDERS_IN_DB ? recordSubscriptions(orderId, placedOrder) : Promise.resolve(0),
          placedOrder.customer.email && placedOrder.customer.marketingOptIn
            ? requestEmailOptIn({
                email: placedOrder.customer.email,
                name: placedOrder.customer.name,
                locale: placedOrder.locale,
                source: "checkout",
              })
            : Promise.resolve(),
          // The ticked SMS box is the prior consent an advertising SMS needs; unticked, nothing is recorded.
          ORDERS_IN_DB && placedOrder.customer.smsOptIn && phone9Of(placedOrder.customer.phone)
            ? recordSmsConsent(getDb(), phone9Of(placedOrder.customer.phone)!, "checkout")
            : Promise.resolve(),
        ]);
        for (const step of sideSteps) {
          if (step.status === "rejected") {
            console.error(`[checkout] order ${orderId}: a post-order step failed`, step.reason instanceof Error ? step.reason.message : "unknown error");
          }
        }
      };
      if (ORDERS_IN_DB) {
        after(async () => {
          try {
            const delivered = await notifyOperatorOfOrder(placedOrder, orderId);
            if (!delivered) console.error(`[checkout] order ${orderId} saved, but the operator channel did not take the notification`);
            await sideStepsFor();
          } catch (err) {
            console.error(`[checkout] order ${orderId}: post-order work failed`, err instanceof Error ? err.message : "unknown error");
          }
        });
      } else {
        const delivered = await notifyOperatorOfOrder(placedOrder, orderId);
        if (telegramIsTheRecord && !delivered) {
          console.error(`[checkout] order ${orderId} not delivered to the operator channel`);
          return { ok: false, error: "failed" };
        }
        if (!delivered) {
          console.error(`[checkout] order ${orderId} saved, but the operator channel did not take the notification`);
        }
        await sideStepsFor();
      }
      const adjustment = discountAdjustment(order.totals.adjustments);
      const receipt = ORDERS_IN_DB
        ? await loyaltyReceipt(result.orderId, order, pointsEarn, phoneProven).catch((err) => {
            console.error(`[checkout] order ${result.orderId}: loyalty receipt failed`, err instanceof Error ? err.message : "unknown error");
            return undefined;
          })
        : undefined;
      /*
        Online payment: the gateway page for exactly this order and its saved
        total. If the link cannot be built now the order still stands — the
        tracking page offers "To'lash" again, and the operator sees it unpaid.
      */
      const payUrl =
        ORDERS_IN_DB && order.payment?.method === "online" && isOnlineProviderId(order.payment.provider)
          ? await paymentUrl(order.payment.provider, { number: result.orderId, total: order.totals.total, locale: order.locale }).catch(() => null)
          : null;
      return {
        ...result,
        total: order.totals.total,
        payUrl: payUrl ?? undefined,
        coupon: adjustment?.kind === "promo" || adjustment?.kind === "referral" ? adjustment.code : undefined,
        receipt,
        // Signed: the success page links to tracking only for the order this response is about.
        track: ORDERS_IN_DB ? orderTrackToken(result.orderId) : undefined,
      };
    }
    return { ...result, error: result.ok ? undefined : result.shortage ? "insufficient_stock" : "failed", slug: result.shortage?.slug };
  } catch (err) {
    await logServerError("checkout", err, "createOrder failed");
    return { ok: false, error: "failed" };
  }
}
