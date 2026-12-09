import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { topicImage, topicImageSrc } from "@/lib/content/topic-images";
import { ingredientImage } from "@/lib/content/page-images";
import type { Locale } from "@/lib/i18n/routing";
import type { HealthTopic } from "@/lib/content/health-topics";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { isNavigable, populatedTopicPaths } from "@/lib/content/nav-sections";
import type { Ingredient } from "@/lib/content/ingredients.sanity";
import type { Expert } from "@/lib/content/experts.sanity";
import type { Product } from "@/lib/shopflow/types";
import { shopflow } from "@/lib/shopflow";
import { isStocked } from "@/lib/shop/categories";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { Link } from "@/lib/i18n/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { FaqAccordion } from "@/components/product/FaqAccordion";
import { ReviewedBy } from "@/components/product/ReviewedBy";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { ingredientTopicSlug } from "./topic-links";
import { topicWorld } from "@/lib/content/topic-worlds";
import { WorldBundle, WorldDay, bundleProducts } from "./world/TopicWorldView";
import {
  Arrow,
  Breadcrumbs,
  H2,
  Head,
  KICKER,
  KIND_TINT,
  PhotoHero,
  QuizBanner,
  TINTS,
  TopicHero,
  WORLD_TINT,
  highlightTerms,
  ingredientSymbol,
  lastWord,
  splitIngredientName,
  type Tint,
} from "./v2";
import { MARK, Marked } from "@/components/home/home-ui";
import { FactTiles, TILE_TONES } from "@/components/ui/FactTiles";

const MAX_PRODUCTS = 8;

/*
  A goal, symptom or vitamin page (64 of them), drawn in the home page's
  language: a photo hero, marked headings, tinted tiles, photo rails on the
  phone. One light Pantone tint per family — goals blue, symptoms flame,
  vitamins peach; an audience "world" takes its own — carried by the kickers
  and the numbers. Every block is drawn from the topic's own content: nothing
  that we do not have (seasons, course lengths, sources lists) is invented.
*/
export async function HealthTopicTemplate({
  topic,
  products,
  ingredients,
  related,
  reviewer,
  locale,
}: {
  topic: HealthTopic;
  products: Product[];
  ingredients: Ingredient[];
  related: HealthTopic[];
  reviewer?: Expert | null;
  locale: Locale;
}) {
  const t = await getTranslations("health");
  const prod = await getTranslations("product");
  const [populatedPaths, categories, vitamins] = await Promise.all([
    populatedTopicPaths(),
    shopflow.getCategories(locale).catch(() => []),
    getHealthTopics(locale, "vitamin").catch(() => []),
  ]);

  // An audience with its own "world" — own tint, hero photos, day and set; the set's products leave the grid below.
  const world = topicWorld(topic.kind, topic.slug, locale);
  const tint: Tint = TINTS[world ? WORLD_TINT[world.accent] : KIND_TINT[topic.kind]];
  const bundle = world ? bundleProducts(world, products) : [];
  const inBundle = new Set(bundle.map((p) => p.slug));
  const shown = products.filter((p) => !inBundle.has(p.slug)).slice(0, MAX_PRODUCTS);

  // The hero is a wide crop of the topic's photo: unless the photo says otherwise, keep its upper third (faces) in frame.
  const photo = topicImage(topic.kind, topic.slug);
  const heroImage = world ? world.hero : photo ? { src: topicImageSrc(photo), alt: photo.alt[locale], position: photo.position ?? "50% 30%" } : null;
  const heroProduct = world
    ? (world.stickers.map((slug) => products.find((p) => p.slug === slug)).find((p): p is Product => !!p && !!cutoutOf(p)) ?? products[0])
    : products[0];

  // The topic's own shelf, not the whole catalogue — when it exists and has something on it.
  const shelf = topic.categorySlugs
    .map((slug) => categories.find((c) => c.slug === slug))
    .find((c) => c && isStocked(c));
  const vitaminSlugs = new Set(vitamins.map((v) => v.slug));
  const vitaminHref = (ing: Ingredient) => {
    const slug = ingredientTopicSlug(ing.slug);
    return vitaminSlugs.has(slug) && !(topic.kind === "vitamin" && topic.slug === slug) ? `${TOPIC_BASE_PATH.vitamin}/${slug}` : null;
  };
  const showAllVitamins = topic.kind !== "vitamin" && isNavigable("/vitamins", populatedPaths);

  const highlightWords = ingredients.flatMap((i) => {
    const { name } = splitIngredientName(i.name);
    const symbol = ingredientSymbol(i.slug, name);
    return /\d/.test(symbol) ? [name, symbol] : [name];
  });

  // The hero is a photo: its buttons are white and outlined, not ink. Without a photo it is a tint, and they are ink and white.
  const onPhoto = Boolean(heroImage);
  const ctaClass = onPhoto ? cn(buttonVariants("light", "lg"), "bg-bg hover:bg-tile") : buttonVariants("primary", "lg");
  const ghostClass = onPhoto
    ? cn(buttonVariants("light", "lg"), "border border-white/40 bg-transparent text-white hover:bg-white/10")
    : cn(buttonVariants("light", "lg"), "bg-bg hover:bg-bg/80");
  const actions = world ? (
    <>
      {bundle.length > 0 && world.ctaBundle && (
        <a href="#world-bundle" className={ctaClass}>
          {world.ctaBundle}
          <Arrow />
        </a>
      )}
      <a href="#world-day" className={bundle.length > 0 && world.ctaBundle ? ghostClass : ctaClass}>
        {world.ctaDay}
      </a>
    </>
  ) : (
    <>
      {shown.length > 0 && (
        <a href="#topic-products" className={ctaClass}>
          {t("v2.ctaProducts", { n: shown.length })}
          <Arrow />
        </a>
      )}
      <Link href="/quiz" className={ghostClass}>
        {t("v2.ctaQuiz")}
      </Link>
    </>
  );

  return (
    <div className="wrap flex flex-col gap-12 pb-10 pt-1 lg:gap-[88px] lg:pb-[72px] lg:pt-5">
      <div className="flex flex-col gap-4 lg:gap-6">
        <div className="flex flex-col gap-3 lg:gap-4">
          <Breadcrumbs
            label={prod("breadcrumb")}
            items={[
              { name: prod("breadcrumbHome"), href: "/" },
              { name: t(`${topic.kind}.plural`), href: TOPIC_BASE_PATH[topic.kind] },
              { name: topic.name },
            ]}
          />
          {heroImage ? (
            <PhotoHero
              kicker={world ? world.eyebrow : t(`${topic.kind}.singular`)}
              title={topic.name}
              feel={world?.feel}
              feelHl={world?.feelHl}
              headline={topic.headline}
              image={heroImage}
              product={heroProduct}
              locale={locale}
              actions={actions}
            />
          ) : (
            <TopicHero
              tint={tint}
              kicker={t(`${topic.kind}.singular`)}
              title={topic.name}
              headline={topic.headline}
              product={heroProduct}
              locale={locale}
              actions={actions}
            />
          )}
        </div>
        {world && <FactTiles facts={world.stats} large={world.large} />}
        {reviewer && <ReviewedBy expert={reviewer} />}
      </div>

      {!world && (
        <section className="flex flex-col gap-3 lg:gap-5">
          <span className={cn(KICKER, "text-muted")}>{t("v2.leadKicker")}</span>
          <p className="max-w-[1040px] text-[22px] font-bold leading-[30px] tracking-[-0.02em] lg:text-[34px] lg:leading-[46px] lg:tracking-[-0.025em]">
            {highlightTerms(topic.intro, highlightWords, tint.fg)}
          </p>
        </section>
      )}

      {world && <WorldDay world={world} products={products} locale={locale} tint={tint} />}
      {world && <WorldBundle world={world} products={products} locale={locale} list={`${topic.kind}/${topic.slug}`} tint={tint} kicker={t("v2.bundleKicker")} />}

      {topic.bullets.length > 0 &&
        (topic.kind === "symptom" ? (
          <section aria-labelledby="topic-points" className={cn("flex flex-col gap-4 rounded-[24px] p-5 lg:gap-6 lg:rounded-[32px] lg:p-11", tint.bg)}>
            <div className="flex max-w-[720px] flex-col gap-2 lg:gap-3">
              <span className={cn(KICKER, tint.fg)}>{t("v2.symptomPoints.kicker")}</span>
              <h2 id="topic-points" className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] lg:text-[32px] lg:leading-[38px]">
                {t("v2.symptomPoints.title")}
              </h2>
              <p className="text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{t("v2.symptomPoints.text")}</p>
            </div>
            <ol className="flex max-w-[780px] flex-col gap-2.5">
              {topic.bullets.map((b, i) => (
                <li key={b} className="flex items-center gap-3.5 rounded-[16px] bg-bg px-4 py-3.5 text-[15px] font-semibold leading-[21px] lg:text-base">
                  <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white", tint.solid)}>{i + 1}</span>
                  {b}
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <section aria-labelledby="topic-points" className="flex flex-col gap-4 lg:gap-6">
            <Head id="topic-points" kicker={t("v2.points.kicker")} title={t("v2.points.title")} />
            <ol
              className={cn(
                "grid gap-2 sm:grid-cols-2 lg:gap-3",
                topic.bullets.length % 4 === 0 ? "lg:grid-cols-4" : topic.bullets.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-2",
              )}
            >
              {topic.bullets.map((b, i) => {
                const tone = TILE_TONES[i % TILE_TONES.length];
                return (
                  <li key={b} className={cn("flex items-center gap-3.5 rounded-[20px] p-4 lg:min-h-[200px] lg:flex-col lg:items-start lg:justify-between lg:gap-6 lg:rounded-3xl lg:p-6", tone.bg)}>
                    <span aria-hidden className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg text-[15px] font-extrabold lg:h-11 lg:w-11", tone.fg)}>
                      {i + 1}
                    </span>
                    <span className="text-[16px] font-bold leading-[22px] tracking-[-0.01em] lg:text-xl lg:leading-[26px]">{b}</span>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}

      {ingredients.length > 0 && (
        <section aria-labelledby="topic-ingredients" className="flex flex-col gap-5 lg:gap-8">
          <Head
            id="topic-ingredients"
            kicker={t("v2.ingredientsKicker", { n: ingredients.length })}
            title={t("keyIngredients")}
            mark
            href={showAllVitamins ? "/vitamins" : undefined}
            label={t("allVitamins")}
          />
          <ul
            className={cn(
              "no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:gap-3",
              ingredients.length === 4 || ingredients.length >= 7 ? "lg:grid-cols-4" : "lg:grid-cols-3",
            )}
          >
            {ingredients.map((ing) => (
              <li key={ing.slug} className="w-[280px] shrink-0 snap-start sm:w-auto">
                <IngredientCard ing={ing} tint={tint} href={vitaminHref(ing)} products={products} locale={locale} label={t("v2.inProducts")} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {topic.sections.length > 0 && (
        <section aria-label={t("v2.articleLabel")} className="grid gap-3 md:grid-cols-2 lg:gap-5">
          {topic.sections.map((section, i) => (
            <article
              key={section.title}
              className={cn(
                "flex flex-col justify-center gap-2.5 rounded-[24px] p-6 lg:min-h-[320px] lg:gap-4 lg:rounded-[32px] lg:p-12",
                i % 2 === 0 ? "bg-tile" : tint.bg,
                i === topic.sections.length - 1 && i % 2 === 0 && "md:col-span-2",
              )}
            >
              <span className={cn(KICKER, tint.fg)}>{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] lg:text-[32px] lg:leading-[38px]">{section.title}</h2>
              <p className="max-w-[760px] text-[15px] leading-[23px] text-ink-2 lg:text-[17px] lg:leading-7">{section.body}</p>
            </article>
          ))}
        </section>
      )}

      {shown.length > 0 && (
        <section id="topic-products" aria-labelledby="topic-products-title" className="flex scroll-mt-[calc(var(--header-sticky)+16px)] flex-col gap-5 lg:gap-8">
          <Head
            id="topic-products-title"
            kicker={t("v2.productsKicker")}
            title={t("relatedProducts")}
            lead={t("v2.productsLead")}
            href={shelf ? `/products/${shelf.slug}` : "/products"}
            label={shelf ? t("shelfLink", { name: shelf.name }) : t("topicIndex.viewProducts")}
          />
          <div className={cn("grid grid-cols-2 gap-x-2.5 gap-y-5 md:grid-cols-3 md:gap-x-3 md:gap-y-6", shown.length >= 4 && "xl:grid-cols-4")}>
            {shown.map((p, i) => (
              <div key={p.id} className="h-full">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </section>
      )}

      <QuizBanner />

      {(topic.faq.length > 0 || related.length > 0) && (
        <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-16">
          <div className="flex flex-col gap-4 lg:gap-6">
            <div className="flex flex-col gap-1.5 lg:gap-2">
              <span className={cn(KICKER, "text-muted")}>{topic.faq.length > 0 ? t("v2.faqKicker") : t("v2.relatedKicker")}</span>
              <h2 id="topic-faq" className={H2}>
                <Marked text={topic.faq.length > 0 ? prod("faq") : t("relatedTopics")} part={lastWord(topic.faq.length > 0 ? prod("faq") : t("relatedTopics"))} className={MARK} />
              </h2>
            </div>
            {related.length > 0 && (
              <ul aria-label={t("relatedTopics")} className="flex flex-wrap gap-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`${TOPIC_BASE_PATH[r.kind]}/${r.slug}`}
                      className={cn("inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-opacity hover:opacity-80", TINTS[KIND_TINT[r.kind]].bg)}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink-2">{t(`${r.kind}.singular`)}</span>
                      {r.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {topic.faq.length > 0 && <FaqAccordion items={topic.faq} />}
        </section>
      )}

      <Disclaimer variant="product" />
    </div>
  );
}

function IngredientCard({
  ing,
  tint,
  href,
  products,
  locale,
  label,
}: {
  ing: Ingredient;
  tint: Tint;
  href: string | null;
  products: Product[];
  locale: Locale;
  label: string;
}) {
  const { name } = splitIngredientName(ing.name);
  const image = ingredientImage(ing.slug);
  const inside = ing.inProducts
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Product => !!p && !!cutoutOf(p))
    .slice(0, 3);
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-tile lg:rounded-[28px]">
      {image && (
        <div className="relative aspect-[16/10]">
          <Image
            src={topicImageSrc(image)}
            alt={image.alt[locale]}
            fill
            sizes="(min-width: 1296px) 410px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 280px"
            className="object-cover"
            style={image.position ? { objectPosition: image.position } : undefined}
          />
        </div>
      )}
      <div className={cn("flex flex-1 flex-col gap-2 p-5 lg:p-6", image && "pt-0")}>
        <span
          aria-hidden
          className={cn(
            "relative flex h-16 min-w-16 items-center justify-center self-start rounded-[18px] bg-bg px-3 text-[28px] font-extrabold tracking-[-0.03em] lg:h-[76px] lg:min-w-[76px] lg:rounded-[22px] lg:text-[32px]",
            tint.fg,
            image ? "-mt-8 lg:-mt-10" : "",
          )}
        >
          {ingredientSymbol(ing.slug, name)}
        </span>
        <span className={cn(KICKER, "mt-2", tint.fg)}>{ing.role}</span>
        <h3 className="text-title font-bold">
          {href ? (
            <Link href={href} className="underline-offset-2 hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        <p className="text-[15px] leading-[22px] text-ink-2">{ing.description}</p>
        {inside.length > 0 && (
          <div className="mt-auto flex items-center gap-2 pt-3">
            {inside.map((p) => (
              <Link key={p.id} href={`/product/${p.slug}`} aria-label={p.name} className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[12px] bg-bg transition-opacity hover:opacity-80">
                <Image src={cutoutOf(p)!} alt="" fill sizes="44px" className="object-contain p-1" />
              </Link>
            ))}
            <span className="text-[13px] text-muted">{label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
