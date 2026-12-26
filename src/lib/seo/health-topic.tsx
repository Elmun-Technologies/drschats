import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { Expert } from "@/lib/content/experts.sanity";
import type { HealthTopic, HealthTopicKind } from "@/lib/content/health-topics";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { getHealthTopic } from "@/lib/content/health-topics.sanity";
import { buildPageMetadata, SITE_URL } from "@/lib/seo/metadata";
import { audienceTopicSeo, clampDescription, fixedTopicTitle, topicTitle, vitaminTopicSeo } from "@/lib/seo/page-meta";
import { isAudienceGoal } from "@/lib/content/audience-topics";
import { topicSearch } from "@/lib/content/topic-search-names";
import { VITAMIN_BUY_HUBS, vitaminSearchName } from "@/lib/content/vitamin-hub-seo";
import { loadHealthTopicPage } from "@/lib/content/health-topic-loader";
import { JsonLd, breadcrumbLd, faqLd, organizationNode } from "@/lib/seo/jsonld";
import { topicImage, topicImageSrc } from "@/lib/content/topic-images";

export function topicUrl(kind: HealthTopicKind, slug: string, locale: Locale) {
  return `${SITE_URL}/${locale}${TOPIC_BASE_PATH[kind]}/${slug}`;
}

function heroUrl(kind: HealthTopicKind, slug: string): string | undefined {
  const image = topicImage(kind, slug);
  return image ? `${SITE_URL}${topicImageSrc(image)}` : undefined;
}

export async function healthTopicMetadata(
  slug: string,
  locale: Locale,
  kind: HealthTopicKind,
): Promise<Metadata> {
  const topic = await getHealthTopic(slug, locale);
  if (!topic || topic.kind !== kind) return {};

  const pageProducts = async () => (await loadHealthTopicPage(slug, locale, kind))?.products ?? [];
  const search = topicSearch(kind, slug, locale);
  // A «витамины для …» title promises a shelf: with nothing on sale the page keeps its own name.
  const shelfProducts = search && "shelf" in search ? await pageProducts() : [];
  const seo = isAudienceGoal(kind, slug)
    ? await audienceTopicSeo(locale, topic.name, await pageProducts())
    : search && "shelf" in search && shelfProducts.length > 0
      ? await audienceTopicSeo(locale, search.shelf, shelfProducts)
    : kind === "vitamin"
      ? await vitaminTopicSeo(
          locale,
          vitaminSearchName(slug, locale, topic.name),
          VITAMIN_BUY_HUBS.has(slug) ? await pageProducts() : [],
          VITAMIN_BUY_HUBS.has(slug),
        )
      : null;

  return buildPageMetadata({
    locale,
    path: `${TOPIC_BASE_PATH[kind]}/${slug}`,
    title:
      seo?.title ??
      (search && "title" in search
        ? fixedTopicTitle(search.title)
        : await topicTitle(locale, kind, search && "name" in search ? search.name : topic.name)),
    description: seo?.description ?? clampDescription(topic.intro),
    image: heroUrl(kind, slug),
  });
}

/**
 * MedicalWebPage carries the doctor who reviewed the copy, which is the whole
 * point of the E-E-A-T layer: health pages that name a credentialed reviewer
 * are treated very differently from anonymous ones.
 *
 * `reviewer` is null while no verified expert is on file (see
 * content/experts.ts) and `reviewedBy` is then omitted entirely — a page must
 * not credit a person who does not exist.
 */
export async function HealthTopicJsonLd({
  topic,
  locale,
  reviewer,
  products = [],
}: {
  topic: HealthTopic;
  locale: Locale;
  reviewer?: Expert | null;
  /** The products the page shows (pinned to the topic, on sale), in page order. */
  products?: { name: string; slug: string }[];
}) {
  const t = await getTranslations("health");
  const prod = await getTranslations("product");
  const url = topicUrl(topic.kind, topic.slug, locale);

  const webPage = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "MedicalWebPage",
        "@id": `${url}#webpage`,
        url,
        name: topic.name,
        headline: topic.headline,
        description: topic.intro,
        inLanguage: locale,
        ...(heroUrl(topic.kind, topic.slug) ? { primaryImageOfPage: heroUrl(topic.kind, topic.slug) } : {}),
        isPartOf: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        ...(reviewer
          ? {
              reviewedBy: {
                "@type": "Person",
                name: reviewer.name,
                jobTitle: reviewer.title,
                url: `${SITE_URL}/${locale}/experts/${reviewer.slug}`,
              },
            }
          : {}),
        // The products the page recommends, as a list a search engine or an AI answer can quote with links.
        ...(products.length > 0 ? { mainEntity: { "@id": `${url}#products` } } : {}),
        ...(topic.sections.length > 0
          ? {
              mainContentOfPage: {
                "@type": "WebPageElement",
                cssSelector: "article",
              },
            }
          : {}),
      },
      ...(products.length > 0 ? [topicProductsNode(url, topic.name, locale, products)] : []),
      organizationNode(locale),
    ],
  };

  return (
    <>
      <JsonLd data={webPage} />
      <JsonLd
        data={breadcrumbLd([
          { name: prod("breadcrumbHome"), url: `${SITE_URL}/${locale}` },
          {
            name: t(`${topic.kind}.plural`),
            url: `${SITE_URL}/${locale}${TOPIC_BASE_PATH[topic.kind]}`,
          },
          { name: topic.name, url },
        ])}
      />
      {topic.faq.length > 0 && <JsonLd data={faqLd(topic.faq)} />}
    </>
  );
}

/** Pure: the topic's products as an ItemList of product URLs (same shape as a catalogue shelf, jsonld.ts). */
export function topicProductsNode(url: string, name: string, locale: Locale, products: { name: string; slug: string }[]) {
  return {
    "@type": "ItemList",
    "@id": `${url}#products`,
    name,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/${locale}/product/${p.slug}`,
      name: p.name,
    })),
  };
}
