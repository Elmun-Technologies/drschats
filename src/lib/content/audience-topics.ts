import type { HealthTopicKind } from "./topic-paths";

/*
  Goal pages that are about *who* the vitamins are for — «Ayollar uchun»,
  «Для беременных». People search them with a buying modifier
  («витамины для женщин какие лучше», «ayollar uchun vitamin narxi», «… купить»),
  not the "how to choose" wording of the other goals, so their search title
  and description are commercial (lib/seo/health-topic.tsx) and llms.txt lists
  them as a "who is it for" index (lib/seo/llms.ts).

  Demand and the cluster each page answers: docs/KEYWORDS-2026-11-19.md →
  «Auditoriya klasterlari». Order = the order llms.txt prints them in.
*/
export const AUDIENCE_GOAL_SLUGS = [
  "women",
  "pregnancy",
  "breastfeeding",
  "kids",
  "school-kids",
  "teens",
  "men",
  "seniors",
  "sport",
] as const;

export type AudienceGoalSlug = (typeof AUDIENCE_GOAL_SLUGS)[number];

const AUDIENCE = new Set<string>(AUDIENCE_GOAL_SLUGS);

export function isAudienceGoal(kind: HealthTopicKind, slug: string): boolean {
  return kind === "goal" && AUDIENCE.has(slug);
}
