import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { getIngredients, getSynergy } from "@/lib/content/ingredients.sanity";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { getAllProducts } from "@/lib/shop/all-products";
import { cutoutOf } from "@/lib/catalog/product-facts";
import type { Product } from "@/lib/shopflow/types";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { Link } from "@/lib/i18n/navigation";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { ingredientTopicSlug } from "@/components/health/topic-links";
import { Breadcrumbs, H2, KICKER, QuizBanner, TINTS, ingredientSymbol, splitIngredientName, type Tint } from "@/components/health/v2";
import { FactTiles } from "@/components/ui/FactTiles";
import { cn } from "@/lib/utils";

export const revalidate = 60;

/* Each nutrient keeps one light tint, as on the Ingredients board; zinc sits on the neutral tile. */
const NEUTRAL: Tint = { bg: "bg-tile", fg: "text-ink", solid: "bg-ink" };
const CARD_TINT: Record<string, Tint> = {
  "vitamin-c": TINTS.blue,
  zinc: NEUTRAL,
  biotin: TINTS.magenta,
  "vitamin-d3": TINTS.peach,
  "vitamin-b12": TINTS.flame,
  "vitamin-k2": TINTS.mocha,
  calcium: TINTS.mocha,
  magnesium: TINTS.peri,
  collagen: TINTS.magenta,
  iron: TINTS.flame,
  "epa-dha": TINTS.blue,
  probiotics: TINTS.peri,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "ingredients", "/ingredients");
}

export default async function IngredientsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, prod, products, vitamins] = await Promise.all([
    getTranslations("ingredients_page"),
    getTranslations("product"),
    getAllProducts({ locale }),
    getHealthTopics(locale, "vitamin").catch(() => []),
  ]);
  const [ingredients, synergy] = await Promise.all([getIngredients(locale), getSynergy(locale)]);
  const bySlug = new Map(products.items.map((p) => [p.slug, p]));
  const vitaminSlugs = new Set(vitamins.map((v) => v.slug));
  const cards = ingredients.map((ing) => ({
    ing,
    inside: ing.inProducts.map((slug) => bySlug.get(slug)).filter((p): p is Product => !!p),
    href: vitaminSlugs.has(ingredientTopicSlug(ing.slug)) ? `${TOPIC_BASE_PATH.vitamin}/${ingredientTopicSlug(ing.slug)}` : null,
  }));
  const inCatalog = cards.filter((c) => c.inside.length > 0).length;
  const groups = (["boost", "block"] as const)
    .map((type) => ({ type, pairs: synergy.filter((s) => s.type === type) }))
    .filter((g) => g.pairs.length > 0);

  return (
    <div className="wrap flex flex-col gap-12 pb-10 pt-1 lg:gap-[88px] lg:pb-[72px] lg:pt-5">
      <JsonLd data={breadcrumbLd([{ name: t("title"), url: `${SITE_URL}/${locale}/ingredients` }])} />

      <div className="flex flex-col gap-6 lg:gap-8">
        <div className="flex flex-col gap-4 lg:gap-6">
          <Breadcrumbs label={prod("breadcrumb")} items={[{ name: prod("breadcrumbHome"), href: "/" }, { name: t("title") }]} />
          <header className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
            <div className="flex flex-col gap-3 lg:gap-5">
              <h1 className="text-[36px] font-extrabold leading-[40px] tracking-[-0.035em] lg:text-[64px] lg:leading-[68px]">{t("title")}</h1>
              <p className="max-w-[640px] text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">{t("subtitle")}</p>
            </div>
            <div>
              <FactTiles
                facts={[
                  { value: String(ingredients.length), label: t("stats.nutrients", { n: ingredients.length }) },
                  { value: String(inCatalog), label: t("stats.inCatalog") },
                ]}
              />
            </div>
          </header>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4 xl:grid-cols-4">
          {cards.map(({ ing, inside, href }) => {
            const tint = CARD_TINT[ing.slug] ?? NEUTRAL;
            const { name, form } = splitIngredientName(ing.name);
            return (
              <li key={ing.slug} id={ing.slug} className="h-full scroll-mt-[calc(var(--header-sticky)+16px)]">
                <article className={cn("flex h-full flex-col gap-2 rounded-[24px] p-5 lg:rounded-[28px] lg:p-6", tint.bg)}>
                  <span aria-hidden className={cn("text-[44px] font-extrabold leading-[48px] tracking-[-0.05em] lg:text-[72px] lg:leading-[76px]", tint.fg)}>
                    {ingredientSymbol(ing.slug, name)}
                  </span>
                  <h2 className="mt-2 text-[20px] font-bold leading-[26px] lg:mt-8">
                    {href ? (
                      <Link href={href} className="underline-offset-2 hover:underline">
                        {name}
                      </Link>
                    ) : (
                      name
                    )}
                  </h2>
                  {form && <p className={cn("text-[13px] font-semibold leading-[18px]", tint.fg)}>{form}</p>}
                  <p className="text-sm font-medium leading-5 text-ink">{ing.role}</p>
                  <p className="text-sm leading-5 text-ink-2">{ing.description}</p>
                  <div className="mt-auto flex flex-col gap-3 pt-3">
                    {inside.length > 0 ? (
                      <>
                        <span className={cn("self-start rounded-full bg-bg px-3 py-1.5 text-[13px] font-bold leading-4", tint.fg)}>{t("inProducts", { n: inside.length })}</span>
                        <div className="flex flex-wrap gap-2">
                          {inside.slice(0, 4).map((p) => (
                            <Link
                              key={p.id}
                              href={`/product/${p.slug}`}
                              aria-label={p.name}
                              title={p.name}
                              className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[12px] bg-bg transition-opacity hover:opacity-80"
                            >
                              {cutoutOf(p) ? (
                                <Image src={cutoutOf(p)!} alt="" fill sizes="44px" className="object-contain p-1" />
                              ) : (
                                <span aria-hidden className="flex h-full items-center justify-center text-xs font-bold">
                                  {p.name.slice(0, 2)}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : (
                      <span className="self-start rounded-full border border-dashed border-line-strong px-3 py-1.5 text-[13px] font-bold leading-4 text-ink-2">{t("notInCatalog")}</span>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>

      {groups.length > 0 && (
        <section aria-labelledby="ingredients-synergy" className="grid gap-3 lg:grid-cols-2 lg:gap-5">
          <div className="relative hidden min-h-[480px] overflow-hidden rounded-[32px] bg-tile lg:block">
            <Image src="/images/bank/food-dairy-calcium.webp" alt="" fill sizes="(min-width: 1296px) 630px, 50vw" className="object-cover" />
          </div>
          <div className="flex flex-col gap-6 rounded-[24px] bg-tile p-6 lg:gap-8 lg:rounded-[32px] lg:p-12">
            <div className="flex flex-col gap-2 lg:gap-3">
              <span className={cn(KICKER, "text-on-tint-mocha")}>{t("synergyKicker")}</span>
              <h2 id="ingredients-synergy" className={H2}>
                {t("synergyTitle")}
              </h2>
              <p className="text-[15px] leading-[23px] text-ink-2 lg:text-[17px] lg:leading-[26px]">{t("synergyDesc")}</p>
            </div>
            {groups.map((g) => (
              <div key={g.type} className="flex flex-col gap-3">
                <h3 className="text-[15px] font-bold lg:text-base">{g.type === "boost" ? t("boost") : t("block")}</h3>
                <ul className="flex flex-col gap-2">
                  {g.pairs.map((s) => (
                    <li key={`${s.a}-${s.b}`} className="flex flex-col gap-2 rounded-[16px] bg-bg p-4">
                      <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold">
                        <span className="rounded-input bg-tile px-2.5 py-1">{s.a}</span>
                        <span className="text-muted">{g.type === "boost" ? "+" : "×"}</span>
                        <span className="rounded-input bg-tile px-2.5 py-1">{s.b}</span>
                      </p>
                      <p className="text-sm leading-5 text-ink-2">{s.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2 rounded-[24px] border border-line p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:p-8">
        <h2 className="text-[20px] font-bold leading-[26px]">{t("coaTitle")}</h2>
        <p className="max-w-[640px] text-[15px] leading-[23px] text-ink-2">{t("coaDesc")}</p>
      </section>

      <QuizBanner title={t("quizTitle")} />

      <Disclaimer variant="article" />
    </div>
  );
}
