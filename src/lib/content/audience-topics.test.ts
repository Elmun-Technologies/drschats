import { describe, expect, it } from "vitest";
import uz from "@/messages/uz.json";
import ru from "@/messages/ru.json";
import { DESCRIPTION_MAX, firstFitting, TITLE_MAX } from "@/lib/seo/page-meta";
import { AUDIENCE_GOAL_SLUGS, isAudienceGoal } from "./audience-topics";
import { getHealthTopic } from "./health-topics";

const MESSAGES = { uz, ru } as const;

describe("audience goals", () => {
  it.each(AUDIENCE_GOAL_SLUGS.map((s) => [s]))("%s is a goal page in both languages", (slug) => {
    for (const locale of ["uz", "ru"] as const) {
      const topic = getHealthTopic(slug, locale);
      expect(topic?.kind, `${locale}/${slug}`).toBe("goal");
    }
  });

  it("only goals count", () => {
    expect(isAudienceGoal("goal", "women")).toBe(true);
    expect(isAudienceGoal("symptom", "women")).toBe(false);
    expect(isAudienceGoal("goal", "immunity")).toBe(false);
  });

  // The long title carries «цены в Ташкенте» / «narxi Toshkentda»; every audience page must fit at least the short one.
  it.each(Object.entries(MESSAGES))("%s: every audience page gets a buying-query title ≤ 70", (locale, m) => {
    const seo = m.meta.seo;
    for (const slug of AUDIENCE_GOAL_SLUGS) {
      const name = getHealthTopic(slug, locale as "uz" | "ru")!.name;
      const fill = (tpl: string) => tpl.replace("{name}", name);
      const title = firstFitting([fill(seo.audienceGoal), fill(seo.audienceGoalShort)]);
      expect(title.length, title).toBeLessThanOrEqual(TITLE_MAX);
      expect(title.startsWith(name), title).toBe(true);
    }
  });

  it.each(Object.entries(MESSAGES))("%s: the description fits a result with real-length numbers", (locale, m) => {
    for (const slug of AUDIENCE_GOAL_SLUGS) {
      const name = getHealthTopic(slug, locale as "uz" | "ru")!.name;
      const text = m.meta.seo.audienceGoalDescription
        .replace("{name}", name)
        .replace("{count}", "4")
        .replace("{min}", locale === "uz" ? "123 000 soʻm" : "123 000 сум")
        .replace("{hours}", "3");
      expect(text.length, text).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(text.length, text).toBeGreaterThanOrEqual(70);
    }
  });
});
