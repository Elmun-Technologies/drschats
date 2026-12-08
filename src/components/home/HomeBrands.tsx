import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import { getBrandInfos } from "@/lib/content/brand-info";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { TrackedRail } from "@/components/personalization/RecoTracking";
import { recoItems } from "@/lib/reco/lists";
import { ProductCard } from "@/components/product/ProductCard";
import { ARROW_RIGHT, Icon } from "./home-ui";

const LEAD = "swiss-energy";

/*
  The lead brand's panel (approved 2026-12-07): Swiss Energy on its own red
  (CLAUDE.md, Istisno 1) with four of its products from the home page's list,
  in that list's order. No Swiss Energy product in the catalogue, no panel.
*/
export async function HomeBrands({
  locale,
  catalogue,
  featured,
}: {
  locale: Locale;
  /** The whole catalogue: which products are the brand's. */
  catalogue: Product[];
  /** The home page's core list, in its order: the panel picks from it. */
  featured: Product[];
}) {
  const t = await getTranslations({ locale, namespace: "home.v3.brands" });
  const lead = (await getBrandInfos(locale, catalogue)).find((b) => b.slug === LEAD);
  if (!lead) return null;
  const ids = new Set(lead.products.map((p) => p.id));
  const picks = featured.filter((p) => cutoutOf(p) && ids.has(p.id)).slice(0, 4);
  if (picks.length === 0) return null;

  return (
    <section aria-labelledby="home-brand" className="wrap">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 rounded-[28px] bg-swiss p-5 text-white lg:grid-cols-[260px_minmax(0,1fr)] lg:rounded-[32px] lg:p-8 xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="flex flex-col items-start">
          <span aria-hidden className="relative h-12 w-12 rounded-xl bg-bg">
            <span className="absolute left-5 top-[9px] h-[30px] w-2 bg-swiss" />
            <span className="absolute left-[9px] top-5 h-2 w-[30px] bg-swiss" />
          </span>
          <h2 id="home-brand" className="mt-4 text-[38px] font-bold leading-[40px] tracking-[-0.03em] lg:mt-5 lg:text-[48px] lg:leading-[48px]">
            {lead.name}
          </h2>
          {lead.text && <p className="mt-3 text-[15px] leading-[22px] text-white">{lead.text}</p>}
          <Link
            href={`/brands/${lead.slug}`}
            className="mt-5 inline-flex h-[52px] items-center gap-2.5 rounded-full bg-bg pl-6 pr-2.5 text-[15px] font-bold text-ink lg:mt-auto"
          >
            {t("go")}
            <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white">
              <Icon d={ARROW_RIGHT} className="h-4 w-4" />
            </span>
          </Link>
        </div>
        <TrackedRail list="home_brand" items={recoItems(picks)}>
          <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 text-ink lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {picks.map((p, i) => (
              <li key={p.id} className="w-[190px] shrink-0 lg:w-auto">
                <ProductCard product={p} index={i} onCard />
              </li>
            ))}
          </ul>
        </TrackedRail>
      </div>
    </section>
  );
}
