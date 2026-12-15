import "server-only";

import type { Locale } from "@/lib/i18n/routing";
import type { Product } from "@/lib/shopflow/types";
import { getAllProducts } from "@/lib/shop/all-products";
import { getHealthTopic, type HealthTopic } from "@/lib/content/health-topics.sanity";
import { AUDIENCE_TOPIC, parseSearchIntent } from "./intent";
import { fitsSearchAudience } from "./audience-fit";

export interface CatalogueSearch {
  items: Product[];
  /** The audience page that answers the query («витамины для женщин» → /goals/women), if any. */
  topic: HealthTopic | null;
}

/*
  The search the shopper sees (/search and the header's type-ahead).

  Without an audience word it is the catalogue's own search. With one, the
  rest of the query is searched within that audience («магний для женщин»);
  when nothing is left to search («витамины для женщин») or nothing fits, the
  answer is the audience page's own list — the same products, chosen and
  claims-checked for that page.
*/
export async function searchCatalogue(locale: Locale, query: string): Promise<CatalogueSearch> {
  const intent = parseSearchIntent(query);
  if (!intent.audience) {
    const found = await getAllProducts({ locale, search: query });
    return { items: found.items, topic: null };
  }
  const audience = intent.audience;
  const topic = await getHealthTopic(AUDIENCE_TOPIC[audience], locale).catch(() => null);
  if (intent.rest) {
    const found = await getAllProducts({ locale, search: intent.rest });
    const fit = found.items.filter((p) => fitsSearchAudience(p, audience));
    if (fit.length > 0) return { items: fit, topic };
  }
  const slugs = topic?.productSlugs ?? [];
  if (slugs.length === 0) return { items: [], topic };
  const all = await getAllProducts({ locale });
  const bySlug = new Map(all.items.map((p) => [p.slug, p]));
  const items = slugs.flatMap((slug) => {
    const p = bySlug.get(slug);
    return p && fitsSearchAudience(p, audience) ? [p] : [];
  });
  return { items, topic };
}
