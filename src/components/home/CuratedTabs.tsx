"use client";

import { useState, type ReactNode } from "react";
import { useRecoTracking } from "@/components/personalization/RecoTracking";
import type { RecoItem } from "@/lib/reco/lists";
import { chipClass } from "@/components/ui/Chip";

export interface CuratedItem {
  id: string;
  tracking: RecoItem;
  /** The tab keys this card belongs to; the default selection uses "all". */
  tabs: string[];
  node: ReactNode;
}

/*
  "Sara mahsulotlar" (design v2): the heading with category chips beside it.
  The cards are rendered on the server; a chip only picks which of them show.
*/
export function CuratedTabs({
  head,
  more,
  label,
  tabs,
  items,
  limit = 8,
}: {
  head: ReactNode;
  /** The "all products" link, at the row's right end. */
  more?: ReactNode;
  label: string;
  tabs: { key: string; label: string }[];
  items: CuratedItem[];
  limit?: number;
}) {
  const [active, setActive] = useState(tabs[0]?.key ?? "all");
  const shown = items.filter((i) => i.tabs.includes(active)).slice(0, limit);
  const tracking = useRecoTracking<HTMLDivElement>("home_popular", shown.map((i) => i.tracking));
  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="flex min-w-0 items-end justify-between gap-4 lg:items-center lg:justify-start lg:gap-5">
          {head}
          <span className="lg:hidden">{more}</span>
          {tabs.length > 1 && (
            <div role="group" aria-label={label} className="no-scrollbar hidden gap-2 overflow-x-auto lg:flex">
              {tabs.map((tab) => (
                <button key={tab.key} type="button" aria-pressed={tab.key === active} onClick={() => setActive(tab.key)} className={chipClass(tab.key === active)}>
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {tabs.length > 1 && (
          <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:hidden">
            {tabs.map((tab) => (
              <button key={tab.key} type="button" aria-pressed={tab.key === active} onClick={() => setActive(tab.key)} className={chipClass(tab.key === active)}>
                {tab.label}
              </button>
            ))}
          </div>
        )}
        <span className="hidden lg:block">{more}</span>
      </div>
      <div {...tracking} className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-4 md:gap-x-4 md:gap-y-7">
        {shown.map((item, i) => (
          <div key={active + item.id} style={{ animationDelay: `${i * 32}ms` }} className={i >= 6 ? "shop-enter h-full max-md:hidden" : "shop-enter h-full"}>
            {item.node}
          </div>
        ))}
      </div>
    </>
  );
}
