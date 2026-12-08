import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { ProgramPageData } from "@/lib/content/program-loader";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { cn, formatMoney } from "@/lib/utils";
import { Link } from "@/lib/i18n/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { FaqAccordion } from "@/components/product/FaqAccordion";
import { ReviewedBy } from "@/components/product/ReviewedBy";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { DiscountBadge } from "@/components/ui/Price";
import { buttonVariants } from "@/components/ui/Button";
import { SectionHead } from "@/components/home/HomeBlocks";
import { AddProgramButton } from "./AddProgramButton";
import { programImage } from "@/lib/content/page-images";
import { topicImageSrc } from "@/lib/content/topic-images";
import { cutoutOf } from "@/lib/catalog/product-facts";

const KICKER = "text-xs font-extrabold uppercase tracking-[0.08em]";
/* Light Pantone tints (v2 tuslar): the big type takes the deep shade of its tile. */
const TONES = [
  { bg: "bg-tint-blue", fg: "text-pantone-blue" },
  { bg: "bg-tint-peri", fg: "text-pantone-peri", kicker: "text-on-tint-peri" },
  { bg: "bg-tint-peach", fg: "text-on-tint-peach" },
  { bg: "bg-tint-magenta", fg: "text-pantone-magenta" },
  { bg: "bg-tint-mocha", fg: "text-on-tint-mocha" },
];
const TOPIC_TINT = { goal: "bg-tint-blue", symptom: "bg-tile", vitamin: "bg-tint-peach" } as const;

/* Short chemical symbols for the nutrient tiles; anything else shows its initials. */
const SYMBOLS: Record<string, string> = {
  "vitamin-c": "C",
  "vitamin-d3": "D3",
  "vitamin-k2": "K2",
  "vitamin-b12": "B12",
  zinc: "Zn",
  magnesium: "Mg",
  iron: "Fe",
  calcium: "Ca",
  biotin: "B7",
  collagen: "Col",
  "epa-dha": "Ω-3",
  probiotics: "Pro",
};

function symbolOf(slug: string, name: string): string {
  return SYMBOLS[slug] ?? name.split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
}

/*
  A 30-day programme. Design v2: ProgramDetail — a tinted hero with the bundle
  price and «Savatga» first, then who it is for, the plan, the products with a
  bundle bar, the nutrients, questions and related topics.
*/
export async function ProgramTemplate({
  data,
  locale,
}: {
  data: ProgramPageData;
  locale: Locale;
}) {
  const t = await getTranslations("programs");
  const prod = await getTranslations("product");
  const { program, products, ingredients, topics, pricing, reviewer } = data;
  const hero = programImage(program.slug);
  const available = products.some((p) => p.inStock);

  return (
    <div className="wrap flex flex-col gap-12 pb-9 pt-1 lg:gap-24 lg:pb-[72px] lg:pt-[22px]">
      <div className="flex flex-col gap-3 lg:gap-[18px]">
        <nav aria-label={prod("breadcrumb")} className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted lg:text-sm">
          <Link href="/" className="inline-flex min-h-6 items-center hover:text-ink">{prod("breadcrumbHome")}</Link>
          <span aria-hidden>/</span>
          <Link href="/programs" className="inline-flex min-h-6 items-center hover:text-ink">{t("plural")}</Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="font-semibold text-ink">{program.name}</span>
        </nav>

        <div className={cn("grid grid-cols-1 overflow-hidden rounded-[28px] lg:rounded-[32px]", hero && "lg:min-h-[580px] lg:grid-cols-2")}>
          <header className="flex min-w-0 flex-col gap-3 bg-tint-blue p-6 lg:gap-0 lg:p-[52px]">
            <span className={cn(KICKER, "text-pantone-blue lg:text-sm")}>
              {t("v2.heroKicker")} · {t("duration", { days: program.durationDays })}
              {products.length > 0 && ` · ${t("v2.products", { count: products.length })}`}
            </span>
            <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.03em] lg:mt-[18px] lg:text-[64px] lg:leading-[64px] lg:tracking-[-0.045em] xl:text-[80px] xl:leading-[78px]">
              {program.name}
            </h1>
            <p className="text-[17px] font-semibold leading-6 lg:mt-[22px] lg:max-w-[460px] lg:text-xl lg:leading-[29px]">{program.headline}</p>
            <p className="text-[15px] leading-[22px] text-ink-2 lg:mt-3.5 lg:max-w-[460px] lg:text-base lg:leading-[25px]">{program.intro}</p>
            {products.length > 0 && (
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:mt-auto lg:pt-7">
                <span className="text-[30px] font-extrabold leading-9 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]">{formatMoney(pricing.total, locale)}</span>
                {pricing.saved > 0 && <s className="text-base text-muted">{formatMoney(pricing.subtotal, locale)}</s>}
                <DiscountBadge percent={program.discountPercent} className="self-center" />
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-2.5 lg:mt-5">
              <AddProgramButton slug={program.slug} products={products} discountPercent={program.discountPercent} label="short" />
              {program.steps.length > 0 && (
                <a href="#program-steps" className={cn(buttonVariants("secondary", "lg"), "border-transparent")}>
                  {t("v2.planLink", { days: program.durationDays })}
                  <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </a>
              )}
            </div>
            {available && <span className="mt-1 text-[13px] text-ink-2 lg:mt-3">{t("cancelNote")}</span>}
          </header>

          {hero && (
            <div className="relative h-[240px] bg-tile lg:h-auto">
              <Image
                src={topicImageSrc(hero)}
                alt={hero.alt[locale]}
                fill
                priority
                sizes="(min-width: 1296px) 624px, (min-width: 1024px) 50vw, calc(100vw - 32px)"
                className="object-cover"
                style={hero.position ? { objectPosition: hero.position } : undefined}
              />
              {/* The set itself, over the photo — every pack a link to its page. */}
              {products.length > 0 && (
                <ul className="absolute inset-x-6 bottom-6 hidden gap-4 rounded-[22px] bg-bg p-4 shadow-float lg:flex">
                  {products.slice(0, 3).map((p) => {
                    const src = cutoutOf(p) ?? p.images[0]?.url;
                    return (
                      <li key={p.id} className="min-w-0 flex-1">
                        <Link href={`/product/${p.slug}`} className="flex items-center gap-3 hover:underline">
                          <span className="relative h-14 w-14 shrink-0 rounded-[14px] bg-tile">
                            {src && <Image src={src} alt="" fill sizes="56px" className="object-contain p-1.5" />}
                          </span>
                          <span className="line-clamp-2 text-[13px] font-bold leading-[17px]">{p.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
        {reviewer && <ReviewedBy expert={reviewer} />}
      </div>

      {program.forWhom.length > 0 && (
        <section aria-labelledby="program-for" className="flex flex-col gap-4 lg:gap-7">
          <SectionHead id="program-for" kicker={t("v2.kickers.forWhom")} title={t("forWhom")} />
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {program.forWhom.map((item) => (
              <li key={item} className="flex items-start gap-3.5 rounded-[20px] bg-tile p-5 text-base font-bold leading-[23px] lg:rounded-3xl lg:p-6 lg:text-[17px] lg:leading-[25px]">
                <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <span className="pt-0.5">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {program.steps.length > 0 && (
        <section id="program-steps" aria-labelledby="program-steps-title" className="flex scroll-mt-4 flex-col gap-4 lg:scroll-mt-[calc(var(--header-sticky)+24px)] lg:gap-7">
          <SectionHead id="program-steps-title" kicker={t("v2.kickers.steps", { days: program.durationDays })} title={t("howItWorks")} />
          <ol className={cn("grid gap-3 lg:gap-4", program.steps.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2")}>
            {program.steps.map((step, i) => {
              const tone = TONES[i % 3];
              return (
                <li key={step.title} className={cn("flex h-full flex-col gap-3 rounded-[24px] p-6 lg:min-h-[260px] lg:rounded-[28px] lg:p-[30px]", tone.bg)}>
                  <span className={cn(KICKER, tone.kicker ?? tone.fg, "lg:text-sm")}>{t("v2.stage", { n: i + 1 })}</span>
                  <h3 className={cn("text-[28px] font-extrabold leading-[32px] tracking-[-0.03em] lg:text-[40px] lg:leading-[44px]", tone.fg)}>{step.title}</h3>
                  <p className="text-[15px] font-medium leading-[23px] lg:mt-auto lg:text-[17px] lg:leading-[26px]">{step.body}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {products.length > 0 && (
        <section aria-labelledby="program-products" className="flex flex-col gap-4 lg:gap-7">
          <SectionHead id="program-products" kicker={t("v2.kickers.bundle")} title={t("v2.bundleTitle", { count: products.length })} />
          <div className={cn("grid grid-cols-2 gap-x-2.5 gap-y-5 md:gap-x-4 md:gap-y-6", products.length <= 3 ? "md:grid-cols-3" : "md:grid-cols-3 xl:grid-cols-4")}>
            {products.map((p, i) => (
              <div key={p.id} className="h-full">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
          {available && (
            <div className="flex flex-col gap-4 rounded-[24px] bg-dark-panel p-5 text-white lg:flex-row lg:items-center lg:gap-6 lg:py-6 lg:pl-7 lg:pr-6">
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                {pricing.saved > 0 && (
                  <span className="flex items-baseline gap-2.5 text-[15px] text-on-dark-2">
                    {t("v2.separately")} <s>{formatMoney(pricing.subtotal, locale)}</s>
                  </span>
                )}
                <span className="flex items-baseline gap-2.5 text-[15px] text-on-dark-2">
                  {t("v2.inBundle")}
                  <b className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] text-white lg:text-[30px]">{formatMoney(pricing.total, locale)}</b>
                </span>
                {pricing.saved > 0 && <span className="text-[15px] font-bold">{t("youSave", { amount: formatMoney(pricing.saved, locale) })}</span>}
              </div>
              <AddProgramButton
                slug={program.slug}
                products={products}
                discountPercent={program.discountPercent}
                tone="light"
                className="w-full lg:ml-auto lg:w-auto"
              />
            </div>
          )}
        </section>
      )}

      {ingredients.length > 0 && (
        <section aria-labelledby="program-nutrients" className="flex flex-col gap-4 lg:gap-7">
          <SectionHead id="program-nutrients" kicker={t("v2.kickers.nutrients")} title={t("keyNutrients")} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {ingredients.map((ing, i) => {
              const tone = [TONES[0], TONES[2], { bg: "bg-tile", fg: "text-ink-2" }][i % 3];
              return (
                <li key={ing.slug} className={cn("flex flex-col gap-1 rounded-[24px] p-5 lg:p-6", tone.bg)}>
                  <span aria-hidden className={cn("text-[40px] font-extrabold leading-[44px] tracking-[-0.03em] lg:text-[44px] lg:leading-[48px]", tone.fg)}>
                    {symbolOf(ing.slug, ing.name)}
                  </span>
                  <span className="mt-2 text-lg font-bold">{ing.name}</span>
                  <span className="text-sm text-ink-2">{ing.role}</span>
                  <span className="mt-1.5 text-sm leading-5 text-ink-2">{ing.description}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {program.faq.length > 0 && (
        <section aria-labelledby="program-faq" className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10">
          <SectionHead id="program-faq" kicker={t("v2.kickers.faq")} title={prod("faq")} />
          <FaqAccordion items={program.faq} />
        </section>
      )}

      {topics.length > 0 && (
        <section aria-labelledby="program-topics" className="flex flex-col gap-4 lg:gap-7">
          <SectionHead id="program-topics" kicker={t("v2.kickers.related")} title={t("readMore")} />
          <div className="flex flex-wrap gap-2.5">
            {topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`${TOPIC_BASE_PATH[topic.kind]}/${topic.slug}`}
                className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-full px-[18px] py-2.5 text-[15px] font-bold hover:underline", TOPIC_TINT[topic.kind])}
              >
                <span className="text-xs font-semibold uppercase tracking-[0.04em] text-ink-2">{t(`v2.kind.${topic.kind}`)}</span>
                {topic.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Disclaimer variant="product" />
    </div>
  );
}
