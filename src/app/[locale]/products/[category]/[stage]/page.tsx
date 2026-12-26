import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { isLocale, routing, type Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { getAllProducts } from "@/lib/shop/all-products";
import { getCommerceSettings } from "@/lib/commerce/server";
import { FORMULA_CATEGORY } from "@/lib/catalog/formula";
import { packshotOf } from "@/lib/catalog/product-facts";
import { getArticle } from "@/lib/content/blog";
import { FORMULA_STAGES, FORMULA_STAGE_UI, formulaStage, formulaStagePath } from "@/lib/content/formula-stages";
import { formulaStageSeo } from "@/lib/seo/page-meta";
import { buildPageMetadata, SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, breadcrumbLd, collectionLd, faqLd } from "@/lib/seo/jsonld";
import { Crumbs } from "@/components/editorial/Editorial";
import { ProductGrid } from "@/components/home/HomeBlocks";
import { InfoFaq } from "@/components/info/InfoShell";
import { ArticleTile } from "@/components/blog/BlogIndex";
import { FormulaStageNav } from "@/components/shop/FormulaStageNav";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { ArrowIcon, Kicker } from "@/components/brands/BrandParts";
import { cn, formatMoney } from "@/lib/utils";

/*
  Infant formula by age and need (content/formula-stages.ts): one indexable page
  per stage under the formula shelf. Only /products/baby-formula/<known stage>
  exists — every other pair answers 404 (dynamicParams = false).
*/
export const revalidate = 300;
export const dynamicParams = false;

type Params = Promise<{ locale: Locale; category: string; stage: string }>;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => FORMULA_STAGES.map((s) => ({ locale, category: FORMULA_CATEGORY, stage: s.slug })));
}

async function load(locale: string, category: string, slug: string) {
  if (!isLocale(locale) || category !== FORMULA_CATEGORY) return null;
  const stage = formulaStage(slug);
  if (!stage) return null;
  const shelf = await getAllProducts({ locale, category: FORMULA_CATEGORY });
  const products = stage.productSlugs
    .map((s) => shelf.items.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p) && p!.inStock);
  return { stage, products };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, category, stage: slug } = await params;
  const data = await load(locale, category, slug);
  if (!data || data.products.length === 0) return {};
  const seo = await formulaStageSeo(locale, data.stage.name[locale], data.products);
  return buildPageMetadata({ locale, path: formulaStagePath(slug), title: seo.title, description: seo.description });
}

export default async function FormulaStagePage({ params }: { params: Params }) {
  const { locale, category, stage: slug } = await params;
  const data = await load(locale, category, slug);
  // An empty stage answers 404 like an empty shelf: nothing to show, nothing to index.
  if (!data || data.products.length === 0) notFound();
  setRequestLocale(locale);

  const { stage, products } = data;
  const ui = FORMULA_STAGE_UI[locale];
  const commerce = await getCommerceSettings();
  const hours = commerce.delivery.tashkentHours;
  const min = Math.min(...products.map((p) => p.price));
  const url = `${SITE_URL}/${locale}${formulaStagePath(stage.slug)}`;
  const faq = stage.faq[locale];
  const articles = stage.articles.map((a) => getArticle(a, locale)).filter((a) => a !== null);
  const shots = [...new Set(products.map((p) => packshotOf(p)).filter((s): s is string => Boolean(s)))].slice(0, 3);
  const facts = ui.facts
    .replace("{count}", String(products.length))
    .replace("{min}", formatMoney(min, locale))
    .replace("{hours}", String(hours));

  return (
    <div className="wrap flex flex-col pb-12 pt-1 lg:pb-24 lg:pt-[22px]">
      <JsonLd
        data={breadcrumbLd([
          { name: ui.shelf, url: `${SITE_URL}/${locale}/products/${FORMULA_CATEGORY}` },
          { name: stage.name[locale], url },
        ])}
      />
      <JsonLd data={collectionLd({ name: stage.name[locale], url, products })} />
      <JsonLd data={faqLd(faq)} />

      <Crumbs
        label={ui.home}
        items={[
          { href: "/", label: ui.home },
          { href: `/products/${FORMULA_CATEGORY}`, label: ui.shelf },
          { label: stage.short[locale] },
        ]}
      />

      <section className="mt-2 grid overflow-hidden rounded-[24px] bg-tint-picot lg:mt-[18px] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:rounded-[32px]">
        <div className="flex flex-col gap-4 p-6 lg:gap-5 lg:p-[52px]">
          <Kicker>{ui.kicker}</Kicker>
          <h1 className="text-[30px] font-extrabold leading-[36px] tracking-[-0.03em] text-picot lg:text-[46px] lg:leading-[52px]">
            {stage.name[locale]}
          </h1>
          <p className="text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">{stage.lead[locale]}</p>
          <p className="text-[15px] font-bold leading-[22px] text-ink">{facts}</p>
          {stage.specialist && (
            <p role="note" className="self-start rounded-[16px] bg-bg px-4 py-3 text-sm font-bold leading-5 text-picot">
              {ui.specialist}
            </p>
          )}
        </div>
        {shots.length > 0 && (
          <div aria-hidden className="flex items-end justify-center gap-1 px-6 pb-6 lg:px-10 lg:pb-12">
            {shots.map((src, i) => (
              <span
                key={src}
                className={cn(
                  "relative block",
                  shots.length > 1 && i === 1 ? "z-10 h-[170px] w-[140px] lg:h-[260px] lg:w-[210px]" : "h-[140px] w-[116px] lg:h-[210px] lg:w-[170px]",
                )}
              >
                <Image src={src} alt="" fill sizes="210px" className="object-contain object-bottom" priority={i === 0} />
              </span>
            ))}
          </div>
        )}
      </section>

      <FormulaStageNav locale={locale} current={stage.slug} className="pt-6 lg:pt-8" />

      <section aria-labelledby="stage-products" className="flex flex-col gap-5 pt-10 lg:gap-7 lg:pt-16">
        <h2 id="stage-products" className="text-[22px] font-bold leading-7 lg:text-h-section lg:leading-9">{ui.products}</h2>
        <ProductGrid products={products} mobileLimit={products.length} />
      </section>

      <section aria-labelledby="stage-choose" className="flex flex-col gap-5 pt-10 lg:gap-7 lg:pt-16">
        <h2 id="stage-choose" className="text-[22px] font-bold leading-7 lg:text-h-section lg:leading-9">{ui.choose}</h2>
        <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {stage.points[locale].map((point, i) => (
            <li key={point.slice(0, 24)} className="flex flex-col gap-3 rounded-[24px] bg-tile p-5 lg:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-picot text-base font-extrabold text-white">{i + 1}</span>
              <p className="text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{point}</p>
            </li>
          ))}
        </ol>
      </section>

      <Disclaimer variant="formula" className="mt-10 lg:mt-16" />

      <div className="pt-10 lg:pt-16">
        <InfoFaq title={ui.faq} items={faq} />
      </div>

      {articles.length > 0 && (
        <section aria-labelledby="stage-articles" className="flex flex-col gap-5 pt-10 lg:gap-7 lg:pt-16">
          <h2 id="stage-articles" className="text-[22px] font-bold leading-7 lg:text-h-section lg:leading-9">{ui.articles}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {articles.map((a) => (
              <li key={a.slug} className="h-full">
                <ArticleTile article={a} excerpt={false} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link
        href="/brands/picot"
        className="mt-10 inline-flex h-12 items-center gap-2 self-start rounded-sm bg-ink px-5 text-[15px] font-bold text-white transition-opacity hover:opacity-90 lg:mt-16"
      >
        {ui.allPicot}
        <ArrowIcon />
      </Link>
    </div>
  );
}
