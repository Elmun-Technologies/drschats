import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import { Link } from "@/lib/i18n/navigation";
import { shopflow } from "@/lib/shopflow";
import { getCommerceSettings } from "@/lib/commerce/server";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { CLUB_BOT_USERNAME } from "@/lib/config/telegram-login";
import { subscriptionPricing } from "@/lib/subscription/plans";
import { BOX_SLUG, CARE_PHOTO, CARE_PHOTO_V2, KIT_DEFAULT, KIT_SLUGS, careCopy, fillPercents, type CareKind } from "@/lib/care/content";
import { formatMoney, cn } from "@/lib/utils";
import { ProductCard } from "@/components/product/ProductCard";
import { FaqAccordion } from "@/components/product/FaqAccordion";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { ArrowIcon, Kicker } from "@/components/brands/BrandParts";
import { FactTiles } from "@/components/ui/FactTiles";
import { CareTracker } from "./CareTracker";
import { CareFeature } from "./CareFeature";
import { BoxPanel } from "./BoxPanel";
import { KitBuilder } from "./KitBuilder";

const H2 = "text-[24px] font-extrabold leading-[28px] tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]";
const SCROLL = "scroll-mt-[calc(var(--header-sticky)+16px)]";
const POOL = 100;

/* Each page keeps one Pantone tint: peach for the mother, Very Peri for the child. */
const TONE: Record<CareKind, { tint: string; onTint: string; other: string; otherOn: string }> = {
  mom: { tint: "bg-tint-peach", onTint: "text-on-tint-peach", other: "bg-tint-peri", otherOn: "text-on-tint-peri" },
  baby: { tint: "bg-tint-peri", onTint: "text-on-tint-peri", other: "bg-tint-peach", otherOn: "text-on-tint-peach" },
};

/*
  /care/mom and /care/baby (design v2: CareMom, CareBaby). One template, two
  copies: tinted hero with the photo and the box / kit card, figures, the
  roadmap and the tracker, products by stage, the box (mom) or the home kit
  (baby), the cross-link to the other page, privacy with guides, FAQ and the
  SEO paragraph.
*/
export async function CareTemplate({ kind, locale }: { kind: CareKind; locale: Locale }) {
  const copy = careCopy(kind, locale);
  const { v2 } = copy;
  const tone = TONE[kind];
  const prod = await getTranslations("product");
  const [pool, commerce, topics] = await Promise.all([
    shopflow.getProducts({ locale, pageSize: POOL }),
    getCommerceSettings(),
    getHealthTopics(locale).catch(() => []),
  ]);
  const bySlug = new Map(pool.items.map((p) => [p.slug, p]));
  const pick = (slugs: readonly string[]) => slugs.map((s) => bySlug.get(s)).filter((p): p is Product => Boolean(p));
  const percents = { firstPercent: commerce.subscription.firstPercent, recurringPercent: commerce.subscription.recurringPercent };
  const clubHref = CLUB_BOT_USERNAME ? `https://t.me/${CLUB_BOT_USERNAME}` : undefined;
  const clubLabel = locale === "ru" ? "Telegram-клуб govita" : "govita Telegram klubi";

  const box = kind === "mom" ? bySlug.get(BOX_SLUG) : undefined;
  const boxPrice = box ? subscriptionPricing(box.price, percents) : null;
  const kit = kind === "baby" ? pick(KIT_SLUGS) : [];
  const kitDefault = kit.filter((p) => (KIT_DEFAULT as readonly string[]).includes(p.slug));
  const guides = copy.guides
    .map((g) => topics.find((t) => t.slug === g.slug && t.kind === g.kind))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const faq = copy.faq.map((f) => ({ question: f.question, answer: fillPercents(f.answer, percents) }));
  const sections = copy.sections.map((s) => ({ ...s, products: pick(s.slugs) })).filter((s) => s.products.length > 0);
  const [lead, ...rest] = sections;
  const facts = v2.facts.map(([value, label]) => ({ value: fillPercents(value, percents), label }));
  const legend = kind === "mom" ? copy.stages : [...copy.stages, copy.nextTile];
  const boxNote = copy.box ? `${fillPercents(copy.box.first, percents)} · ${fillPercents(copy.box.recurring, percents)}` : undefined;

  const heroCard =
    kind === "mom" && box && boxPrice
      ? { image: cutoutOf(box) ?? box.images[0]?.url, small: fillPercents(copy.box!.first, percents), name: box.name, price: boxPrice.firstPrice }
      : kind === "baby" && kitDefault.length > 0
        ? {
            image: cutoutOf(kitDefault[0]) ?? kitDefault[0].images[0]?.url,
            small: `${copy.panel.eyebrow} · ${kitDefault.length} ${copy.kit!.count}`,
            name: kitDefault.map((p) => p.name).join(" + "),
            price: kitDefault.reduce((s, p) => s + p.price, 0),
          }
        : null;

  const crossCard = (
    <div className={cn("flex flex-col justify-center gap-4 rounded-[24px] p-6 lg:rounded-[32px] lg:px-12 lg:py-14", tone.other)}>
      <Kicker className={tone.otherOn}>{v2.crossKicker}</Kicker>
      <h2 className="text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[34px] lg:leading-[40px]">{copy.cross.title}</h2>
      <p className="text-[15px] leading-[23px] text-ink-2 lg:text-[17px] lg:leading-7">{copy.cross.text}</p>
      <Link href={copy.cross.href} className="inline-flex h-[52px] items-center gap-2 self-start rounded-sm bg-ink px-6 text-base font-semibold text-white transition-opacity hover:opacity-90">
        {copy.cross.cta}
        <ArrowIcon />
      </Link>
    </div>
  );
  const crossPhoto = (
    <div className="relative h-[220px] overflow-hidden rounded-[24px] lg:h-auto lg:min-h-[360px] lg:rounded-[32px]">
      <Image src={CARE_PHOTO_V2[kind].cross} alt={v2.crossAlt} fill sizes="(max-width: 1023px) 100vw, 624px" className="object-cover" />
    </div>
  );

  return (
    <div className="wrap flex flex-col gap-10 pb-9 pt-1 lg:gap-24 lg:pb-[72px] lg:pt-5">
      <div className="flex flex-col gap-3 lg:gap-5">
        <nav aria-label={prod("breadcrumb")} className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted lg:text-sm">
          <Link href="/" className="inline-flex min-h-6 items-center hover:text-ink">{prod("breadcrumbHome")}</Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="font-semibold text-ink">{copy.breadcrumb}</span>
        </nav>

        <section className={cn("grid overflow-hidden rounded-[24px] lg:min-h-[560px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:rounded-[32px]", tone.tint)}>
          <div className="flex flex-col p-5 pb-6 lg:px-[52px] lg:pb-10 lg:pt-[52px]">
            <Kicker className={tone.onTint}>{copy.heroBadge}</Kicker>
            <p className="mt-3 text-[52px] font-extrabold leading-[52px] tracking-[-0.045em] lg:mt-[18px] lg:text-[92px] lg:leading-[88px]">{v2.heroBig}</p>
            <h1 className="mt-4 max-w-[440px] text-[20px] font-semibold leading-7 lg:mt-[22px] lg:text-[22px] lg:leading-[30px]">{copy.h1}</h1>
            <p className="mt-3 max-w-[440px] text-[15px] leading-[23px] text-ink-2 lg:mt-3.5 lg:text-base lg:leading-[25px]">{copy.heroText}</p>
            <div className="mt-6 flex flex-wrap gap-2.5 lg:mt-auto lg:pt-7">
              <a href="#kuzatuv" className="inline-flex h-[52px] items-center gap-2 rounded-sm bg-ink px-6 text-base font-semibold text-white transition-opacity hover:opacity-90">
                {copy.heroCta}
                <ArrowIcon />
              </a>
              <a href={copy.heroCta2Href} className="inline-flex h-[52px] items-center rounded-sm bg-bg px-6 text-base font-semibold transition-colors hover:bg-tile">
                {copy.heroCta2}
              </a>
            </div>
          </div>
          <div className="relative min-h-[300px] lg:min-h-0">
            <Image src={CARE_PHOTO[kind]} alt={copy.photoAlt} fill priority sizes="(max-width: 1023px) 100vw, 760px" className="object-cover" />
            {heroCard && (
              <a
                href={copy.panel.href}
                className="absolute inset-x-3 bottom-3 flex items-center gap-3.5 rounded-[22px] bg-bg p-3 pr-5 shadow-float transition-transform hover:-translate-y-0.5 lg:inset-x-auto lg:bottom-7 lg:right-7 lg:max-w-[360px]"
              >
                <span className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl bg-tile lg:h-[84px] lg:w-[84px]">
                  {heroCard.image && <Image src={heroCard.image} alt="" fill sizes="84px" className="object-contain p-1.5" />}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-xs font-semibold text-muted">{heroCard.small}</span>
                  <span className="mt-0.5 line-clamp-2 text-base font-bold leading-[21px]">{heroCard.name}</span>
                  <span className="mt-1 text-[17px] font-extrabold">{formatMoney(heroCard.price, locale)}</span>
                </span>
              </a>
            )}
          </div>
        </section>

        <FactTiles facts={facts} />
      </div>

      <CareTracker mode={kind === "mom" ? "pregnancy" : "child"} copy={copy.tracker} v2={v2} legend={legend} clubHref={clubHref} clubLabel={clubLabel} />

      {lead && (
        <section id="mahsulotlar" aria-labelledby={`care-${lead.id}`} className={cn("flex flex-col gap-4 lg:gap-7", SCROLL)}>
          <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <div className="flex max-w-[640px] flex-col gap-1.5 lg:gap-2">
              <Kicker>{v2.sectionKickers[0]}</Kicker>
              <h2 id={`care-${lead.id}`} className={H2}>{lead.title}</h2>
            </div>
            <div className="flex flex-col gap-1 lg:flex-row lg:items-end lg:gap-10">
              <p className="max-w-[380px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{lead.lead}</p>
              <Link href="/products" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start text-[15px] font-bold hover:underline lg:self-auto">
                {copy.allProducts}
                <ArrowIcon />
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-4">
            <div className="col-span-2 lg:col-span-1">
              <CareFeature product={lead.products[0]} tint={tone.tint} note={lead.products[0].slug === BOX_SLUG ? boxNote : lead.products[0].tagline} />
            </div>
            {lead.products.slice(1, 3).map((p, i) => (
              <div key={p.id} className="h-full">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
          {(lead.products.length > 3 || copy.waitlist) && (
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {lead.products.slice(3).map((p, i) => (
                <div key={p.id} className="h-full">
                  <ProductCard product={p} index={i} />
                </div>
              ))}
              {copy.waitlist && (
                <div className={cn("col-span-2 flex flex-col gap-3 rounded-[24px] p-5 md:col-span-1 lg:p-6", tone.tint)}>
                  <h3 className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] lg:text-[26px] lg:leading-8">{copy.waitlist.title}</h3>
                  <p className="text-[15px] leading-[22px] text-ink-2">{copy.waitlist.text}</p>
                  {clubHref && (
                    <a
                      href={clubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex min-h-12 items-center justify-center rounded-sm bg-ink px-5 py-2 text-center text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      {copy.waitlist.cta}
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {rest.map((s, si) => (
        <section key={s.id} aria-labelledby={`care-${s.id}`} className="flex flex-col gap-4 lg:gap-6">
          <div className="relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-[24px] bg-tint-peach lg:min-h-[380px] lg:rounded-[32px]">
            <Image src={CARE_PHOTO_V2[kind].banner} alt={v2.bannerAlt} fill sizes="(max-width: 1023px) 100vw, 1248px" className="object-cover object-[35%_20%] lg:left-auto! lg:w-1/2! lg:object-[50%_30%]" />
            <div className="relative m-3 flex max-w-[720px] flex-col gap-2 rounded-[20px] bg-veil p-5 text-white lg:m-6 lg:rounded-[24px] lg:p-8">
              <Kicker className="text-white">{v2.sectionKickers[si + 1] ?? v2.sectionKickers[0]}</Kicker>
              <h2 id={`care-${s.id}`} className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]">{s.title}</h2>
              <p className="max-w-[640px] text-[15px] leading-[22px] lg:text-[17px] lg:leading-[26px]">{s.lead}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-3 md:gap-x-3 md:gap-y-6 xl:grid-cols-6 xl:gap-x-4">
            {s.products.map((p, i) => (
              <div key={p.id} className="h-full">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* The box (mom) or the home kit (baby). */}
      {(box && copy.box) || (kit.length > 0 && copy.kit) ? (
        <section
          id={kind === "mom" ? "quti" : "aptechka"}
          aria-labelledby="care-offer"
          className={cn(
            "grid grid-cols-1 gap-6 rounded-[24px] bg-dark-panel p-5 text-white lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-10 lg:rounded-[32px] lg:p-10",
            SCROLL,
          )}
        >
          {kind === "mom" && box && copy.box ? (
            <>
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] text-on-dark-2">{copy.panel.eyebrow}</span>
                  <h2 id="care-offer" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-[40px]">{copy.box.title}</h2>
                </div>
                <ol className="grid gap-2.5 sm:grid-cols-2 lg:gap-3">
                  {copy.box.steps.map(([t, d], i) => (
                    <li key={t} className="flex flex-col gap-1.5 rounded-[20px] bg-ink-1 p-4 lg:p-5">
                      <span aria-hidden className="mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-bg text-sm font-extrabold text-ink">{i + 1}</span>
                      <span className="text-base font-bold">{t}</span>
                      <span className="text-sm leading-[21px] text-on-dark-2">{fillPercents(d, percents)}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <BoxPanel product={box} image={cutoutOf(box) ?? box.images[0]?.url ?? ""} copy={copy.box} percents={percents} locale={locale} meta={box.tagline} />
            </>
          ) : copy.kit ? (
            <>
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-3">
                  <span className="text-[13px] text-on-dark-2">{copy.kit.eyebrow}</span>
                  <h2 id="care-offer" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-[40px]">{copy.kit.title}</h2>
                  <p className="max-w-[560px] text-[15px] leading-[23px] text-on-dark-2 lg:text-base lg:leading-6">{copy.kit.text}</p>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {copy.kit.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-on-dark-2/50 px-3.5 py-1.5 text-sm">{tag}</li>
                  ))}
                </ul>
                <div className="relative h-[200px] overflow-hidden rounded-[20px] lg:h-auto lg:min-h-[260px] lg:flex-1">
                  <Image src={CARE_PHOTO_V2.baby.banner} alt={v2.bannerAlt} fill sizes="(max-width: 1023px) 100vw, 640px" className="object-cover" />
                </div>
              </div>
              <KitBuilder
                items={kit.map((p) => ({
                  product: p,
                  image: cutoutOf(p) ?? p.images[0]?.url ?? "",
                  note: p.slug === "hiew-cooling-plaster-16" ? copy.kit!.subscribable : p.tagline,
                }))}
                initial={kitDefault.map((p) => p.slug)}
                copy={copy.kit}
                locale={locale}
              />
            </>
          ) : null}
        </section>
      ) : null}

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-5">
        {kind === "mom" ? (
          <>
            <div className="order-2 lg:order-1">{crossPhoto}</div>
            <div className="order-1 lg:order-2">{crossCard}</div>
          </>
        ) : (
          <>
            {crossCard}
            {crossPhoto}
          </>
        )}
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10">
        <div className="flex flex-col gap-4">
          <section className={cn("flex flex-col gap-2.5 rounded-[24px] p-5 lg:p-7", tone.tint)}>
            <svg viewBox="0 0 24 24" aria-hidden className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="11" width="14" height="9" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            <h2 className="text-xl font-bold leading-[26px]">{copy.privacy.title}</h2>
            <p className="text-[15px] leading-[23px] text-ink-2">{copy.privacy.text}</p>
          </section>
          {guides.length > 0 && (
            <nav aria-label={copy.guidesTitle}>
              <ul className="flex flex-wrap gap-2">
                {guides.map((g, i) => (
                  <li key={g.slug}>
                    <Link
                      href={`${TOPIC_BASE_PATH[g.kind]}/${g.slug}`}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2.5 rounded-full px-4 py-2 transition-colors",
                        i === 0 ? cn(tone.tint, "hover:brightness-95") : "bg-tile hover:bg-tile-hover",
                      )}
                    >
                      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-2">{v2.guideKinds[g.kind]}</span>
                      <span className="text-[15px] font-bold">{g.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <section id="savollar" aria-labelledby="care-faq" className={cn("flex flex-col gap-3 lg:gap-5", SCROLL)}>
          <h2 id="care-faq" className={H2}>{prod("faq")}</h2>
          <FaqAccordion items={faq} />
        </section>
      </div>

      <div className="flex flex-col gap-6 lg:gap-8">
        <section className="flex max-w-[820px] flex-col gap-2.5">
          <h2 className="text-xl font-bold leading-[26px] lg:text-[22px] lg:leading-7">{copy.seoTitle}</h2>
          <p className="text-[15px] leading-[22px] text-ink-2">{copy.seoText}</p>
        </section>
        <Disclaimer variant="product" />
      </div>
    </div>
  );
}
