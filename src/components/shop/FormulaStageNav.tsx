import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { FORMULA_STAGES, FORMULA_STAGE_UI, formulaStagePath } from "@/lib/content/formula-stages";
import { Kicker } from "@/components/brands/BrandParts";
import { cn } from "@/lib/utils";

/** The infant formula pages by age and need, linked from the shelf, the Picot landing, every formula product and each other. */
export function FormulaStageNav({ locale, current, className }: { locale: Locale; current?: string; className?: string }) {
  const ui = FORMULA_STAGE_UI[locale];
  return (
    <nav aria-label={ui.stages} className={cn("flex flex-col gap-3", className)}>
      <Kicker>{ui.stages}</Kicker>
      <ul className="flex flex-wrap gap-2">
        {FORMULA_STAGES.map((s) => (
          <li key={s.slug}>
            <Link
              href={formulaStagePath(s.slug)}
              aria-current={s.slug === current ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-bold transition-colors",
                s.slug === current ? "bg-picot text-white" : "bg-tile text-ink hover:bg-tile-hover",
              )}
            >
              {s.short[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
