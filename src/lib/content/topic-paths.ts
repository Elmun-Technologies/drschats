/*
  The health families and their URLs, apart from the topics themselves.
  Client components (header, catalog menu, tab bar, footer) need only these
  three paths; importing them from health-topics.ts used to pull every topic's
  uz/ru text (~230 KB) into the layout bundle that every page downloads.
*/
export type HealthTopicKind = "goal" | "symptom" | "vitamin";

export const TOPIC_KINDS: HealthTopicKind[] = ["goal", "symptom", "vitamin"];

/** URL segment each family lives under. */
export const TOPIC_BASE_PATH: Record<HealthTopicKind, string> = {
  goal: "/goals",
  symptom: "/symptoms",
  vitamin: "/vitamins",
};
