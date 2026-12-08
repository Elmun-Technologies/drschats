import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import type { TopicWorld, WorldStep } from "@/lib/content/topic-worlds";
import type { Product } from "@/lib/shopflow/types";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatMoney } from "@/lib/utils";
import { Arrow, H2, KICKER, type Tint } from "../v2";
import { BundleAddAll } from "./BundleAddAll";

/*
  The audience "world" blocks on the v2 AudienceWorld board: the day as a
  timeline of steps (photo, big outlined number, a product or a deeper page),
  and the ready set as a tinted panel with its products joined by "+".
  The hero and stats are the shared topic hero (../v2.tsx) in the world's tint.
*/

export function WorldDay({ world, products, locale, tint }: { world: TopicWorld; products: Product[]; locale: Locale; tint: Tint }) {
  const productOf = (step: WorldStep) => (step.productSlug ? products.find((x) => x.slug === step.productSlug) : undefined);
  const cols = world.steps.length >= 5 ? "lg:grid-cols-5" : world.steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";

  return (
    <section id="world-day" aria-labelledby="world-day-title" className="flex scroll-mt-[calc(var(--header-sticky)+16px)] flex-col gap-5 lg:gap-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div className="flex min-w-0 flex-col gap-1.5 lg:gap-2">
          <span className={cn(KICKER, tint.fg)}>{world.ctaDay}</span>
          <h2 id="world-day-title" className={H2}>
            {world.dayTitle}
          </h2>
        </div>
        <p className={cn("max-w-[440px] text-ink-2", world.large ? "text-[17px] leading-[25px] lg:text-lg lg:leading-[27px]" : "text-[15px] leading-[22px] lg:text-base lg:leading-6")}>
          {world.dayIntro}
        </p>
      </div>

      <div className="relative">
        {/* The timeline: one line, a dot per step, darkening along the day. */}
        <span aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-0.5 bg-line lg:block" />
        <ol className={cn("grid gap-3 sm:grid-cols-2 lg:gap-x-5 lg:gap-y-8", cols)}>
          {world.steps.map((step, i) => {
            const product = productOf(step);
            const cutout = product ? cutoutOf(product) : undefined;
            return (
              <li key={step.title} className="flex flex-col gap-3 lg:gap-4">
                <span aria-hidden className="hidden h-4 items-center lg:flex">
                  <span className={cn("ml-[42%] h-4 w-4 rounded-full border-[3px] border-bg", tint.solid)} style={{ opacity: 0.45 + (0.55 * (i + 1)) / world.steps.length }} />
                </span>
                <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-tile sm:aspect-[4/5] lg:rounded-[24px]">
                  <Image src={step.image.src} alt={step.image.alt} fill sizes="(min-width: 1296px) 240px, (min-width: 1024px) 19vw, (min-width: 640px) 50vw, calc(100vw - 32px)" className="object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-bg px-2.5 py-1 text-[13px] font-bold text-ink">{step.time}</span>
                  <span
                    aria-hidden
                    className="absolute bottom-1 right-3 text-[56px] font-extrabold leading-none tracking-[-0.04em] text-white/90 [text-shadow:0_2px_12px_rgba(23,25,27,0.35)] lg:text-[64px]"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 lg:gap-2">
                  <h3 className={cn("font-bold", world.large ? "text-[21px] leading-[27px]" : "text-[19px] leading-6 lg:text-[21px] lg:leading-[27px]")}>{step.title}</h3>
                  <p className={cn("text-ink-2", world.large ? "text-[17px] leading-[25px]" : "text-[15px] leading-[22px]")}>{step.body}</p>
                  {(product || step.href) && (
                    <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
                      {product && (
                        <Link href={`/product/${product.slug}`} className="flex min-h-11 items-center gap-3 rounded-[14px] transition-colors hover:bg-tile">
                          {cutout && (
                            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[12px] bg-tile">
                              <Image src={cutout} alt="" fill sizes="44px" className="object-contain p-1" />
                            </span>
                          )}
                          <span className="flex min-w-0 flex-col">
                            <span className="text-[13px] text-muted">{formatMoney(product.price, locale)}</span>
                            <span className="line-clamp-2 text-[14px] font-bold leading-[18px]">{product.name}</span>
                          </span>
                        </Link>
                      )}
                      {step.href && (
                        <Link href={step.href} className={cn("inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-bold hover:underline", tint.fg)}>
                          {world.more}
                          <Arrow />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** The set as it will render: in-stock products, or none when fewer than two remain. */
export function bundleProducts(world: TopicWorld, products: Product[]): Product[] {
  if (!world.bundle) return [];
  const available = world.bundle.slugs
    .map((slug) => products.find((x) => x.slug === slug))
    .filter((x): x is Product => !!x && x.inStock);
  return available.length >= 2 ? available : [];
}

export function WorldBundle({
  world,
  products,
  locale,
  list,
  tint,
  kicker,
}: {
  world: TopicWorld;
  products: Product[];
  locale: Locale;
  list: string;
  tint: Tint;
  kicker: string;
}) {
  const set = bundleProducts(world, products);
  const bundle = world.bundle;
  if (!bundle || set.length === 0) return null;
  const total = set.reduce((sum, x) => sum + x.price, 0);

  return (
    <section
      id="world-bundle"
      aria-labelledby="world-bundle-title"
      className={cn("grid scroll-mt-[calc(var(--header-sticky)+16px)] overflow-hidden rounded-[24px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:rounded-[32px]", tint.bg)}
    >
      <div className="flex flex-col gap-3 p-5 lg:gap-4 lg:p-12">
        <span className={cn(KICKER, tint.fg)}>{kicker}</span>
        <h2 id="world-bundle-title" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[36px] lg:leading-[42px]">
          {bundle.title}
        </h2>
        <p className="max-w-[520px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{bundle.text}</p>
        <ul className="mt-1 flex flex-col">
          {set.map((x) => (
            <li key={x.id} className="border-b border-ink/10">
              <Link href={`/product/${x.slug}`} className="flex min-h-12 items-center justify-between gap-4 py-2.5 text-[15px] hover:underline">
                <span className="min-w-0">{x.name}</span>
                <span className="shrink-0 font-bold">{formatMoney(x.price, locale)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[13px] text-ink-2">
              {bundle.total} · {set.length}
            </span>
            <span className="text-[30px] font-extrabold leading-9 tracking-[-0.02em] lg:text-[34px] lg:leading-10">{formatMoney(total, locale)}</span>
          </div>
          <div className="w-full sm:w-auto">
            <BundleAddAll products={set} label={bundle.cta} list={list} className="sm:w-auto" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 bg-bg/55 p-6 lg:gap-5 lg:p-10">
        {set.map((x, i) => {
          const cutout = cutoutOf(x) ?? x.images[0]?.url;
          return (
            <div key={x.id} className="contents">
              {i > 0 && (
                <span aria-hidden className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bg text-2xl font-bold lg:h-14 lg:w-14", tint.fg)}>
                  +
                </span>
              )}
              {cutout && (
                <span className="relative aspect-square w-full max-w-[200px] overflow-hidden rounded-[20px] bg-bg">
                  <Image src={cutout} alt="" fill sizes="200px" className="object-contain p-3" />
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
