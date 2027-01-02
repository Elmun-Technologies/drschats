/*
  The words people search a product by (docs/REJA-JALB-QILISH.md §6, T1).

  Buyers type «kalsiy d3», «магний б6», «витамины для беременных» — not
  «Calcivit» or «Prenatal Forte», which only someone who already knows the
  brand searches. Each entry is the product's own composition or form, put the
  way people type it (lib/keywords/subjects.ts holds the search phrases), and
  leads the page title, joins the H1 and the search index. Short card names
  stay as they are.

  Only what the pack says: an ingredient, a form, who it is made for. No
  promise of effect (health-claims.test.ts).
*/

export const PRODUCT_KEYWORDS: Record<string, { uz: string; ru: string }> = {
  "swiss-energy-calcivit-30": { uz: "Kalsiy D3 K2, kapsula", ru: "Кальций с D3 и K2, капсулы" },
  "swiss-energy-visiovit-30": { uz: "Koʻz uchun vitaminlar, lyutein", ru: "Витамины для глаз с лютеином" },
  "swiss-energy-immunovit-30": { uz: "Exinatseya, propolis va sink", ru: "Эхинацея, прополис, цинк" },
  "swiss-energy-hair-nail-skin-30": { uz: "Soch va tirnoq uchun vitaminlar", ru: "Витамины для волос и ногтей" },
  "swiss-energy-neuroforce-30": { uz: "B guruhi vitaminlari", ru: "Витамины группы B" },
  "swiss-energy-potenton-30": { uz: "Erkaklar uchun vitaminlar", ru: "Витамины для мужчин" },
  "swiss-energy-prenatal-forte-60": { uz: "Homiladorlar uchun vitaminlar", ru: "Витамины для беременных" },
  "swiss-energy-nature-collagen": { uz: "Kollagen kukuni", ru: "Коллаген порошок" },
  "swiss-energy-vitamin-c-20": { uz: "Vitamin C 550 mg, shipuchi", ru: "Витамин С 550 мг шипучий" },
  "dr-frei-multivitamins-biotin-20": { uz: "Multivitamin + biotin", ru: "Мультивитамины с биотином" },
  "dr-frei-antistress-magniy-20": { uz: "Magniy B6 shipuchi", ru: "Магний B6 шипучий" },
  "dr-frei-gold-vitamins-20": { uz: "Lyutein va vitaminlar, shipuchi", ru: "Витамины с лютеином, шипучие" },
  "dr-frei-kids-multivitamins-20": { uz: "Bolalar vitaminlari, 7 yoshdan", ru: "Детские витамины с 7 лет" },
  "aminomorin-forte-30": { uz: "Aminokislotalar va vitaminlar", ru: "Аминокислоты с витаминами" },
  "dr-frei-tonometr-a20": { uz: "Qon bosimi tonometri", ru: "Тонометр для давления" },
  "dr-frei-turbo-base-ingalyator": { uz: "Nebulayzer, kompressorli", ru: "Небулайзер компрессорный" },
  "dr-frei-turbo-lex-ingalyator": { uz: "Bolalar nebulayzeri", ru: "Детский небулайзер" },
  "dr-frei-thermometer-t10": { uz: "Elektron termometr", ru: "Электронный градусник" },
  "dr-frei-thermometer-t30": { uz: "Bolalar elektron termometri", ru: "Детский электронный градусник" },
  "hiew-cooling-plaster-16": { uz: "Sovutuvchi plastir, isitmada", ru: "Охлаждающий пластырь при жаре" },
  "peano-balzam-30g": { uz: "Teri uchun balzam", ru: "Крем-бальзам для кожи" },
  "hamdard-safi-eks1-200ml": { uz: "Oʻsimlik siropi", ru: "Растительный сироп" },
  "delical-vanil-200ml": { uz: "Klinik ovqatlanish ichimligi", ru: "Лечебное питание, напиток" },
  "delical-shokolad-200ml": { uz: "Klinik ovqatlanish ichimligi", ru: "Лечебное питание, напиток" },
  "delical-abrikos-200ml": { uz: "Klinik ovqatlanish ichimligi", ru: "Лечебное питание, напиток" },
  "swiss-energy-coffee-edel-250g": { uz: "Maydalangan qahva, arabika", ru: "Молотый кофе арабика" },
  "swiss-energy-coffee-edel-500g": { uz: "Maydalangan qahva, arabika", ru: "Молотый кофе арабика" },
  "swiss-energy-coffee-crema-250g": { uz: "Donli qahva", ru: "Кофе в зёрнах" },
  "swiss-energy-coffee-crema-500g": { uz: "Donli qahva", ru: "Кофе в зёрнах" },
  "swiss-energy-coffee-mokka-500g": { uz: "Qahva, arabika va robusta", ru: "Кофе арабика и робуста" },
  "picot-trilacta-1-400g": { uz: "Chaqaloq uchun smes, 0–6 oy", ru: "Смесь для новорожденных 0–6 мес." },
  "picot-trilacta-1-800g": { uz: "Chaqaloq uchun smes, 0–6 oy", ru: "Смесь для новорожденных 0–6 мес." },
  "picot-trilacta-2-800g": { uz: "Bolalar smesi, 6–12 oy", ru: "Детская смесь 6–12 мес." },
  "picot-croissance-3-800g": { uz: "Bolalar suti, 10 oydan", ru: "Детское молочко с 10 мес." },
  "picot-ar-1-400g": { uz: "Antirefluks smes, 0–6 oy", ru: "Антирефлюксная смесь 0–6 мес." },
  "picot-ar-1-800g": { uz: "Antirefluks smes, 0–6 oy", ru: "Антирефлюксная смесь 0–6 мес." },
  "picot-picogest-1-800g": { uz: "Hazm uchun smes, 0–6 oy", ru: "Смесь для пищеварения 0–6 мес." },
  "picot-picogest-2-800g": { uz: "Hazm uchun smes, 6–12 oy", ru: "Смесь для пищеварения 6–12 мес." },
  "picot-pepti-junior-caseine-400g": { uz: "Gidrolizat smes, kazein", ru: "Гидролизатная смесь, казеин" },
  "picot-pepti-junior-riz-800g": { uz: "Gidrolizat smes, guruch", ru: "Гидролизатная смесь, рис" },
  "atoxil-gel-20": { uz: "Atoksil gel, enterosorbent", ru: "Атоксил гель, энтеросорбент" },
  "eliminal-gel-20": { uz: "Sorbent gel, laktuloza bilan", ru: "Элиминаль гель с лактулозой" },
  // 18+, migration 0048: shown only on their own pages (title, H1, alt), never in shared search.
  "dolphi-mint-gel-100": { uz: "Intim gel va massaj geli", ru: "Гель-смазка и массажный гель" },
  "dolphi-ultra-comfort-gel-100": { uz: "Gel-lubrikant aloe vera bilan", ru: "Гель-смазка с алоэ вера" },
  "dolphi-sensual-touch-gel-100": { uz: "Isituvchi intim gel-lubrikant", ru: "Согревающая гель-смазка" },
  "dolphi-sweet-pleasure-gel-100": { uz: "Gel-lubrikant, qulupnayli", ru: "Гель-смазка клубничная" },
};

export function productKeyword(slug: string, locale: "uz" | "ru"): string | undefined {
  return PRODUCT_KEYWORDS[slug]?.[locale];
}

/*
  The exception: a product people do search by its own name (Search Console,
  Uzbekistan, 28 days to 2026-12-25: «аминоморин форте» and its spellings are
  the most searched words we have, «пеано бальзам» follows). Its title leads
  with the name as it is typed, not with the category.
*/
const SEARCHED_BY_NAME: Record<string, { uz: string; ru: string }> = {
  "aminomorin-forte-30": { uz: "Aminomorin Forte, 30 kapsula", ru: "Аминоморин Форте, 30 капсул" },
  "peano-balzam-30g": { uz: "Peano balzam 30 g", ru: "Пеано бальзам (Peano), 30 г" },
};

export function productSearchName(slug: string, locale: "uz" | "ru"): string | undefined {
  return SEARCHED_BY_NAME[slug]?.[locale];
}
