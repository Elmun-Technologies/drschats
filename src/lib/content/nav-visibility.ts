import { COUPLES_HREF } from "@/lib/catalog/adult";
import { TOPIC_BASE_PATH, TOPIC_KINDS } from "./topic-paths";

/*
  The pure half of nav-sections.ts, safe for client components: no topic
  data, no Sanity client. Which families are populated is decided on the
  server (populatedTopicPaths) and passed down.
*/

/** Every topic path, whether or not it currently has pages. */
export const ALL_TOPIC_PATHS: string[] = TOPIC_KINDS.map((kind) => TOPIC_BASE_PATH[kind]);

/**
 * True when `href` may be linked: anything that is not a topic family, plus the
 * topic families that have at least one page.
 */
export function isNavigable(href: string, populated: string[]): boolean {
  // The 18+ page is always linked (owner decision, 2026-12-11): the layout adds it to `populated`; it shows an honest empty state until products arrive.
  if (!ALL_TOPIC_PATHS.includes(href) && href !== COUPLES_HREF) return true;
  return populated.includes(href);
}
