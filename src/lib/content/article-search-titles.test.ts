import { describe, expect, it } from "vitest";
import { ARTICLE_SEARCH_SLUGS, articleSearchTitle } from "@/lib/content/article-search-titles";
import { getArticle, listArticleSlugs } from "@/lib/content/blog";
import { locales } from "@/lib/i18n/routing";

describe("article search titles", () => {
  const titled = ARTICLE_SEARCH_SLUGS.flatMap((slug) =>
    locales.flatMap((locale) => {
      const title = articleSearchTitle(slug, locale);
      return title ? [{ slug, locale, title }] : [];
    }),
  );

  it("belongs to articles that exist", () => {
    const slugs = listArticleSlugs();
    for (const slug of ARTICLE_SEARCH_SLUGS) expect(slugs, slug).toContain(slug);
  });

  it("differs from the heading, fits with the site name and is unique", () => {
    for (const { slug, locale, title } of titled) {
      expect(title, slug).not.toBe(getArticle(slug, locale)?.title);
      expect(`${title} | govita blogi`.length, title).toBeLessThanOrEqual(70);
      expect(title, title).not.toMatch(/[oOgG]'|’/);
    }
    expect(new Set(titled.map((t) => t.title)).size).toBe(titled.length);
  });
});
