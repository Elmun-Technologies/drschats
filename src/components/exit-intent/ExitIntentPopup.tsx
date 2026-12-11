"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { BRAND } from "@/lib/brand";
import type { Locale } from "@/lib/i18n/routing";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { useCart } from "@/lib/cart/store";
import { usePromotions } from "@/lib/cart/promotions-context";
import { computeTotals } from "@/lib/cart/pricing";
import { useCommerce, usePricingRules } from "@/lib/commerce/context";
import { localizedOr } from "@/lib/commerce/settings";
import { isQuietPath, usePopups } from "@/lib/ui/popups";
import { formatMoney } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/Button";
import { PopupShell } from "@/components/marketing/PopupShell";
import { usePromoCode } from "@/lib/promo/store";
import type { LiveCampaign } from "@/lib/promo/campaign";

/*
  The leaving-visitor card: on desktop when the pointer heads for the tab
  bar, on phones when a shopper with a cart comes back to the tab.

  With something in the cart it is a reminder of that cart — the products and
  the total, one click from the order form. With an empty cart it offers the
  one channel the shop can actually deliver on: Telegram (order status,
  intake reminders, club offers). No invented voucher, no countdown, no phone
  field. Never on the order pages themselves; one marketing popup per visit
  (lib/ui/popups.ts).
*/
export function ExitIntentPopup({ campaign = null }: { campaign?: LiveCampaign | null }) {
  const t = useTranslations("exit");
  const tcamp = useTranslations("popups.campaign");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const lines = useCart((s) => s.lines);
  const promotions = usePromotions();
  const rule = useCommerce().popups.exit;
  const pricing = usePricingRules();
  const open = usePopups((s) => s.active === "exit");
  const close = usePopups((s) => s.close);

  useEffect(() => {
    if (!rule.enabled || isQuietPath(pathname)) return;
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 10) usePopups.getState().request("exit", rule);
    };
    /*
      Phones have no pointer to leave with. There the moment is a return: the
      shopper with a cart switched to another app (a messenger, a price check)
      and came back — the card reminds them of the cart once. Never with an
      empty cart: on a phone that would be an interruption with nothing in it.
    */
    const touch = window.matchMedia("(hover: none)").matches;
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > 15_000 && useCart.getState().lines.length > 0) usePopups.getState().request("exit", rule);
    };
    // Not in the first seconds: a pointer passing the tab bar on arrival is not leaving.
    const timer = window.setTimeout(() => {
      if (touch) document.addEventListener("visibilitychange", onVisibility);
      else document.addEventListener("mouseleave", onLeave);
    }, rule.delaySeconds * 1000);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname, rule]);

  const totals = computeTotals(lines, promotions, { rules: pricing });
  const hasCart = lines.length > 0;

  return (
    <PopupShell open={open} onClose={close} labelledBy="exit-title" closeLabel={t("dismiss")}>
      {hasCart ? (
        <>
          <h2 id="exit-title" className="pr-8 text-[26px] font-bold leading-8">
            {t("cartTitle", { count: totals.itemCount })}
          </h2>
          <p className="mt-2 text-base leading-6 text-ink-2">{t("cartBody")}</p>
          <ul className="mt-4 flex flex-col divide-y divide-line rounded-[16px] bg-tile px-4">
            {lines.slice(0, 3).map((l) => (
              <li key={l.lineId} className="flex justify-between gap-3 py-2.5 text-[15px]">
                <span className="line-clamp-1">{l.name}</span>
                <span className="shrink-0 text-ink-2">× {l.quantity}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between text-base font-bold">
            <span>{t("cartTotal")}</span>
            <span>{formatMoney(totals.total, locale)}</span>
          </p>
          {totals.freeShippingRemaining > 0 && (
            <p className="mt-1 text-sm text-ink-2">
              {t("cartFreeShipping", { amount: formatMoney(totals.freeShippingRemaining, locale) })}
            </p>
          )}
          {campaign && <p className="mt-3 rounded-[12px] bg-tile px-3.5 py-2.5 text-[15px] font-bold">{t("campaignLine", { code: campaign.display, percent: campaign.percent })}</p>}
          <Link
            href="/cart"
            onClick={() => {
              if (campaign && !usePromoCode.getState().code) usePromoCode.getState().setCode(campaign.code);
              close();
            }}
            className={buttonVariants("primary", "lg") + " mt-5 w-full"}
          >
            {t("cartCta")}
          </Link>
        </>
      ) : (
        <>
          <p className="text-sm font-bold uppercase tracking-widest text-ink-2">{t("badge")}</p>
          <h2 id="exit-title" className="mt-3 pr-8 text-[26px] font-bold leading-8">{localizedOr(rule.title, locale, t("title"))}</h2>
          <p className="mt-2 text-base leading-6 text-ink-2">{localizedOr(rule.body, locale, t("body"))}</p>
          <ul className="mt-4 flex flex-col gap-2 text-[15px] text-ink-2">
            {[t("perk1"), t("perk2"), t("perk3")].map((perk) => (
              <li key={perk} className="flex gap-2.5">
                <span aria-hidden className="mt-0.5 font-bold text-ink">✓</span>
                {perk}
              </li>
            ))}
          </ul>
          {campaign && (
            <>
              <p className="mt-4 rounded-[12px] bg-tile px-3.5 py-2.5 text-[15px] font-bold">{t("campaignLine", { code: campaign.display, percent: campaign.percent })}</p>
              <Link
                href={campaign.href}
                onClick={() => {
                  usePromoCode.getState().setCode(campaign.code);
                  close();
                }}
                className={buttonVariants("primary", "lg") + " mt-3 w-full"}
              >
                {tcamp("apply")}
              </Link>
            </>
          )}
          <a
            href={BRAND.social.telegram}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className={buttonVariants(campaign ? "light" : "primary", "lg") + (campaign ? " mt-2 w-full" : " mt-5 w-full")}
          >
            {t("cta")}
          </a>
          <p className="mt-3 text-center text-[13px] text-muted">{t("promise")}</p>
        </>
      )}
    </PopupShell>
  );
}
