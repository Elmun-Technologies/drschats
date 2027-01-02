"use client";

import { cloneElement, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { REGION_KEYS } from "@/lib/checkout/regions";
import { districtsOf } from "@/lib/checkout/districts";
import { isOfficialBrand, productBrand } from "@/lib/content/product-brands";
import { composeAddress } from "@/lib/checkout/address";
import { useForm } from "react-hook-form";
import { checkoutResolver, type FormValues } from "@/lib/checkout/form";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import type { RailProduct } from "@/components/product/card-product";
import { takenOnItsOwn } from "@/lib/catalog/sorbent";
import type { OrderRequest } from "@/lib/shopflow/types";
import { useCart, type PriceChange } from "@/lib/cart/store";
import { useSaleClock } from "@/lib/cart/useSaleClock";
import { usePromotions } from "@/lib/cart/promotions-context";
import { computeTotals } from "@/lib/cart/pricing";
import { COMMERCE } from "@/lib/config/commerce";
import { useCommerce, usePricingRules } from "@/lib/commerce/context";
import { localizedOr } from "@/lib/commerce/settings";
import { BRAND } from "@/lib/brand";
import { cn, formatMoney, formatNumber } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Checkbox, RadioCard } from "@/components/ui/Choice";
import { inputClass } from "@/components/ui/Field";
import { ProductCard } from "@/components/product/ProductCard";
import { productCutout } from "@/lib/content/product-cutouts";
import { CartLines } from "@/components/cart/CartLines";
import { submitOrder } from "@/app/[locale]/checkout/actions";
import { restoreCart } from "@/app/actions/restoreCart";
import { useUpsell } from "@/lib/upsell/store";
import { analyticsAllowed, useConsent } from "@/lib/analytics/consent";
import { getAttribution, itemOf, track, trackBeginCheckout, trackOrder, trackViewCart } from "@/lib/analytics/events";
import { trackPurchase } from "@/lib/personalization/tracker";
import { buildUpsellLadder } from "@/lib/upsell/ladder";
import { gapFillers } from "@/lib/cart/gap";
import { FreeShippingFillers } from "@/components/cart/FreeShippingFillers";
import { DeliveryCutoff } from "@/components/marketing/DeliveryCutoff";
import { UpsellSavingsBar } from "@/components/upsell/UpsellSavingsBar";
import { ONLINE_PROVIDER_LABELS, PROVIDER_MARKS, paymentMarks, type OnlineProviderId } from "@/lib/config/payments";
import { PaymentMark, PaymentMarks } from "@/components/ui/PaymentMarks";
import { CarrierMark } from "@/components/ui/CarrierMark";
import { telegramInitData } from "@/lib/telegram/mini-app";
import type { CartCampaign } from "@/lib/promo/campaign";
import { eligibleSubtotal, promoDiscount, type FirstOrderOffer } from "@/lib/promo/rules";
import { PromoCodeField } from "./PromoCodeField";
import { DoctorCodeField } from "./DoctorCodeField";
import { normalizeDoctorCode } from "@/lib/doctors/rules";
import { isFormulaSlug } from "@/lib/catalog/formula";
import { useCartDiscount } from "./useCartDiscount";
import { PointsField } from "./PointsField";
import { PhoneProofField } from "./PhoneProofField";
import { usePoints } from "@/lib/loyalty/store";
import { LOYALTY_OFF, earnFor, maxRedeemable, type PublicLoyalty } from "@/lib/loyalty/model";
import { useMiniAppMainButton } from "@/components/telegram/useMiniAppMainButton";
import { SESSION_EVENT, TELEGRAM_LOGIN_ON } from "@/lib/config/telegram-login";
import { hasCustomerSessionHint } from "@/lib/customer/use-telegram-login";
import { TelegramStart } from "@/components/customer/TelegramStart";
import { signedInContact } from "@/app/actions/customer";
import { rememberOrder, saveLastOrder } from "@/lib/orders/last-order";
import { LocationPicker } from "./LocationPicker";
import { withLiveAddress, type GeoPoint, type ReverseAddress } from "@/lib/checkout/location";
import { toSavedAddress, type SavedAddress } from "@/lib/checkout/saved-address";
import { STORAGE_KEYS } from "@/lib/storage-keys";

/* One key per form session (0018): a double tap or a retried request returns the first order. */
function newOrderKey(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    // Older browsers fall through to the random string below.
  }
  return `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`.padEnd(20, "0");
}

/*
  Regions are keyed, not hardcoded strings.

  They used to be a flat Uzbek array, so a Russian-speaking customer met a
  bilingual site that switched to Uzbek at the one field they cannot skip. The
  key is what travels to the backend, so an order stays readable whichever
  language it was placed in.
*/

/*
  Design: CartV3 / CartMobileV3 — the cart and the order form on one page.
  The schema, the payload and the server action are the ones /checkout used;
  only the layout changed. The whole page is one <form>, so the summary's
  "Buyurtmani yuborish" and the phone's fixed bar both submit it.
*/
/*
  Keeps the browser's saved address out of the courier fields: Chrome once
  wrote «Dushanbe» into a paid order along with the name. It
  ignores "off" on an address but leaves a token it does not know alone
  (checked with CDP Autofill.trigger, 2026-12).
*/
const NO_AUTOFILL = "delivery-place";

/** A touch screen, where a payment app opens only from a tapped link. */
function tapToPay(): boolean {
  try {
    return window.matchMedia("(pointer: coarse)").matches;
  } catch {
    return false;
  }
}

export function CheckoutForm({
  recommended,
  prices,
  promoCodes = false,
  campaign = null,
  firstOrder = { mode: "operator", percent: COMMERCE.discounts.firstOrderPercent },
  loyalty = LOYALTY_OFF,
  onlineProviders: allProviders = [],
  noFiscalIds = [],
  express = false,
}: {
  /**
   * «Hoziroq sotib olish» from a product page (/cart?buy=now): the short form for a
   * first visit — the product, name, phone, delivery and payment. No add-on offers
   * and no Telegram sign-in card, so nothing stands between the buyer and «Yuborish».
   */
  express?: boolean;
  /** Payme / Click / Octobank when switched on with keys in the admin (lib/payments/availability.ts). */
  onlineProviders?: OnlineProviderId[];
  /** Products with no fiscal codes: a cart holding one is paid in cash only. */
  noFiscalIds?: string[];
  recommended: RailProduct[];
  prices: Record<string, { price: number; oldPrice?: number; saleEndsAt?: string; inStock: boolean }>;
  /** Promo codes are counted in our database; without it the field is not offered. */
  promoCodes?: boolean;
  /** The running campaign code, offered in one tap when the cart has a product it covers. */
  campaign?: CartCampaign | null;
  /** How the first-order discount works on this deployment (lib/promo/offer.ts). */
  firstOrder?: FirstOrderOffer;
  /** Cashback rules the cart may show (lib/loyalty/settings.ts → publicLoyalty). */
  loyalty?: PublicLoyalty;
}) {
  const tv = useTranslations("cart.v3");
  const locale = useLocale() as Locale;
  const t = useTranslations("checkout");
  const te = useTranslations("checkout.errors");
  const tr = useTranslations("checkout.regions");
  const tdl = useTranslations("delivery");
  const tc = useTranslations("cart");
  const ts = useTranslations("subscription");
  const tp = useTranslations("product.v3");
  const tpe = useTranslations("cart.v3.promo.errors");
  const tcon = useTranslations("contact");
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const common = useTranslations("common");
  const cashOnlyNames = [...new Set(lines.filter((l) => noFiscalIds.includes(l.productId)).map((l) => l.name))];
  const cashOnlyCart = cashOnlyNames.length > 0;
  const onlineProviders = cashOnlyCart ? [] : allProviders;
  useSaleClock();
  const clear = useCart((s) => s.clear);
  const removeLine = useCart((s) => s.remove);
  const promotions = usePromotions();
  const commerce = useCommerce();
  const pricing = usePricingRules();
  const [submitting, setSubmitting] = useState(false);
  // The code from a doctor's QR card (lib/doctors), offered only with infant formula in the cart.
  const [doctorCode, setDoctorCode] = useState("");
  const hasFormula = lines.some((l) => isFormulaSlug(l.slug));
  const [serverError, setServerError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  /*
    A cart reminder opened in another browser (Telegram's own, most often)
    brings `?restore=<signed click token>`: the cart from the message is put
    back when this browser's cart is empty, then the parameter is dropped.
  */
  useEffect(() => {
    const url = new URL(window.location.href);
    const token = url.searchParams.get("restore");
    if (!token) return;
    url.searchParams.delete("restore");
    window.history.replaceState(window.history.state, "", url.toString());
    if (useCart.getState().lines.length > 0) return;
    restoreCart(token, locale === "ru" ? "ru" : "uz")
      .then((restored) => {
        if (useCart.getState().lines.length > 0 || restored.length === 0) return;
        // The cart page shows its offers inline; the ladder must not open over a restored cart.
        useUpsell.getState().markShown();
        for (const { quantity, ...line } of restored) useCart.getState().add(line, quantity, { silent: true });
      })
      .catch(() => {
        // The empty cart stays; the message's products are a tap away in the catalogue.
      });
  }, [locale]);
  const syncPrices = useCart((s) => s.syncPrices);
  /*
    A price that changed since the product was added is named, old → new,
    instead of the total quietly moving under the customer's thumb.
  */
  const [priceChanges, setPriceChanges] = useState<PriceChange[]>([]);
  useEffect(() => {
    if (!mounted) return;
    const changed = syncPrices(prices);
    if (changed.length > 0) setPriceChanges(changed);
  }, [mounted, prices, syncPrices]);
  // A refusal is drawn in the summary, below the fold on a phone: it is brought into view and focused.
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!serverError) return;
    errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    errorRef.current?.focus({ preventScroll: true });
  }, [serverError]);
  const orderKey = useRef("");
  const lineSignature = lines.map((l) => `${l.lineId}:${l.quantity}`).join("|");
  useEffect(() => {
    orderKey.current = "";
  }, [lineSignature]);
  const [emailOpen, setEmailOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const analyticsItems = () => linesRef.current.map((l) => itemOf(l, l.quantity, l.upsellDiscountPercent));
  useEffect(() => {
    if (mounted && linesRef.current.length > 0) trackViewCart(analyticsItems());
  }, [mounted]);
  // begin_checkout: the first time the customer starts filling the order form.
  const checkoutStarted = useRef(false);
  const consent = useConsent();
  const paymentState = !allProviders.length ? "offline" : cashOnlyCart ? "restricted" : "available";
  const lastAvailability = useRef<string | null>(null);
  useEffect(() => {
    if (!mounted || !lines.length || consent !== "granted" || lastAvailability.current === paymentState) return;
    lastAvailability.current = paymentState;
    track("checkout_payment_availability", { availability: paymentState });
  }, [mounted, consent, lines.length, paymentState]);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: checkoutResolver(t),
    defaultValues: {
      method: "courier",
      payment: onlineProviders.length ? "online" : "cod",
      provider: onlineProviders[0],
      subscribe: false,
      smsConsent: false,
    },
  });


  /*
    The courier pin and the address fill (LocationPicker, lib/checkout/location.ts).
    The last address fills empty fields only; the live position replaces them:
    a browser's autofill or an old order must not stay beside a new pin.
  */
  const [pin, setPin] = useState<GeoPoint | null>(null);
  const fillEmpty = (field: "region" | "district" | "street" | "apartment" | "landmark", value: string | undefined) => {
    if (value && !getValues(field)) setValue(field, value, { shouldValidate: Boolean(errors[field]) });
  };
  const applyReverse = (address: ReverseAddress) => {
    const [region, district, street, apartment, landmark] = getValues(["region", "district", "street", "apartment", "landmark"]);
    const next = withLiveAddress({ region, district, street, apartment, landmark }, address);
    for (const field of ["region", "district", "street", "apartment", "landmark"] as const) {
      setValue(field, next[field] ?? "", { shouldValidate: Boolean(errors[field]) });
    }
  };
  /** Chosen by hand: the old region's district goes, and so does a pin that stands in the other region. */
  const onRegionChange = () => {
    setValue("district", "");
    setPin(null);
  };
  function applySaved(saved: SavedAddress | null) {
    if (!saved) return;
    if (pin || getValues("street") || getValues("region")) return;
    fillEmpty("region", saved.region);
    fillEmpty("district", saved.district);
    fillEmpty("street", saved.street);
    fillEmpty("apartment", saved.apartment);
    fillEmpty("landmark", saved.landmark);
    if (saved.location) setPin((p) => p ?? saved.location ?? null);
  }
  // The prefill effects below run once; this keeps them pointed at the current form.
  const applySavedRef = useRef(applySaved);
  applySavedRef.current = applySaved;

  // The last address this browser ordered to; the signed-in lookups below may still fill it first.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.address);
      if (raw) applySavedRef.current(toSavedAddress(JSON.parse(raw)));
    } catch {
      // Storage blocked or a value from another build: nothing to offer.
    }
  }, []);

  /*
    A customer who linked their phone to the club bot does not type it again:
    the verified initData is exchanged for the name and number the bot already
    holds. Nothing is written over a value the customer has typed.
  */
  useEffect(() => {
    const initData = telegramInitData();
    if (!initData) return;
    let alive = true;
    fetch("/api/miniapp/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ initData }),
    })
      .then((res) => (res.ok ? (res.json() as Promise<{ name?: string; phone?: string | null; address?: unknown }>) : null))
      .then((profile) => {
        if (!alive || !profile) return;
        if (profile.name && !getValues("name")) setValue("name", profile.name);
        if (profile.phone && !getValues("phone")) setValue("phone", profile.phone);
        applySavedRef.current(toSavedAddress(profile.address));
      })
      .catch(() => {
        // The form works exactly as before when Telegram is unreachable.
      });
    return () => {
      alive = false;
    };
  }, [getValues, setValue]);

  /*
    Signed in through the club bot: the name and the proven phone fill
    themselves, and the server treats that phone as verified (lib/customer).
    The display cookie only says whether to ask; the action reads the session.
  */
  const [sessionPhone9, setSessionPhone9] = useState<string | null>(null);
  // Offered to a visitor who is not signed in; the card's own sign-in fires SESSION_EVENT and the form fills itself.
  const [tgOffer, setTgOffer] = useState(false);
  useEffect(() => {
    if (!TELEGRAM_LOGIN_ON || telegramInitData()) return;
    let alive = true;
    const load = () => {
      if (!hasCustomerSessionHint()) {
        setTgOffer(true);
        return;
      }
      setTgOffer(false);
      signedInContact()
        .then((contact) => {
          if (!alive || !contact) return;
          if (contact.name && !getValues("name")) setValue("name", contact.name);
          if (!getValues("phone")) setValue("phone", contact.phone);
          applySavedRef.current(toSavedAddress(contact.address));
          setSessionPhone9(contact.phone.replace(/\D/g, "").slice(-9));
        })
        .catch(() => {
          // Nothing prefilled; the form is the same.
        });
    };
    load();
    window.addEventListener(SESSION_EVENT, load);
    return () => {
      alive = false;
      window.removeEventListener(SESSION_EVENT, load);
    };
  }, [getValues, setValue]);

  // The native button submits the same form, so validation and errors stay the site's.
  useMiniAppMainButton({
    text: submitting ? t("submitting") : t("submit"),
    visible: lines.length > 0,
    enabled: !submitting,
    onClick: () => {
      const form = document.getElementById("checkout-form");
      if (form instanceof HTMLFormElement) form.requestSubmit();
    },
  });

  // The SMS proof of the phone for the automatic first-order discount (PhoneProofField).
  const [phoneProof, setPhoneProof] = useState<{ phone9: string; token: string } | null>(null);
  const typedPhone9 = (watch("phone") ?? "").replace(/\D/g, "").slice(-9);
  const phoneToken = phoneProof && phoneProof.phone9 === typedPhone9 ? phoneProof.token : undefined;
  const discount = useCartDiscount({
    enabled: promoCodes || firstOrder.mode === "auto",
    lines,
    phone: watch("phone") ?? "",
    phoneToken,
    locale,
  });

  const pointsToken = usePoints((s) => s.token);
  const pointsPhone = usePoints((s) => s.phone9);
  const pointsUse = usePoints((s) => s.use);
  const pointsBalance = usePoints((s) => s.balance);

  const emailEntered = Boolean(watch("email"));
  // A saved address or the map can fill these; then they are shown, not hidden behind the link.
  const detailsEntered = Boolean(watch("apartment") || watch("landmark") || watch("note"));
  const provider = watch("provider");
  const payment = watch("payment");

  // A product without fiscal codes joined the cart while "online" was picked: back to cash.
  useEffect(() => {
    if (cashOnlyCart && payment === "online") {
      setValue("payment", "cod");
      setValue("provider", undefined);
    }
  }, [cashOnlyCart, payment, setValue]);

  // Keep the footer below the fold until the browser has restored the cart.
  if (!mounted) return (
    <div role="status" className="min-h-svh space-y-5 pt-4">
      <span className="sr-only">{common("loading")}</span>
      <div aria-hidden className="h-9 w-40 rounded-xl bg-tile" />
      <div aria-hidden className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="h-56 rounded-3xl bg-tile" />
        <div className="h-72 rounded-3xl bg-tile" />
      </div>
    </div>
  );
  if (lines.length === 0) return <EmptyCart recommended={recommended} />;

  // Paid steps only. The cart shows the steps side by side, so the free last
  // step would be free for nothing; it is earned in the step-by-step modal.
  // Each ladder percent once: after an accept the ladder is rebuilt, and
  // without this it would offer a fresh product at the same discount forever.
  const takenPercents = new Set(lines.map((l) => l.upsellDiscountPercent).filter(Boolean));
  const ladderSteps = buildUpsellLadder(lines, recommended, commerce.ladder).filter(
    (s) => s.stepType !== "free_gift" && !takenPercents.has(s.discountPercent),
  );
  const payChoice = payment === "online" ? provider : "cod";
  const choosePay = (value: string) => {
    if (value === "cod") {
      setValue("payment", "cod");
      setValue("provider", undefined);
    } else {
      const selected = onlineProviders.find((id) => id === value);
      if (!selected) return;
      setValue("payment", "online");
      setValue("provider", selected, { shouldValidate: Boolean(errors.provider) });
    }
  };
  const method = watch("method");
  const region = watch("region");
  const totals = computeTotals(lines, promotions, { pickup: method === "pickup", rules: pricing });
  /*
    The order-level discount (a promo code or the first-order one) as the
    server priced it. Shipping is measured before it, as on the server.
  */
  const applied = discount.applied;
  const campaignAmount = campaign ? promoDiscount({ kind: "percent", value: campaign.percent }, eligibleSubtotal(lines, promotions, campaign.productSlugs)) : 0;
  const extra = applied ? Math.min(applied.amount, Math.max(0, totals.total - totals.shipping)) : 0;
  /*
    Points come after the discount and pay for goods only, up to the share
    cap — the same function the order transaction runs (lib/loyalty/model.ts).
  */
  const phoneDigits = (watch("phone") ?? "").replace(/\D/g, "");
  const phone9 = phoneDigits.length >= 9 ? phoneDigits.slice(-9) : "";
  const pointsActive = loyalty.redeemable && Boolean(pointsToken) && pointsUse && pointsPhone === phone9;
  const pointsApplied = pointsActive
    ? maxRedeemable({ balance: pointsBalance, goods: Math.max(0, totals.total - extra - totals.shipping), maxSharePercent: loyalty.maxSharePercent })
    : 0;
  const grandTotal = totals.total - extra - pointsApplied;
  const pointsEarn = earnFor({ total: grandTotal, shipping: totals.shipping }, loyalty);
  const firstOrderState = discount.quote?.firstOrder.state;
  const savings =
    lines.reduce((acc, l) => acc + ((l.oldPrice ?? l.price) - l.price) * l.quantity, 0) + totals.discount + extra;
  const progress = totals.freeShippingThreshold
    ? Math.min(100, Math.round(((totals.subtotal - totals.discount) / totals.freeShippingThreshold) * 100))
    : 0;
  /*
    One offer block above the form (CJM phase 1): while a product or two would
    make delivery free, that is the offer and the ladder waits; once there is
    nothing to fill, the ladder shows. Both at once put six products between
    the customer and the form.
  */
  const fillers =
    totals.freeShippingThreshold > 0 && method !== "pickup"
      ? gapFillers(recommended, lines, totals.freeShippingRemaining, { window: commerce.cart.gapWindow })
      : [];

  async function onSubmit(values: FormValues) {
    const soldOut = lines.filter((l) => l.soldOut);
    if (soldOut.length > 0) {
      setServerError(te("soldOutLines", { names: soldOut.map((l) => l.name).join(", ") }));
      return;
    }
    setSubmitting(true);
    setServerError(null);
    if (!orderKey.current) orderKey.current = newOrderKey();
    const payload: OrderRequest = {
      customer: {
        name: values.name,
        phone: values.phone,
        email: values.email || undefined,
        // Ticking the box on the order form is a marketing opt-in like any
        // other, so it starts the same confirmation flow rather than adding
        // the address to a list behind the customer's back.
        marketingOptIn: Boolean(values.email && values.subscribe),
        // Unticked by default: an advertising SMS needs the customer's prior consent (law in force 2026-11-01).
        smsOptIn: Boolean(values.smsConsent),
      },
      payment:
        values.payment === "online" && provider
          ? { method: "online" as const, provider }
          : { method: "cod" as const },
      delivery:
        values.method === "pickup"
          ? // A pickup order carries the collection point, never an empty string.
            { region: "tashkentCity", address: locale === "ru" ? BRAND.legal.addressRu : BRAND.legal.address, note: values.note, method: "pickup" }
          : {
              // The key, not the name: the order reads the same in either language (lib/checkout/regions.ts).
              region: values.region ?? "",
              address: composeAddress(values),
              district: values.district?.trim(),
              street: values.street?.trim(),
              house: values.house?.trim(),
              apartment: values.apartment?.trim() || undefined,
              landmark: values.landmark?.trim() || undefined,
              location: pin ?? undefined,
              note: values.note,
              method: "courier",
            },
      items: lines.map((l) => ({
        productId: l.productId,
        slug: l.slug,
        name: l.name,
        quantity: l.quantity,
        unitPrice: l.price,
        subscription: l.subscription,
        upsellDiscountPercent: l.upsellDiscountPercent,
      })),
      appliedUpsells: lines.filter((l) => l.upsellDiscountPercent).map((l) => l.productId),
      appliedPromotions: totals.appliedPromotions,
      totals: {
        subtotal: totals.subtotal,
        discount: totals.discount + extra,
        shipping: totals.shipping,
        total: grandTotal,
      },
      promoCode: discount.orderCode,
      doctorCode: hasFormula ? normalizeDoctorCode(doctorCode) ?? undefined : undefined,
      pointsToken: pointsApplied > 0 && pointsToken ? pointsToken : undefined,
      phoneToken,
      locale,
      attribution: getAttribution(),
      telegram: telegramInitData(),
      idempotencyKey: orderKey.current,
    };

    // Only fixed, aggregate labels. Never include form contents, cart lines or server messages.
    const recordAttempt = (outcome: "accepted" | "rejected" | "network_error") => {
      if (!analyticsAllowed()) return;
      track("checkout_order_attempt", {
        outcome,
        availability: paymentState,
        payment_type: values.payment === "online" ? provider : "cod",
        entry: express ? "express" : "cart",
      });
    };
    let res: Awaited<ReturnType<typeof submitOrder>>;
    try {
      res = await submitOrder(payload);
    } catch {
      recordAttempt("network_error");
      // A dropped connection must not leave both submit buttons disabled for good.
      setServerError(te("failed", { phone: BRAND.contact.phone }));
      setSubmitting(false);
      return;
    }
    recordAttempt(res.ok && res.orderId ? "accepted" : "rejected");
    if (res.ok && res.orderId) {
      trackOrder(res.orderId, { total: res.total ?? grandTotal, shipping: totals.shipping, coupon: res.coupon }, analyticsItems());
      if (res.coupon) discount.remove();
      // Before clear(): the reorder reminders and the "already bought" signal read this history.
      trackPurchase(lines.map((l) => ({ slug: l.slug, name: l.name })));
      saveLastOrder({
        order: res.orderId,
        total: res.total ?? grandTotal,
        method: values.method,
        payment: values.payment,
        items: lines.map((l) => ({ name: l.name, quantity: l.quantity })),
      });
      if (res.track) {
        rememberOrder({
          order: res.orderId,
          track: res.track,
          total: res.total ?? grandTotal,
          at: new Date().toISOString(),
          items: lines.map((l) => ({ name: l.name, quantity: l.quantity })),
        });
      }
      if (values.method === "courier") {
        try {
          const saved = toSavedAddress({ ...values, location: pin ?? undefined });
          if (saved) window.localStorage.setItem(STORAGE_KEYS.address, JSON.stringify(saved));
        } catch {
          // The next order is typed again; nothing else depends on it.
        }
      }
      clear();
      usePoints.getState().clear();
      const query = new URLSearchParams({ order: res.orderId });
      if (res.receipt) query.set("k", res.receipt);
      if (values.method === "pickup") query.set("m", "pickup");
      if (res.track) query.set("t", res.track);
      /*
        Online payment: straight to the gateway. It brings the customer back to
        the order's tracking page, which shows whether the payment went through
        and offers to pay again if it did not.

        On a phone the Payme and Click apps take over their payment links only
        when the shopper taps one: a script redirect after the order is saved
        stays in the browser, so the app never opened. Phones go to the order
        page instead, where «Payme orqali toʻlash» is a real link at the top.
      */
      if (res.payUrl) {
        if (res.track && tapToPay()) {
          router.push(`/track/${res.track}`);
          return;
        }
        window.location.assign(res.payUrl);
        return;
      }
      router.push(`/checkout/success?${query}`);
      return;
    }
    if (res.error === "points_invalid") {
      usePoints.getState().clear();
      setServerError(te("points_invalid"));
      setSubmitting(false);
      return;
    }
    /*
      A line the server refused (sold out, or an offer that no longer holds) is
      taken out of the cart and named, so pressing the button again works —
      "refresh the cart" left the same line in place and the order stuck.
    */
    if (res.error === "promo_invalid") {
      const reason = res.promoReason ?? "failed";
      discount.reject(reason);
      setServerError(te("promoRemoved", { reason: tpe(reason as "failed") }));
      setSubmitting(false);
      return;
    }
    const culprit = res.slug ? lines.find((l) => l.slug === res.slug && (res.error !== "invalid_offer" || l.upsellDiscountPercent)) : undefined;
    const left = res.shortage?.available ?? 0;
    if (culprit && res.error === "insufficient_stock" && left > 0) {
      // Fewer left than asked: the line drops to what is there, and the customer is told the real number.
      useCart.getState().setQuantity(culprit.lineId, Math.min(culprit.quantity, left));
      setServerError(te("onlyLeft", { name: culprit.name, count: left }));
    } else if (culprit && (res.error === "out_of_stock" || res.error === "insufficient_stock" || res.error === "invalid_offer" || res.error === "unknown_product")) {
      removeLine(culprit.lineId);
      setServerError(te(res.error === "invalid_offer" ? "offerRemoved" : "lineRemoved", { name: culprit.name }));
    } else {
      setServerError(te(res.error ?? "failed", { phone: BRAND.contact.phone }));
    }
    setSubmitting(false);
  }

  return (
    <form
      id="checkout-form"
      onSubmit={handleSubmit(onSubmit)}
      onFocusCapture={() => {
        if (checkoutStarted.current) return;
        checkoutStarted.current = true;
        trackBeginCheckout(totals.total, analyticsItems());
      }}
      noValidate
      className="flex flex-col gap-4 lg:gap-6"
    >
      <Heading count={totals.itemCount} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-4">
          {totals.freeShippingThreshold > 0 && (
            <div className="flex flex-col gap-2 rounded-[20px] bg-tile px-4 py-3.5 lg:gap-2.5 lg:px-6 lg:py-[18px]">
              <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[15px] leading-5 lg:text-base">
                <span>
                  {totals.freeShippingRemaining > 0
                    ? tv.rich("freeLeft", {
                        amount: formatMoney(totals.freeShippingRemaining, locale),
                        b: (chunks) => <b>{chunks}</b>,
                      })
                    : tc("freeShippingUnlocked")}
                </span>
                <span className="hidden text-ink-2 lg:inline">
                  {formatNumber(Math.max(0, totals.subtotal - totals.discount))} / {formatMoney(totals.freeShippingThreshold, locale)}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-line-strong lg:h-2">
                <div className="h-full rounded-full bg-ink transition-[width] duration-500" style={{ width: `${progress}%` }} />
              </div>
              {/* "Order by 16:00 for today" is a Tashkent courier promise; the regions travel by BTS. */}
              {method !== "pickup" && region === "tashkentCity" && <DeliveryCutoff />}
              {!express && <FreeShippingFillers products={fillers} />}
            </div>
          )}

          {priceChanges.length > 0 && (
            <div role="status" className="flex flex-col gap-1.5 rounded-[16px] border border-line px-4 py-3.5 text-[15px] lg:px-6">
              <span className="font-semibold">{tv("priceChanged")}</span>
              {priceChanges.map((c) => (
                <span key={c.lineId} className="text-ink-2">
                  {c.name}: <s>{formatMoney(c.from, locale)}</s> → <b className="text-ink">{formatMoney(c.to, locale)}</b>
                </span>
              ))}
            </div>
          )}

          <CartLines lines={lines} noFiscalIds={allProviders.length ? noFiscalIds : []} upsells={express || fillers.length > 0 ? [] : ladderSteps} />

          <Step n={1} title={t("contactSection")}>
            {tgOffer && !express && (
              <div className="flex flex-col gap-3 rounded-[16px] bg-tile p-4 sm:flex-row sm:items-center sm:justify-between lg:p-5">
                <span className="flex flex-col gap-1 sm:max-w-[60%]">
                  <span className="text-[15px] font-semibold leading-5">{t("tg.title")}</span>
                  <span className="text-[13px] leading-[18px] text-ink-2">
                    {firstOrder.mode === "auto" && firstOrder.percent > 0 ? t("tg.textDiscount", { percent: firstOrder.percent }) : t("tg.text")}
                  </span>
                </span>
                <TelegramStart className="sm:w-[260px] sm:shrink-0" />
              </div>
            )}
            <div className="grid gap-3.5 lg:grid-cols-2">
              <Field label={t("name")} error={errors.name?.message}>
                <input className={inputClass} placeholder={t("namePlaceholder")} autoComplete="name" {...register("name")} />
              </Field>
              <Field label={t("phone")} error={errors.phone?.message}>
                <input className={inputClass} placeholder={t("phonePlaceholder")} inputMode="tel" autoComplete="tel" {...register("phone")} />
              </Field>
              {/* Optional, so it waits behind a link: three equal fields read as three required ones. */}
              {emailOpen || emailEntered || errors.email ? (
                <Field label={t("email")} error={errors.email?.message} hint={t("emailHint")}>
                  <input
                    className={inputClass}
                    placeholder={t("emailPlaceholder")}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoFocus={emailOpen && !emailEntered}
                    {...register("email")}
                  />
                </Field>
              ) : (
                <button
                  type="button"
                  onClick={() => setEmailOpen(true)}
                  className="inline-flex min-h-11 items-center self-start text-[15px] font-semibold underline underline-offset-4 hover:no-underline"
                >
                  {tv("addEmail")}
                </button>
              )}
            </div>
            <p className="text-sm text-muted">{tv("guestNote")}</p>
          </Step>

          <Step n={2} title={t("deliverySection")}>
            {lines.some((l) => l.adult) && (
              <div className="flex items-start gap-3 rounded-[16px] bg-ink p-4 text-white">
                <span aria-hidden className="mt-0.5 h-4 w-4 shrink-0 rounded-[5px] bg-white/20" />
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-bold">{t("discreetTitle")}</span>
                  <span className="text-[14px] leading-[20px] text-on-dark-2">{t("discreetText")}</span>
                </span>
              </div>
            )}
            <div role="radiogroup" aria-label={t("method")} className="grid gap-2.5 lg:grid-cols-2">
              <RadioCard value="courier" {...register("method")}>
                <OptionText
                  title={t("methodCourier")}
                  note={tv("courierNote", { hours: commerce.delivery.tashkentHours, days: localizedOr(commerce.delivery.regionsNote, locale, tdl("regionsTime")), fee: formatMoney(pricing.shippingFee, locale) })}
                />
              </RadioCard>
              <RadioCard value="pickup" {...register("method")}>
                <OptionText title={t("methodPickup")} note={tp("pickupNote", { address: locale === "ru" ? BRAND.legal.addressRu : BRAND.legal.address })} />
              </RadioCard>
            </div>
            {method === "pickup" ? (
              <div className="rounded-[14px] bg-tile p-4">
                <p className="text-[15px] font-semibold text-ink">{t("pickupPoint")}</p>
                <p className="mt-1 text-sm text-ink-2">{locale === "ru" ? BRAND.legal.addressRu : BRAND.legal.address}</p>
                <p className="mt-1 text-sm text-muted">{t("pickupPointNote")}</p>
              </div>
            ) : null}
            {method !== "pickup" ? <LocationPicker value={pin} onChange={setPin} onAddress={applyReverse} locale={locale} /> : null}
            <div className={cn("grid gap-3.5 lg:grid-cols-[260px_minmax(0,1fr)]", method === "pickup" && "hidden")}>
              <Field label={t("region")} error={errors.region?.message}>
                <div className="relative">
                  <select className={cn(inputClass, "appearance-none pr-11")} autoComplete={NO_AUTOFILL} {...register("region", { onChange: onRegionChange })}>
                    <option value="">{t("regionPlaceholder")}</option>
                    {REGION_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {tr(key)}
                      </option>
                    ))}
                  </select>
                  <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </Field>
              <Field label={region === "tashkentCity" ? tv("district") : tv("town")} error={errors.district?.message}>
                <div className="relative">
                  {/* Keyed by region: a new list mounts a new select, which takes the form's value. */}
                  <select key={region || "none"} className={cn(inputClass, "appearance-none pr-11")} autoComplete={NO_AUTOFILL} {...register("district")}>
                    <option value="">{region ? tv("districtPlaceholder") : tv("regionFirst")}</option>
                    {districtsOf(region).map((d) => (
                      <option key={d.value} value={d.value}>
                        {d[locale]}
                      </option>
                    ))}
                  </select>
                  <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </Field>
            </div>
            {method !== "pickup" && region && region !== "tashkentCity" ? (
              <div className="flex items-center gap-3 rounded-[14px] bg-tile px-4 py-3">
                <span className="inline-flex h-12 shrink-0 items-center rounded-[12px] bg-bg px-2.5">
                  <CarrierMark id="bts" height={36} />
                </span>
                <span className="text-sm leading-5 text-ink-2">{t("btsNote", { days: localizedOr(commerce.delivery.regionsNote, locale, tdl("regionsTime")) })}</span>
              </div>
            ) : null}
            <div className={cn(method === "pickup" && "hidden")}>
              <Field label={tv("street")} error={errors.street?.message}>
                <input className={inputClass} placeholder={tv("streetPlaceholder")} autoComplete={NO_AUTOFILL} {...register("street")} />
              </Field>
            </div>
            {/* Optional, so they wait behind one link (CJM phase 1): three empty boxes read as three more things to do. */}
            {detailsOpen || detailsEntered ? (
              <>
                <div className={cn("grid gap-3.5 lg:grid-cols-[200px_minmax(0,1fr)]", method === "pickup" && "hidden")}>
                  <Field label={tv("apartment")}>
                    <input className={inputClass} autoFocus={detailsOpen && !detailsEntered && method !== "pickup"} {...register("apartment")} />
                  </Field>
                  <Field label={tv("landmark")}>
                    <input className={inputClass} placeholder={tv("landmarkPlaceholder")} {...register("landmark")} />
                  </Field>
                </div>
                <Field label={t("note")}>
                  <input className={inputClass} placeholder={t("notePlaceholder")} autoFocus={detailsOpen && !detailsEntered && method === "pickup"} {...register("note")} />
                </Field>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setDetailsOpen(true)}
                className="inline-flex min-h-11 items-center self-start text-left text-[15px] font-semibold underline underline-offset-4 hover:no-underline"
              >
                {method === "pickup" ? tv("addNote") : tv("addDetails")}
              </button>
            )}
          </Step>

          <Step n={3} title={t("paymentTitle")}>
            <div role="radiogroup" aria-label={t("paymentTitle")} className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5">
              {allProviders.map((id) => (
                <RadioCard
                  key={id}
                  name="pay-choice"
                  value={id}
                  disabled={cashOnlyCart}
                  aria-describedby="payment-note"
                  checked={!cashOnlyCart && payChoice === id}
                  onChange={() => choosePay(id)}
                  className={cashOnlyCart ? "cursor-not-allowed bg-tile p-3.5 lg:p-4" : "p-3.5 lg:p-4"}
                >
                  <span className="flex flex-col items-start gap-1.5">
                    <span className="flex items-center gap-3">
                      {PROVIDER_MARKS[id].map((mark) => (
                        <PaymentMark key={mark} id={mark} size={PROVIDER_MARKS[id].length > 1 ? "md" : "lg"} className={cn("h-8 justify-start bg-transparent px-0 text-xl", PROVIDER_MARKS[id].length === 1 && "max-lg:[&_img]:!h-6")} />
                      ))}
                    </span>
                    <span className="text-[13px] leading-[18px] text-ink-2 lg:text-sm">{cashOnlyCart ? t("blockedOnline") : tv("online", { provider: ONLINE_PROVIDER_LABELS[id] })}</span>
                  </span>
                </RadioCard>
              ))}
              <RadioCard name="pay-choice" value="cod" checked={payChoice === "cod"} onChange={() => choosePay("cod")} className="p-3.5 lg:p-4">
                <OptionText title={tv("codTitle")} note={tv("codSub")} bold />
              </RadioCard>
            </div>
            {errors.provider?.message && (
              <p role="alert" className="text-sm font-semibold text-red">
                {errors.provider.message}
              </p>
            )}
            <p id="payment-note" role="status" className={cashOnlyCart && allProviders.length ? "rounded-xl bg-tint-peach p-3 text-sm text-ink" : "text-sm text-muted"}>{onlineProviders.length ? tv("gatewayNote") : cashOnlyCart && allProviders.length ? t("payCashOnly", { names: cashOnlyNames.join(", ") }) : t("payUnavailable")}</p>
          </Step>
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-[calc(var(--header-sticky)+16px)]">
          <div className="flex flex-col gap-3.5 rounded-[20px] bg-tile p-5 lg:p-7">
            <h2 className="hidden text-[22px] font-bold lg:block">{t("summary")}</h2>
            {promoCodes && (
              <PromoCodeField
                code={discount.code}
                amount={applied?.kind === "promo" || applied?.kind === "referral" ? extra : null}
                failure={discount.failure}
                pending={discount.pending}
                offer={campaign && campaignAmount > 0 ? { code: campaign.code, display: campaign.display, amount: campaignAmount } : null}
                onApply={discount.apply}
                onRemove={discount.remove}
              />
            )}
            {hasFormula && <DoctorCodeField value={doctorCode} onChange={setDoctorCode} />}
            <SummaryRow label={tv("itemsRow", { count: totals.itemCount })} value={formatMoney(totals.subtotal, locale)} />
            {totals.discount > 0 && (
              <SummaryRow label={tc("discount")} value={`−${formatMoney(totals.discount, locale)}`} sale />
            )}
            {loyalty.redeemable && <PointsField phone={watch("phone") ?? ""} applied={pointsApplied} maxSharePercent={loyalty.maxSharePercent} />}
            {firstOrder.mode === "auto" && phone9 && !phoneToken && sessionPhone9 !== phone9 && !(pointsToken && pointsPhone === phone9) && (
              <PhoneProofField phone={watch("phone") ?? ""} percent={firstOrder.percent} onProven={(p9, token) => setPhoneProof({ phone9: p9, token })} />
            )}
            {applied && extra > 0 && (
              <SummaryRow
                label={
                  applied.kind === "promo"
                    ? tv("promo.row", { code: applied.code })
                    : applied.kind === "referral"
                      ? tv("referralRow", { code: applied.code, percent: applied.percent })
                      : applied.kind === "first_order"
                        ? tv("firstOrderRow", { percent: applied.percent })
                        : ""
                }
                value={`−${formatMoney(extra, locale)}`}
                sale
              />
            )}
            {pointsApplied > 0 && <SummaryRow label={tv("points.row")} value={`−${formatMoney(pointsApplied, locale)}`} />}
            <SummaryRow
              label={tc("shipping")}
              value={totals.shipping === 0 ? tc("free") : formatMoney(totals.shipping, locale)}
            />
            <div className="flex items-baseline justify-between gap-3 border-t border-line-strong pt-3.5 text-[22px] font-bold lg:border-line lg:text-[26px]">
              <span>{tc("total")}</span>
              <span>{formatMoney(grandTotal, locale)}</span>
            </div>
            {pointsEarn > 0 && <p className="text-sm font-medium text-ink">{tv("points.earn", { points: formatNumber(pointsEarn) })}</p>}
            <FirstOrderNote
              offer={firstOrder}
              state={firstOrderState}
              applied={applied?.kind ?? null}
              promoEntered={Boolean(discount.code)}
            />
            {totals.hasSubscription && (
              <p className="text-sm text-ink-2">
                {ts("recurringSummary", { amount: formatMoney(totals.recurringTotal, locale) })} {ts("benefitControl")}
              </p>
            )}
            {savings > 0 && (
              <span className="inline-flex h-[30px] items-center self-start rounded-pill bg-chip-strong px-2.5 text-sm font-semibold">
                {tc("savings", { amount: formatMoney(savings, locale) })}
              </span>
            )}
            {serverError && (
              <p ref={errorRef} tabIndex={-1} role="alert" className="scroll-mt-24 rounded-sm bg-red/10 px-4 py-3 text-sm font-medium text-red outline-none">
                {serverError}
              </p>
            )}
            <Button type="submit" size="lg" className="mt-1 hidden h-14 w-full rounded-[14px] lg:inline-flex" disabled={submitting}>
              {submitting ? t("submitting") : t("submit")}
            </Button>
            <Checkbox {...register("smsConsent")} className="items-start text-sm leading-[19px] text-ink-2">
              {t("smsConsentLabel")}
            </Checkbox>
            {emailEntered && (
              <Checkbox {...register("subscribe")} className="items-start text-sm leading-[19px] text-ink-2">
                {t("subscribeLabel")}
              </Checkbox>
            )}
            <p className="text-[13px] leading-[18px] text-muted">
              {tv.rich("consent", {
                delivery: (chunks) => <Link href="/delivery" className="underline">{chunks}</Link>,
                payment: (chunks) => <Link href="/payment" className="underline">{chunks}</Link>,
                guarantee: (chunks) => <Link href="/guarantee" className="underline">{chunks}</Link>,
                privacy: (chunks) => <Link href="/privacy" className="underline">{chunks}</Link>,
                offer: (chunks) => <Link href="/offer" className="underline">{chunks}</Link>,
              })}
            </p>
            <p className="text-[13px] leading-[18px] text-muted">
              {tv("supportHours", { hours: tcon("workHours") })}{" "}
              <a href={`tel:${BRAND.contact.phoneHref}`} className="font-semibold text-ink underline">
                {BRAND.contact.phone}
              </a>
            </p>
            <UpsellSavingsBar />
          </div>
          <div className="hidden flex-col divide-y divide-line rounded-[20px] border border-line px-5 text-sm leading-[19px] lg:flex [&>*]:py-3.5">
            {lines.some((l) => isOfficialBrand(productBrand(l.slug)?.slug)) && (
              <TrustRow d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5">{tc("trustOfficial")}</TrustRow>
            )}
            <TrustRow d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4">{tc("trustGuarantee")}</TrustRow>
            {/* "Secure payment" describes an online gateway; with cash only it promised something that does not exist. */}
            {onlineProviders.length > 0 && <TrustRow d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5">{tc("trustSecure")}</TrustRow>}
            <TrustRow d="M4 5h16v11H9l-5 4z">{onlineProviders.length ? t("operatorNote") : cashOnlyCart && allProviders.length ? t("cashOnlyItem") : t("payUnavailable")}</TrustRow>
            <PaymentMarks ids={paymentMarks(onlineProviders)} size="sm" label={t("paymentTitle")} className="pt-1" />
          </div>
        </aside>
      </div>

      <div
        data-buy-bar
        className="fixed inset-x-0 bottom-[var(--tab-bar)] z-40 flex h-[var(--buy-bar)] items-center gap-2.5 border-t border-line bg-bg px-4 lg:hidden"
      >
        <div className="flex shrink-0 flex-col">
          <span className="text-[13px] text-ink-2">{tc("total")}</span>
          <span className="text-[19px] font-bold leading-[23px]">{formatMoney(grandTotal, locale)}</span>
        </div>
        <Button type="submit" size="lg" className="min-w-0 flex-1 rounded-[14px]" disabled={submitting}>
          {submitting ? t("submitting") : t("submit")}
        </Button>
      </div>
    </form>
  );
}

/*
  What the summary says about the first-order discount. Each line is true for
  this deployment: "applied automatically" only where the server applies it,
  "the operator applies it" only where nobody else can, nothing when it is off.
*/
function FirstOrderNote({
  offer,
  state,
  applied,
  promoEntered,
}: {
  offer: FirstOrderOffer;
  state: "applies" | "returning" | "needs_phone" | "off" | undefined;
  applied: "promo" | "first_order" | "referral" | "points" | null;
  promoEntered: boolean;
}) {
  const tv = useTranslations("cart.v3");
  const percent = offer.percent;
  let text: string | null = null;
  // A code is not added to the first-order discount, so once one is applied the note would promise a second one.
  if (offer.mode === "operator") text = applied === "promo" ? null : tv("firstOrderNote", { percent });
  else if (offer.mode === "auto") {
    if (applied === "first_order") text = promoEntered ? tv("firstOrderWins") : tv("firstOrderApplied", { percent });
    else if ((applied === "promo" || applied === "referral") && state === "applies") text = tv("promoWins");
    else if (!state || state === "needs_phone") text = tv("firstOrderAuto", { percent });
  }
  if (!text) return null;
  return (
    <p aria-live="polite" className={cn("text-sm", applied === "first_order" && !promoEntered ? "font-semibold text-ink" : "text-ink-2")}>
      {text}
    </p>
  );
}

function Heading({ count, crumbsOnly = false }: { count?: number; crumbsOnly?: boolean }) {
  const tc = useTranslations("cart");
  const tv = useTranslations("cart.v3");
  const tp = useTranslations("product");
  return (
    <div className="flex flex-col gap-2 lg:gap-3.5">
      <nav aria-label={tp("breadcrumbHome")} className="hidden gap-2 text-sm text-muted lg:flex">
        <Link href="/" className="hover:text-ink">{tp("breadcrumbHome")}</Link>
        <span aria-hidden>/</span>
        <span className="text-ink">{tc("title")}</span>
      </nav>
      {!crumbsOnly && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-baseline gap-2.5 lg:gap-3.5">
            <h1 className="text-[28px] font-extrabold leading-[34px] lg:text-[52px] lg:leading-[56px] lg:tracking-[-0.02em]">{tc("title")}</h1>
            {count != null && <span className="text-[15px] text-muted lg:text-[17px]">{tv("itemsCount", { count })}</span>}
          </div>
          {/* v2: where the customer is — the cart, the form below it, then the operator's confirmation call. */}
          <ol className="hidden items-center gap-2 text-sm font-semibold lg:flex">
            {(["stepCart", "stepDetails", "stepConfirm"] as const).map((key, i) => (
              <li key={key} aria-current={i === 0 ? "step" : undefined} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-px w-4 bg-line-strong" />}
                <span className={cn("flex h-10 items-center gap-2 rounded-full pl-1.5 pr-4", i === 0 ? "bg-ink text-white" : "bg-tile text-ink")}>
                  <span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold", i === 0 ? "bg-yellow text-ink" : "bg-bg")}>
                    {i + 1}
                  </span>
                  {tv(key)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function EmptyCart({ recommended }: { recommended: RailProduct[] }) {
  const tv = useTranslations("cart.v3");
  const common = useTranslations("common");
  const home = useTranslations("home");
  // Cut-out pack shots first, as on every other rail.
  const picks = recommended
    .filter((p) => p.inStock && !takenOnItsOwn(p) && (p.assortment ?? "core") === "core")
    .sort((a, b) => Number(!productCutout(a.slug)) - Number(!productCutout(b.slug)))
    .slice(0, 6);
  return (
    <div className="flex flex-col gap-8 lg:gap-12">
      <div className="hidden lg:block">
        <Heading crumbsOnly />
      </div>
      <section className="flex flex-col items-center gap-3.5 rounded-[28px] bg-tile px-6 py-12 text-center lg:rounded-[32px] lg:px-8 lg:py-16">
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-bg">
          <svg viewBox="0 0 24 24" aria-hidden className="h-11 w-11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
        </span>
        <h1 className="mt-1.5 text-[28px] font-extrabold leading-[34px] lg:text-h-page lg:leading-[42px]">{tv("emptyTitle")}</h1>
        <p className="max-w-[520px] text-base leading-6 text-ink-2 lg:text-[17px] lg:leading-[26px]">{tv("emptyText")}</p>
        <div className="mt-2.5 flex flex-wrap justify-center gap-2.5">
          <Link href="/products" className={cn(buttonVariants("primary", "lg"), "h-14 rounded-[14px] px-8")}>
            {tv("emptyShop")}
          </Link>
          <Link href="/quiz" className={cn(buttonVariants("secondary", "lg"), "h-14 rounded-[14px] bg-transparent")}>
            {common("quiz")}
          </Link>
        </div>
      </section>
      {picks.length > 0 && (
        <section aria-labelledby="cart-picks" className="flex flex-col gap-3.5 lg:gap-6">
          <h2 id="cart-picks" className="text-[22px] font-bold leading-7 lg:text-h-section lg:leading-9">
            {home("catalog.title")}
          </h2>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-[repeat(auto-fill,minmax(188px,1fr))] md:gap-x-3 md:gap-y-6">
            {picks.map((p, i) => (
              <div key={p.id} className="h-full">
                <ProductCard product={p} index={i} priority={i < 2} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section id={n === 3 ? "cart-payment" : undefined} className="flex scroll-mt-[calc(var(--header-sticky)+16px)] flex-col gap-4 rounded-[20px] border border-line p-[18px] lg:gap-[18px] lg:p-7">
      <h2 className="flex items-center gap-2.5 text-[19px] font-bold leading-[26px] lg:gap-3 lg:text-xl">
        <span aria-hidden className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-ink text-[15px] text-white lg:h-9 lg:w-9 lg:text-base">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function OptionText({ title, note, bold = false }: { title: string; note: string; bold?: boolean }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className={cn("text-base", bold ? "font-bold" : "font-semibold")}>{title}</span>
      <span className="text-[13px] text-ink-2 lg:text-sm">{note}</span>
    </span>
  );
}

function TrustRow({ d, children }: { d: string; children: ReactNode }) {
  return (
    <span className="flex items-start gap-3">
      <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tile">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} />
        </svg>
      </span>
      <span className="pt-1">{children}</span>
    </span>
  );
}

function SummaryRow({ label, value, sale }: { label: string; value: string; sale?: boolean }) {
  return (
    <div className="flex justify-between gap-3 text-base">
      <span className="text-ink-2">{label}</span>
      <span className={sale ? "font-semibold text-red" : undefined}>{value}</span>
    </div>
  );
}

/*
  The error used to be a span inside the <label>, which made it part of the
  control's accessible *name*. So the message sits outside the label, is tied
  to the control by id, and the control gets aria-invalid. role="alert" so a
  message appearing after the submit button was pressed is announced.
*/
function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactElement<Record<string, unknown>>;
}) {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");
  const control = cloneElement(children, {
    id: fieldId,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy || undefined,
  });

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={fieldId} className="text-sm font-medium text-ink-2">
        {label}
      </label>
      {control}
      {hint && (
        <span id={hintId} className="text-[13px] text-muted">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-sm text-red">
          {error}
        </span>
      )}
    </div>
  );
}
