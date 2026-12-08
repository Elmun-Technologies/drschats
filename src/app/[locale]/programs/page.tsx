import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { loadProgramIndex } from "@/lib/content/program-loader";
import { JsonLd, itemListLd } from "@/lib/seo/jsonld";
import { cn, formatMoney } from "@/lib/utils";
import { Link } from "@/lib/i18n/navigation";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { DiscountBadge } from "@/components/ui/Price";
import { buttonVariants } from "@/components/ui/Button";
import { SectionHead } from "@/components/home/HomeBlocks";
import { AddProgramButton } from "@/components/program/AddProgramButton";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import { programImage } from "@/lib/content/page-images";
import { topicImageSrc } from "@/lib/content/topic-images";
import { cutoutOf } from "@/lib/catalog/product-facts";
import type { Product } from "@/lib/shopflow/types";

export const revalidate = 3600;

/* Design v2: ProgramsIndex. Each card takes one light Pantone tint for its pack shots and kicker. */
const TONES = [
  { bg: "bg-tint-peri", fg: "text-on-tint-peri" },
  { bg: "bg-tint-magenta", fg: "text-pantone-magenta" },
  { bg: "bg-tint-peach", fg: "text-on-tint-peach" },
  { bg: "bg-tint-blue", fg: "text-pantone-blue" },
  { bg: "bg-tint-mocha", fg: "text-on-tint-mocha" },
];
const KICKER = "text-xs font-extrabold uppercase tracking-[0.08em]";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "programs", "/programs");
}

export default async function ProgramsPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, tn, tp, entries] = await Promise.all([
    getTranslations("programs"),
    getTranslations("nav"),
    getTranslations("product"),
    loadProgramIndex(locale),
  ]);

  // The first programme leads the page; the grid holds the rest.
  const [featured, ...rest] = entries;
  // Facts about the set, printed only when every programme shares them.
  const days = new Set(entries.map((e) => e.program.durationDays));
  const discounts = new Set(entries.map((e) => e.program.discountPercent));
  const sharedDays = days.size === 1 ? [...days][0] : null;
  const sharedDiscount = discounts.size === 1 ? [...discounts][0] : null;

  return (
    <>
      <JsonLd
        data={itemListLd(
          t("indexTitle"),
          entries.map(({ program }) => ({ name: program.name, description: program.headline })),
        )}
      />
      <div className="wrap flex flex-col gap-12 pb-10 pt-4 lg:gap-24 lg:pb-20 lg:pt-[22px]">
        <div className="flex flex-col gap-6 lg:gap-10">
          <nav aria-label={tp("breadcrumb")} className="-mb-2 hidden gap-2 text-sm text-muted lg:flex">
            <Link href="/" className="hover:text-ink">{tn("home")}</Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="font-semibold text-ink">{t("plural")}</span>
          </nav>

          <header className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10">
            <div className="flex flex-col gap-3 lg:gap-4">
              <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.03em] lg:text-[72px] lg:leading-[72px] lg:tracking-[-0.045em] xl:text-[84px] xl:leading-[82px]">
                {t("indexTitle")}
              </h1>
              <p className="max-w-[600px] text-base leading-6 text-ink-2 lg:text-lg lg:leading-[27px]">{t("indexSubtitle")}</p>
            </div>
            {entries.length > 0 && (
              <dl className="flex border-t-2 border-ink">
                <Stat value={String(entries.length)} label={t("v2.statPrograms", { count: entries.length })} />
                {sharedDays && <Stat value={String(sharedDays)} label={t("v2.statDays")} />}
                {sharedDiscount ? <Stat value={`−${sharedDiscount}%`} label={t("v2.statDiscount")} /> : null}
              </dl>
            )}
          </header>

          {featured && <Featured entry={featured} locale={locale} t={t} />}
        </div>

        {entries.length === 0 ? (
          <p className="rounded-[20px] bg-tile px-6 py-8 text-center text-ink-2">{t("empty")}</p>
        ) : (
          rest.length > 0 && (
            <section aria-labelledby="programs-all" className="flex flex-col gap-4 lg:gap-7">
              <SectionHead id="programs-all" kicker={t("v2.allKicker")} title={t("v2.allTitle")} />
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {rest.map(({ program, products, pricing }, i) => {
                  const tone = TONES[i % TONES.length];
                  const image = programImage(program.slug);
                  return (
                    <li key={program.slug} className="h-full">
                      <Link
                        href={`/programs/${program.slug}`}
                        className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-line bg-bg transition-colors hover:border-line-strong lg:rounded-[28px]"
                      >
                        <span className="relative block h-[200px] bg-tile lg:h-[230px]">
                          {image && (
                            <Image
                              src={topicImageSrc(image)}
                              alt={image.alt[locale]}
                              fill
                              sizes="(min-width: 1296px) 420px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, calc(100vw - 32px)"
                              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                              style={image.position ? { objectPosition: image.position } : undefined}
                            />
                          )}
                          <span className="absolute left-4 top-4 rounded-full bg-bg px-3 py-1.5 text-xs font-extrabold">
                            {t("duration", { days: program.durationDays })}
                            {program.discountPercent > 0 && ` · −${program.discountPercent}%`}
                          </span>
                        </span>
                        <span className="flex flex-1 flex-col gap-2 p-5 lg:p-[22px]">
                          {products.length > 0 && (
                            <span className={cn(KICKER, tone.fg)}>{t("v2.products", { count: products.length })}</span>
                          )}
                          <span className="text-[21px] font-bold leading-[26px] tracking-[-0.015em] group-hover:underline lg:text-2xl lg:leading-[29px]">
                            {program.name}
                          </span>
                          <span className="text-[15px] leading-[22px] text-ink-2">{program.headline}</span>
                          {products.length > 0 && (
                            <span className="mt-auto flex items-center gap-2 border-t border-line pt-3.5">
                              <Packs products={products} bg={tone.bg} size="sm" />
                              <span className="ml-auto flex flex-col items-end">
                                <span className="whitespace-nowrap text-[19px] font-bold">{formatMoney(pricing.total, locale)}</span>
                                {pricing.saved > 0 && (
                                  <s className="whitespace-nowrap text-[13px] text-ink-2">{formatMoney(pricing.subtotal, locale)}</s>
                                )}
                              </span>
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
                <li className="sm:col-span-2 lg:col-span-3">
                  <div className="flex flex-col gap-3 rounded-[24px] bg-tint-peri p-6 lg:flex-row lg:items-center lg:gap-7 lg:rounded-[28px] lg:px-10 lg:py-8">
                    <span className={cn(KICKER, "text-on-tint-peri")}>{t("v2.quizKicker")}</span>
                    <span className="text-[21px] font-bold leading-[26px] lg:text-[28px] lg:leading-[34px]">{t("v2.quizTitle")}</span>
                    <span className="text-[15px] leading-[22px] text-ink-2 lg:flex-1">{t("v2.quizText")}</span>
                    <Link href="/quiz" className={cn(buttonVariants("primary", "lg"), "mt-1 self-start lg:mt-0 lg:self-center")}>
                      {t("v2.quizCta")}
                    </Link>
                  </div>
                </li>
              </ul>
            </section>
          )
        )}

        {entries.length > 0 && (
          <section aria-labelledby="programs-how" className="flex flex-col gap-4 lg:gap-7">
            <SectionHead id="programs-how" kicker={t("v2.howKicker")} title={t("v2.howTitle")} />
            <ol className="grid border-t-2 border-ink md:grid-cols-3">
              {(["one", "two", "three"] as const).map((step, i) => (
                <li key={step} className="flex flex-col gap-2 border-b border-line py-5 md:border-0 md:pr-8 md:pt-7 lg:gap-2.5">
                  <span aria-hidden className="text-[40px] font-extrabold leading-[40px] tracking-[-0.04em] text-pantone-peri lg:text-[56px] lg:leading-[56px]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-lg font-bold lg:text-[22px] lg:leading-7">{t(`v2.how.${step}.title`)}</h3>
                  <p className="text-[15px] leading-[23px] text-ink-2 lg:text-base lg:leading-[25px]">
                    {t(`v2.how.${step}.body`, { percent: sharedDiscount ?? 0, days: sharedDays ?? 30 })}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <Disclaimer variant="product" />
      </div>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col border-l border-line pl-4 pt-3 first:border-0 first:pl-0 lg:min-w-[140px] lg:flex-none lg:pl-7 lg:pt-4 [&:not(:first-child)]:ml-4 lg:[&:not(:first-child)]:ml-7">
      <dt className="order-2 text-[13px] text-muted lg:text-sm">{label}</dt>
      <dd className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-10">{value}</dd>
    </div>
  );
}

function Packs({ products, bg, size }: { products: Product[]; bg: string; size: "sm" | "lg" }) {
  return (
    <span aria-hidden className={cn("flex", size === "sm" ? "gap-2" : "gap-2.5")}>
      {products.slice(0, size === "sm" ? 3 : 4).map((p) => {
        const src = cutoutOf(p) ?? p.images[0]?.url;
        return (
          <span
            key={p.id}
            className={cn(
              "relative shrink-0",
              size === "sm" ? "h-11 w-11 rounded-[12px]" : "h-[72px] w-[72px] rounded-[16px] lg:h-[84px] lg:w-[84px] lg:rounded-[18px]",
              bg,
            )}
          >
            {src && <Image src={src} alt="" fill sizes={size === "sm" ? "44px" : "84px"} className="object-contain p-[12%]" />}
          </span>
        );
      })}
    </span>
  );
}

type Entry = Awaited<ReturnType<typeof loadProgramIndex>>[number];

function Featured({
  entry: { program, products, pricing },
  locale,
  t,
}: {
  entry: Entry;
  locale: Locale;
  t: Awaited<ReturnType<typeof getTranslations>>;
}) {
  const image = programImage(program.slug);
  return (
    <section
      aria-labelledby="programs-featured"
      className={cn(
        "grid grid-cols-1 overflow-hidden rounded-[28px] lg:min-h-[480px] lg:rounded-[32px]",
        image && "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
      )}
    >
      {image && (
        <div className="relative h-[220px] bg-tile lg:h-auto">
          <Image
            src={topicImageSrc(image)}
            alt={image.alt[locale]}
            fill
            priority
            sizes="(min-width: 1296px) 730px, (min-width: 1024px) 56vw, calc(100vw - 32px)"
            className="object-cover"
            style={image.position ? { objectPosition: image.position } : undefined}
          />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-3.5 bg-tint-blue p-6 lg:p-11">
        <span className={cn(KICKER, "text-pantone-blue lg:text-[13px]")}>
          {t("duration", { days: program.durationDays })}
          {products.length > 0 && ` · ${t("v2.products", { count: products.length })}`}
        </span>
        <h2 id="programs-featured" className="text-[30px] font-extrabold leading-[34px] tracking-[-0.03em] lg:text-[44px] lg:leading-[48px]">
          <Link href={`/programs/${program.slug}`} className="hover:underline">{program.name}</Link>
        </h2>
        <p className="text-[15px] leading-[23px] text-ink-2 lg:text-[17px] lg:leading-[26px]">{program.intro}</p>
        {products.length > 0 && (
          <>
            <Packs products={products} bg="bg-bg" size="lg" />
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 lg:mt-auto">
              <span className="text-[28px] font-extrabold tracking-[-0.02em] lg:text-[34px]">{formatMoney(pricing.total, locale)}</span>
              {pricing.saved > 0 && <s className="text-ink-2">{formatMoney(pricing.subtotal, locale)}</s>}
              <DiscountBadge percent={program.discountPercent} className="self-center" />
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2.5">
          <AddProgramButton slug={program.slug} products={products} discountPercent={program.discountPercent} label="short" />
          <Link href={`/programs/${program.slug}`} className={cn(buttonVariants("secondary", "lg"), "border-transparent")}>
            {t("v2.seePlan")}
          </Link>
        </div>
      </div>
    </section>
  );
}
