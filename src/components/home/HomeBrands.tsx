import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/routing";
import type { Category, Product } from "@/lib/shopflow/types";
import { getBrandInfos } from "@/lib/content/brand-info";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { TrackedRail } from "@/components/personalization/RecoTracking";
import { recoItems } from "@/lib/reco/lists";
import { SectionHead } from "./HomeBlocks";

const LEAD = "swiss-energy";
const CROSS = "M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z";

/*
  "Brendlar" (design v2): the lead brand as a panel — its country and line,
  its shelves with real counts, its pack shots on a shelf — and the other
  brands the catalogue carries as tiles with their product counts. On phones
  a 2×2 grid. Swiss Energy keeps its own red (CLAUDE.md, Istisno 1).
*/
export async function HomeBrands({
  locale,
  catalogue,
  featured,
  categories,
}: {
  locale: Locale;
  /** The whole catalogue: brand counts. */
  catalogue: Product[];
  /** The home page's core list, in its order: the lead brand's shelf picks from it. */
  featured: Product[];
  categories: Category[];
}) {
  const t = await getTranslations({ locale, namespace: "home.v3" });
  const brands = (await getBrandInfos(locale, catalogue)).filter((b) => b.products.length > 0).sort((a, b) => b.products.length - a.products.length);
  const lead = brands.find((b) => b.slug === LEAD);
  const others = brands.filter((b) => b.slug !== LEAD);
  if (!lead && others.length === 0) return null;

  const shelves = lead
    ? categories
        .map((c) => ({ category: c, count: lead.products.filter((p) => p.categorySlug === c.slug).length }))
        .filter((s) => s.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 3)
    : [];
  const packs = lead ? featured.filter((p) => cutoutOf(p) && lead.products.some((l) => l.id === p.id)).slice(0, 5) : [];
  const count = (n: number) => t("brands.count", { n });

  return (
    <section aria-labelledby="home-brands" className="wrap flex flex-col gap-4 lg:gap-7">
      <SectionHead id="home-brands" kicker={t("kickers.brands")} title={t("brands.title")} href="/brands" label={t("brands.all")} shortLabel={t("all")} />

      {lead && (
        <div className="hidden overflow-hidden rounded-[32px] border border-line lg:grid lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
          <div className="flex flex-col gap-3.5 p-10">
            <Link href={`/brands/${lead.slug}`} className="flex items-center gap-3.5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-swiss">
                <svg viewBox="0 0 32 32" aria-hidden className="h-[30px] w-[30px] text-white" fill="currentColor">
                  <path d={CROSS} />
                </svg>
              </span>
              <span className="flex flex-col">
                <span className="text-[34px] font-extrabold leading-9 tracking-[-0.03em]">{lead.name}</span>
                {lead.country && <span className="text-sm font-semibold text-muted">{lead.country}</span>}
              </span>
            </Link>
            {lead.text && <p className="text-base leading-[25px] text-ink-2">{lead.text}</p>}
            <ul className="mt-auto border-t border-line">
              {shelves.map((s) => (
                <li key={s.category.id}>
                  <Link href={`/brands/${lead.slug}`} className="flex min-h-12 items-center justify-between border-b border-line text-base font-bold hover:underline">
                    {s.category.name}
                    <span className="font-semibold text-muted">
                      {s.count} <span aria-hidden>→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <TrackedRail list="home_brand" items={recoItems(packs)}>
            <ul className="relative flex h-full min-w-0 items-end justify-around gap-2 bg-tile px-8 pb-14 pt-10 after:absolute after:inset-x-8 after:bottom-[55px] after:h-px after:bg-line-strong">
              {packs.map((p) => (
                <li key={p.id} data-slug={p.slug} className="relative z-10 h-[190px] w-[18%]">
                  <Link href={`/product/${p.slug}`} aria-label={p.name} className="relative block h-full">
                    <Image src={cutoutOf(p)!} alt="" fill sizes="160px" className="object-contain object-bottom transition-transform duration-300 hover:-translate-y-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </TrackedRail>
        </div>
      )}

      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-6 lg:gap-3">
        {lead && (
          <li className="lg:hidden">
            <Link href={`/brands/${lead.slug}`} className="flex h-full min-h-[68px] items-center gap-3 rounded-[20px] bg-swiss p-4 text-white">
              <svg viewBox="0 0 32 32" aria-hidden className="h-6 w-6 shrink-0" fill="currentColor">
                <path d={CROSS} />
              </svg>
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] font-bold leading-5">{lead.name}</span>
                <span className="text-[13px] text-white">{count(lead.products.length)}</span>
              </span>
            </Link>
          </li>
        )}
        {others.slice(0, 6).map((b, i) => {
          const pack = b.products.map((p) => cutoutOf(p)).find(Boolean);
          return (
            <li key={b.slug} className={cn(i >= 3 && "max-md:hidden", i >= 5 && "md:max-lg:hidden")}>
              <Link href={`/brands/${b.slug}`} className="flex h-full min-h-[68px] items-center gap-3 rounded-[20px] bg-tile p-4 transition-colors hover:bg-tile-hover">
                {pack && (
                  <span className="relative hidden h-12 w-12 shrink-0 rounded-[12px] bg-bg lg:block">
                    <Image src={pack} alt="" fill sizes="40px" className="object-contain p-1" />
                  </span>
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] font-bold leading-5 lg:text-base">{b.name}</span>
                  <span className="text-[13px] text-muted">{count(b.products.length)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
