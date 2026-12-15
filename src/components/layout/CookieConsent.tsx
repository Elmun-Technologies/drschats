"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { useConsent, writeConsent } from "@/lib/analytics/consent";

/*
  One compact bar with two equal answers (tighter on phones since CJM phase 1,
  where it covered a quarter of the first screen). Nothing that measures the visit
  (analytics tags, the first-party journey) runs until «Qabul qilish»
  (lib/analytics/consent.ts); «Rad etish» is remembered just the same, so
  the bar does not return on every page.
*/
export function CookieConsent() {
  const t = useTranslations("cookie");
  const consent = useConsent();

  // "unknown" is the server render and hydration: the bar is drawn, and the
  // head script hides it at once for a visitor who already answered.
  if (consent === "granted" || consent === "denied") return null;

  return (
    <div
      data-miniapp-hide
      data-cookie-bar
      role="region"
      aria-label={t("label")}
      className="fixed inset-x-3 bottom-[calc(var(--bottom-nav)+0.75rem)] z-50 mx-auto flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border border-line bg-bg px-3.5 py-2.5 shadow-pop lg:gap-y-2 lg:px-4 lg:py-3"
    >
      <p className="min-w-0 flex-1 basis-[220px] text-xs leading-4 text-ink-2 lg:text-[13px] lg:leading-[18px]">
        {t("text")}{" "}
        <Link href="/privacy" className="text-ink underline">
          {t("more")}
        </Link>
      </p>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => writeConsent("denied")}
          className="min-h-11 rounded-full border border-line-strong px-4 text-sm font-semibold text-ink transition-colors hover:bg-tile"
        >
          {t("reject")}
        </button>
        <button
          type="button"
          onClick={() => writeConsent("granted")}
          className="min-h-11 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-black hover:text-white"
        >
          {t("accept")}
        </button>
      </div>
    </div>
  );
}
