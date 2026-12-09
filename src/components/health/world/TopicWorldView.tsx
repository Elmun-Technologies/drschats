import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import type { TopicWorld, WorldStep } from "@/lib/content/topic-worlds";
import type { Product } from "@/lib/shopflow/types";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatMoney } from "@/lib/utils";
import { PACK, PHOTO_TILE, VEIL } from "@/components/home/home-ui";
import { Arrow, Head, KICKER, type Tint } from "../v2";
import { BundleAddAll } from "./BundleAddAll";

/*
  The audience "world" blocks: the day as a row of photo tiles under a dark
  veil — the hour, the step's name and its pack shot on the photo, as on the
  home page's audience tiles — and the ready set as a tinted panel with its
  products joined by "+". On the phone the steps are a rail to swipe.
*/

export function WorldDay({ world, products, locale, tint }: { world: TopicWorld; products: Product[]; locale: Locale; tint: Tint }) {
  const productOf = (step: WorldStep) => (step.productSlug ? products.find((x) => x.slug === step.productSlug) : undefined);
  const cols = world.steps.length >= 5 ? "lg:grid-cols-5" : world.steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";

  return (
    <section id="world-day" aria-labelledby="world-day-title" className="flex scroll-mt-[calc(var(--header-sticky)+16px)] flex-col gap-4 lg:gap-6">
      <Head id="world-day-title" kicker={world.ctaDay} kickerClass={tint.fg} title={world.dayTitle} mark lead={world.dayIntro} />

      <ol className={cn("no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:grid lg:gap-3 lg:overflow-visible lg:px-0", cols)}>
        {world.steps.map((step) => {
          const product = productOf(step);
          const cutout = product ? cutoutOf(product) : undefined;
          return (
            <li key={step.title} className="flex w-[280px] shrink-0 snap-start flex-col gap-3 lg:w-auto">
              <div className={cn(PHOTO_TILE, "h-[260px] rounded-3xl lg:h-[300px] lg:rounded-[28px]")}>
                <Image src={step.image.src} alt={step.image.alt} fill sizes="(min-width: 1296px) 300px, (min-width: 1024px) 25vw, 280px" className="object-cover" />
                <span aria-hidden className={VEIL} />
                <div className="absolute left-4 right-4 top-4 flex flex-col items-start gap-2 lg:left-5 lg:right-5 lg:top-5">
                  <span className="rounded-full bg-bg px-2.5 py-1 text-[13px] font-bold text-ink">{step.time}</span>
                  <h3 className={cn("font-bold tracking-[-0.02em]", world.large ? "text-[24px] leading-7" : "text-[22px] leading-[26px]")}>{step.title}</h3>
                </div>
                {cutout && (
                  <span className={cn(PACK, "bottom-4 right-4 h-[76px] w-[76px] lg:h-[84px] lg:w-[84px]")}>
                    <span className="relative h-[82%] w-[82%]">
                      <Image src={cutout} alt="" fill sizes="72px" className="object-contain" />
                    </span>
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2">
                <p className={cn("text-ink-2", world.large ? "text-[17px] leading-[25px]" : "text-[15px] leading-[22px]")}>{step.body}</p>
                {(product || step.href) && (
                  <div className="mt-auto flex flex-col gap-1 pt-1">
                    {product && (
                      <Link href={`/product/${product.slug}`} className="flex min-h-11 flex-col justify-center rounded-2xl bg-tile px-3.5 py-2 transition-colors hover:bg-tile-hover">
                        <span className="line-clamp-2 text-[14px] font-bold leading-[18px]">{product.name}</span>
                        <span className="text-[13px] text-ink-2">{formatMoney(product.price, locale)}</span>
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
