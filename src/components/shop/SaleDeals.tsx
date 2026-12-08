"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/shopflow/types";
import { ProductCard } from "@/components/product/ProductCard";
import { cn } from "@/lib/utils";

/*
  Sale v2: the discounted products with shelf chips above them. Filtering is
  in place (no URL), so the page stays one cached document; a chip only
  appears for a shelf that has a discounted product.
*/
export function SaleDeals({
  products,
  shelves,
  allLabel,
  label,
}: {
  products: Product[];
  shelves: { slug: string; name: string }[];
  allLabel: string;
  label: string;
}) {
  const [shelf, setShelf] = useState<string | null>(null);
  const present = useMemo(
    () => shelves.filter((s) => products.some((p) => p.categorySlug === s.slug)),
    [shelves, products],
  );
  const shown = shelf ? products.filter((p) => p.categorySlug === shelf) : products;

  const chip = (on: boolean) =>
    cn(
      "inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-[18px] text-[15px] font-semibold transition-colors",
      on ? "bg-ink text-white" : "bg-tile text-ink hover:bg-tile-hover",
    );

  return (
    <div className="flex flex-col gap-5">
      {present.length > 1 && (
        <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
          <button type="button" aria-pressed={shelf === null} onClick={() => setShelf(null)} className={chip(shelf === null)}>
            {allLabel}
            <span className={cn("font-medium", shelf === null ? "text-on-dark-2" : "text-muted")}>{products.length}</span>
          </button>
          {present.map((s) => {
            const n = products.filter((p) => p.categorySlug === s.slug).length;
            return (
              <button key={s.slug} type="button" aria-pressed={shelf === s.slug} onClick={() => setShelf(s.slug)} className={chip(shelf === s.slug)}>
                {s.name}
                <span className={cn("font-medium", shelf === s.slug ? "text-on-dark-2" : "text-muted")}>{n}</span>
              </button>
            );
          })}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-3 md:gap-x-4 md:gap-y-6 lg:grid-cols-4">
        {shown.map((p, i) => (
          <li key={p.id} className="h-full">
            <ProductCard product={p} index={i} />
          </li>
        ))}
      </ul>
    </div>
  );
}
