import Image from "next/image";
import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/lib/shopflow/types";
import { cutoutOf } from "@/lib/catalog/product-facts";

/*
  Pieces /brands and /brands/[slug] share (design v2: BrandsIndex, BrandPage).
  Every number here is counted from the catalogue the page already read.
*/

export const LEAD_BRAND = "swiss-energy";
const CROSS = "M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z";

export interface BrandLine {
  category: Category;
  products: Product[];
}

/** The brand's products grouped by catalogue shelf, biggest first. */
export function brandLines(products: Product[], categories: Category[]): BrandLine[] {
  return categories
    .map((category) => ({ category, products: products.filter((p) => p.categorySlug === category.slug) }))
    .filter((l) => l.products.length > 0)
    .sort((a, b) => b.products.length - a.products.length);
}

/** The catalogue shelf narrowed to one brand — the count on the link is what the shelf shows. */
export function lineHref(line: BrandLine, brandSlug: string) {
  return `/products/${line.category.slug}?brand=${brandSlug}`;
}

/** Swiss Energy keeps its red square with the cross (CLAUDE.md, Istisno 1); other brands get none. */
export function BrandMark({ slug, size = "md" }: { slug: string; size?: "sm" | "md" | "lg" }) {
  if (slug !== LEAD_BRAND) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center bg-swiss text-white",
        size === "lg" ? "h-14 w-14 rounded-[14px] lg:h-16 lg:w-16 lg:rounded-2xl" : size === "md" ? "h-12 w-12 rounded-xl lg:h-[52px] lg:w-[52px]" : "h-10 w-10 rounded-[10px]",
      )}
    >
      <svg viewBox="0 0 32 32" className={size === "sm" ? "h-5 w-5" : "h-[26px] w-[26px] lg:h-[30px] lg:w-[30px]"} fill="currentColor">
        <path d={CROSS} />
      </svg>
    </span>
  );
}

export function LineList({ lines, brandSlug }: { lines: BrandLine[]; brandSlug: string }) {
  if (lines.length === 0) return null;
  return (
    <ul className="border-t border-line">
      {lines.map((l) => (
        <li key={l.category.id}>
          <Link href={lineHref(l, brandSlug)} className="flex min-h-12 items-center justify-between gap-4 border-b border-line py-3 text-base font-bold hover:underline">
            {l.category.name}
            <span className="whitespace-nowrap font-semibold text-muted">
              {l.products.length} <span aria-hidden>→</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/*
  Pack shots standing on a shelf, one group per line with a divider between
  groups and the line's name under it. Decoration only: the products are
  linked from the lines and the grid.
*/
export function BrandShelf({ lines, className, footer }: { lines: BrandLine[]; className?: string; footer?: ReactNode }) {
  const groups = lines
    .slice(0, 2)
    .map((l, i) => ({ line: l, shots: l.products.map((p) => cutoutOf(p)).filter((s): s is string => Boolean(s)).slice(0, i === 0 ? 3 : 2) }))
    .filter((g) => g.shots.length > 0);
  if (groups.length === 0) return null;
  return (
    <div aria-hidden className={cn("relative flex flex-col justify-end bg-tile px-5 pb-5 pt-8 lg:px-10 lg:pb-8 lg:pt-12", className)}>
      <div className="flex items-end gap-3 border-b border-line-strong lg:gap-5">
        {groups.map((g, i) => (
          <div key={g.line.category.id} className="flex min-w-0 items-end justify-around gap-2 lg:gap-4" style={{ flex: `${g.shots.length} 1 0` }}>
            {i > 0 && <span className="mr-1 h-[90px] w-px shrink-0 bg-line-strong lg:mr-1 lg:h-[200px]" />}
            {g.shots.map((src) => (
              <span key={src} className="relative aspect-square min-w-0 max-w-[220px] flex-1">
                <Image src={src} alt="" fill sizes="(max-width: 1023px) 25vw, 260px" className="origin-bottom scale-[1.3] object-contain object-bottom" />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-between gap-4 pt-4 text-xs font-bold uppercase tracking-[0.06em] text-muted lg:pt-5 lg:text-[13px]">
        {footer ?? groups.map((g) => <span key={g.line.category.id}>{g.line.category.name}</span>)}
      </div>
    </div>
  );
}

/** The ruled row of four figures under a page head. */
export function FactStrip({ facts }: { facts: { value: string; label: string }[] }) {
  return (
    <ul className={cn("grid grid-cols-2 border-y border-line", facts.length === 4 ? "lg:grid-cols-4" : facts.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
      {facts.map((f, i) => (
        <li
          key={f.label}
          className={cn(
            "flex flex-col gap-1 py-4 lg:px-6 lg:py-[22px]",
            i % 2 === 1 ? "border-l border-line pl-4" : "pr-4",
            i >= 2 && "border-t border-line lg:border-t-0",
            i > 0 && "lg:border-l lg:pl-6",
            i === 0 && "lg:pl-0",
            i === 2 && "lg:pr-6",
          )}
        >
          <span className="text-[24px] font-extrabold leading-7 tracking-[-0.02em] lg:text-[30px] lg:leading-9">{f.value}</span>
          <span className="text-[13px] leading-[18px] text-muted lg:text-sm lg:leading-5">{f.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("text-xs font-bold uppercase tracking-[0.08em] text-muted lg:text-sm", className)}>{children}</span>;
}

export function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("h-4 w-4", className)} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
