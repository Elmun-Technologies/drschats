import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { Product } from "@/lib/shopflow/types";
import type { AdultCopy } from "@/lib/content/adult";
import type { Locale } from "@/lib/i18n/routing";
import { BRAND } from "@/lib/brand";
import { Link } from "@/lib/i18n/navigation";
import { FaqAccordion } from "@/components/product/FaqAccordion";
import { cardProduct } from "@/components/product/card-product";
import { buttonVariants } from "@/components/ui/Button";
import { cn, formatMoney } from "@/lib/utils";
import { AgeGate } from "./AgeGate";
import { CouplesShelf, type ShelfItem } from "./CouplesShelf";
import { NightVideo } from "./NightVideo";
import { couplesTone } from "./tones";

const H2 = "text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]";
const SCROLL = "scroll-mt-[calc(var(--header-sticky)+16px)]";

/* Fact badges, after the round «why choose» badges of the brand site: official import, made in Turkey, pharmacies, no trace. */
const FACT_ICONS = [
  <>
    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
    <path d="M9 12l2 2 4-4" />
  </>,
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </>,
  <>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <path d="M12 8v8M8 12h8" />
  </>,
  <>
    <path d="M3 3l18 18" />
    <path d="M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.2 7.6C4.2 9.1 3 12 3 12s4 6 9 6a9 9 0 0 0 3.4-.7" />
  </>,
];
const FACT_RINGS = ["border-neon-magenta text-neon-magenta", "border-neon-ice text-neon-ice", "border-neon-amber text-neon-amber", "border-neon-berry text-neon-berry"];

/*
  /couples — the 18+ shelf (Dolphi intimate gels), behind the age gate.
  Its own night world (owner's decision 2026-12-11, after the Dolphi brand
  site): a silent neon loop behind the hero, a ticker, the gels as neon cards
  with a mood picker, the black parcel over a neon photo. Sold on mood and
  discretion; nothing explicit in words, no health claim. FAQ and the note
  return to the site's own light page.
*/
export async function CouplesView({ copy, products }: { copy: AdultCopy; products: Product[] }) {
  const [prod, locale] = await Promise.all([getTranslations("product"), getLocale() as Promise<Locale>]);

  const variantOf = new Map<string, AdultCopy["variants"][number]>(copy.variants.map((v) => [v.slug, v]));
  const order = new Map<string, number>(copy.variants.map((v, i) => [v.slug, i]));
  const items: ShelfItem[] = [...products]
    .sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99))
    .map((p) => {
      const v = variantOf.get(p.slug);
      return {
        product: cardProduct(p),
        tone: couplesTone(v?.tone),
        short: v?.short ?? p.name,
        size: p.servings != null ? String(p.servings) : undefined,
        mood: v?.mood,
        line: v?.line,
      };
    });
  const minPrice = products.length ? Math.min(...products.map((p) => p.price)) : null;
  // The real tubes, floated over the video: up to two products that have their own pack shot.
  const heroShots = products.filter((p) => p.images[0]?.url).slice(0, 2);
  const ticker = [...copy.ticker, ...copy.ticker];

  return (
    <AgeGate text={copy.gate}>
      <div className="bg-night text-white">
        <section className="relative isolate overflow-hidden">
          <NightVideo
            src="/videos/bank/couples-neon.mp4"
            poster="/images/bank/couples-neon-poster.webp"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_30%] lg:object-[center_30%]"
          />
          <span aria-hidden className="absolute inset-0 -z-10 bg-night/60 lg:bg-night/45" />
          <span aria-hidden className="absolute -left-[15%] top-1/2 -z-10 hidden h-[130%] w-[75%] -translate-y-1/2 rounded-full bg-night/60 blur-3xl lg:block" />
          {heroShots.length > 0 && (
            <div className="pointer-events-none absolute inset-y-0 right-[max(24px,calc((100vw-1296px)/2+24px))] hidden w-[440px] items-center xl:flex">
              {heroShots.map((p, i) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  aria-label={p.name}
                  className={cn(
                    "pointer-events-auto absolute h-[300px] w-[240px] overflow-hidden rounded-[24px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] transition-transform duration-500 hover:rotate-0 hover:scale-[1.03]",
                    i === 0 ? "left-0 top-[24%] -rotate-[7deg]" : "right-0 top-[38%] rotate-[6deg]",
                  )}
                >
                  <Image src={p.images[0].url} alt={p.images[0].alt ?? p.name} fill sizes="240px" className="object-contain" priority={i === 0} />
                </Link>
              ))}
            </div>
          )}
          <div className="wrap flex min-h-[600px] flex-col pb-10 pt-4 lg:min-h-[680px] lg:pb-16 lg:pt-6">
            <nav aria-label={prod("breadcrumb")} className="flex flex-wrap items-center gap-x-2 text-[13px] text-white/70 lg:text-sm">
              <Link href="/" className="inline-flex min-h-6 items-center hover:text-white">{prod("breadcrumbHome")}</Link>
              <span aria-hidden>/</span>
              <span aria-current="page" className="font-semibold text-white">{copy.breadcrumb}</span>
            </nav>
            <div className="mt-auto flex max-w-[640px] flex-col gap-4 pt-24 lg:gap-6">
              <span className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-night/40 px-3.5 py-1.5 text-[13px] font-bold backdrop-blur">
                <span aria-hidden className="couples-pulse h-[9px] w-[9px] rounded-full bg-neon-magenta" />
                {copy.eyebrow}
              </span>
              <h1 className="text-[42px] font-extrabold leading-[44px] tracking-[-0.035em] lg:text-[76px] lg:leading-[76px]">
                <span className="mb-3 block text-[15px] font-bold leading-5 tracking-normal text-white/80 lg:mb-4 lg:text-[17px]">{copy.titleKeyword}</span>
                {copy.titleLead} <span className="couples-neon text-neon-magenta">{copy.titleAccent}</span> {copy.titleTail}
              </h1>
              <p className="max-w-[520px] text-[17px] leading-[26px] text-white/85 lg:text-[20px] lg:leading-[30px]">{copy.headline}</p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a href="#couples-shop" className="inline-flex h-[52px] items-center justify-center rounded-sm bg-neon-magenta px-7 text-[17px] font-bold text-night transition-colors hover:bg-white">
                  {copy.ctaShop}
                </a>
                <a href="#couples-pack" className="inline-flex h-[52px] items-center justify-center rounded-sm border-[1.5px] border-white/40 px-6 text-base font-semibold text-white transition-colors hover:bg-white/10">
                  {copy.ctaPack}
                </a>
                {minPrice != null && (
                  <span className="pl-1 text-[15px] font-bold text-white/85 lg:pl-3 lg:text-[17px]">{copy.priceFrom.replace("{price}", formatMoney(minPrice, locale))}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div aria-hidden className="overflow-hidden border-y border-white/10 py-3.5 lg:py-4">
          <ul className="couples-ticker">
            {ticker.map((t, i) => (
              <li key={i} className="flex shrink-0 items-center gap-6 pr-6 text-[15px] font-bold uppercase tracking-[0.12em] text-white/80 lg:text-base">
                {t}
                <span className="h-1.5 w-1.5 rounded-full bg-neon-magenta" />
              </li>
            ))}
          </ul>
        </div>

        <div className="wrap flex flex-col gap-14 py-12 lg:gap-24 lg:py-20">
          <section id="couples-shop" aria-labelledby="couples-shop-title" className={cn("relative flex flex-col gap-5 lg:gap-8", SCROLL)}>
            <div className="relative flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
              <h2 id="couples-shop-title" className={H2}>{copy.shopTitle}</h2>
              <p className="max-w-[460px] text-[15px] leading-[22px] text-white/70">{copy.shopIntro}</p>
            </div>
            {items.length > 0 ? (
              <CouplesShelf
                items={items}
                text={{
                  moodTitle: copy.moodTitle,
                  moodAll: copy.moodAll,
                  more: copy.more,
                  bundleTitle: copy.bundleTitle,
                  bundleText: copy.bundleText,
                  bundleAdd: copy.bundleAdd,
                  bundleDone: copy.bundleDone,
                }}
              />
            ) : (
              <div className="flex flex-col gap-5 rounded-[24px] border border-white/10 bg-night-2 p-5 lg:flex-row lg:items-center lg:gap-7 lg:p-9">
                <p className="max-w-[640px] text-base leading-6 text-white/80 lg:text-[17px] lg:leading-[26px]">{copy.shopEmpty}</p>
                <div className="flex flex-wrap gap-2.5 lg:ml-auto lg:shrink-0">
                  <a href={`tel:${BRAND.contact.phoneHref}`} className={cn(buttonVariants("light", "md"), "bg-white")}>
                    {copy.call}
                  </a>
                  <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center rounded-sm border-[1.5px] border-white/40 px-6 font-semibold text-white hover:bg-white/10">
                    {copy.telegram}
                  </a>
                </div>
              </div>
            )}
          </section>

          <section aria-labelledby="couples-facts-title" className="flex flex-col gap-7 lg:gap-10">
            <h2 id="couples-facts-title" className={cn(H2, "text-center")}>{copy.factsTitle}</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-8">
              {copy.facts.map((f, i) => (
                <li key={f.title} className="flex flex-col items-center gap-3 text-center">
                  <span aria-hidden className={cn("couples-float flex h-[76px] w-[76px] items-center justify-center rounded-full border-2 lg:h-[96px] lg:w-[96px]", FACT_RINGS[i % FACT_RINGS.length])} style={{ animationDelay: `${i * -1.4}s` }}>
                    <svg viewBox="0 0 24 24" className="h-8 w-8 lg:h-10 lg:w-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      {FACT_ICONS[i % FACT_ICONS.length]}
                    </svg>
                  </span>
                  <h3 className="text-[16px] font-bold leading-[22px] lg:text-[19px] lg:leading-6">{f.title}</h3>
                  <p className="max-w-[260px] text-[14px] leading-[21px] text-white/70 lg:text-[15px] lg:leading-[23px]">{f.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="couples-pack"
            aria-labelledby="couples-pack-title"
            className={cn("grid overflow-hidden rounded-[24px] border border-white/10 bg-night-2 lg:grid-cols-2 lg:rounded-[32px]", SCROLL)}
          >
            <div className="relative min-h-[260px] lg:min-h-0">
              <Image src="/images/bank/couples-neon-close.webp" alt="" fill sizes="(max-width: 1023px) 100vw, 648px" className="object-cover" />
              <span aria-hidden className="absolute inset-0 bg-night/25" />
              {/* The parcel itself: black, opaque, nothing written on it. */}
              <div aria-hidden className="couples-float absolute bottom-6 left-6 h-[120px] w-[100px] lg:bottom-10 lg:left-10 lg:h-[160px] lg:w-[132px]">
                <span className="absolute inset-0 overflow-hidden rounded-[14px_14px_20px_20px] border border-white/15 bg-black shadow-[0_0_40px_-4px_var(--color-neon-magenta)]">
                  <span className="absolute inset-x-0 top-0 h-5 bg-white/[0.06] lg:h-6" />
                  <span className="absolute left-1/2 top-2 h-1.5 w-9 -translate-x-1/2 rounded bg-black" />
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-5 p-5 lg:gap-6 lg:p-12">
              <h2 id="couples-pack-title" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[36px] lg:leading-[42px]">{copy.packTitle}</h2>
              <p className="text-base leading-6 text-white/75">{copy.packIntro}</p>
              <ul className="flex flex-wrap gap-2">
                {copy.packTags.map((tag) => (
                  <li key={tag} className="rounded-full border border-white/20 px-3 py-1.5 text-[13px] font-bold">
                    {tag}
                  </li>
                ))}
              </ul>
              <ol className="flex flex-col gap-3">
                {copy.packSteps.map((s, i) => (
                  <li key={s.title} className="flex gap-4 rounded-[18px] bg-white/[0.05] px-5 py-[18px]">
                    <span aria-hidden className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-neon-magenta font-extrabold text-night">{i + 1}</span>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[17px] font-bold leading-6">{s.title}</h3>
                      <p className="text-sm leading-[21px] text-white/75">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>
      </div>

      <div className="wrap flex flex-col gap-10 py-10 lg:gap-14 lg:py-16">
        {minPrice != null && (
          <section aria-labelledby="couples-seo-title" className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10">
            <h2 id="couples-seo-title" className="text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[30px] lg:leading-9">{copy.seoTitle}</h2>
            <div className="flex max-w-[760px] flex-col gap-4 text-base leading-[26px] text-ink-2 lg:text-[17px] lg:leading-7">
              {copy.seoText.map((p) => (
                <p key={p.slice(0, 24)}>{p.replace("{price}", formatMoney(minPrice, locale))}</p>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="couples-faq-title" className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10">
          <h2 id="couples-faq-title" className="text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[30px] lg:leading-9">{copy.faqTitle}</h2>
          <FaqAccordion items={copy.faq.map((f) => ({ question: f.q, answer: f.a }))} />
        </section>

        <p className="flex items-center gap-3 rounded-[20px] border border-line px-4 py-4 text-sm leading-[21px] text-ink-2 lg:px-[22px]">
          <span aria-hidden className="flex h-11 min-w-11 items-center justify-center rounded-full bg-pantone-magenta text-sm font-extrabold text-white">18+</span>
          {copy.note}
        </p>
      </div>
    </AgeGate>
  );
}
