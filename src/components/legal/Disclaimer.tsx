import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * Law-mandated БАД warning (UZ "Reklama to'g'risida" qonuni, art. 35):
 * every page selling/advertising a supplement must carry a clear, contrasting
 * "Dori vositasi emas" notice. Use `variant="product"` on product pages and
 * `variant="article"` on editorial content, `variant="formula"` on the infant
 * formula shelf (lib/catalog/formula.ts) — formula is not a supplement.
 */
export function Disclaimer({
  variant = "product",
  className,
}: {
  variant?: "product" | "article" | "formula";
  className?: string;
}) {
  const t = useTranslations("legal");
  const text = variant === "article" ? t("articleDisclaimer") : variant === "formula" ? t("formulaWarning") : t("warning");

  const cut = text.indexOf(". ");
  const lead = cut > 0 ? text.slice(0, cut + 1) : text;
  const rest = cut > 0 ? text.slice(cut + 1) : "";

  return (
    <div
      role="note"
      className={cn("flex items-center gap-3.5 rounded-[20px] bg-tile p-4 text-sm leading-5 text-ink-2 lg:px-6", className)}
    >
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-[15px] font-bold text-ink">
        i
      </span>
      <p>
        <b className="font-bold text-ink">{lead}</b>
        {rest}
      </p>
    </div>
  );
}
