"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** BlogArticle v2: the vertical contents list beside the text, marking the section being read. */
export function ArticleToc({ label, items }: { label: string; items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = items.find((i) => visible.get(i.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-160px 0px -55% 0px" },
    );
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label={label} className="flex flex-col border-l-2 border-line">
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-current={item.id === active ? "location" : undefined}
          className={cn(
            "-ml-0.5 border-l-2 py-2 pl-4 text-sm leading-5 transition-colors hover:text-ink",
            item.id === active ? "border-ink font-bold text-ink" : "border-transparent text-muted",
          )}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
