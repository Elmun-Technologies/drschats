import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { QuizPlan } from "@/lib/quiz/recommend";
import type { Expert } from "@/lib/content/experts.sanity";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { getCommerceSettings } from "@/lib/commerce/server";
import { Link } from "@/lib/i18n/navigation";
import { BRAND } from "@/lib/brand";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { buttonVariants } from "@/components/ui/Button";
import { SectionHead } from "@/components/home/HomeBlocks";
import { QuizAddOne, QuizPlanActions } from "./QuizPlanActions";
import { cn, formatMoney } from "@/lib/utils";
import { brandOf, cutoutOf, unitPriceOf } from "@/lib/catalog/product-facts";

/*
  The quiz result. Design v2: QuizResult.

  Two things used to sit on this page that the shop had no right to print: a
  "health score" out of 100 that was arithmetic on the visitor's own answers,
  and a morning/evening dosing plan split by array index. Both are gone. What
  is left is what the shop can defend: the directions the answers point at,
  and the products, each with the reason it was surfaced ("Nega") and the
  manufacturer's own one-line description ("Izoh"). Instructions for taking a
  product live on its page, where the manufacturer's text is.
*/

/* Light Pantone tints behind the pack shots and the topic chips (v2 tuslar). */
const TINTS = ["bg-tint-magenta", "bg-tint-flame", "bg-tint-blue", "bg-tint-peri", "bg-tint-peach", "bg-tint-mocha"];
const KICKER = "text-xs font-extrabold uppercase tracking-[0.08em]";

export async function QuizPlanView({
  plan,
  reviewer,
  audience,
  locale,
}: {
  plan: QuizPlan;
  reviewer?: Expert | null;
  /** "Ayollar uchun, 18–35" — the visitor's own answers, as a chip. */
  audience?: string;
  locale: Locale;
}) {
  const t = await getTranslations("quiz");
  const tv = await getTranslations("quiz.v3");
  const t2 = await getTranslations("quiz.v2");
  const tc = await getTranslations("common");
  const tn = await getTranslations("nav");
  const tp = await getTranslations("product");
  const commerce = await getCommerceSettings();
  const { result, topics, products } = plan;

  const empty = products.length === 0 && topics.length === 0;
  const available = products.filter((p) => p.product.inStock);
  const total = available.reduce((sum, p) => sum + p.product.price, 0);
  const shelf = available
    .map((p) => ({ slug: p.product.slug, src: cutoutOf(p.product) ?? p.product.images[0]?.url }))
    .filter((p): p is { slug: string; src: string } => Boolean(p.src))
    .slice(0, 4);

  const contact = (
    <Link href="/contact" className={cn(buttonVariants("secondary", "sm"), "h-11 self-start border-transparent")}>
      {tv("doctorContact")}
    </Link>
  );

  const side = (
    <aside className={cn("flex flex-col gap-3", products.length > 0 && "lg:pt-[118px]")}>
      {!result.seeDoctor && (
        <div className="flex flex-col gap-2.5 rounded-[24px] bg-tint-magenta p-[22px]">
          <span className={cn(KICKER, "text-pantone-magenta")}>{t2("important")}</span>
          <h2 className="text-[20px] font-bold leading-[26px] tracking-[-0.01em]">{t("doctorTitle")}</h2>
          <p className="text-sm leading-[21px] text-ink-2">{tv("doctorGeneral")}</p>
          {contact}
        </div>
      )}
      <div className="flex flex-col gap-2 rounded-[24px] border border-line p-[22px]">
        <span className={cn(KICKER, "text-muted")}>{t2("questionsKicker")}</span>
        <a href={`tel:${BRAND.contact.phoneHref}`} className="inline-flex min-h-11 items-center whitespace-nowrap text-[20px] font-bold hover:underline">
          {BRAND.contact.phone}
        </a>
        <p className="text-sm leading-[21px] text-ink-2">{t2("questionsBody")}</p>
      </div>
      {/* Renders only when a verified expert is on file. See lib/content/experts. */}
      {reviewer && (
        <div className="flex items-center gap-4 rounded-[24px] border border-line p-5">
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-tile">
            <Image src={reviewer.image} alt={reviewer.name} fill sizes="56px" className="object-cover" />
          </span>
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-ink-2">{t("doctorOpinionTitle")}</span>
            <span className="text-base font-bold">{reviewer.name}</span>
            <span className="text-sm text-muted">{reviewer.title}</span>
          </span>
        </div>
      )}
    </aside>
  );

  return (
    <div className="wrap flex flex-col gap-10 pb-9 pt-3 lg:gap-24 lg:pb-20 lg:pt-[22px]">
      <div className="flex flex-col gap-4 lg:gap-[18px]">
        <nav aria-label={tp("breadcrumb")} className="hidden gap-2 text-sm text-muted lg:flex">
          <Link href="/" className="hover:text-ink">{tn("home")}</Link>
          <span aria-hidden>/</span>
          <Link href="/quiz" className="hover:text-ink">{tc("quiz")}</Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="font-semibold text-ink">{t2("crumbResult")}</span>
        </nav>

        {/* A red-flag answer comes first — before any button that puts the plan
            in the cart, so nobody reaches checkout without reading it. */}
        {result.seeDoctor && (
          <div className="flex flex-col gap-3 rounded-[24px] bg-tint-magenta p-5 lg:flex-row lg:items-center lg:gap-8 lg:px-8 lg:py-6">
            <div className="flex flex-1 flex-col gap-1.5">
              <span className={cn(KICKER, "text-pantone-magenta")}>{t2("important")}</span>
              <h2 className="text-lg font-bold leading-6 lg:text-[22px] lg:leading-7">{t("doctorTitle")}</h2>
              <p className="text-[15px] leading-[22px] text-ink-2">{t("doctorBody")}</p>
            </div>
            {contact}
          </div>
        )}

        <div className={cn("grid grid-cols-1 overflow-hidden rounded-[28px] lg:rounded-[32px]", available.length > 0 && "lg:min-h-[500px] lg:grid-cols-2")}>
          <div className="flex min-w-0 flex-col gap-4 bg-tint-peach p-6 lg:gap-[18px] lg:p-[52px]">
            <span className={cn(KICKER, "text-on-tint-peach lg:text-sm")}>{t("resultEyebrow")}</span>
            <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.03em] lg:text-[56px] lg:leading-[58px] lg:tracking-[-0.045em] xl:text-[64px] xl:leading-[64px]">
              {t("resultTitle")}
            </h1>
            <p className="max-w-[520px] text-[15px] leading-[22px] text-ink-2 lg:text-[17px] lg:leading-[27px]">{t("resultSubtitle")}</p>
            <div className="mt-2 flex flex-col gap-2.5 lg:mt-auto lg:pt-4">
              {(topics.length > 0 || audience) && <h2 className="text-sm font-bold">{t("focusTitle")}</h2>}
              <ul className="flex flex-wrap gap-2">
                {audience && (
                  <li className="inline-flex min-h-[38px] items-center rounded-full bg-bg px-3.5 text-sm font-bold">{audience}</li>
                )}
                {topics.map((topic, i) => (
                  <li key={topic.slug}>
                    <Link
                      href={`${TOPIC_BASE_PATH[topic.kind]}/${topic.slug}`}
                      className={cn(
                        "inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-bold ring-1 ring-ink/5 hover:underline lg:min-h-[38px]",
                        TINTS[i % TINTS.length] === "bg-tint-peach" ? "bg-bg" : TINTS[i % TINTS.length],
                      )}
                    >
                      {topic.name}
                    </Link>
                  </li>
                ))}
                {!empty && (
                  <li>
                    <Link
                      href="/quiz"
                      className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-ink px-3.5 text-sm font-bold hover:bg-bg lg:min-h-[38px]"
                    >
                      {t("retake")}
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {available.length > 0 ? (
            <div className="flex min-w-0 flex-col bg-dark-panel p-6 text-white lg:px-10 lg:py-9">
              <span className="text-sm font-semibold text-on-dark-2">{tv("planLabel", { count: available.length })}</span>
              {shelf.length > 0 && (
                <div aria-hidden className="flex min-h-[150px] flex-1 items-end justify-center gap-3 border-b border-ink-2 pb-0 pt-5 lg:min-h-[230px] lg:gap-[18px]">
                  {shelf.map((s) => (
                    <span key={s.slug} className="relative h-[130px] w-[96px] lg:h-[200px] lg:w-[150px]">
                      <Image src={s.src} alt="" fill sizes="(max-width: 1023px) 96px, 150px" className="object-contain object-bottom" />
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:mt-[22px]">
                <span className="text-[15px] text-on-dark-2">{t2("total")}</span>
                <span className="text-[30px] font-extrabold leading-9 tracking-[-0.03em] lg:text-[40px] lg:leading-[46px]">
                  {formatMoney(total, locale)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-5 text-on-dark-2">
                {tv("planNote", {
                  first: commerce.subscription.firstPercent,
                  next: commerce.subscription.recurringPercent,
                  free: formatMoney(commerce.delivery.freeShippingOver, locale),
                })}
              </p>
              <QuizPlanActions products={products.map((p) => p.product)} className="mt-5 w-full" />
            </div>
          ) : null}
        </div>
      </div>

      {empty ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col items-center gap-5 rounded-[24px] bg-tile p-8 text-center lg:p-10">
            <p className="text-base text-ink-2">{t("resultEmpty")}</p>
            <Link href="/quiz" className={buttonVariants("primary")}>
              {t("retake")}
            </Link>
          </div>
          {side}
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          {products.length > 0 && (
            <section aria-labelledby="plan-products" className="flex min-w-0 flex-col gap-4 lg:gap-7">
              <SectionHead id="plan-products" kicker={t2("whyKicker")} title={t("productsTitle")} />
              <p className="-mt-1 text-[15px] leading-[22px] text-ink-2 lg:-mt-3">
                {t("productsSubtitle")}. {t("reviewedNote")}.
              </p>
              <ol className="border-t-2 border-ink">
                {products.map(({ product, reasons }, i) => {
                  const image = cutoutOf(product) ?? product.images[0]?.url;
                  const perUnit = unitPriceOf(product);
                  const brand = brandOf(product);
                  return (
                    <li
                      key={product.id}
                      className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-4 border-b border-line py-5 lg:grid-cols-[40px_150px_minmax(0,1fr)_auto] lg:items-center lg:gap-x-6 lg:py-[26px] xl:grid-cols-[48px_180px_minmax(0,1fr)_auto]"
                    >
                      <span aria-hidden className="hidden self-start pt-1.5 text-[15px] font-extrabold tabular-nums lg:block">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <Link
                        href={`/product/${product.slug}`}
                        aria-label={product.name}
                        className={cn(
                          "relative h-[88px] w-[88px] rounded-[16px] lg:h-[150px] lg:w-[150px] lg:rounded-[24px] xl:h-[180px] xl:w-[180px]",
                          TINTS[i % TINTS.length],
                        )}
                      >
                        {image && <Image src={image} alt="" fill sizes="(max-width: 1023px) 88px, 180px" className="object-contain p-[9%]" />}
                      </Link>
                      <div className="flex min-w-0 flex-col gap-1.5">
                        {brand && <span className="text-[13px] font-semibold text-muted">{brand.name}</span>}
                        <Link
                          href={`/product/${product.slug}`}
                          className="text-[17px] font-bold leading-[22px] hover:underline lg:text-[22px] lg:leading-7 lg:tracking-[-0.01em]"
                        >
                          {product.name}
                        </Link>
                        {reasons.length > 0 && (
                          <p className="text-sm leading-5 text-ink-2 lg:text-[15px] lg:leading-[23px]">
                            <span className="font-bold text-ink">{t("whyLabel")}:</span> {reasons.join(" · ")}
                          </p>
                        )}
                        {product.tagline && (
                          <p className="text-sm leading-5 text-ink-2">
                            <span className="font-bold text-ink">{t("guidanceLabel")}:</span> {product.tagline}
                          </p>
                        )}
                      </div>
                      <div className="col-span-2 flex items-center gap-4 lg:col-span-1 lg:flex-col lg:items-end lg:gap-1.5">
                        <div className="flex flex-1 flex-col lg:items-end">
                          <span className="whitespace-nowrap text-[20px] font-extrabold leading-6 lg:text-[24px] lg:leading-[30px]">
                            {formatMoney(product.price, locale)}
                          </span>
                          {perUnit && (
                            <span className="whitespace-nowrap text-[13px] text-muted">
                              {tc("perUnit", {
                                price: formatMoney(perUnit.amount, locale),
                                unit: tc(perUnit.unit === "tablet" ? "unitTablet" : "unitCapsule"),
                              })}
                            </span>
                          )}
                        </div>
                        <div className="w-[140px] lg:mt-2 lg:w-auto">
                          <QuizAddOne product={product} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {side}
        </div>
      )}

      <Disclaimer variant="product" />
    </div>
  );
}
