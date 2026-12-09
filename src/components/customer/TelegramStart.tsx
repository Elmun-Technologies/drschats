"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTelegramLogin } from "@/lib/customer/use-telegram-login";
import { isTouchDevice, telegramAppLink } from "@/lib/customer/login-link";
import { cn } from "@/lib/utils";

/*
  One-tap «Telegram orqali» sign-in button for the checkout card and the
  first-visit popup (lib/customer/use-telegram-login.ts). Signing in is
  never a gate: it only fills the form and proves the phone.
*/
export function TelegramStart({ label, className }: { label?: string; className?: string }) {
  const t = useTranslations("account.tg");
  const locale = useLocale() === "ru" ? "ru" : "uz";
  const { state, link, start } = useTelegramLogin(locale);

  const problem = state === "denied" ? t("denied") : state === "expired" ? t("expired") : state === "error" ? t("error") : null;
  const waiting = state === "waiting" || state === "ready";

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {waiting && link ? (
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            const app = telegramAppLink(link.url);
            if (!app || !isTouchDevice()) return;
            e.preventDefault();
            window.location.href = app;
            window.setTimeout(() => {
              if (document.visibilityState === "visible") window.location.href = link.url;
            }, 1500);
          }}
          className="inline-flex h-12 items-center justify-center gap-2.5 rounded-[12px] bg-ink px-5 text-[15px] font-semibold text-white"
        >
          <TelegramGlyph />
          {t("reopen")}
        </a>
      ) : (
        <button
          type="button"
          onClick={() => void start()}
          disabled={state === "starting"}
          className="inline-flex h-12 items-center justify-center gap-2.5 rounded-[12px] bg-ink px-5 text-[15px] font-semibold text-white disabled:opacity-60"
        >
          <TelegramGlyph />
          {problem ? t("retry") : (label ?? t("cta"))}
        </button>
      )}
      {waiting && (
        <p role="status" className="text-[13px] leading-[18px] text-ink-2">
          {t("waiting")}
        </p>
      )}
      {problem && (
        <p role="alert" className="text-[13px] leading-[18px] text-ink-2">
          {problem}
        </p>
      )}
    </div>
  );
}

function TelegramGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 4L3 11l6 2.5M21 4l-3.5 16-8.5-6.5M21 4L9 13.5V19l3-3" />
    </svg>
  );
}
