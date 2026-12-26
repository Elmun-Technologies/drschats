import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import { Link } from "@/lib/i18n/navigation";
import { packshotOf } from "@/lib/catalog/product-facts";
import { FORMULA_CATEGORY } from "@/lib/catalog/formula";
import { categorySeoCopy } from "@/lib/content/category-seo";
import { JsonLd, faqLd } from "@/lib/seo/jsonld";
import { ProductGrid } from "@/components/home/HomeBlocks";
import { InfoFaq } from "@/components/info/InfoShell";
import { RegionsDelivery } from "@/components/info/RegionsDelivery";
import { ArticleTile } from "@/components/blog/BlogIndex";
import { getArticle } from "@/lib/content/blog";
import { FormulaStageNav } from "@/components/shop/FormulaStageNav";
import { ArrowIcon, Kicker } from "@/components/brands/BrandParts";
import { cn, formatMoney } from "@/lib/utils";

/*
  /brands/picot — the official-dealer landing (design: Claude canvas «Picot»,
  2026-12). Picot's label navy and the rabbit are the brand's own (exception,
  like the Swiss Energy panel); photos are licensed stock and the
  manufacturer's own assets. Every price and count comes from the catalogue.
  Infant formula: the breastfeeding notice, no discounts, no effect claims
  (lib/catalog/formula.ts).
*/

type Line = { key: "Trilacta" | "Ar" | "Gest" | "Pepti"; match: RegExp; specialist: boolean };
const LINES: Line[] = [
  { key: "Trilacta", match: /trilacta|croissance/, specialist: false },
  { key: "Ar", match: /-ar-/, specialist: true },
  { key: "Gest", match: /picogest/, specialist: true },
  { key: "Pepti", match: /pepti-junior/, specialist: true },
];

const STAGES = [
  { n: "1", slug: "picot-trilacta-1-800g", key: "stage1" },
  { n: "2", slug: "picot-trilacta-2-800g", key: "stage2" },
  { n: "3", slug: "picot-croissance-3-800g", key: "stage3" },
] as const;

const HERO_TRIO = ["picot-ar-1-800g", "picot-trilacta-1-800g", "picot-picogest-1-800g"];

const H2 = "text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px] lg:tracking-[-0.025em]";

/** The infant formula guides (blog-articles-2026-12-12-formula.ts). */
const PICOT_ARTICLES = [
  "bolalar-sut-aralashmasini-qanday-tanlash",
  "sut-aralashmasini-qanday-tayyorlash",
  "chaqaloq-qayt-qilishi-ar-aralashma",
  "sigir-suti-oqsiliga-allergiya-aralashma",
];

export async function PicotLanding({ products, locale, hours }: { products: Product[]; locale: Locale; hours: number }) {
  const t = await getTranslations({ locale, namespace: "pages.picot" });
  const legal = await getTranslations({ locale, namespace: "legal" });
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const money = (slug: string) => {
    const p = bySlug.get(slug);
    return p ? formatMoney(p.price, locale) : "—";
  };
  const min = Math.min(...products.map((p) => p.price));
  const shot = (slug: string) => {
    const p = bySlug.get(slug);
    return p ? packshotOf(p) : undefined;
  };

  const faq = (t.raw("faq") as { question: string; answer: string }[]).map((f) => ({
    question: f.question,
    answer: f.answer
      .replace("{t1}", money("picot-trilacta-1-400g"))
      .replace("{t2}", money("picot-trilacta-2-800g"))
      .replace("{c3}", money("picot-croissance-3-800g"))
      .replace("{hours}", String(hours)),
  }));
  const seo = categorySeoCopy(FORMULA_CATEGORY, locale);
  const articles = PICOT_ARTICLES.map((slug) => getArticle(slug, locale)).filter((a) => a !== null);

  return (
    <>
      <JsonLd data={faqLd(faq)} />

      {/* Hero */}
      <section className="mt-2 grid overflow-hidden rounded-[24px] bg-picot text-white lg:mt-[18px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:rounded-[32px]">
        <div className="flex flex-col gap-5 p-6 lg:gap-6 lg:p-[56px]">
          <span className="relative block h-[64px] w-[168px] lg:h-[84px] lg:w-[220px]">
            <Image src="/brand/picot/logo-white.png" alt="Laboratoires Picot" fill sizes="220px" className="object-contain object-left" priority />
          </span>
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-on-dark-2 lg:text-sm">{t("eyebrow")}</span>
          <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.03em] lg:text-[54px] lg:leading-[58px]">{t("title")}</h1>
          <p className="text-base leading-6 text-on-dark-2 lg:text-lg lg:leading-7">{t("lead", { min: formatMoney(min, locale), hours })}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a href="#katalog" className="inline-flex h-12 items-center gap-2 rounded-sm bg-bg px-6 text-[15px] font-bold text-ink transition-opacity hover:opacity-90">
              {t("ctaCatalog")}
              <ArrowIcon />
            </a>
            <Link href="/contact" className="inline-flex h-12 items-center rounded-sm border border-white/60 px-6 text-[15px] font-bold text-white transition-colors hover:bg-white/10">
              {t("ctaConsult")}
            </Link>
          </div>
        </div>
        <div className="relative min-h-[340px] lg:min-h-[560px]">
          <Image src="/images/bank/mother-hugging-baby-sunny.webp" alt={t("heroAlt")} fill priority sizes="(max-width: 1023px) 100vw, 640px" className="object-cover object-[45%_50%]" />
          <span aria-hidden className="absolute right-3 top-3 h-[110px] w-[74px] rotate-[8deg] lg:right-6 lg:top-6 lg:h-[150px] lg:w-[100px]">
            <Image src="/brand/picot/lapin.webp" alt="" fill sizes="100px" className="object-contain" />
          </span>
          <span aria-hidden className="absolute bottom-3 left-3 flex items-end rounded-[20px] bg-bg px-3 pt-2 shadow-float lg:bottom-6 lg:left-6 lg:px-4">
            {HERO_TRIO.map((slug, i) => {
              const src = shot(slug);
              return src ? (
                <span key={slug} className={cn("relative block", i === 1 ? "z-10 h-[104px] w-[92px] lg:h-[150px] lg:w-[132px]" : "-mx-3 h-[84px] w-[74px] lg:h-[118px] lg:w-[104px]")}>
                  <Image src={src} alt="" fill sizes="132px" className="object-contain object-bottom" />
                </span>
              ) : null;
            })}
          </span>
        </div>
      </section>

      {/* Proof */}
      <ul className="mt-4 grid grid-cols-2 gap-2.5 lg:mt-5 lg:grid-cols-4 lg:gap-4">
        <ProofTile value="1896" label={t("proofYear")} />
        <ProofTile icon="/brand/picot/made-in-france.png" label={t("proofFrance")} />
        <ProofTile icon="/brand/picot/sans-palme.png" label={t("proofPalm")} />
        <ProofTile value="✓" label={t("proofDealer")} />
      </ul>

      {/* Family */}
      <section aria-labelledby="picot-family" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
        <div className="flex flex-col gap-1.5 lg:gap-2">
          <Kicker>{t("familyKicker")}</Kicker>
          <h2 id="picot-family" className={H2}>{t("familyTitle")}</h2>
        </div>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {LINES.map((line) => {
            const items = products.filter((p) => line.match.test(p.slug));
            if (items.length === 0) return null;
            const from = Math.min(...items.map((p) => p.price));
            const src = items.map((p) => packshotOf(p)).find(Boolean);
            return (
              <li key={line.key} className="h-full">
                <a href="#katalog" className="flex h-full flex-col gap-2 rounded-[24px] bg-tint-picot p-5 transition-opacity hover:opacity-90 lg:p-6">
                  {src && (
                    <span aria-hidden className="relative mx-auto block h-[150px] w-[150px] lg:h-[180px] lg:w-[180px]">
                      <Image src={src} alt="" fill sizes="180px" className="object-contain" />
                    </span>
                  )}
                  <h3 className="text-[20px] font-extrabold leading-[26px] text-picot lg:text-[22px]">{t(`line${line.key}`)}</h3>
                  <p className="text-[15px] leading-[22px] text-ink-2">{t(`line${line.key}Text`)}</p>
                  <span className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                    <b className="text-base font-extrabold">{t("fromPrice", { price: formatMoney(from, locale) })}</b>
                    {line.specialist && <span className="rounded-full bg-bg px-2.5 py-1 text-xs font-bold text-picot">{t("specialist")}</span>}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Stages */}
      <section aria-labelledby="picot-stages" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
        <div className="flex flex-col gap-1.5 lg:gap-2">
          <Kicker>{t("stagesKicker")}</Kicker>
          <h2 id="picot-stages" className={H2}>{t("stagesTitle")}</h2>
        </div>
        <ol className="grid gap-3 md:grid-cols-3 lg:gap-4">
          {STAGES.map((s) => {
            const src = shot(s.slug);
            return (
              <li key={s.n} className="flex items-center gap-4 rounded-[24px] border border-line p-5 lg:p-6">
                <span className="text-[64px] font-extrabold leading-none text-picot lg:text-[80px]">{s.n}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <b className="text-lg font-extrabold">{t(s.key)}</b>
                  <span className="text-[15px] leading-[22px] text-ink-2">{t(`${s.key}Text`)}</span>
                </span>
                {src && (
                  <span aria-hidden className="relative block h-[96px] w-[80px] shrink-0">
                    <Image src={src} alt="" fill sizes="80px" className="object-contain" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <FormulaStageNav locale={locale} />
      </section>

      {/* Catalogue */}
      <section id="katalog" aria-labelledby="picot-catalog" className="flex scroll-mt-[150px] flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
        <div className="flex flex-col gap-1.5 lg:gap-2">
          <Kicker>{t("catalogKicker")}</Kicker>
          <h2 id="picot-catalog" className={H2}>{t("catalogTitle")}</h2>
          <p className="text-[15px] leading-[22px] text-ink-2 lg:text-base">{t("catalogLead")}</p>
        </div>
        <ProductGrid products={products} mobileLimit={products.length} />
      </section>

      {/* Breastfeeding notice */}
      <section aria-labelledby="picot-breast" className="mt-12 grid overflow-hidden rounded-[24px] bg-tint-picot lg:mt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:rounded-[32px]">
        <div className="relative min-h-[220px] lg:min-h-[320px]">
          <Image src="/brand/picot/baby-blanket.webp" alt={t("breastAlt")} fill sizes="(max-width: 1023px) 100vw, 520px" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-3 p-6 lg:p-12">
          <h2 id="picot-breast" className="text-[24px] font-extrabold leading-[30px] text-picot lg:text-[32px] lg:leading-[38px]">{t("breastTitle")}</h2>
          <p className="text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">{legal("formulaWarning")}</p>
        </div>
      </section>

      {/* Preparation */}
      <section aria-labelledby="picot-prep" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
        <div className="flex flex-col gap-1.5 lg:gap-2">
          <Kicker>{t("prepKicker")}</Kicker>
          <h2 id="picot-prep" className={H2}>{t("prepTitle")}</h2>
        </div>
        <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {(["prep1", "prep2", "prep3", "prep4"] as const).map((key, i) => (
            <li key={key} className="flex flex-col gap-3 rounded-[24px] bg-tile p-5 lg:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-picot text-base font-extrabold text-white">{i + 1}</span>
              <p className="text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{t(key)}</p>
            </li>
          ))}
        </ol>
        <p className="text-sm leading-5 text-muted">{t("prepNote")}</p>
      </section>

      {/* Why govita + consult */}
      <section aria-labelledby="picot-why" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
        <div className="flex flex-col gap-1.5 lg:gap-2">
          <Kicker>{t("whyKicker")}</Kicker>
          <h2 id="picot-why" className={H2}>{t("whyTitle")}</h2>
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-5">
          <ul className="grid gap-3 rounded-[24px] bg-picot p-6 text-white md:grid-cols-3 lg:gap-6 lg:rounded-[28px] lg:p-9">
            {(["why1", "why2", "why3"] as const).map((key) => (
              <li key={key} className="flex flex-col gap-2">
                <h3 className="text-lg font-extrabold leading-6 lg:text-xl">{t(key)}</h3>
                <p className="text-[15px] leading-[22px] text-on-dark-2">{t(`${key}Text`, { hours })}</p>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4 rounded-[24px] bg-tint-picot p-6 lg:rounded-[28px] lg:p-8">
            <span aria-hidden className="relative hidden h-[130px] w-[88px] shrink-0 sm:block">
              <Image src="/brand/picot/lapin.webp" alt="" fill sizes="88px" className="object-contain" />
            </span>
            <div className="flex flex-col gap-3">
              <h3 className="text-xl font-extrabold leading-7 text-picot">{t("consultTitle")}</h3>
              <p className="text-[15px] leading-[22px] text-ink-2">{t("consultText")}</p>
              <Link href="/contact" className="inline-flex h-12 items-center gap-2 self-start rounded-sm bg-ink px-5 text-[15px] font-bold text-white transition-opacity hover:opacity-90">
                {t("consultCta")}
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <RegionsDelivery locale={locale} id="picot-regions" eyebrow={t("areaKicker")} title={t("areaTitle")} lead={t("areaLead")} className="pt-12 lg:pt-24" />

      <div className="pt-12 lg:pt-24">
        <InfoFaq title={t("faqTitle")} items={faq} />
      </div>

      {articles.length > 0 && (
        <section aria-labelledby="picot-articles" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
          <div className="flex flex-col gap-1.5 lg:gap-2">
            <Kicker>{t("articlesKicker")}</Kicker>
            <h2 id="picot-articles" className={H2}>{t("articlesTitle")}</h2>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {articles.map((a) => (
              <li key={a.slug} className="h-full">
                <ArticleTile article={a} excerpt={false} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {seo.length > 0 && (
        <section className="flex max-w-[860px] flex-col gap-3 pt-12 text-[15px] leading-[23px] text-ink-2 lg:pt-20">
          {seo.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </section>
      )}
    </>
  );
}

function ProofTile({ value, icon, label }: { value?: string; icon?: string; label: string }) {
  return (
    <li className="flex min-h-[92px] items-center gap-3 rounded-[20px] bg-tint-picot p-4 lg:gap-4 lg:p-5">
      {icon ? (
        <span aria-hidden className="relative block h-11 w-11 shrink-0 lg:h-12 lg:w-12">
          <Image src={icon} alt="" fill sizes="48px" className="object-contain" />
        </span>
      ) : (
        <span className="shrink-0 text-[26px] font-extrabold leading-none text-picot lg:text-[32px]">{value}</span>
      )}
      <span className="text-sm font-bold leading-5 text-ink lg:text-[15px]">{label}</span>
    </li>
  );
}
