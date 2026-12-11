import type { L, RawCategory, RawProduct } from "./mock";

/*
  Picot infant formula (Laboratoires Picot, Lactalis Nutrition Santé, France) —
  govita is the official dealer in Uzbekistan. Prices are the Dr. Schatz price
  list «Цена» column (2026-12), without VAT, rounded to the soʻm. Facts are the
  manufacturer's label (age range, thickener, hydrolysate) — no effect claims.
  Infant formula rules: lib/catalog/formula.ts.
*/
export const picotCategory: RawCategory = {
  id: "cat-baby-formula",
  slug: "baby-formula",
  name: { uz: "Bolalar sut aralashmalari", ru: "Детские смеси" },
  description: {
    uz: "Fransiyaning Picot quruq sut aralashmalari — rasmiy dilerdan.",
    ru: "Сухие молочные смеси Picot из Франции — от официального дилера.",
  },
  image: "/images/products/c-picot-trilacta-1.png",
};

interface Spec {
  slug: string;
  name: string;
  price: number;
  grams: 400 | 800;
  age: L;
  tagline: L;
  description: L;
  highlights: L<string[]>;
  specialist?: boolean;
  faq?: L<{ question: string; answer: string }[]>;
}

const HOW_TO_USE: L = {
  uz: "Qoʻlingizni yuving. Chaqaloq uchun yaroqli yoki qaynatilgan suvni 40 °C gacha sovuting va qadoqdagi jadvalda koʻrsatilgan miqdorda shishaga quying. Har 30 ml suvga 1 ta tekislangan, bosilmagan oʻlchov qoshigʻi — faqat qutidagi qoshiq bilan. Shishani yopib, kukun erigunicha chayqating va haroratini bilagingizda tekshiring. Tayyor aralashmani darhol bering, qolganini saqlamang.",
  ru: "Вымойте руки. Остудите подходящую для младенцев или кипячёную воду до 40 °C и налейте в бутылочку в количестве из таблицы на упаковке. На каждые 30 мл воды — 1 мерная ложка без горки, не утрамбованная, только ложкой из банки. Закройте бутылочку, встряхните до растворения и проверьте температуру на запястье. Готовую смесь дайте сразу, остатки не храните.",
};

const SPECIALIST_FAQ: L<{ question: string; answer: string }[]> = {
  uz: [{ question: "Shifokor tavsiyasisiz berish mumkinmi?", answer: "Bu maxsus aralashma. Uni pediatr tavsiyasi bilan va uning nazoratida bering." }],
  ru: [{ question: "Можно ли без рекомендации врача?", answer: "Это специальная смесь. Давайте её по рекомендации и под наблюдением педиатра." }],
};

const COMMON_FAQ: L<{ question: string; answer: string }[]> = {
  uz: [
    { question: "Bu asl Picot mahsulotimi?", answer: "Ha. govita — Picot'ning Oʻzbekistondagi rasmiy dileri, mahsulot Fransiyadan rasmiy import qilinadi." },
    { question: "Ochilgan qutini qancha saqlash mumkin?", answer: "Qopqogʻini yopib, quruq va salqin joyda; muddati qadoqda yozilgan." },
  ],
  ru: [
    { question: "Это оригинальный Picot?", answer: "Да. govita — официальный дилер Picot в Узбекистане, продукция ввозится из Франции официально." },
    { question: "Сколько хранить открытую банку?", answer: "Закрытой, в сухом прохладном месте; срок указан на упаковке." },
  ],
};

function picot(s: Spec, i: number): RawProduct {
  const g: L = { uz: `${s.grams} g`, ru: `${s.grams} г` };
  return {
    id: `p-${s.slug}`,
    slug: s.slug,
    categoryId: picotCategory.id,
    categorySlug: picotCategory.slug,
    price: s.price,
    rating: 0,
    reviewCount: 0,
    inStock: true,
    imageSeeds: [`${s.slug}-${i}`],
    bespoke: true,
    origin: { uz: "Fransiya", ru: "Франция" },
    servings: { uz: `1 quti · ${g.uz}`, ru: `1 банка · ${g.ru}` },
    badges: { uz: [], ru: [] },
    name: { uz: `${s.name} ${g.uz}`, ru: `${s.name} ${g.ru}` },
    searchAliases: { uz: ["pikot", "bolalar suti", "quruq sut", "smes"], ru: ["пико", "пикот", "детская смесь", "смесь", "детское питание"] },
    tagline: s.tagline,
    description: s.description,
    highlights: {
      uz: [s.age.uz, ...s.highlights.uz, g.uz, "Fransiya"],
      ru: [s.age.ru, ...s.highlights.ru, g.ru, "Франция"],
    },
    benefits: { uz: [], ru: [] },
    ingredients: { uz: [], ru: [] },
    howToUse: HOW_TO_USE,
    faq: {
      uz: [...(s.specialist ? SPECIALIST_FAQ.uz : []), ...(s.faq?.uz ?? []), ...COMMON_FAQ.uz],
      ru: [...(s.specialist ? SPECIALIST_FAQ.ru : []), ...(s.faq?.ru ?? []), ...COMMON_FAQ.ru],
    },
    reviews: { uz: [], ru: [] },
  };
}

const AGE_0_6: L = { uz: "0–6 oy", ru: "0–6 мес." };
const AGE_6_12: L = { uz: "6–12 oy", ru: "6–12 мес." };
const AGE_0_36: L = { uz: "0–36 oy", ru: "0–36 мес." };

const TRILACTA_1: Omit<Spec, "slug" | "price" | "grams"> = {
  name: "Picot 1 Trilacta",
  age: AGE_0_6,
  tagline: { uz: "Boshlangʻich quruq sut aralashmasi, 0–6 oy", ru: "Начальная сухая молочная смесь, 0–6 мес." },
  description: {
    uz: "Picot 1 Trilacta — tugʻilgandan 6 oygacha boʻlgan chaqaloqlar uchun boshlangʻich quruq sut aralashmasi. Palma yogʻisiz. Fransiyada Laboratoires Picot (Lactalis Nutrition Santé) tomonidan ishlab chiqariladi.",
    ru: "Picot 1 Trilacta — начальная сухая молочная смесь для детей с рождения до 6 месяцев. Без пальмового масла. Производится во Франции Laboratoires Picot (Lactalis Nutrition Santé).",
  },
  highlights: { uz: ["Palma yogʻisiz"], ru: ["Без пальмового масла"] },
};

const AR_1: Omit<Spec, "slug" | "price" | "grams"> = {
  name: "Picot AR 1",
  age: AGE_0_6,
  specialist: true,
  tagline: { uz: "Qaytarishga moyil chaqaloqlar uchun quyuq aralashma, 0–6 oy", ru: "Смесь против срыгиваний, 0–6 мес." },
  description: {
    uz: "Picot AR 1 — tez-tez qaytaradigan (regurgitatsiya) 0–6 oylik chaqaloqlar uchun moʻljallangan aralashma. Karob (chigirtkadaraxt) kleykovinasi bilan quyuqlashtirilgan. Pediatr tavsiyasi bilan beriladi.",
    ru: "Picot AR 1 — смесь для детей 0–6 месяцев, склонных к срыгиваниям. Загущена камедью рожкового дерева. Применяется по рекомендации педиатра.",
  },
  highlights: { uz: ["Karob bilan quyuqlashtirilgan"], ru: ["Загущена камедью рожкового дерева"] },
};

const SPECS: Spec[] = [
  { ...TRILACTA_1, slug: "picot-trilacta-1-400g", price: 118750, grams: 400 },
  { ...TRILACTA_1, slug: "picot-trilacta-1-800g", price: 208036, grams: 800 },
  {
    slug: "picot-trilacta-2-800g",
    name: "Picot 2 Trilacta",
    price: 219643,
    grams: 800,
    age: AGE_6_12,
    tagline: { uz: "Keyingi bosqich quruq sut aralashmasi, 6–12 oy", ru: "Последующая сухая молочная смесь, 6–12 мес." },
    description: {
      uz: "Picot 2 Trilacta — 6 oydan 12 oygacha boʻlgan bolalar uchun keyingi bosqich sut aralashmasi; qoʻshimcha ovqat bilan birga beriladi. Fransiyada ishlab chiqariladi.",
      ru: "Picot 2 Trilacta — последующая молочная смесь для детей от 6 до 12 месяцев, вместе с прикормом. Производится во Франции.",
    },
    highlights: { uz: ["Qoʻshimcha ovqat davri"], ru: ["Период прикорма"] },
  },
  {
    slug: "picot-croissance-3-800g",
    name: "Picot Croissance 3",
    price: 171600,
    grams: 800,
    age: { uz: "10 oydan 3 yoshgacha", ru: "от 10 мес. до 3 лет" },
    tagline: { uz: "Oʻsish suti, 10 oydan 3 yoshgacha", ru: "Детское молочко, от 10 месяцев до 3 лет" },
    description: {
      uz: "Picot Croissance 3 — 10 oydan 3 yoshgacha boʻlgan bolalar uchun oʻsish suti. Tarkibida temir bor, palma yogʻisiz. Fransiyada ishlab chiqariladi.",
      ru: "Picot Croissance 3 — детское молочко для детей от 10 месяцев до 3 лет. Содержит железо, без пальмового масла. Производится во Франции.",
    },
    highlights: { uz: ["Temir bilan", "Palma yogʻisiz"], ru: ["С железом", "Без пальмового масла"] },
  },
  { ...AR_1, slug: "picot-ar-1-400g", price: 132000, grams: 400 },
  { ...AR_1, slug: "picot-ar-1-800g", price: 224400, grams: 800 },
  {
    slug: "picot-picogest-1-800g",
    name: "Picot Picogest 1",
    price: 198000,
    grams: 800,
    age: AGE_0_6,
    specialist: true,
    tagline: { uz: "Hazm qilish qulayligi uchun aralashma, 0–6 oy", ru: "Смесь для комфортного пищеварения, 0–6 мес." },
    description: {
      uz: "Picot Picogest 1 — hazm qilishda funksional noqulayliklar boʻlgan 0–6 oylik chaqaloqlar uchun aralashma. Kraxmal bilan quyuqlashtirilgan, tarkibida DHA (omega-3) bor. Pediatr tavsiyasi bilan beriladi.",
      ru: "Picot Picogest 1 — смесь для детей 0–6 месяцев при функциональных нарушениях пищеварения. Загущена крахмалом, содержит DHA (омега-3). Применяется по рекомендации педиатра.",
    },
    highlights: { uz: ["Kraxmal bilan", "DHA (omega-3)"], ru: ["С крахмалом", "DHA (омега-3)"] },
  },
  {
    slug: "picot-picogest-2-800g",
    name: "Picot Picogest 2",
    price: 198000,
    grams: 800,
    age: AGE_6_12,
    specialist: true,
    tagline: { uz: "Hazm qilish qulayligi uchun aralashma, 6–12 oy", ru: "Смесь для комфортного пищеварения, 6–12 мес." },
    description: {
      uz: "Picot Picogest 2 — hazm qilishda funksional noqulayliklar boʻlgan 6–12 oylik bolalar uchun aralashma. Kraxmal bilan quyuqlashtirilgan. Pediatr tavsiyasi bilan beriladi.",
      ru: "Picot Picogest 2 — смесь для детей 6–12 месяцев при функциональных нарушениях пищеварения. Загущена крахмалом. Применяется по рекомендации педиатра.",
    },
    highlights: { uz: ["Kraxmal bilan"], ru: ["С крахмалом"] },
  },
  {
    slug: "picot-pepti-junior-caseine-400g",
    name: "Picot Pepti-Junior Caséine",
    price: 233200,
    grams: 400,
    age: AGE_0_36,
    specialist: true,
    tagline: { uz: "Kazein gidrolizati asosidagi maxsus aralashma, 0–36 oy", ru: "Смесь на основе гидролизата казеина, 0–36 мес." },
    description: {
      uz: "Picot Pepti-Junior Caséine — sigir suti oqsiliga allergiyasi boʻlgan 0–36 oylik bolalar uchun kazein gidrolizati asosidagi maxsus aralashma. Faqat pediatr tavsiyasi bilan va uning nazoratida beriladi.",
      ru: "Picot Pepti-Junior Caséine — специальная смесь на основе гидролизата казеина для детей 0–36 месяцев с аллергией на белок коровьего молока. Только по рекомендации и под наблюдением педиатра.",
    },
    highlights: { uz: ["Kazein gidrolizati"], ru: ["Гидролизат казеина"] },
  },
  {
    slug: "picot-pepti-junior-riz-800g",
    name: "Picot Pepti-Junior Riz",
    price: 527679,
    grams: 800,
    age: AGE_0_36,
    specialist: true,
    tagline: { uz: "Guruch oqsili gidrolizati asosidagi aralashma, 0–36 oy", ru: "Смесь на основе гидролизата рисового белка, 0–36 мес." },
    description: {
      uz: "Picot Pepti-Junior Riz — sigir suti oqsiliga allergiyasi boʻlgan 0–36 oylik bolalar uchun guruch oqsili gidrolizati asosidagi maxsus aralashma. Faqat pediatr tavsiyasi bilan va uning nazoratida beriladi.",
      ru: "Picot Pepti-Junior Riz — специальная смесь на основе гидролизата рисового белка для детей 0–36 месяцев с аллергией на белок коровьего молока. Только по рекомендации и под наблюдением педиатра.",
    },
    highlights: { uz: ["Guruch oqsili gidrolizati"], ru: ["Гидролизат рисового белка"] },
  },
];

export const picotProducts: RawProduct[] = SPECS.map(picot);

/** The pack-shot design each SKU shows (400 g and 800 g tins share one). */
export const PICOT_ART: Record<string, string> = {
  "picot-trilacta-1-400g": "picot-trilacta-1",
  "picot-trilacta-1-800g": "picot-trilacta-1",
  "picot-trilacta-2-800g": "picot-trilacta-2",
  "picot-croissance-3-800g": "picot-croissance-3",
  "picot-ar-1-400g": "picot-ar-1",
  "picot-ar-1-800g": "picot-ar-1",
  "picot-picogest-1-800g": "picot-picogest-1",
  "picot-picogest-2-800g": "picot-picogest-2",
  "picot-pepti-junior-caseine-400g": "picot-pepti-junior-caseine",
  "picot-pepti-junior-riz-800g": "picot-pepti-junior-riz",
};
