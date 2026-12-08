import { getTranslations } from "next-intl/server";
import type { Product } from "@/lib/shopflow/types";
import type { AdultCopy } from "@/lib/content/adult";
import { BRAND } from "@/lib/brand";
import { Link } from "@/lib/i18n/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { FaqAccordion } from "@/components/product/FaqAccordion";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { AgeGate } from "./AgeGate";

const H2 = "text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[30px] lg:leading-9";
const SCROLL = "scroll-mt-[calc(var(--header-sticky)+16px)]";

/* Why-card icons: official (shield), the parcel (box), no trace (eye crossed out). */
const WHY_ICONS = [
  <>
    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
    <path d="M9 12l2 2 4-4" />
  </>,
  <>
    <path d="M3 7l9-4 9 4v10l-9 4-9-4z" />
    <path d="M3 7l9 4 9-4M12 11v10" />
  </>,
  <>
    <path d="M3 3l18 18" />
    <path d="M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.2 7.6C4.2 9.1 3 12 3 12s4 6 9 6a9 9 0 0 0 3.4-.7" />
  </>,
];

/*
  /couples — the 18+ shelf, behind the age gate (design v2: Couples). Viva
  Magenta and a plain black parcel: the page is sold on calm and on the
  package, not on the product.
*/
export async function CouplesView({ copy, products }: { copy: AdultCopy; products: Product[] }) {
  const prod = await getTranslations("product");
  return (
    <AgeGate text={copy.gate}>
      <div className="wrap flex flex-col gap-10 pb-9 pt-1 lg:gap-16 lg:pb-[72px] lg:pt-5">
        <div className="flex flex-col gap-3 lg:gap-5">
          <nav aria-label={prod("breadcrumb")} className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted lg:text-sm">
            <Link href="/" className="inline-flex min-h-6 items-center hover:text-ink">{prod("breadcrumbHome")}</Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="font-semibold text-ink">{copy.breadcrumb}</span>
          </nav>

          <section className="grid overflow-hidden rounded-[24px] bg-tint-magenta lg:min-h-[460px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:rounded-[28px]">
            <div className="flex flex-col gap-3.5 p-5 pb-7 lg:gap-[18px] lg:p-12">
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-bg px-3.5 py-1.5 text-[13px] font-bold">
                <span aria-hidden className="h-[9px] w-[9px] rounded-full bg-pantone-magenta" />
                {copy.eyebrow}
              </span>
              <h1 className="text-[32px] font-extrabold leading-9 tracking-[-0.02em] lg:text-[48px] lg:leading-[54px]">{copy.title}</h1>
              <p className="text-[17px] font-semibold leading-6 lg:text-[19px] lg:leading-7">{copy.headline}</p>
              <p className="text-[15px] leading-[23px] text-ink-2 lg:text-base lg:leading-[25px]">{copy.intro}</p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a href="#couples-shop" className={buttonVariants("primary", "md")}>
                  {copy.ctaShop}
                </a>
                <a href="#couples-pack" className={cn(buttonVariants("primary", "md"), "bg-bg text-ink hover:bg-tile hover:text-ink")}>
                  {copy.ctaPack}
                </a>
              </div>
            </div>

            {/* The parcel itself: black, opaque, nothing written on it. */}
            <div className="relative flex min-h-[300px] items-center justify-center bg-pantone-magenta pb-16 lg:min-h-0 lg:pb-0">
              <div aria-hidden className="relative h-[200px] w-[168px] lg:h-[300px] lg:w-[250px]">
                <span className="absolute left-[38%] top-[34%] h-[70%] w-[90%] rotate-[8deg] rounded-[22px] bg-ink" />
                <span className="absolute inset-0 overflow-hidden rounded-[18px_18px_26px_26px] bg-ink shadow-[0_24px_50px_rgba(23,25,27,0.35)]">
                  <span className="absolute inset-x-0 top-0 h-7 bg-ink-1 lg:h-[38px]" />
                  <span className="absolute left-1/2 top-2.5 h-1.5 w-12 -translate-x-1/2 rounded bg-ink lg:top-3.5 lg:h-2 lg:w-[70px]" />
                </span>
              </div>
              <ul className="absolute bottom-5 left-5 right-5 flex flex-wrap gap-2 lg:bottom-7 lg:left-7">
                {copy.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-bg px-3.5 py-2 text-[13px] font-bold">
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <ul className="grid gap-3 md:grid-cols-3 lg:gap-4">
          {copy.why.map((w, i) => (
            <li key={w.title} className="flex flex-col gap-2.5 rounded-[22px] border border-line p-5 lg:p-[26px]">
              <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-tint-magenta text-pantone-magenta">
                <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {WHY_ICONS[i % WHY_ICONS.length]}
                </svg>
              </span>
              <h2 className="text-[19px] font-bold leading-6">{w.title}</h2>
              <p className="text-[15px] leading-[23px] text-ink-2">{w.text}</p>
            </li>
          ))}
        </ul>

        <section id="couples-shop" aria-labelledby="couples-shop-title" className={cn("flex flex-col gap-4 lg:gap-6", SCROLL)}>
          <h2 id="couples-shop-title" className={H2}>{copy.shopTitle}</h2>
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-3 md:gap-x-3 md:gap-y-6 xl:grid-cols-4">
              {products.map((p, i) => (
                <div key={p.id} className="h-full">
                  <ProductCard product={p} index={i} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-5 rounded-[24px] bg-tile p-5 lg:flex-row lg:items-center lg:gap-7 lg:p-9">
              <span aria-hidden className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[20px] bg-bg lg:h-[120px] lg:w-[120px] lg:rounded-[24px]">
                <svg viewBox="0 0 24 24" className="h-9 w-9 lg:h-12 lg:w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {WHY_ICONS[1]}
                </svg>
              </span>
              <p className="max-w-[640px] text-base leading-6 text-ink-2 lg:text-[17px] lg:leading-[26px]">{copy.shopEmpty}</p>
              <div className="flex flex-wrap gap-2.5 lg:ml-auto lg:shrink-0">
                <a href={`tel:${BRAND.contact.phoneHref}`} className={buttonVariants("primary", "md")}>
                  {copy.call}
                </a>
                <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className={buttonVariants("secondary", "md")}>
                  {copy.telegram}
                </a>
              </div>
            </div>
          )}
        </section>

        <section
          id="couples-pack"
          aria-labelledby="couples-pack-title"
          className={cn("grid gap-6 rounded-[24px] bg-ink p-5 text-white lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 lg:rounded-[28px] lg:p-11", SCROLL)}
        >
          <div className="flex flex-col gap-3">
            <h2 id="couples-pack-title" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[32px] lg:leading-[38px]">{copy.packTitle}</h2>
            <p className="text-base leading-6 text-on-dark-2">{copy.packIntro}</p>
          </div>
          <ol className="flex flex-col gap-3">
            {copy.packSteps.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-[18px] bg-white/[0.06] px-5 py-[18px]">
                <span aria-hidden className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-pantone-magenta font-extrabold">{i + 1}</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[17px] font-bold leading-6">{s.title}</h3>
                  <p className="text-sm leading-[21px] text-on-dark-2">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="couples-faq-title" className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10">
          <h2 id="couples-faq-title" className={H2}>{copy.faqTitle}</h2>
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
