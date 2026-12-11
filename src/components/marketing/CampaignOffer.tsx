"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useCommerce } from "@/lib/commerce/context";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { isQuietPath, usePopups } from "@/lib/ui/popups";
import { usePromoCode } from "@/lib/promo/store";
import type { LiveCampaign } from "@/lib/promo/campaign";
import { buttonVariants } from "@/components/ui/Button";
import { DiscountBadge } from "@/components/ui/Price";
import { PopupShell } from "./PopupShell";
import { SaleCountdown } from "./SaleCountdown";

/*
  The campaign card (New Year code). It takes the welcome popup's slot — same
  switch, delay and cool-down on /admin/commerce, same one-popup-per-visit
  queue — and is mounted instead of the first-order card while a campaign code
  is running (lib/promo/campaign-store.ts). The countdown is the code's own
  real end; "apply" puts the code in the cart's promo field and opens the
  shelf it is valid on.
*/
export function CampaignOffer({ campaign }: { campaign: LiveCampaign }) {
  const t = useTranslations("popups.campaign");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const rule = useCommerce().popups.welcome;
  const active = usePopups((s) => s.active === "welcome");
  const close = usePopups((s) => s.close);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!rule.enabled || isQuietPath(pathname, "welcome")) return;
    let done = false;
    const fire = () => {
      if (done) return;
      done = true;
      usePopups.getState().request("welcome", rule);
    };
    const timer = window.setTimeout(fire, rule.delaySeconds * 1000);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.35) fire();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname, rule]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(campaign.display);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard permission: the code is on screen and "apply" fills it in anyway.
    }
  };

  return (
    <PopupShell open={active} onClose={close} labelledBy="campaign-title" closeLabel={tc("close")}>
      <DiscountBadge percent={campaign.percent} />
      <h2 id="campaign-title" className="mt-4 pr-8 text-[26px] font-bold leading-8">
        {t("title", { percent: campaign.percent })}
      </h2>
      <p className="mt-2 text-base leading-6 text-ink-2">{t("body")}</p>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-[16px] bg-tile p-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{t("codeLabel")}</p>
          <p className="mt-0.5 break-all text-[24px] font-extrabold leading-8 tracking-[0.02em]">{campaign.display}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-11 shrink-0 items-center rounded-input bg-bg px-4 text-[15px] font-bold text-ink transition-colors hover:bg-tile-hover"
        >
          {copied ? t("copied") : t("copy")}
        </button>
      </div>

      <SaleCountdown endsAt={campaign.endsAt} className="mt-3 text-[15px]" />

      <div className="mt-5 flex flex-col gap-2">
        <Link
          href={campaign.href}
          onClick={() => {
            usePromoCode.getState().setCode(campaign.code);
            close();
          }}
          className={buttonVariants("primary", "lg") + " w-full"}
        >
          {t("apply")}
        </Link>
        <button type="button" onClick={close} className={buttonVariants("light", "lg") + " w-full"}>
          {t("later")}
        </button>
      </div>
      <p className="mt-3 text-center text-[13px] text-muted">{t("note")}</p>
    </PopupShell>
  );
}
