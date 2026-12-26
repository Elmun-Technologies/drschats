import type { Locale } from "@/lib/i18n/routing";
import type { HealthTopicKind } from "@/lib/content/health-topics";

/*
  What a goal or symptom page is called in search, when that differs from its
  heading. The heading speaks to the reader («Качественный сон»); nobody types
  it — they type «витамины для сна». Every name here has Google suggestions for
  Uzbekistan (2026-12-26, docs/SEO.md); a page whose heading is already
  searched is left out. Used in <title> only.

  `shelf` — a «витамины для …» query, answered with the buying title («какие
  лучше, цены в Ташкенте») while the page has a product on sale.
  `title` — the whole title, for the device pages: «Контроль давления дома:
  какие витамины выбрать» named vitamins on a page that sells a tonometer.
*/
export type TopicSearch = { shelf: string } | { name: string } | { title: string };

const SEARCH: Partial<Record<`${HealthTopicKind}/${string}`, Partial<Record<Locale, TopicSearch>>>> = {
  "goal/immunity": { ru: { shelf: "Витамины для иммунитета" }, uz: { shelf: "Immunitet uchun vitaminlar" } },
  "goal/sleep": { ru: { shelf: "Витамины для сна" } },
  "goal/energy": { ru: { shelf: "Витамины для энергии и бодрости" } },
  "goal/beauty": { ru: { shelf: "Витамины для волос, кожи и ногтей" }, uz: { shelf: "Soch va teri uchun vitaminlar" } },
  "goal/stress": { ru: { shelf: "Витамины для нервной системы" } },
  "goal/joints": { ru: { shelf: "Витамины для суставов и связок" }, uz: { shelf: "Suyak va boʻgʻim uchun vitaminlar" } },
  "goal/brain": { ru: { shelf: "Витамины для памяти и внимания" }, uz: { shelf: "Xotira va miya uchun vitaminlar" } },
  "goal/eyes": { ru: { shelf: "Витамины для глаз" }, uz: { shelf: "Koʻz uchun vitaminlar" } },
  "goal/menopause": { ru: { shelf: "Витамины при климаксе" }, uz: { name: "Klimaks va menopauza" } },
  "goal/vegetarian": { ru: { shelf: "Витамины для вегетарианцев" } },
  "goal/pregnancy-planning": { ru: { shelf: "Витамины при планировании беременности" } },
  "goal/digestion": { uz: { name: "Oshqozon-ichak va hazm qilish" } },
  "goal/blood-pressure": {
    ru: { title: "Как измерить давление дома: какой тонометр выбрать" },
    uz: { title: "Qon bosimini oʻlchash: qaysi tonometrni tanlash" },
  },
  "goal/baby-first-aid": {
    ru: { title: "Аптечка для новорождённого: что нужно дома" },
    uz: { title: "Chaqaloq uchun uy aptechkasi: nimalar kerak" },
  },
  "symptom/fever": {
    ru: { title: "Как измерять температуру: какой термометр выбрать" },
    uz: { title: "Isitma: haroratni oʻlchash va termometr tanlash" },
  },
  "symptom/fatigue": { ru: { name: "Усталость и слабость" }, uz: { name: "Doimiy charchoq va halsizlik" } },
  "symptom/hair-loss": { ru: { name: "Выпадение волос" }, uz: { name: "Soch toʻkilishi" } },
  "symptom/insomnia": { ru: { name: "Бессонница" }, uz: { name: "Uyqusizlik" } },
  "symptom/frequent-colds": { ru: { name: "Частые простуды" } },
  "symptom/stress-anxiety": { uz: { name: "Asabiylik" } },
  "symptom/digestive-bloat": { ru: { name: "Вздутие живота" }, uz: { name: "Qorin dam boʻlishi" } },
  "symptom/joint-pain": { ru: { name: "Хруст и боль в суставах" }, uz: { name: "Boʻgʻim ogʻrigʻi" } },
  "symptom/brittle-nails": { uz: { name: "Tirnoq sinishi" } },
};

export function topicSearch(kind: HealthTopicKind, slug: string, locale: Locale): TopicSearch | undefined {
  return SEARCH[`${kind}/${slug}`]?.[locale];
}

export const TOPIC_SEARCH_KEYS = Object.keys(SEARCH) as `${HealthTopicKind}/${string}`[];
