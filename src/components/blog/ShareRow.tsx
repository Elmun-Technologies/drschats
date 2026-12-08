"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * "Ulashish: Telegram · Facebook · Havolani nusxalash" under an article;
 * `compact` is the v2 sidebar form (two small chips, no label).
 */
export function ShareRow({ url, title, compact = false }: { url: string; title: string; compact?: boolean }) {
  const t = useTranslations("blog.v3");
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const chip = cn(
    "inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-sm bg-tile px-3.5 font-semibold text-ink transition-colors hover:bg-tile-hover",
    compact ? "text-sm" : "text-[15px]",
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={cn("mr-1 text-[15px] font-semibold", compact && "sr-only")}>{t("share")}</span>
      <a className={chip} href={`https://t.me/share/url?url=${u}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">
        Telegram
      </a>
      {!compact && (
        <a className={chip} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">
          Facebook
        </a>
      )}
      <button
        type="button"
        className={chip}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            // Clipboard blocked: nothing to undo, the link is still in the address bar.
          }
        }}
      >
        {compact ? t("copyShort") : t("copyLink")}
      </button>
      <span aria-live="polite" className="basis-full text-sm text-ink-2 empty:hidden">{copied ? t("copied") : ""}</span>
    </div>
  );
}
