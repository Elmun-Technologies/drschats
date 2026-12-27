import type { Locale } from "@/lib/i18n/routing";

/*
  The <title> of a blog article in the words people really type, when they
  differ from the heading. Source: Search Console, Uzbekistan, 28 days to
  2026-12-25 — pages already at positions 4–9 whose query wording was missing
  from the title: «a vitamini bor mahsulotlar» (not «vitamin A qaysi
  mahsulotlarda bor»), «ichish tartibi», «magniy b6 qachon ichiladi». The
  heading on the page stays as it is. Only promises what the article answers.
*/
const TITLES: Record<string, Partial<Record<Locale, string>>> = {
  "vitamin-a-qaysi-mahsulotlarda-bor": { uz: "A vitamini bor mahsulotlar: qaysi birida eng koʻp" },
  "vitamin-b12-qaysi-mahsulotlarda-bor": { uz: "B12 vitamini bor mahsulotlar: roʻyxat va meʼyor" },
  "vitamin-k-qaysi-mahsulotlarda-bor": { uz: "K vitamini bor mahsulotlar: K1 va K2 roʻyxati" },
  "vitamin-e-qaysi-mahsulotlarda-kop": { uz: "E vitamini bor mahsulotlar: qaysi birida eng koʻp" },
  "yod-nima-uchun-kerak-qaysi-mahsulotlarda-bor": { uz: "Yod qaysi mahsulotlarda bor va nima uchun kerak" },
  "magniy-qachon-ichiladi-ertalab-yoki-kechqurun": { uz: "Magniy B6 qachon ichiladi: ertalab yoki kechqurun" },
  "biotin-qachon-ichiladi-va-qon-tahliliga-taasiri": { uz: "Biotin qachon ichiladi: ichish tartibi va meʼyor" },
  "kalsiy-qachon-va-qanday-ichiladi": { uz: "Kalsiy qachon ichiladi: ichish tartibi va meʼyor" },
  "kollagen-qanday-ichiladi": { uz: "Kollagen qachon va qanday ichiladi: ichish tartibi" },
  "vitaminlarni-qachon-ichish-kerak": { uz: "Vitaminlar ichish tartibi: ertalab yoki kechqurun" },
  "vitamin-b6-nima-uchun-kerak-yuqori-chegara": { uz: "Vitamin B6 foydasi: nima uchun kerak va meʼyor" },
  "vitamin-d-qachon-ichiladi-kunning-qaysi-vaqtida": { uz: "Vitamin D3 qachon ichiladi: ertalab yoki kechqurun" },
};

export function articleSearchTitle(slug: string, locale: Locale): string | undefined {
  return TITLES[slug]?.[locale];
}

export const ARTICLE_SEARCH_SLUGS = Object.keys(TITLES);
