import type { Locale } from "@/lib/i18n/routing";

type L<T = string> = Record<Locale, T>;
type Faq = { question: string; answer: string };

/*
  Infant formula by age and need — /products/baby-formula/<stage>.

  These are the searches a parent types (Google suggestions for Uzbekistan,
  2026-12-26, docs/PICOT.md): «смесь от 0 до 6 месяцев», «детское молочко»,
  «смесь от срыгивания», «смесь без пальмового масла». In Uzbek people write
  «smes» («chaqaloq uchun smes», «nan smes narxi»); «sut aralashmasi» gets no
  suggestions at all, so it stays as the explanation, not the name. Each page is
  answered by the shelf's own products. Every sentence is a fact from the
  manufacturer's label (age range, thickener, hydrolysate, DHA, iron) or a
  preparation rule from the tin; no effect is promised, and the special mixes
  (AR, Picogest, Pepti-Junior) are always «by a paediatrician's
  recommendation». Infant formula rules: lib/catalog/formula.ts — no discounts,
  the breastfeeding notice on every page (docs/PICOT.md).
*/
export interface FormulaStage {
  slug: string;
  productSlugs: string[];
  /** Every product here is a special mix: the page says «by a paediatrician» up front. */
  specialist: boolean;
  /** H1 and the title's subject. */
  name: L;
  /** Chip label in the stage navigation. */
  short: L;
  lead: L;
  points: L<string[]>;
  faq: L<Faq[]>;
  /** Blog guides (blog-articles-2026-12-12-formula.ts). */
  articles: string[];
}

const CHOOSE = "bolalar-sut-aralashmasini-qanday-tanlash";
const PREPARE = "sut-aralashmasini-qanday-tayyorlash";
const AR = "chaqaloq-qayt-qilishi-ar-aralashma";
const ALLERGY = "sigir-suti-oqsiliga-allergiya-aralashma";

const ORIGINAL: L<Faq> = {
  uz: {
    question: "Bu asl Picot mahsulotimi?",
    answer: "Ha. govita — Laboratoires Picot (Fransiya) aralashmalarining Oʻzbekistondagi rasmiy dileri, mahsulot rasmiy import qilinadi.",
  },
  ru: {
    question: "Это оригинальный Picot?",
    answer: "Да. govita — официальный дилер смесей Laboratoires Picot (Франция) в Узбекистане, продукция ввозится официально.",
  },
};

const PREPARE_POINT: L = {
  uz: "Qadoqdagi jadval boʻyicha tayyorlang: har 30 ml suvga 1 ta tekislangan oʻlchov qoshigʻi, faqat qutidagi qoshiq bilan. Suv va gigiyena qoidalari — pastdagi maqolada.",
  ru: "Готовьте строго по таблице на банке: 1 мерная ложка без горки на каждые 30 мл воды, только ложкой из банки. Правила воды и гигиены — в статье ниже.",
};

export const FORMULA_STAGES: FormulaStage[] = [
  {
    slug: "0-6-months",
    productSlugs: ["picot-trilacta-1-400g", "picot-trilacta-1-800g", "picot-ar-1-400g", "picot-ar-1-800g", "picot-picogest-1-800g"],
    specialist: false,
    name: { uz: "0–6 oylik chaqaloq uchun smes", ru: "Смеси для новорождённых от 0 до 6 месяцев" },
    short: { uz: "0–6 oy", ru: "0–6 мес." },
    lead: {
      uz: "Tugʻilgandan 6 oygacha boʻlgan chaqaloqlar uchun Picot smeslari (boshlangʻich quruq sut aralashmalari): oddiy Picot 1 Trilacta va maxsuslari — qaytarishga moyil chaqaloqlar uchun AR 1, hazm qilishda funksional noqulayliklar uchun Picogest 1. Maxsus aralashmalar pediatr tavsiyasi bilan beriladi.",
      ru: "Начальные сухие молочные смеси Picot для детей с рождения до 6 месяцев: обычная Picot 1 Trilacta и специальные — AR 1 для детей, склонных к срыгиваниям, и Picogest 1 при функциональных нарушениях пищеварения. Специальные смеси — по рекомендации педиатра.",
    },
    points: {
      uz: [
        "Nomidagi 1 raqami — 0–6 oylik chaqaloqlar uchun bosqich.",
        "Maxsus koʻrsatma boʻlmasa, odatda boshlangʻich aralashmadan boshlanadi — Picot 1 Trilacta, palma yogʻisiz.",
        "AR 1 karob kleykovinasi bilan, Picogest 1 kraxmal bilan quyuqlashtirilgan va tarkibida DHA bor; ikkalasi ham pediatr tavsiyasi bilan.",
        PREPARE_POINT.uz,
      ],
      ru: [
        "Цифра 1 в названии — ступень для детей 0–6 месяцев.",
        "Если особых показаний нет, обычно начинают с начальной смеси — Picot 1 Trilacta, без пальмового масла.",
        "AR 1 загущена камедью рожкового дерева, Picogest 1 — крахмалом и содержит DHA; обе — по рекомендации педиатра.",
        PREPARE_POINT.ru,
      ],
    },
    faq: {
      uz: [
        {
          question: "Chaqaloq uchun qaysi smes yaxshi?",
          answer: "«Eng yaxshi» smes hamma uchun bitta emas — tanlovni pediatr bilan kelishing. Maxsus koʻrsatma boʻlmasa, odatda 0–6 oy uchun boshlangʻich aralashmadan boshlanadi — masalan, Picot 1 Trilacta. AR va Picogest — maxsus aralashmalar, ularni shifokor tavsiya qiladi.",
        },
        {
          question: "2-raqamli aralashmaga qachon oʻtiladi?",
          answer: "2-raqamli aralashmalar 6 oydan, qoʻshimcha ovqat bilan birga beriladi. Oʻtish muddatini pediatr bilan aniqlang.",
        },
        {
          question: "Bir smesdan boshqasiga oʻtsa boʻladimi?",
          answer: "Boshqa aralashmaga oʻtishni pediatr bilan kelishib, asta-sekin qilgan maʼqul va chaqaloqning ahvolini kuzatib boring.",
        },
        ORIGINAL.uz,
      ],
      ru: [
        {
          question: "Какую смесь выбрать для новорождённого?",
          answer: "Одной «лучшей» смеси для всех нет — выбор обсудите с педиатром. Если особых показаний нет, обычно начинают с начальной смеси для 0–6 месяцев — например, Picot 1 Trilacta. AR и Picogest — специальные смеси, их рекомендует врач.",
        },
        {
          question: "Когда переходить на смесь 2?",
          answer: "Смеси с цифрой 2 предназначены для детей с 6 месяцев, вместе с прикормом. Сроки перехода уточните у педиатра.",
        },
        {
          question: "Можно ли сменить одну смесь на другую?",
          answer: "Переход на другую смесь лучше согласовать с педиатром и делать постепенно, наблюдая за самочувствием ребёнка.",
        },
        ORIGINAL.ru,
      ],
    },
    articles: [CHOOSE, PREPARE, AR],
  },
  {
    slug: "6-12-months",
    productSlugs: ["picot-trilacta-2-800g", "picot-picogest-2-800g"],
    specialist: false,
    name: { uz: "6–12 oylik bola uchun smes", ru: "Детские смеси с 6 месяцев до года" },
    short: { uz: "6–12 oy", ru: "6–12 мес." },
    lead: {
      uz: "6 oydan 12 oygacha boʻlgan bolalar uchun Picot keyingi bosqich smeslari — qoʻshimcha ovqat davrida: Picot 2 Trilacta va hazm qilishda funksional noqulayliklar boʻlgan bolalar uchun Picogest 2 (pediatr tavsiyasi bilan).",
      ru: "Последующие смеси Picot для детей от 6 до 12 месяцев — в период прикорма: Picot 2 Trilacta и Picogest 2 для детей с функциональными нарушениями пищеварения (по рекомендации педиатра).",
    },
    points: {
      uz: [
        "Nomidagi 2 raqami — 6–12 oylik bolalar uchun bosqich.",
        "Keyingi bosqich aralashmasi qoʻshimcha ovqat bilan birga beriladi.",
        "Picogest 2 kraxmal bilan quyuqlashtirilgan — maxsus aralashma, pediatr tavsiyasi bilan.",
        PREPARE_POINT.uz,
      ],
      ru: [
        "Цифра 2 в названии — ступень для детей 6–12 месяцев.",
        "Последующая смесь даётся вместе с прикормом.",
        "Picogest 2 загущена крахмалом — специальная смесь, по рекомендации педиатра.",
        PREPARE_POINT.ru,
      ],
    },
    faq: {
      uz: [
        {
          question: "1-raqamdan 2-raqamga qachon oʻtiladi?",
          answer: "2-raqamli aralashma 6 oydan moʻljallangan. Aniq muddatni pediatr bilan kelishing.",
        },
        {
          question: "Qoʻshimcha ovqat boshlangach smes kerakmi?",
          answer: "Bu yoshda aralashma odatda qoʻshimcha ovqat bilan birga beriladi; miqdor — qadoqdagi jadval va pediatr tavsiyasi boʻyicha.",
        },
        {
          question: "12 oydan keyin nima beriladi?",
          answer: "Picot Croissance 3 — 10 oydan 3 yoshgacha boʻlgan bolalar uchun oʻsish suti. Qachon oʻtishni pediatr aytadi.",
        },
        ORIGINAL.uz,
      ],
      ru: [
        {
          question: "Когда переходить со смеси 1 на смесь 2?",
          answer: "Смесь с цифрой 2 рассчитана на детей с 6 месяцев. Точный срок согласуйте с педиатром.",
        },
        {
          question: "Нужна ли смесь, когда начат прикорм?",
          answer: "В этом возрасте смесь обычно дают вместе с прикормом; объём — по таблице на банке и рекомендации педиатра.",
        },
        {
          question: "Что давать после 12 месяцев?",
          answer: "Picot Croissance 3 — детское молочко для детей от 10 месяцев до 3 лет. Когда переходить, подскажет педиатр.",
        },
        ORIGINAL.ru,
      ],
    },
    articles: [CHOOSE, PREPARE],
  },
  {
    slug: "from-10-months",
    productSlugs: ["picot-croissance-3-800g"],
    specialist: false,
    name: { uz: "Bolalar suti: 10 oydan 3 yoshgacha", ru: "Детское молочко с 10 месяцев до 3 лет" },
    short: { uz: "10 oydan", ru: "С 10 мес." },
    lead: {
      uz: "Picot Croissance 3 — 10 oydan 3 yoshgacha boʻlgan bolalar uchun oʻsish suti. Tarkibida temir bor, palma yogʻisiz, Fransiyada ishlab chiqariladi.",
      ru: "Picot Croissance 3 — детское молочко для детей от 10 месяцев до 3 лет. Содержит железо, без пальмового масла, производится во Франции.",
    },
    points: {
      uz: [
        "Nomidagi 3 raqami — 10 oydan 3 yoshgacha boʻlgan bolalar uchun bosqich.",
        "Picot Croissance 3 tarkibida temir bor va palma yogʻisiz.",
        "Sigir suti oqsiliga allergiya boʻlsa — Pepti-Junior (0–36 oy), faqat pediatr tavsiyasi bilan.",
        PREPARE_POINT.uz,
      ],
      ru: [
        "Цифра 3 в названии — ступень для детей от 10 месяцев до 3 лет.",
        "Picot Croissance 3 содержит железо и не содержит пальмового масла.",
        "При аллергии на белок коровьего молока — Pepti-Junior (0–36 мес.), только по рекомендации педиатра.",
        PREPARE_POINT.ru,
      ],
    },
    faq: {
      uz: [
        {
          question: "Oʻsish suti 2-raqamli aralashmadan nimasi bilan farq qiladi?",
          answer: "Croissance 3 10 oydan 3 yoshgacha boʻlgan, ovqati xilma-xil boʻlib qolgan bolalar uchun; 2-raqamli aralashma — 6–12 oy uchun. Qachon oʻtishni pediatr aytadi.",
        },
        {
          question: "Kuniga qancha berish kerak?",
          answer: "Miqdor qadoqdagi jadvalda bolaning yoshi boʻyicha yozilgan; aniq miqdorni pediatr bilan kelishing.",
        },
        ORIGINAL.uz,
      ],
      ru: [
        {
          question: "Чем детское молочко отличается от смеси 2?",
          answer: "Croissance 3 рассчитано на детей от 10 месяцев до 3 лет, когда рацион уже разнообразный; смесь 2 — на 6–12 месяцев. Когда переходить, подскажет педиатр.",
        },
        {
          question: "Сколько давать в день?",
          answer: "Объём указан в таблице на банке по возрасту ребёнка; точное количество согласуйте с педиатром.",
        },
        ORIGINAL.ru,
      ],
    },
    articles: [CHOOSE, PREPARE],
  },
  {
    slug: "anti-reflux",
    productSlugs: ["picot-ar-1-400g", "picot-ar-1-800g"],
    specialist: true,
    name: { uz: "Qayt qiladigan chaqaloq uchun AR smes", ru: "Антирефлюксная смесь AR при срыгиваниях" },
    short: { uz: "Qayt qilishda (AR)", ru: "При срыгиваниях (AR)" },
    lead: {
      uz: "Picot AR 1 — tez-tez qayt qiladigan 0–6 oylik chaqaloqlar uchun moʻljallangan smes (sut aralashmasi). Karob (chigirtkadaraxt) kleykovinasi bilan quyuqlashtirilgan. Pediatr tavsiyasi bilan beriladi. 400 g va 800 g qutilarda.",
      ru: "Picot AR 1 — смесь для детей 0–6 месяцев, склонных к срыгиваниям. Загущена камедью рожкового дерева. Применяется по рекомендации педиатра. Банки 400 г и 800 г.",
    },
    points: {
      uz: [
        "AR — «anti-regurgitation», yaʼni qaytarishga qarshi; aralashma oddiysidan quyuqroq.",
        "Chaqaloqlarda qaytarish tez-tez uchraydi va har doim ham maxsus aralashma kerak boʻlmaydi — qarorni pediatr qabul qiladi.",
        "Qancha vaqt berish kerakligini ham shifokor belgilaydi.",
        PREPARE_POINT.uz,
      ],
      ru: [
        "AR — «anti-regurgitation», против срыгиваний; смесь гуще обычной.",
        "Срыгивания у младенцев бывают часто, и специальная смесь нужна не всегда — решение принимает педиатр.",
        "Сколько давать смесь, тоже определяет врач.",
        PREPARE_POINT.ru,
      ],
    },
    faq: {
      uz: [
        {
          question: "AR smes qachon kerak?",
          answer: "Buni pediatr hal qiladi: chaqaloqlarda qaytarish tez-tez boʻladi va har doim ham maxsus aralashma kerak emas. Batafsil — pastdagi maqolada.",
        },
        {
          question: "AR oddiy smesdan nimasi bilan farq qiladi?",
          answer: "AR quyuqlashtirilgan (Picot AR 1 da — karob kleykovinasi bilan), shuning uchun u oddiy boshlangʻich aralashmadan quyuqroq.",
        },
        {
          question: "400 g yoki 800 g — qaysi biri?",
          answer: "Tarkibi bir xil. Shifokor aralashmani endi tavsiya qilgan boʻlsa, 400 g bilan boshlash qulay.",
        },
        ORIGINAL.uz,
      ],
      ru: [
        {
          question: "Когда нужна смесь AR?",
          answer: "Это решает педиатр: срыгивания у младенцев бывают часто, и специальная смесь нужна не всегда. Подробнее — в статье ниже.",
        },
        {
          question: "Чем AR отличается от обычной смеси?",
          answer: "AR загущена (у Picot AR 1 — камедью рожкового дерева), поэтому она гуще обычной начальной смеси.",
        },
        {
          question: "400 г или 800 г?",
          answer: "Состав одинаковый. Если врач только назначил смесь, удобно начать с банки 400 г.",
        },
        ORIGINAL.ru,
      ],
    },
    articles: [AR, PREPARE],
  },
  {
    slug: "comfort-digestion",
    productSlugs: ["picot-picogest-1-800g", "picot-picogest-2-800g"],
    specialist: true,
    name: { uz: "Hazm qulayligi uchun smes — Picogest", ru: "Смесь Picogest для комфортного пищеварения" },
    short: { uz: "Hazm qulayligi", ru: "Пищеварение" },
    lead: {
      uz: "Picot Picogest — hazm qilishda funksional noqulayliklar boʻlgan bolalar uchun smeslar: Picogest 1 (0–6 oy, tarkibida DHA bor) va Picogest 2 (6–12 oy). Kraxmal bilan quyuqlashtirilgan. Pediatr tavsiyasi bilan beriladi.",
      ru: "Picot Picogest — смеси для детей с функциональными нарушениями пищеварения: Picogest 1 (0–6 мес., содержит DHA) и Picogest 2 (6–12 мес.). Загущены крахмалом. Применяются по рекомендации педиатра.",
    },
    points: {
      uz: [
        "Yosh boʻyicha tanlanadi: Picogest 1 — 0–6 oy, Picogest 2 — 6–12 oy.",
        "Ikkalasi ham kraxmal bilan quyuqlashtirilgan; Picogest 1 tarkibida DHA (omega-3) bor.",
        "Bu maxsus aralashma: mos keladimi-yoʻqmi, pediatr hal qiladi.",
        PREPARE_POINT.uz,
      ],
      ru: [
        "Выбор по возрасту: Picogest 1 — 0–6 мес., Picogest 2 — 6–12 мес.",
        "Обе загущены крахмалом; Picogest 1 содержит DHA (омега-3).",
        "Это специальная смесь: подходит ли она ребёнку, решает педиатр.",
        PREPARE_POINT.ru,
      ],
    },
    faq: {
      uz: [
        {
          question: "Picogest sanchiqda yordam beradimi?",
          answer: "Biz davolovchi taʼsir vaʼda qilmaymiz. Picogest hazm qilishda funksional noqulayliklar boʻlgan bolalar uchun moʻljallangan; bolangizga mos keladimi — pediatr hal qiladi.",
        },
        {
          question: "Qaysi Picogest kerak?",
          answer: "Yoshga qarab: 0–6 oy — Picogest 1, 6–12 oy — Picogest 2.",
        },
        ORIGINAL.uz,
      ],
      ru: [
        {
          question: "Помогает ли Picogest при коликах?",
          answer: "Мы не обещаем лечебного эффекта. Picogest предназначен для детей с функциональными нарушениями пищеварения; подходит ли он вашему ребёнку, решает педиатр.",
        },
        {
          question: "Какой Picogest выбрать?",
          answer: "По возрасту: 0–6 месяцев — Picogest 1, 6–12 месяцев — Picogest 2.",
        },
        ORIGINAL.ru,
      ],
    },
    articles: [CHOOSE, PREPARE],
  },
  {
    slug: "hydrolysate",
    productSlugs: ["picot-pepti-junior-caseine-400g", "picot-pepti-junior-riz-800g"],
    specialist: true,
    name: { uz: "Sigir suti oqsiliga allergiyada smes", ru: "Смесь при аллергии на белок коровьего молока" },
    short: { uz: "Sut oqsiliga allergiya", ru: "При аллергии на БКМ" },
    lead: {
      uz: "Picot Pepti-Junior — sigir suti oqsiliga allergiyasi boʻlgan 0–36 oylik bolalar uchun gidrolizat asosidagi maxsus smeslar: Caséine (kazein gidrolizati, 400 g) va Riz (guruch oqsili gidrolizati, 800 g). Faqat pediatr tavsiyasi bilan va uning nazoratida beriladi.",
      ru: "Picot Pepti-Junior — специальные гидролизатные смеси для детей 0–36 месяцев с аллергией на белок коровьего молока: Caséine (гидролизат казеина, 400 г) и Riz (гидролизат рисового белка, 800 г). Только по рекомендации и под наблюдением педиатра.",
    },
    points: {
      uz: [
        "Ikkala aralashma ham 0 dan 36 oygacha boʻlgan bolalar uchun.",
        "Asosi farq qiladi: kazein gidrolizati (Caséine) yoki guruch oqsili gidrolizati (Riz).",
        "Qaysi biri kerakligini va qancha vaqt berishni faqat shifokor belgilaydi.",
        PREPARE_POINT.uz,
      ],
      ru: [
        "Обе смеси — для детей от 0 до 36 месяцев.",
        "Отличается основа: гидролизат казеина (Caséine) или гидролизат рисового белка (Riz).",
        "Какая нужна и как долго её давать, определяет только врач.",
        PREPARE_POINT.ru,
      ],
    },
    faq: {
      uz: [
        {
          question: "Caséine va Riz nimasi bilan farq qiladi?",
          answer: "Asosi: kazein gidrolizati yoki guruch oqsili gidrolizati. Qaysi birini tanlashni shifokor hal qiladi.",
        },
        {
          question: "Retseptsiz buyurtma qilsa boʻladimi?",
          answer: "Saytda retsept soʻralmaydi, lekin aralashmani faqat pediatr tavsiyasi bilan va uning nazoratida bering.",
        },
        ORIGINAL.uz,
      ],
      ru: [
        {
          question: "Чем отличаются Caséine и Riz?",
          answer: "Основой: гидролизат казеина или гидролизат рисового белка. Какую выбрать, решает врач.",
        },
        {
          question: "Можно ли заказать без рецепта?",
          answer: "На сайте рецепт не запрашивается, но давайте смесь только по рекомендации и под наблюдением педиатра.",
        },
        ORIGINAL.ru,
      ],
    },
    articles: [ALLERGY, PREPARE],
  },
  {
    slug: "without-palm-oil",
    productSlugs: ["picot-trilacta-1-400g", "picot-trilacta-1-800g", "picot-croissance-3-800g"],
    specialist: false,
    name: { uz: "Palma yogʻisiz bolalar smesi", ru: "Детские смеси без пальмового масла" },
    short: { uz: "Palma yogʻisiz", ru: "Без пальмового масла" },
    lead: {
      uz: "Tarkibida palma yogʻi boʻlmagan Picot smeslari: Picot 1 Trilacta — 0–6 oylik chaqaloqlar uchun va Picot Croissance 3 — 10 oydan 3 yoshgacha. Fransiyada ishlab chiqariladi.",
      ru: "Смеси Picot, в составе которых нет пальмового масла: Picot 1 Trilacta — для детей 0–6 месяцев и Picot Croissance 3 — от 10 месяцев до 3 лет. Производятся во Франции.",
    },
    points: {
      uz: [
        "Picot 1 Trilacta — boshlangʻich smes, 0–6 oy, 400 g va 800 g.",
        "Picot Croissance 3 — oʻsish suti, 10 oydan 3 yoshgacha, tarkibida temir bor.",
        "Avval yoshga qarab tanlang, keyin tarkibga: bosqich raqami nomida yozilgan.",
        PREPARE_POINT.uz,
      ],
      ru: [
        "Picot 1 Trilacta — начальная смесь, 0–6 месяцев, 400 г и 800 г.",
        "Picot Croissance 3 — детское молочко от 10 месяцев до 3 лет, содержит железо.",
        "Сначала выбирайте по возрасту, потом по составу: номер ступени указан в названии.",
        PREPARE_POINT.ru,
      ],
    },
    faq: {
      uz: [
        {
          question: "Qaysi Picot smeslari palma yogʻisiz?",
          answer: "Picot 1 Trilacta (0–6 oy) va Picot Croissance 3 (10 oydan 3 yoshgacha). Toʻliq tarkib qadoqda yozilgan.",
        },
        {
          question: "Tarkibi uchun smesni almashtirsa boʻladimi?",
          answer: "Bola hozirgi smesni yaxshi koʻtarayotgan boʻlsa, almashtirishdan oldin pediatr bilan maslahatlashing.",
        },
        ORIGINAL.uz,
      ],
      ru: [
        {
          question: "Какие смеси Picot без пальмового масла?",
          answer: "Picot 1 Trilacta (0–6 месяцев) и Picot Croissance 3 (от 10 месяцев до 3 лет). Полный состав указан на банке.",
        },
        {
          question: "Стоит ли менять смесь из-за состава?",
          answer: "Если ребёнок хорошо переносит текущую смесь, перед заменой посоветуйтесь с педиатром.",
        },
        ORIGINAL.ru,
      ],
    },
    articles: [CHOOSE, PREPARE],
  },
];

export function formulaStage(slug: string): FormulaStage | undefined {
  return FORMULA_STAGES.find((s) => s.slug === slug);
}

export const formulaStagePath = (slug: string) => `/products/baby-formula/${slug}`;

export const FORMULA_STAGE_UI: L<{
  kicker: string;
  home: string;
  shelf: string;
  stages: string;
  products: string;
  choose: string;
  faq: string;
  articles: string;
  specialist: string;
  facts: string;
  allPicot: string;
}> = {
  uz: {
    kicker: "Picot bolalar smeslari",
    home: "Bosh sahifa",
    shelf: "Bolalar sut aralashmalari",
    stages: "Yosh va ehtiyoj boʻyicha",
    products: "Shu boʻlimdagi smeslar",
    choose: "Tanlashda nimaga qarash kerak",
    faq: "Savol-javob",
    articles: "Foydali maqolalar",
    specialist: "Maxsus aralashma: uni pediatr tavsiyasi bilan va uning nazoratida bering.",
    facts: "{count} ta mahsulot, narxi {min}dan. Toshkentda {hours} soatda, viloyatlarga — BTS Express orqali.",
    allPicot: "Barcha Picot smeslari",
  },
  ru: {
    kicker: "Детские смеси Picot",
    home: "Главная",
    shelf: "Детские смеси",
    stages: "По возрасту и потребности",
    products: "Смеси в этом разделе",
    choose: "На что смотреть при выборе",
    faq: "Вопросы и ответы",
    articles: "Полезно почитать",
    specialist: "Специальная смесь: давайте её по рекомендации и под наблюдением педиатра.",
    facts: "Товаров: {count}, цены от {min}. По Ташкенту за {hours} часа, в регионы — BTS Express.",
    allPicot: "Все смеси Picot",
  },
};
