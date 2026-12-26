import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import { productCutout } from "@/lib/content/product-cutouts";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { ProductCard } from "@/components/product/ProductCard";
import { formatMoney } from "@/lib/utils";
import { HomeHead } from "./home-ui";

/** The everyday line, one can per age: a parent picks by the child's age, not by the range's names. */
const STAGES = ["picot-trilacta-1-800g", "picot-trilacta-2-800g", "picot-croissance-3-800g"];

/** Formulas given on a paediatrician's advice. `name` is the part of the product name the row's heading already says. */
const SPECIAL = [
  { key: "lineAr", match: /-ar-/, name: "Picot AR " },
  { key: "lineGest", match: /picogest/, name: "Picot Picogest " },
  { key: "linePepti", match: /pepti-junior/, name: "Picot Pepti-Junior " },
] as const;

/*
  Picot on the home page (2026-12-26): three cards by age, then the special
  formulas with their prices. Replaced ten identical tiles that showed neither
  age nor price. Infant formula rules hold (lib/catalog/formula.ts): the
  breastfeeding notice, no discount, no effect claim.
*/
export async function HomePicot({ locale, products }: { locale: Locale; products: Product[] }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tp = await getTranslations({ locale, namespace: "pages.picot" });
  const stages = STAGES.flatMap((slug) => products.filter((p) => p.slug === slug));
  const special = SPECIAL.map((line) => ({
    ...line,
    items: products.filter((p) => line.match.test(p.slug)).sort((a, b) => a.name.localeCompare(b.name, locale, { numeric: true })),
  })).filter((line) => line.items.length > 0);
  if (stages.length === 0) return null;

  return (
    <section aria-labelledby="home-picot" className="wrap">
      <div className="flex flex-col gap-5 rounded-[28px] bg-tint-blue p-5 lg:gap-6 lg:rounded-[32px] lg:p-8">
        <HomeHead id="home-picot" title={t("picotShelf")} sub={t("picotSub")} onTint href="/brands/picot" label={t("v3.all")} />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,1.15fr)]">
          <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
            {stages.map((p, i) => (
              <li key={p.id} className="w-[190px] shrink-0 md:w-[calc(33.333%-8px)] lg:w-auto">
                <ProductCard product={p} index={i} onCard />
              </li>
            ))}
          </ul>
          {special.length > 0 && (
            <div className="flex flex-col gap-4 rounded-[20px] bg-bg p-4 lg:p-5">
              <h3 className="text-[17px] font-bold leading-6">{tp("specialist")}</h3>
              <ul className="grid gap-4 md:grid-cols-3 lg:flex-1 lg:auto-rows-fr lg:grid-cols-1 lg:gap-0">
                {special.map((line) => {
                  const src = productCutout(line.items[0].slug);
                  return (
                    <li key={line.key} className="flex items-center gap-2.5 lg:gap-3 lg:border-t lg:border-line">
                      {src && (
                        <span aria-hidden className="relative block h-[72px] w-12 lg:h-[88px] lg:w-[60px] shrink-0">
                          <Image src={src} alt="" fill sizes="60px" quality={88} className="object-contain" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[15px] font-bold leading-5">{tp(line.key)}</h4>
                        <div className="grid grid-cols-2 gap-x-2 md:grid-cols-1">
                          {line.items.map((p) => (
                            <Link
                              key={p.id}
                              href={`/product/${p.slug}`}
                              className="flex min-h-11 flex-col justify-center text-[13px] leading-5 lg:text-sm hover:underline md:max-lg:py-1 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-2"
                            >
                              <span>
                                <span className="sr-only">{line.name}</span>
                                {p.name.replace(line.name, "").replace(/ (?=\d+ [gг]$)/, " · ").replace(/ (?=[gг]$)/, "\u00a0")}
                              </span>
                              <b className="whitespace-nowrap">{formatMoney(p.price, locale)}</b>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
        <Disclaimer variant="formula" className="bg-bg/60" />
      </div>
    </section>
  );
}
