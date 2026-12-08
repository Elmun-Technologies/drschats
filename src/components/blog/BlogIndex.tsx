import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { Article } from "@/lib/content/blog";
import { articlesInCategory, isBlogCategoryKey, type BlogCategoryKey } from "@/lib/content/blog-categories";
import { Link } from "@/lib/i18n/navigation";
import { BRAND } from "@/lib/brand";
import { cn, formatDate } from "@/lib/utils";
import { Crumbs, DarkBand, Kicker, NoteBand, ON_DARK_BUTTON, SectionHead2, TONES, type Tone } from "@/components/editorial/Editorial";

/*
  Design: BlogIndex (v2). The blog index and each category listing are the
  same page: a big title with real counts, category chips with counts, the
  newest article as a photo with a caption card and the next three beside it,
  the rest in a three-column grid, the categories as tinted tiles (index only),
  the Telegram band and the BAD note.
*/

const CATEGORY_TONE: Record<BlogCategoryKey, Tone> = {
  nutrition: "blue",
  vitamins: "peach",
  lifestyle: "peri",
  science: "neutral",
  research: "mocha",
  kids: "mocha",
  pregnancy: "magenta",
  sports: "blue",
};

export function toneOf(article: Pick<Article, "categoryKey">): Tone {
  return article.categoryKey && isBlogCategoryKey(article.categoryKey) ? CATEGORY_TONE[article.categoryKey] : "neutral";
}

export async function BlogIndex({
  locale,
  articles,
  all,
  categories,
  active,
  title,
  lead,
}: {
  locale: Locale;
  articles: Article[];
  /** Every article, for the chip counts. */
  all: Article[];
  categories: BlogCategoryKey[];
  active?: BlogCategoryKey;
  title: string;
  lead: string;
}) {
  const t = await getTranslations("blog");
  const tp = await getTranslations("pages.v3");
  const legal = await getTranslations("legal");
  const [featured, ...after] = articles;
  const side = after.slice(0, 3);
  const rest = after.slice(3);
  const count = (key: BlogCategoryKey) => articlesInCategory(all, key).length;

  const chip = (on: boolean) =>
    cn(
      "inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-[18px] text-[15px] font-semibold transition-colors",
      on ? "bg-ink text-white" : "bg-tile text-ink hover:bg-tile-hover",
    );

  return (
    <div className="wrap flex flex-col pb-12 pt-3 lg:pb-20 lg:pt-[22px]">
      <Crumbs
        label={t("title")}
        items={
          active
            ? [{ href: "/", label: tp("nav.home") }, { href: "/blog", label: t("title") }, { label: title }]
            : [{ href: "/", label: tp("nav.home") }, { label: t("title") }]
        }
      />

      <div className="mt-1 grid items-end gap-6 lg:mt-3.5 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10">
        <div className="min-w-0">
          <h1 className="text-[40px] font-extrabold leading-[42px] tracking-[-0.04em] lg:text-[92px] lg:leading-[88px] lg:tracking-[-0.045em]">{title}</h1>
          <p className="mt-3 max-w-[620px] text-base leading-6 text-ink-2 lg:mt-4 lg:text-lg lg:leading-[27px]">{lead}</p>
        </div>
        <div className="flex border-t-2 border-ink">
          <Stat n={articles.length} label={t("v2.articles", { n: articles.length })} />
          {!active && categories.length > 0 && (
            <Stat n={categories.length} label={t("v2.sections", { n: categories.length })} className="ml-6 border-l border-line pl-6 lg:ml-7 lg:pl-7" />
          )}
        </div>
      </div>

      {categories.length > 0 && (
        <nav aria-label={t("categoriesTitle")} className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-8 lg:flex-wrap lg:px-0">
          <Link href="/blog" aria-current={!active ? "page" : undefined} className={chip(!active)}>
            {t("v3.all")}
            <span className={cn("font-medium", !active ? "text-on-dark-2" : "text-muted")}>{all.length}</span>
          </Link>
          {categories.map((key) => (
            <Link key={key} href={`/blog/category/${key}`} aria-current={key === active ? "page" : undefined} className={chip(key === active)}>
              {t(`categories.${key}`)}
              <span className={cn("font-medium", key === active ? "text-on-dark-2" : "text-muted")}>{count(key)}</span>
            </Link>
          ))}
        </nav>
      )}

      {featured ? (
        <div className={cn("mt-6 grid gap-4 lg:mt-9 lg:gap-5", side.length > 0 && "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
          <Link
            href={`/blog/${featured.slug}`}
            className="group relative flex flex-col overflow-hidden rounded-[24px] bg-tile lg:min-h-[520px] lg:justify-end lg:rounded-[32px]"
          >
            <span className="relative block aspect-[4/3] lg:absolute lg:inset-0 lg:aspect-auto">
              <Image src={featured.image} alt="" fill priority sizes="(max-width: 1023px) 100vw, 740px" className="object-cover" />
            </span>
            <span className="relative flex flex-col gap-2.5 p-5 lg:m-6 lg:max-w-[560px] lg:rounded-[24px] lg:bg-bg lg:p-7">
              <Kicker tone={toneOf(featured)}>
                {t("v2.new")} · {featured.category}
              </Kicker>
              <span className="text-2xl font-extrabold leading-[30px] tracking-[-0.02em] group-hover:underline lg:text-[34px] lg:leading-10">{featured.title}</span>
              <span className="text-[15px] leading-[23px] text-ink-2 lg:text-base lg:leading-6">{featured.excerpt}</span>
              <span className="text-[13px] text-muted">
                {featured.date && <time dateTime={featured.date}>{formatDate(featured.date, locale)}</time>}
                {featured.date && " · "}
                {t("minRead", { min: featured.readingMinutes })}
              </span>
            </span>
          </Link>

          {side.length > 0 && (
            <ul className="flex flex-col gap-3">
              {side.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="group grid grid-cols-[112px_minmax(0,1fr)] items-center gap-3.5 rounded-[20px] bg-tile p-2.5 transition-colors hover:bg-tile-hover lg:grid-cols-[150px_minmax(0,1fr)] lg:gap-4 lg:rounded-[24px] lg:p-3">
                    <span className="relative block h-[96px] overflow-hidden rounded-[14px] lg:h-[120px] lg:rounded-[16px]">
                      <Image src={a.image} alt="" fill sizes="(max-width: 1023px) 112px, 150px" className="object-cover" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-1.5 pr-1">
                      <Kicker tone={toneOf(a)} className="truncate">{a.category}</Kicker>
                      <span className="line-clamp-3 text-base font-bold leading-[21px] group-hover:underline lg:text-[17px] lg:leading-[23px]">{a.title}</span>
                      <span className="text-[13px] text-muted">
                        {a.date && <time dateTime={a.date}>{formatDate(a.date, locale)}</time>}
                        {a.date && " · "}
                        {t("minRead", { min: a.readingMinutes })}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="mt-8 rounded-[20px] bg-tile px-6 py-8 text-center text-base text-ink-2">{t("categoryEmpty")}</p>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="blog-latest" className="mt-14 flex flex-col gap-6 lg:mt-24 lg:gap-7">
          <SectionHead2 id="blog-latest" eyebrow={t("v2.latestEyebrow")} title={t("v2.latestTitle")} />
          <ul className="grid gap-x-4 gap-y-5 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-3 lg:gap-y-10">
            {rest.map((a) => (
              <li key={a.slug} className="h-full">
                <ArticleTile article={a} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {!active && categories.length > 1 && (
        <section aria-labelledby="blog-sections" className="mt-14 flex flex-col gap-6 lg:mt-24 lg:gap-7">
          <SectionHead2 id="blog-sections" eyebrow={t("categoriesTitle")} title={t("v2.sectionsTitle")} />
          <ul className={cn("grid grid-cols-2 gap-3 lg:gap-4", categories.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
            {categories.map((key) => {
              const tone = TONES[CATEGORY_TONE[key]];
              return (
                <li key={key} className="h-full">
                  <Link href={`/blog/category/${key}`} className={cn("group flex h-full min-h-[132px] flex-col gap-1.5 rounded-[20px] p-4 lg:min-h-[150px] lg:rounded-[24px] lg:p-[22px]", tone.tint)}>
                    <Kicker tone={CATEGORY_TONE[key]}>{t("v2.articlesCount", { n: count(key) })}</Kicker>
                    <span className="mt-auto pt-4 text-lg font-bold leading-6 group-hover:underline lg:text-[22px] lg:leading-7">{t(`categories.${key}`)}</span>
                    <span className="text-[13px] leading-[18px] text-ink-2 lg:text-sm">{t(`v2.notes.${key}`)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="mt-14 lg:mt-24">
        <DarkBand id="blog-telegram" title={t("v2.telegramTitle")} text={t("v2.telegramText")} image="/images/bank/phone-hand-colorful.webp">
          <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className={ON_DARK_BUTTON}>
            {t("v3.joinTelegram")}
          </a>
        </DarkBand>
      </div>

      <NoteBand className="mt-8 lg:mt-14">
        <span className="font-medium text-ink">{legal("warning")}</span>
      </NoteBand>
    </div>
  );
}

/** Board `.zart`: photo, kicker, title, excerpt, reading time. */
export async function ArticleTile({ article, excerpt = true }: { article: Article; excerpt?: boolean }) {
  const t = await getTranslations("blog");
  return (
    <Link href={`/blog/${article.slug}`} className="group grid h-full grid-cols-[112px_minmax(0,1fr)] items-start gap-3.5 sm:flex sm:flex-col">
      <span className="relative block h-[96px] overflow-hidden rounded-[14px] bg-tile sm:h-[200px] sm:rounded-[20px] lg:h-[220px] lg:rounded-[24px]">
        <Image src={article.image} alt="" fill sizes="(max-width: 640px) 112px, (max-width: 1023px) 50vw, 410px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
      </span>
      <span className="flex min-w-0 flex-col gap-1.5 sm:gap-2">
        <Kicker tone={toneOf(article)} className="truncate">{article.category}</Kicker>
        <span className="text-base font-bold leading-[21px] tracking-[-0.01em] group-hover:underline sm:text-[19px] sm:leading-[25px] lg:text-[21px] lg:leading-[27px]">{article.title}</span>
        {excerpt && <span className="hidden text-[15px] leading-[23px] text-ink-2 sm:line-clamp-3">{article.excerpt}</span>}
        <span className="text-[13px] text-muted">{t("minRead", { min: article.readingMinutes })}</span>
      </span>
    </Link>
  );
}

function Stat({ n, label, className }: { n: number; label: string; className?: string }) {
  return (
    <p className={cn("flex min-w-[110px] flex-col pt-3 lg:min-w-[130px] lg:pt-4", className)}>
      <b className="text-[28px] font-extrabold leading-9 tracking-[-0.02em] lg:text-[34px] lg:leading-[42px]">{n}</b>
      <span className="text-sm text-muted">{label}</span>
    </p>
  );
}
