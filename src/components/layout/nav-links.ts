/*
  Shared by the client menus and the server footer. A constant exported from
  a "use client" module reaches a server component as a client reference, not
  as the value — so these live in a plain module.
*/
export const HEALTH_LINKS = [
  { key: "quiz", href: "/quiz" },
  { key: "goals", href: "/goals" },
  { key: "symptoms", href: "/symptoms" },
  { key: "vitamins", href: "/vitamins" },
  { key: "programs", href: "/programs" },
  { key: "careMom", href: "/care/mom" },
  { key: "careBaby", href: "/care/baby" },
  // 18+, shown only while the shelf has products (nav-sections.ts).
  { key: "couples", href: "/couples" },
] as const;

/*
  What the catalogue menus offer beside the shelves (CJM phase 1, 2026-12-15):
  one way to get help choosing, the care hubs and the 18+ shelf. The topic
  families (goals, symptoms, vitamins, programs) stay indexed and linked from
  the footer, product pages and articles; in the menu they were five more
  doors in front of 43 products.
*/
const MENU_KEYS = new Set<string>(["quiz", "careMom", "careBaby", "couples"]);
export const MENU_HEALTH_LINKS = HEALTH_LINKS.filter((l) => MENU_KEYS.has(l.key));

/** The two care hubs, lit up in the desktop category row (docs/ONA-BOLA.md). */
export const CARE_LINKS = [
  { key: "careMom", href: "/care/mom" },
  { key: "careBaby", href: "/care/baby" },
] as const;

/** The sale page (design: SaleV3). The catalogue still filters with ?sale=1. */
export const SALE_HREF = "/sale";
