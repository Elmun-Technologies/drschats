import type { L, RawCategory, RawProduct } from "./mock";

/*
  Enterosorbent gels by Orisil-Farm (Lviv, Ukraine): Atoxil and Eliminal, 20 stick
  packs of 20 g. Facts are the label and the leaflet printed on liki.uz and
  tabletki.ua; no effect claims. Prices: what Tashkent pharmacies ask on liki.uz
  (2026-12-25), to be confirmed by the owner.
  The Atoxil box was reissued (1,6 → 1,8 g of silica per stick, another
  sweetener), so the page points at the pack instead of printing a dose.
  Selling rules: lib/catalog/sorbent.ts.
*/
export const sorbentCategory: RawCategory = {
  id: "cat-digestion",
  slug: "digestion",
  name: { uz: "Hazm uchun", ru: "Для пищеварения" },
  description: {
    uz: "Gel shaklidagi enterosorbentlar — Atoxil va Eliminal.",
    ru: "Энтеросорбенты в форме геля — Atoxil и Eliminal.",
  },
  image: "/images/products/c-atoxil-gel-20.png",
};

const COMMON = {
  categoryId: sorbentCategory.id,
  categorySlug: sorbentCategory.slug,
  rating: 0,
  reviewCount: 0,
  inStock: true,
  bespoke: true,
  origin: { uz: "Ukraina", ru: "Украина" },
  servings: { uz: "20 stik × 20 g", ru: "20 стиков × 20 г" },
  badges: { uz: [], ru: [] },
  benefits: { uz: [], ru: [] },
  reviews: { uz: [], ru: [] },
} satisfies Partial<RawProduct>;

const SHELF_LIFE: L = { uz: "2 yil", ru: "2 года" };
const STORAGE: L = {
  uz: "25 °C dan yuqori boʻlmagan haroratda, yorugʻlikdan himoyalangan, bolalar qoʻli yetmaydigan joyda.",
  ru: "При температуре не выше 25 °C, в защищённом от света и недоступном для детей месте.",
};

const WATER_FAQ: L<{ question: string; answer: string }> = {
  uz: { question: "Suvda eritish kerakmi?", answer: "Yoʻq, bu tayyor gel. Stikni ezib yumshating, gelni qoshiqqa yoki ogʻizga siqib chiqaring va ustidan bir stakan suv iching." },
  ru: { question: "Нужно ли разводить водой?", answer: "Нет, это готовый гель. Разомните стик, выдавите гель в ложку или в рот и запейте стаканом воды." },
};
const DOCTOR_FAQ: L<{ question: string; answer: string }> = {
  uz: { question: "Qachon shifokorga murojaat qilish kerak?", answer: "Isitma, kuchli qorin ogʻrigʻi, najasda qon yoki suvsizlanish belgilari boʻlsa — darhol. Kichik bolaga berishdan oldin ham pediatr bilan maslahatlashing." },
  ru: { question: "Когда нужен врач?", answer: "Сразу — при температуре, сильной боли в животе, крови в стуле или признаках обезвоживания. Перед тем как давать маленькому ребёнку, посоветуйтесь с педиатром." },
};

export const sorbentProducts: RawProduct[] = [
  {
    ...COMMON,
    id: "p-atoxil-gel-20",
    slug: "atoxil-gel-20",
    price: 250000,
    imageSeeds: ["atoxil-gel-20"],
    name: { uz: "Atoxil gel, 20 stik", ru: "Atoxil гель, 20 стиков" },
    searchAliases: {
      uz: ["atoksil", "atoxil", "sorbent", "enterosorbent", "kremniy dioksidi"],
      ru: ["атоксил", "атоксил гель", "сорбент", "энтеросорбент", "диоксид кремния"],
    },
    tagline: { uz: "Banan taʼmli enterosorbent gel, 3 yoshdan", ru: "Энтеросорбент в геле со вкусом банана, с 3 лет" },
    description: {
      uz: "Atoxil gel — yuqori dispersli kremniy dioksidi asosidagi enterosorbent. Sorbent oʻz yuzasida moddalarni ushlab turadi. Gel tayyor holda, 20 grammlik stiklarda: suvda eritish shart emas, yoʻlda ham qulay. Banan taʼmli, tarkibida shirinlashtirgich bor. Ishlab chiqaruvchi — Orisil-Farm, Ukraina.",
      ru: "Atoxil (Атоксил) гель — энтеросорбент на основе высокодисперсного диоксида кремния. Сорбент удерживает вещества на своей поверхности. Гель уже готов, в стиках по 20 г: разводить водой не нужно, удобно взять с собой. Вкус банана, содержит подсластитель. Производитель — Орисил-Фарм, Украина.",
    },
    highlights: {
      uz: ["Tayyor gel", "Banan taʼmi", "3 yoshdan", "20 stik × 20 g"],
      ru: ["Готовый гель", "Вкус банана", "С 3 лет", "20 стиков × 20 г"],
    },
    ingredients: { uz: [], ru: [] },
    howToUse: {
      uz: "3–14 yosh: kuniga 2 marta 1 stikdan. 14 yoshdan boshlab va kattalar: kuniga 3 marta 1 stikdan. Ovqat va dorilardan 1 soat oldin yoki keyin. Stikni ezib yumshating, gelni qoshiqqa yoki ogʻizga siqib chiqaring, ustidan bir stakan suv iching. Odatdagi kurs — 3–10 kun, takrorlashni shifokor bilan kelishing.",
      ru: "Дети 3–14 лет: по 1 стику 2 раза в день. С 14 лет и взрослые: по 1 стику 3 раза в день. За 1 час до еды и лекарств или через 1 час после. Разомните стик, выдавите гель в ложку или в рот, запейте стаканом воды. Обычный курс — 3–10 дней, повторный — по согласованию с врачом.",
    },
    facts: {
      contraindications: {
        uz: "3 yoshgacha boʻlgan bolalar; tarkibiga sezuvchanlik; oshqozon yoki oʻn ikki barmoqli ichak yarasining qoʻzigan davri; ichak shilliq qavatidagi yara va eroziyalar; ichak tutilishi. Fenilketonuriyada qadoqdagi shirinlashtirgichni tekshiring. Homiladorlik va emizishda — faqat shifokor bilan maslahatlashib.",
        ru: "Дети до 3 лет; чувствительность к компонентам; обострение язвы желудка или двенадцатиперстной кишки; язвы и эрозии слизистой кишечника; кишечная непроходимость. При фенилкетонурии проверьте подсластитель на упаковке. При беременности и кормлении — только посоветовавшись с врачом.",
      },
      shelfLife: SHELF_LIFE,
      storage: STORAGE,
    },
    faq: {
      uz: [
        { question: "Dori yoki vitamin bilan birga ichsa boʻladimi?", answer: "Yoʻq. Sorbent ularni ham ushlab qolishi mumkin — kamida 1 soat oraliq qoldiring." },
        WATER_FAQ.uz,
        { question: "Bir stikda qancha kremniy dioksidi bor?", answer: "Ishlab chiqaruvchi qadoqni yangilagan va miqdor partiyaga qarab farq qiladi — aniq raqam qutida yozilgan." },
        DOCTOR_FAQ.uz,
      ],
      ru: [
        { question: "Можно ли принимать вместе с лекарствами или витаминами?", answer: "Нет. Сорбент может связать и их — сделайте перерыв не меньше 1 часа." },
        WATER_FAQ.ru,
        { question: "Сколько диоксида кремния в одном стике?", answer: "Производитель обновлял упаковку, и количество зависит от партии — точная цифра указана на коробке." },
        DOCTOR_FAQ.ru,
      ],
    },
  },
  {
    ...COMMON,
    id: "p-eliminal-gel-20",
    slug: "eliminal-gel-20",
    price: 270000,
    imageSeeds: ["eliminal-gel-20"],
    name: { uz: "Eliminal gel, 20 stik", ru: "Eliminal гель, 20 стиков" },
    searchAliases: {
      uz: ["eliminal", "elimenal", "sorbent", "enterosorbent", "laktuloza"],
      ru: ["элиминаль", "элиминал", "элиминаль гель", "сорбент", "энтеросорбент", "лактулоза"],
    },
    tagline: { uz: "Laktuloza va C vitaminli sorbent gel, 6 yoshdan", ru: "Сорбент в геле с лактулозой и витамином C, с 6 лет" },
    description: {
      uz: "Eliminal gel — kremniy dioksidi, laktuloza (prebiotik) va C vitamini birga kelgan enterosorbent. Gel tayyor holda, 20 grammlik stiklarda: suvda eritish shart emas. Zirk taʼmli, tarkibida shirinlashtirgich bor. Ishlab chiqaruvchi — Orisil-Farm, Ukraina.",
      ru: "Eliminal (Элиминаль) гель — энтеросорбент, в котором собраны диоксид кремния, лактулоза (пребиотик) и витамин C. Гель уже готов, в стиках по 20 г: разводить водой не нужно. Вкус барбариса, содержит подсластитель. Производитель — Орисил-Фарм, Украина.",
    },
    highlights: {
      uz: ["Laktuloza bilan", "Zirk taʼmi", "6 yoshdan", "20 stik × 20 g"],
      ru: ["С лактулозой", "Вкус барбариса", "С 6 лет", "20 стиков × 20 г"],
    },
    ingredients: {
      uz: [
        { name: "Kremniy dioksidi", amount: "1,6 g" },
        { name: "Laktuloza", amount: "0,4 g" },
        { name: "Vitamin C", amount: "10 mg" },
      ],
      ru: [
        { name: "Диоксид кремния", amount: "1,6 г" },
        { name: "Лактулоза", amount: "0,4 г" },
        { name: "Витамин C", amount: "10 мг" },
      ],
    },
    howToUse: {
      uz: "6–14 yosh: kuniga 2 marta 1 stikdan. 14 yoshdan boshlab va kattalar: kuniga 3 marta 1 stikdan. Ovqat va dorilardan 1–2 soat oldin yoki keyin. Stikni ezib yumshating, gelni qoshiqqa yoki ogʻizga siqib chiqaring, ustidan bir stakan suv iching. Kurs — 10–12 kun.",
      ru: "Дети 6–14 лет: по 1 стику 2 раза в день. С 14 лет и взрослые: по 1 стику 3 раза в день. За 1–2 часа до еды и лекарств или через 1–2 часа после. Разомните стик, выдавите гель в ложку или в рот, запейте стаканом воды. Курс — 10–12 дней.",
    },
    facts: {
      contraindications: {
        uz: "6 yoshgacha boʻlgan bolalar; tarkibiga sezuvchanlik; oshqozon yoki oʻn ikki barmoqli ichak yarasining qoʻzigan davri; oshqozon-ichakdan qon ketishi; ichak tutilishi. Fenilalanin manbai bor — fenilketonuriyada mumkin emas. Homiladorlik va emizishda — faqat shifokor bilan maslahatlashib.",
        ru: "Дети до 6 лет; чувствительность к компонентам; обострение язвы желудка или двенадцатиперстной кишки; желудочно-кишечное кровотечение; кишечная непроходимость. Содержит источник фенилаланина — нельзя при фенилкетонурии. При беременности и кормлении — только посоветовавшись с врачом.",
      },
      shelfLife: SHELF_LIFE,
      storage: STORAGE,
    },
    faq: {
      uz: [
        { question: "Dori yoki vitamin bilan birga ichsa boʻladimi?", answer: "Yoʻq. Sorbent ularni ham ushlab qolishi mumkin — 1–2 soat oraliq qoldiring." },
        { question: "Atoxilʼdan farqi nima?", answer: "Ikkalasining asosi kremniy dioksidi. Eliminal tarkibida laktuloza va C vitamini ham bor va u 6 yoshdan; Atoxil — 3 yoshdan. Ikkalasini birga ichmang." },
        WATER_FAQ.uz,
        DOCTOR_FAQ.uz,
      ],
      ru: [
        { question: "Можно ли принимать вместе с лекарствами или витаминами?", answer: "Нет. Сорбент может связать и их — сделайте перерыв 1–2 часа." },
        { question: "Чем отличается от Atoxil?", answer: "Основа у обоих — диоксид кремния. В Eliminal есть ещё лактулоза и витамин C, и он с 6 лет; Atoxil — с 3 лет. Вместе их не принимают." },
        WATER_FAQ.ru,
        DOCTOR_FAQ.ru,
      ],
    },
  },
];
