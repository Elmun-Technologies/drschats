import { describe, expect, it } from "vitest";
import uz from "@/messages/uz.json";
import ru from "@/messages/ru.json";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { rawProducts } from "@/lib/shopflow/mock";
import { isAudienceGoal } from "./audience-topics";
import { TOPIC_SEARCH_KEYS, topicSearch } from "./topic-search-names";
import type { HealthTopicKind } from "./health-topics";

const MESSAGES = { uz, ru } as const;

describe("topic search names", () => {
  for (const locale of ["uz", "ru"] as const) {
    it(`${locale}: every entry is a real page, fits a title, and a shelf name has something on sale`, async () => {
      const topics = await getHealthTopics(locale);
      const seo = MESSAGES[locale].meta.seo;
      const titles = new Set<string>();
      for (const key of TOPIC_SEARCH_KEYS) {
        const [kind, slug] = key.split("/") as [HealthTopicKind, string];
        const topic = topics.find((t) => t.kind === kind && t.slug === slug);
        expect(topic, key).toBeDefined();
        // Audience goals have their own title (content/audience-topics.ts); an entry here would be ignored.
        expect(isAudienceGoal(kind, slug), key).toBe(false);
        const search = topicSearch(kind, slug, locale);
        if (!search) continue;
        const forms =
          "title" in search
            ? [`${search.title} | govita`]
            : "shelf" in search
              ? [seo.audienceGoal, seo.audienceGoalShort].map((t) => t.replace("{name}", search.shelf))
              : [seo[kind as "goal" | "symptom"].replace("{name}", search.name)];
        const title = forms.find((t) => t.length <= 70);
        expect(title, `${key}: ${forms[0]}`).toBeDefined();
        expect(titles.has(title!), title).toBe(false);
        titles.add(title!);
        if ("shelf" in search) {
          expect(topic!.productSlugs.some((s) => rawProducts.some((p) => p.slug === s && p.inStock)), key).toBe(true);
        }
      }
    });
  }
});
