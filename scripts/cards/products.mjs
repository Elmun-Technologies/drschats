/**
 * Mahsulot kartochkalari: har bir SKU uchun 3 kadr (muqova, foto, tarkib).
 * Faqat katalogdagi faktlar — yangi raqam yoki va'da qo'shilmaydi.
 *
 * bg/table — devor va stol rangi; h — qadoq balandligi (2000 px dan);
 * food — [rasm, x%, bottom px, kenglik px, burchak, orqada?];
 * wall — muqovada devor o'rniga foto; photo — 2-kadr. `pos` — object-position.
 */
const C = {
  peach: ["#F8D7BA", "#EDB88F"],
  butter: ["#FCE7A8", "#F3CD6B"],
  cream: ["#F6EADB", "#E4CCB0"],
  rose: ["#F6D3C8", "#E6A897"],
  coral: ["#F9C9B0", "#EE9F7D"],
  lilac: ["#E6DAE8", "#C3AECB"],
  latte: ["#EEDCC7", "#CBA27B"],
  cocoa: ["#EBD0BA", "#C4936F"],
  sky: ["#DCE7EE", "#B5CBD9"],
  sand: ["#EFE0C8", "#D3B58C"],
};
const c = (n) => ({ bg: C[n][0], table: C[n][1] });
const r = (uzK, uzV, ruK, ruV) => ({ uz: [uzK, uzV], ru: [ruK, ruV] });
const bank = "public/images/bank/";
const own = "design/cards/photo/";

const coffee = (share, weight, uz, ru, rest = {}) => ({
  ...c("latte"),
  h: weight > 250 ? 1260 : 1060,
  x: 63,
  head: { uz: [`${share}%`, "arabika"], ru: [`${share}%`, "арабика"] },
  pill: { uz: `${weight} g`, ru: `${weight} г` },
  food: [
    ["cup", 27, 110, 760, 0],
    ["beans", 84, 60, 560, 0],
  ],
  photo: { src: bank + "morning-coffee.webp", pos: "82% 50%" },
  say: { uz, ru },
  rows: [
    r("Arabika", `${share}%`, "Арабика", `${share}%`),
    ...(share < 100 ? [r("Robusta", `${100 - share}%`, "Робуста", `${100 - share}%`)] : []),
    ...(rest.grind ? [rest.grind] : []),
    r("Sof ogʻirligi", `${weight} g`, "Масса нетто", `${weight} г`),
    r("Ishlab chiqarilgan", "Shveytsariya", "Производство", "Швейцария"),
  ],
  note: "none",
  ...rest,
});

const delical = (food, bg, uz, ru, photo, pos) => ({
  ...c(bg),
  h: 1250,
  x: 62,
  head: { uz: ["452 kcal", "29 g oqsil"], ru: ["452 ккал", "29 г белка"] },
  food,
  photo: { src: photo, pos },
  say: { uz, ru },
  note: "nutrition",
});

const picot = (age, wall, pos, photo, ppos, rows, extra = {}) => ({
  bg: "#F5E7D8",
  table: extra.table ?? "#E9CDB2",
  h: extra.h ?? 1010,
  x: extra.x ?? 74,
  wall: { src: own + wall + ".webp", pos },
  age,
  photo: { src: own + photo + ".webp", pos: ppos },
  say: extra.say ?? { uz: ["Ona suti —", "eng yaxshi ozuqa"], ru: ["Грудное молоко —", "лучшее питание"] },
  rows,
  note: extra.note ?? "formula",
});
const AGE = {
  first: { uz: ["0–6", "oy"], ru: ["0–6", "мес."] },
  second: { uz: ["6–12", "oy"], ru: ["6–12", "мес."] },
  third: { uz: ["10 oy –", "3 yosh"], ru: ["10 мес. –", "3 года"] },
  all: { uz: ["0–36", "oy"], ru: ["0–36", "мес."] },
};
const FR = { uz: ["Ishlab chiqarilgan", "Fransiya"], ru: ["Производство", "Франция"] };
const g = (n) => ({ uz: ["Sof ogʻirligi", `${n} g`], ru: ["Масса нетто", `${n} г`] });
const yosh = (uz, ru) => r("Yosh", uz, "Возраст", ru);
const PALM = r("Palma yogʻi", "yoʻq", "Пальмовое масло", "нет");
const doctor = {
  uz: ["Faqat pediatr", "tavsiyasi bilan"],
  ru: ["Только по совету", "педиатра"],
};

export const PRODUCTS = {
  "swiss-energy-calcivit-30": {
    ...c("peach"), h: 1230, x: 56,
    head: { uz: ["Kalsiy", "D3 + K2"], ru: ["Кальций", "D3 + K2"] },
    food: [["milk", 19, 330, 470, 0, 1], ["almonds", 78, 60, 760, -4]],
    photo: { src: bank + "woman-milk-morning.webp", pos: "42% 50%" },
    say: { uz: ["Kalsiy, D3 va K2 —", "bitta kapsulada"], ru: ["Кальций, D3 и K2 —", "в одной капсуле"] },
  },
  "swiss-energy-vitamin-c-20": {
    ...c("butter"), h: 1250, x: 58,
    head: { uz: ["Vitamin C", "550 mg"], ru: ["Витамин C", "550 мг"] },
    food: [["orange", 24, 120, 800, -6], ["orange", 88, 330, 520, 14, 1]],
    photo: { src: bank + "asian-woman-smiling.webp", pos: "52% 40%" },
    say: { uz: ["Apelsin taʼmli", "shipuchi tabletka"], ru: ["Шипучие таблетки", "со вкусом апельсина"] },
    rows: [
      r("Vitamin C", "550 mg", "Витамин C", "550 мг"),
      r("Taʼmi", "apelsin", "Вкус", "апельсин"),
      r("Shakli", "shipuchi", "Форма", "шипучая"),
      r("Qadoqda", "20 tabletka", "В упаковке", "20 таблеток"),
    ],
  },
  "swiss-energy-hair-nail-skin-30": {
    ...c("rose"), h: 1230, x: 56,
    head: { uz: ["Biotin", "+ sink"], ru: ["Биотин", "+ цинк"] },
    food: [["avocado", 20, 260, 640, -4, 1], ["eggs", 84, 200, 500, 4, 1], ["almonds", 26, 50, 640, 6]],
    photo: { src: bank + "hair-shiny.webp", pos: "52% 40%" },
    say: { uz: ["Soch, tirnoq va teri", "uchun vitaminlar"], ru: ["Витамины для волос,", "ногтей и кожи"] },
  },
  "swiss-energy-visiovit-30": {
    ...c("lilac"), h: 1230, x: 58,
    head: { uz: ["Lyutein", "+ chernika"], ru: ["Лютеин", "+ черника"] },
    food: [["blueberry", 22, 90, 640, -62], ["blueberry", 91, 260, 480, 58, 1]],
    photo: { src: bank + "woman-reading-rest-eyes.webp", pos: "62% 40%" },
    say: { uz: ["Lyutein va zeaksantin", "bitta kapsulada"], ru: ["Лютеин и зеаксантин", "в одной капсуле"] },
  },
  "swiss-energy-immunovit-30": {
    ...c("butter"), h: 1230, x: 56,
    head: { uz: ["Exinatseya", "+ vitamin C"], ru: ["Эхинацея", "+ витамин C"] },
    food: [["echinacea", 20, 250, 640, -8, 1], ["honeycomb", 88, 170, 560, 0, 1], ["orange", 24, 70, 480, 0]],
    photo: { src: bank + "woman-winter-forest.webp", pos: "50% 35%" },
    say: { uz: ["Exinatseya, propolis,", "vitamin C va sink"], ru: ["Эхинацея, прополис,", "витамин C и цинк"] },
  },
  "swiss-energy-neuroforce-30": {
    ...c("sand"), h: 1230, x: 57,
    head: { uz: ["B vitaminlari", "B1–B12"], ru: ["Витамины B", "B1–B12"] },
    food: [["wheat", 22, 330, 760, 10, 1], ["eggs", 86, 190, 520, 0, 1], ["walnut", 23, 80, 600, 0]],
    photo: { src: bank + "man-focus-laptop.webp", pos: "20% 50%" },
    say: { uz: ["Sakkizta B vitamini", "bitta kapsulada"], ru: ["Восемь витаминов B", "в одной капсуле"] },
    rows: [
      r("Vitaminlar", "B1, B2, B3, B5", "Витамины", "B1, B2, B3, B5"),
      r("Yana", "B6, B7, B9, B12", "И ещё", "B6, B7, B9, B12"),
      r("Qadoqda", "30 kapsula", "В упаковке", "30 капсул"),
    ],
  },
  "swiss-energy-potenton-30": {
    ...c("sand"), h: 1180, x: 56,
    head: { uz: ["Erkaklar", "uchun"], ru: ["Для", "мужчин"] },
    food: [["walnut", 23, 90, 680, 0], ["seeds", 90, 60, 420, 20]],
    photo: { src: bank + "man-breakfast-kitchen.webp", pos: "30% 50%" },
    say: { uz: ["Kuniga 1 kapsula,", "30 kunlik kurs"], ru: ["1 капсула в день,", "курс 30 дней"] },
    rows: [
      r("Kuniga", "1 kapsula", "В день", "1 капсула"),
      r("Kurs", "30 kun", "Курс", "30 дней"),
      r("Qadoqda", "30 kapsula", "В упаковке", "30 капсул"),
      r("Ishlab chiqarilgan", "Shveytsariya", "Производство", "Швейцария"),
    ],
  },
  "swiss-energy-prenatal-forte-60": {
    ...c("coral"), h: 1200, x: 57,
    head: { uz: ["Folat", "+ temir"], ru: ["Фолат", "+ железо"] },
    food: [["avocado", 21, 230, 640, 0, 1], ["strawberry", 24, 60, 560, 0], ["spinach", 92, 60, 520, 0]],
    photo: { src: bank + "pregnant-bed-smile.webp", pos: "72% 50%" },
    say: { uz: ["20 vitamin va mineral", "bitta kapsulada"], ru: ["20 витаминов", "и минералов"] },
  },
  "swiss-energy-nature-collagen": {
    ...c("cream"), h: 1010, x: 58,
    head: { uz: ["100%", "kollagen"], ru: ["100%", "коллаген"] },
    food: [["cup", 26, 90, 700, 0], ["strawberry", 90, 60, 470, 0]],
    photo: { src: bank + "woman-window-sill.webp", pos: "66% 50%" },
    say: { uz: ["Shakarsiz, taʼmsiz —", "istalgan ichimlikka"], ru: ["Без сахара и вкуса —", "в любой напиток"] },
    rows: [
      r("Kollagen peptidlari", "10 g", "Пептиды коллагена", "10 г"),
      r("Shakar", "yoʻq", "Сахар", "нет"),
      r("Porsiyalar", "24 ta", "Порций", "24"),
      r("Qadoqda", "240 g", "В упаковке", "240 г"),
    ],
  },
  "dr-frei-antistress-magniy-20": {
    ...c("rose"), h: 1250, x: 57,
    head: { uz: ["Magniy", "+ B6"], ru: ["Магний", "+ B6"] },
    food: [["avocado", 21, 250, 660, 0, 1], ["almonds", 26, 50, 780, 0], ["seeds", 88, 90, 460, 0]],
    photo: { src: bank + "woman-couch-relax.webp", pos: "68% 50%" },
    say: { uz: ["Magniy, B6 va taurin —", "bir stakan suvda"], ru: ["Магний, B6 и таурин —", "в стакане воды"] },
  },
  "dr-frei-gold-vitamins-20": {
    ...c("butter"), h: 1250, x: 57,
    head: { uz: ["Lyutein", "+ A, C, E"], ru: ["Лютеин", "+ A, C, E"] },
    food: [["orange", 22, 300, 640, -6, 1], ["almonds", 24, 50, 700, 0], ["spinach", 90, 80, 560, 0]],
    photo: { src: bank + "energetic-woman-run.webp", pos: "50% 50%" },
    say: { uz: ["Vitamin va minerallar", "bitta tabletkada"], ru: ["Витамины и минералы", "в одной таблетке"] },
  },
  "dr-frei-kids-multivitamins-20": {
    ...c("butter"), h: 1250, x: 58,
    head: { uz: ["7+ yosh", "+ kalsiy"], ru: ["7+ лет", "+ кальций"] },
    food: [["strawberry", 23, 90, 760, 0], ["orange", 90, 330, 520, 10, 1]],
    photo: { src: bank + "kids-hug-smile.webp", pos: "55% 50%" },
    say: { uz: ["12 vitamin va kalsiy —", "mevali taʼm bilan"], ru: ["12 витаминов и кальций", "с ягодным вкусом"] },
  },
  "dr-frei-multivitamins-biotin-20": {
    ...c("peach"), h: 1250, x: 57,
    head: { uz: ["Vitaminlar", "+ biotin"], ru: ["Витамины", "+ биотин"] },
    food: [["orange", 22, 280, 660, -6, 1], ["eggs", 90, 260, 460, 0, 1], ["strawberry", 25, 60, 540, 0]],
    photo: { src: bank + "woman-cycling.webp", pos: "30% 50%" },
    say: { uz: ["A dan PP gacha —", "bitta tabletkada"], ru: ["От A до PP —", "в одной таблетке"] },
  },
  "aminomorin-forte-30": {
    ...c("sand"), h: 800, x: 56,
    head: { uz: ["Aminokislota", "+ vitaminlar"], ru: ["Аминокислоты", "+ витамины"] },
    food: [["eggs", 82, 560, 480, 0, 1], ["almonds", 27, 50, 760, 0], ["walnut", 84, 60, 480, 0]],
    photo: { src: bank + "family-breakfast.webp", pos: "68% 50%" },
    say: { uz: ["Aminokislotalar", "va vitaminlar"], ru: ["Аминокислоты", "и витамины"] },
    rows: [
      r("Tarkibi", "aminokislota + vitamin", "Состав", "аминокислоты + витамины"),
      r("Shakli", "kapsula", "Форма", "капсулы"),
      r("Qadoqda", "30 kapsula", "В упаковке", "30 капсул"),
    ],
  },
  "peano-balzam-30g": {
    ...c("cream"), h: 1220, x: 60,
    head: { uz: ["Teri uchun", "balzam"], ru: ["Бальзам", "для кожи"] },
    food: [["cotton", 21, 120, 380, -14]],
    photo: { src: bank + "hand-cream-winter.webp", pos: "40% 50%" },
    say: { uz: ["Xushboʻysiz", "va parabensiz"], ru: ["Без отдушки", "и парабенов"] },
    rows: [
      r("Xushboʻy", "yoʻq", "Отдушка", "нет"),
      r("Parabenlar", "yoʻq", "Парабены", "нет"),
      r("Hajmi", "30 g", "Объём", "30 г"),
    ],
    note: "none",
  },
  "delical-abrikos-200ml": delical(
    [["apricot", 25, 90, 860, 0], ["apricot", 92, 380, 480, 10, 1]], "peach",
    ["Abrikos taʼmi,", "laktozasiz"], ["Вкус абрикоса,", "без лактозы"], own + "senior-couple-tea.webp", "66% 50%"),
  "delical-shokolad-200ml": delical(
    [["chocolate", 25, 80, 860, 0], ["chocolate", 92, 400, 460, 20, 1]], "cocoa",
    ["Shokolad taʼmi,", "laktozasiz"], ["Вкус шоколада,", "без лактозы"], own + "senior-couple-kitchen.webp", "46% 60%"),
  "delical-vanil-200ml": delical(
    [["vanilla", 28, 110, 980, 0]], "butter",
    ["Vanil taʼmi,", "laktozasiz"], ["Вкус ванили,", "без лактозы"], bank + "elderly-couple-park.webp", "42% 50%"),
  "swiss-energy-coffee-edel-250g": coffee(100, 250, ["100% arabika,", "yangi qovurilgan"], ["100% арабика,", "свежая обжарка"], { grind: r("Turi", "maydalangan", "Помол", "молотый") }),
  "swiss-energy-coffee-edel-500g": coffee(100, 500, ["100% arabika,", "maydalangan"], ["100% арабика,", "молотый"], {
    grind: r("Turi", "maydalangan", "Помол", "молотый"),
    photo: { src: bank + "couple-sofa-coffee.webp", pos: "62% 50%" },
  }),
  "swiss-energy-coffee-crema-250g": coffee(90, 250, ["Donli qahva:", "arabika + robusta"], ["Кофе в зёрнах:", "арабика + робуста"], { ...c("butter"), head: { uz: ["Donli", "qahva"], ru: ["Кофе", "в зёрнах"] }, grind: r("Turi", "donli", "Вид", "в зёрнах") }),
  "swiss-energy-coffee-crema-500g": coffee(90, 500, ["Donli qahva:", "arabika + robusta"], ["Кофе в зёрнах:", "арабика + робуста"], {
    ...c("butter"), head: { uz: ["Donli", "qahva"], ru: ["Кофе", "в зёрнах"] }, grind: r("Turi", "donli", "Вид", "в зёрнах"), photo: { src: bank + "couple-sofa-coffee.webp", pos: "62% 50%" },
  }),
  "swiss-energy-coffee-mokka-500g": coffee(80, 500, ["80% arabika,", "20% robusta"], ["80% арабика,", "20% робуста"], {
    ...c("cocoa"), head: { uz: ["Mokka", "80% arabika"], ru: ["Мокка", "80% арабика"] },
  }),
  "dr-frei-thermometer-t10": {
    ...c("coral"), h: 1010, x: 52, lie: true,
    head: { uz: ["Simobsiz", "termometr"], ru: ["Термометр", "без ртути"] },
    food: [],
    photo: { src: bank + "family-asian-home.webp", pos: "50% 50%" },
    say: { uz: ["Butun oila uchun", "raqamli termometr"], ru: ["Цифровой термометр", "для всей семьи"] },
    rows: [
      r("Displey", "raqamli, °C", "Дисплей", "цифровой, °C"),
      r("Uchi", "metall", "Наконечник", "металл"),
      r("Simob", "yoʻq", "Ртуть", "нет"),
    ],
    note: "device",
  },
  "dr-frei-thermometer-t30": {
    ...c("butter"), h: 1240, x: 64, rot: 9,
    head: { uz: ["Bolalar", "uchun"], ru: ["Для", "детей"] },
    food: [],
    photo: { src: own + "mother-toddler-window.webp", pos: "56% 50%" },
    say: { uz: ["Egiluvchan uchi,", "simobsiz"], ru: ["Гибкий наконечник,", "без ртути"] },
    rows: [
      r("Uchi", "egiluvchan", "Наконечник", "гибкий"),
      r("Simob", "yoʻq", "Ртуть", "нет"),
      r("Kim uchun", "bolalar", "Для кого", "для детей"),
    ],
    note: "device",
  },
  "dr-frei-tonometr-a20": {
    ...c("cream"), h: 900, x: 52,
    food: [],
    head: { uz: ["Mexanik", "tonometr"], ru: ["Механический", "тонометр"] },
    photo: { src: own + "nurse-blood-pressure.webp", pos: "88% 30%" },
    say: { uz: ["2 yillik kafolat", "bilan"], ru: ["С гарантией", "2 года"] },
    rows: [
      r("Oʻlchov", "0–300 mmHg", "Диапазон", "0–300 мм рт. ст."),
      r("Turi", "mexanik", "Тип", "механический"),
      r("Kafolat", "2 yil", "Гарантия", "2 года"),
    ],
    note: "device",
  },
  "dr-frei-turbo-base-ingalyator": {
    ...c("sky"), h: 1120, x: 56,
    head: { uz: ["Kattalar", "va bolalarga"], ru: ["Взрослым", "и детям"] },
    food: [],
    photo: { src: own + "child-nebulizer.webp", pos: "50% 50%" },
    say: { uz: ["Kompressorli", "nebulayzer"], ru: ["Компрессорный", "небулайзер"] },
    rows: [
      r("Turi", "kompressorli", "Тип", "компрессорный"),
      r("Kim uchun", "kattalar va bolalar", "Для кого", "взрослые и дети"),
      r("Bosim", "0,4 MPa", "Давление", "0,4 МПа"),
    ],
    note: "device",
  },
  "dr-frei-turbo-lex-ingalyator": {
    ...c("butter"), h: 1080, x: 54,
    head: { uz: ["Mashina", "ingalyator"], ru: ["Ингалятор-", "машинка"] },
    food: [],
    photo: { src: bank + "nebulizer-child.webp", pos: "54% 50%" },
    say: { uz: ["Bolaga tanish oʻyinchoq", "shaklida"], ru: ["В форме любимой", "игрушки"] },
    rows: [
      r("Korpus", "mashina shaklida", "Корпус", "в форме машинки"),
      r("Rezervuar", "8 ml", "Резервуар", "8 мл"),
      r("Ishlashi", "tinch", "Работа", "тихая"),
    ],
    note: "device",
  },
  "hiew-cooling-plaster-16": {
    ...c("sky"), h: 1010, x: 50,
    food: [],
    head: { uz: ["Sovutuvchi", "plastir"], ru: ["Охлаждающий", "пластырь"] },
    photo: { src: own + "mother-toddler-park.webp", pos: "40% 50%" },
    say: { uz: ["16 dona —", "uy aptechkasi uchun"], ru: ["16 штук —", "для домашней аптечки"] },
    rows: [
      r("Qadoqda", "16 dona", "В упаковке", "16 шт."),
      r("Sovutish", "8 soatgacha", "Охлаждение", "до 8 часов"),
      r("Ishlab chiqarilgan", "Yaponiya", "Производство", "Япония"),
    ],
    note: "device",
  },
  "picot-trilacta-1-400g": picot(AGE.first, "mother-baby-laugh", "68% 40%", "mother-baby-hands", "56% 50%",
    [yosh("0–6 oy", "0–6 мес."), PALM, g(400), FR], { h: 900 }),
  "picot-trilacta-1-800g": picot(AGE.first, "baby-lying-smile", "72% 40%", "mother-baby-window", "50% 50%",
    [yosh("0–6 oy", "0–6 мес."), PALM, g(800), FR]),
  "picot-trilacta-2-800g": picot(AGE.second, "baby-boy-toys", "50% 40%", "mother-baby-up", "50% 50%",
    [yosh("6–12 oy", "6–12 мес."), r("Davr", "qoʻshimcha ovqat", "Период", "прикорм"), g(800), FR]),
  "picot-croissance-3-800g": picot(AGE.third, "toddler-girl-laugh", "56% 20%", "mother-toddler-window", "56% 50%",
    [yosh("10 oy – 3 yosh", "10 мес. – 3 года"), r("Temir", "bor", "Железо", "есть"), PALM, g(800), FR]),
  "picot-ar-1-400g": picot(AGE.first, "mother-baby-shoulder", "62% 30%", "baby-white-blanket", "60% 40%",
    [yosh("0–6 oy", "0–6 мес."), r("Quyuqlashtirilgan", "karob bilan", "Загуститель", "камедь рожкового дерева"), g(400), FR], { h: 900, say: doctor }),
  "picot-ar-1-800g": picot(AGE.first, "baby-white-blanket", "58% 40%", "mother-baby-shoulder", "62% 50%",
    [yosh("0–6 oy", "0–6 мес."), r("Quyuqlashtirilgan", "karob bilan", "Загуститель", "камедь рожкового дерева"), g(800), FR], { say: doctor }),
  "picot-picogest-1-800g": picot(AGE.first, "mother-baby-hands", "50% 50%", "mother-newborn-arms", "46% 50%",
    [yosh("0–6 oy", "0–6 мес."), r("Kraxmal", "bor", "Крахмал", "есть"), r("DHA (omega-3)", "bor", "DHA (омега-3)", "есть"), g(800), FR], { say: doctor }),
  "picot-picogest-2-800g": picot(AGE.second, "mother-baby-legs", "50% 40%", "baby-crawling-bow", "52% 50%",
    [yosh("6–12 oy", "6–12 мес."), r("Kraxmal", "bor", "Крахмал", "есть"), g(800), FR], { say: doctor }),
  "picot-pepti-junior-caseine-400g": picot(AGE.all, "mother-baby-sofa", "68% 30%", "mother-lifts-baby", "62% 50%",
    [yosh("0–36 oy", "0–36 мес."), r("Oqsil", "kazein gidrolizati", "Белок", "гидролизат казеина"), g(400), FR], { h: 900, say: doctor }),
  "picot-pepti-junior-riz-800g": picot(AGE.all, "mother-toddler-park", "40% 30%", "mother-toddler-sunset", "50% 40%",
    [yosh("0–36 oy", "0–36 мес."), r("Oqsil", "guruch gidrolizati", "Белок", "гидролизат рисового белка"), g(800), FR], { say: doctor }),
};
