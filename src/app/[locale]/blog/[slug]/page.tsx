import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { routing } from "@/lib/i18n/routing";
import { getArticle, getArticles, listArticleSlugs } from "@/lib/content/blog.sanity";
import { shopflow } from "@/lib/shopflow";
import type { Product } from "@/lib/shopflow/types";
import { buildPageMetadata, SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, articleGraph, breadcrumbLd } from "@/lib/seo/jsonld";
import { reviewerForKey } from "@/lib/content/experts.sanity";
import { ReviewedBy } from "@/components/product/ReviewedBy";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatDate, formatMoney } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/Button";
import { ShareRow } from "@/components/blog/ShareRow";
import { ArticleToc } from "@/components/blog/ArticleToc";
import { ArticleTile, toneOf } from "@/components/blog/BlogIndex";
import { Crumbs, HeadLink, Kicker, SectionHead2 } from "@/components/editorial/Editorial";
import { isBlogCategoryKey } from "@/lib/content/blog-categories";
import { articleSearchTitle } from "@/lib/content/article-search-titles";
import { clampDescription, seoTitle } from "@/lib/seo/page-meta";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { isFormulaSlug } from "@/lib/catalog/formula";
import { relatedArticles } from "@/lib/content/related-articles";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await listArticleSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = await getArticle(slug, locale);
  if (!article) return {};
  return buildPageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: await seoTitle(locale, "blogArticle", { title: articleSearchTitle(slug, locale) ?? article.title }),
    description: clampDescription(article.excerpt),
    image: article.image,
    type: "article",
    publishedTime: article.date,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const article = await getArticle(slug, locale);
  if (!article) notFound();

  const [t, tp, related, reviewer, author, all] = await Promise.all([
    getTranslations("blog"),
    getTranslations("pages.v3"),
    Promise.all(article.relatedProductSlugs.map((s) => shopflow.getProduct(s, locale))),
    reviewerForKey(slug, locale),
    reviewerForKey(`${slug}-author`, locale),
    getArticles(locale),
  ]);
  const others = relatedArticles(article, all, 3);
  const relatedProducts = related.filter((p): p is Product => p !== null);
  const url = `${SITE_URL}/${locale}/blog/${slug}`;

  const toc = article.sections.map((s, i) => ({ id: `section-${i + 1}`, label: s.heading }));
  const categoryHref = article.categoryKey && isBlogCategoryKey(article.categoryKey) ? `/blog/category/${article.categoryKey}` : undefined;

  return (
    <article>
      <JsonLd
        data={articleGraph({
          title: article.title,
          description: article.excerpt,
          image: article.image,
          url,
          datePublished: article.date,
          locale,
          author,
          reviewer,
        })}
      />
      <JsonLd
        data={breadcrumbLd([
          { name: t("title"), url: `${SITE_URL}/${locale}/blog` },
          { name: article.title, url },
        ])}
      />

      <div className="wrap flex flex-col pb-12 pt-3 lg:pb-20 lg:pt-[22px]">
        <Crumbs
          label={t("title")}
          items={[
            { href: "/", label: tp("nav.home") },
            { href: "/blog", label: t("title") },
            ...(categoryHref ? [{ href: categoryHref, label: article.category }] : []),
            { label: article.title },
          ]}
        />

        <header className="mt-1 grid items-end gap-6 lg:mt-[18px] lg:grid-cols-2 lg:gap-10">
          <div className="flex min-w-0 flex-col">
            <Kicker tone={toneOf(article)}>{article.category}</Kicker>
            <h1 className="mt-2.5 text-[32px] font-extrabold leading-[36px] tracking-[-0.03em] lg:mt-3 lg:text-[60px] lg:leading-[62px] lg:tracking-[-0.035em]">{article.title}</h1>
            <p className="mt-3.5 text-[17px] leading-[26px] text-ink-2 lg:mt-[18px] lg:text-[19px] lg:leading-[29px]">{article.excerpt}</p>
            <p className="mt-4 flex flex-wrap gap-x-[18px] gap-y-1 text-sm text-muted lg:mt-[22px]">
              {article.date && (
                <time dateTime={article.date} className="font-bold text-ink">{formatDate(article.date, locale)}</time>
              )}
              <span>{t("minRead", { min: article.readingMinutes })}</span>
            </p>
            {reviewer && <div className="mt-4"><ReviewedBy expert={reviewer} /></div>}
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-tile lg:aspect-auto lg:h-[440px] lg:rounded-[32px]">
            <Image src={article.image} alt="" fill priority sizes="(max-width: 1023px) 100vw, 628px" className="object-cover" />
          </div>
        </header>

        <div className="mt-8 grid items-start gap-10 lg:mt-14 lg:grid-cols-[200px_minmax(0,640px)_minmax(0,1fr)] lg:gap-12">
          <div className="hidden lg:sticky lg:top-[calc(var(--header-sticky)+24px)] lg:flex lg:flex-col lg:gap-7">
            {toc.length > 1 && <ArticleToc label={t("v2.contents")} items={toc} />}
            <ShareRow url={url} title={article.title} compact />
          </div>

          <div className="flex min-w-0 flex-col">
            {article.sections.map((section, i) => (
              <section key={i} aria-labelledby={toc[i].id} className="flex scroll-mt-[calc(var(--header-sticky)+24px)] flex-col">
                <h2 id={toc[i].id} className={cn("mb-3 text-2xl font-extrabold leading-[30px] tracking-[-0.02em] lg:mb-3.5 lg:text-[30px] lg:leading-9", i > 0 && "mt-8 lg:mt-11")}>
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, j) => (
                  <p key={j} className="mb-4 text-[17px] leading-7 text-ink-1 lg:text-lg lg:leading-[30px]">{p}</p>
                ))}
              </section>
            ))}

            <Disclaimer variant={article.relatedProductSlugs.some(isFormulaSlug) ? "formula" : "article"} className="mt-4 rounded-[20px]" />
            <div className="mt-6 border-t border-line pt-5 lg:hidden">
              <ShareRow url={url} title={article.title} />
            </div>
          </div>

          <aside aria-labelledby={relatedProducts.length > 0 ? "article-related" : undefined} className="flex flex-col gap-3.5 lg:sticky lg:top-[calc(var(--header-sticky)+24px)]">
            {relatedProducts.length > 0 && (
              <>
                <h2 id="article-related"><Kicker>{t("relatedProducts")}</Kicker></h2>
                <ul className="flex flex-col gap-3">
                  {relatedProducts.map((p) => {
                    const image = cutoutOf(p) ?? p.images[0]?.url;
                    return (
                      <li key={p.id}>
                        <Link href={`/product/${p.slug}`} className="group grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3.5 rounded-[24px] border border-line p-4 transition-colors hover:border-line-strong">
                          <span className="relative h-[72px] w-[72px] rounded-[14px] bg-tile">
                            {image && <Image src={image} alt="" fill sizes="72px" className="object-contain p-1.5" />}
                          </span>
                          <span className="flex min-w-0 flex-col gap-1">
                            <span className="line-clamp-2 text-sm font-bold leading-[19px] group-hover:underline">{p.name}</span>
                            <span className="text-[15px] font-extrabold">{formatMoney(p.price, locale)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            <div className="flex flex-col gap-2.5 rounded-[24px] bg-tint-peri p-[22px]">
              <p className="text-lg font-bold leading-6">{t("v2.quizTitle")}</p>
              <p className="text-sm leading-5 text-ink-2">{t("v2.quizText")}</p>
              <Link href="/quiz" className={cn(buttonVariants("primary"), "mt-1 self-start")}>{t("v2.quizCta")}</Link>
            </div>
          </aside>
        </div>

        {others.length > 0 && (
          <section aria-labelledby="article-more" className="mt-14 flex flex-col gap-6 lg:mt-24 lg:gap-7">
            <SectionHead2 id="article-more" eyebrow={t("v2.moreEyebrow")} title={t("v3.more")} aside={<HeadLink href="/blog">{t("backToBlog")}</HeadLink>} />
            <ul className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((a) => (
                <li key={a.slug} className="h-full">
                  <ArticleTile article={a} excerpt={false} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
