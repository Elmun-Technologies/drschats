import type { Locale } from "@/lib/i18n/routing";

/*
  Copy of the 18+ "for couples" page (/couples) and its age gate, uz + ru.
  The page sells Dolphi intimate gels (four, 100 ml) on mood and on the
  black package — no explicit wording or imagery. Claims are only what the
  shop itself does (official import, the parcel, what it keeps out of ads
  and history) and what the pack says; no health promise. Checked by
  adult.test.ts.
*/

type L = Record<Locale, string>;

const COPY = {
  gate: {
    title: { uz: "Sizga 18 yosh toʻlganmi?", ru: "Вам уже есть 18 лет?" },
    text: {
      uz: "Bu boʻlimda faqat voyaga yetganlar uchun mahsulotlar bor. Davom etish orqali 18 yoshdan katta ekaningizni tasdiqlaysiz.",
      ru: "В этом разделе товары только для взрослых. Продолжая, вы подтверждаете, что вам больше 18 лет.",
    },
    yes: { uz: "Ha, 18 yoshdan kattaman", ru: "Да, мне есть 18" },
    no: { uz: "Yoʻq, chiqish", ru: "Нет, выйти" },
    remember: { uz: "Tasdiq brauzeringizda 30 kun saqlanadi.", ru: "Подтверждение хранится в браузере 30 дней." },
  },
  breadcrumb: { uz: "Juftliklar uchun", ru: "Для пар" },
  eyebrow: { uz: "18+ · Faqat kattalar uchun", ru: "18+ · Только для взрослых" },
  /* h1: the search phrase first (small line), then the slogan in three parts — the middle one glows. */
  titleKeyword: { uz: "Dolphi intim gel-lubrikantlari, 100 ml", ru: "Интимные гели-смазки Dolphi, 100 мл" },
  titleLead: { uz: "Yaqinlik —", ru: "Близость" },
  titleAccent: { uz: "qulaylikdan", ru: "начинается" },
  titleTail: { uz: "boshlanadi", ru: "с комфорта" },
  headline: {
    uz: "Toʻrt xil kayfiyat, bitta qoida: hech kim bilmaydi. Qora qadoqda, nomsiz yetkazamiz.",
    ru: "Четыре настроения, одно правило: никто не узнает. Привозим в чёрной упаковке, без названий.",
  },
  priceFrom: { uz: "100 ml · {price}", ru: "100 мл · {price}" },
  ctaShop: { uz: "Gelni tanlash", ru: "Выбрать гель" },
  ticker: [
    { uz: "18+", ru: "18+" },
    { uz: "Qora qadoq", ru: "Чёрная упаковка" },
    { uz: "Yozuvsiz", ru: "Без надписей" },
    { uz: "Rasmiy import", ru: "Официальный импорт" },
    { uz: "Turkiyada ishlab chiqarilgan", ru: "Сделано в Турции" },
    { uz: "100 ml", ru: "100 мл" },
    { uz: "Toshkent boʻylab tez yetkazish", ru: "Быстрая доставка по Ташкенту" },
  ],
  moodTitle: { uz: "Bugun kayfiyat qanday?", ru: "Какое сегодня настроение?" },
  moodAll: { uz: "Hammasi", ru: "Все" },
  factsTitle: { uz: "Nega aynan govita", ru: "Почему govita" },
  ctaPack: { uz: "Qanday yetkaziladi", ru: "Как доставляем" },
  /*
    The four gels of the line. Mood words follow the names printed on the
    pack (Aloe Vera, Ultra Comfort, Sensual Touch, Sweet Pleasure) and nothing more:
    composition and use are on the pack and the product page.
  */
  variants: [
    {
      slug: "dolphi-mint-gel-100",
      tone: "ice",
      short: "Aloe Vera",
      mood: { uz: "Universal", ru: "Универсальный" },
      line: {
        uz: "Aloe vera, propolis, A va E vitaminlari, moychechak hidi — intim gel va tana massaji uchun.",
        ru: "Алоэ вера, прополис, витамины A и E, аромат ромашки — для интима и массажа тела.",
      },
    },
    {
      slug: "dolphi-ultra-comfort-gel-100",
      tone: "blue",
      short: "Ultra Comfort",
      mood: { uz: "Yumshoq", ru: "Мягкий" },
      line: {
        uz: "A va E vitaminlari, aloe vera va gialuron kislotasi — maksimal namlik va tabiiy his.",
        ru: "Витамины A и E, алоэ вера и гиалуроновая кислота — максимум увлажнения и естественные ощущения.",
      },
    },
    {
      slug: "dolphi-sensual-touch-gel-100",
      tone: "amber",
      short: "Sensual Touch",
      mood: { uz: "Isituvchi", ru: "Согревающий" },
      line: {
        uz: "Guarana ekstrakti bilan yengil iliqlik — ehtirosli kayfiyat uchun.",
        ru: "Лёгкое тепло с экстрактом гуараны — для страстного настроения.",
      },
    },
    {
      slug: "dolphi-sweet-pleasure-gel-100",
      tone: "berry",
      short: "Sweet Pleasure",
      mood: { uz: "Qulupnay", ru: "Клубника" },
      line: {
        uz: "Qaymoqli qulupnay hidi va taʼmi — romantik kayfiyat uchun.",
        ru: "Аромат и вкус клубники со сливками — для романтического настроения.",
      },
    },
  ],
  facts: [
    {
      title: { uz: "Rasmiy import", ru: "Официальный импорт" },
      text: { uz: "Oʻzbekistonga qonuniy olib kiriladi, hujjatlari joyida.", ru: "Ввозится в Узбекистан официально, с документами." },
    },
    {
      title: { uz: "Turkiyada ishlab chiqarilgan", ru: "Произведено в Турции" },
      text: { uz: "Turkuaz Sağlık — Dolphi brendining ishlab chiqaruvchisi.", ru: "Turkuaz Sağlık — производитель бренда Dolphi." },
    },
    {
      title: { uz: "Dorixonalarda ham bor", ru: "Есть и в аптеках" },
      text: { uz: "Butun Oʻzbekiston boʻylab dorixonalarda sotiladi. Bizda — uydan chiqmasdan.", ru: "Продаётся в аптеках по всему Узбекистану. У нас — не выходя из дома." },
    },
    {
      title: { uz: "Iz qolmaydi", ru: "Без следов" },
      text: { uz: "Bu yerda koʻrganlaringiz tavsiyalarga va reklamaga tushmaydi.", ru: "Что вы смотрите здесь, не попадает в рекомендации и рекламу." },
    },
  ],
  shopTitle: { uz: "Kayfiyatingizga qarab tanlang", ru: "Выберите под настроение" },
  shopIntro: {
    uz: "Har biri 100 ml. Tarkib va qoʻllash yoʻriqnomasi — mahsulot sahifasida va qadoqda.",
    ru: "Каждый — 100 мл. Состав и инструкция — на странице товара и на упаковке.",
  },
  more: { uz: "Batafsil", ru: "Подробнее" },
  bundleTitle: { uz: "Toʻrttasini ham sinab koʻring", ru: "Попробуйте все четыре" },
  bundleText: {
    uz: "Bitta buyurtma, bitta qora qadoq — jami {total}.",
    ru: "Один заказ, одна чёрная упаковка — всего {total}.",
  },
  bundleAdd: { uz: "Hammasini savatga", ru: "Все в корзину" },
  bundleDone: { uz: "Hammasi savatda", ru: "Все в корзине" },
  shopEmpty: {
    uz: "Assortiment saytga qoʻshilmoqda. Hozir buyurtma berish uchun qoʻngʻiroq qiling yoki Telegramga yozing — xuddi shunday maxfiy qadoqda yetkazamiz.",
    ru: "Ассортимент добавляется на сайт. Чтобы заказать сейчас, позвоните или напишите в Telegram — доставим так же, в анонимной упаковке.",
  },
  call: { uz: "Qoʻngʻiroq qilish", ru: "Позвонить" },
  telegram: { uz: "Telegramga yozish", ru: "Написать в Telegram" },
  packTitle: { uz: "Qop-qora qadoq. Hech qanday yozuvsiz.", ru: "Чёрная упаковка. Никаких надписей." },
  packIntro: {
    uz: "Bunday mahsulotni ochiq qoʻlda yetkazib berish — noqulay. Shuning uchun biz boshqacha qilamiz.",
    ru: "Привозить такой товар в открытую — неловко. Поэтому мы делаем иначе.",
  },
  packTags: [
    { uz: "Yozuvsiz", ru: "Без надписей" },
    { uz: "Shaffof emas", ru: "Непрозрачно" },
    { uz: "Faqat siz ochasiz", ru: "Откроете только вы" },
  ],
  packSteps: [
    {
      title: { uz: "Buyurtma", ru: "Заказ" },
      text: {
        uz: "Savatda 18+ mahsulot boʻlsa, buyurtma oʻzi maxfiy qadoq belgisini oladi — alohida soʻrash shart emas.",
        ru: "Если в корзине товар 18+, заказ сам получает отметку об анонимной упаковке — просить отдельно не нужно.",
      },
    },
    {
      title: { uz: "Qadoqlash", ru: "Упаковка" },
      text: {
        uz: "Qora, shaffof boʻlmagan qadoq. Ustida na mahsulot nomi, na rasm, na toifa.",
        ru: "Чёрная непрозрачная упаковка. На ней ни названия, ни картинки, ни категории.",
      },
    },
    {
      title: { uz: "Yetkazish", ru: "Доставка" },
      text: {
        uz: "Buyurtma haqidagi SMS va Telegram xabarlarida mahsulot nomi yozilmaydi — faqat buyurtma raqami va holati.",
        ru: "В SMS и Telegram о заказе нет названия товара — только номер заказа и статус.",
      },
    },
  ],
  seoTitle: { uz: "Intim gel-lubrikantni qanday tanlash", ru: "Как выбрать интимную гель-смазку" },
  seoText: [
    {
      uz: "Intim gel (lubrikant, moylovchi gel) — yaqinlikda qulaylik uchun shaxsiy gigiyena vositasi. govitaʼda Dolphi brendining toʻrt xil 100 ml geli bor: hammasini Turkiyada Turkuaz Sağlık ishlab chiqaradi, Oʻzbekistonga rasmiy import qilinadi. Narxi — {price}.",
      ru: "Интимный гель (лубрикант, гель-смазка) — средство личной гигиены для комфорта в близости. В govita четыре геля Dolphi по 100 мл: все производит Turkuaz Sağlık в Турции, в Узбекистан они ввозятся официально. Цена — {price}.",
    },
    {
      uz: "Dolphi Ultra Comfort — A va E vitaminlari, aloe vera va gialuron kislotasi bilan, tabiiy his istaganlar uchun. Dolphi Sensual Touch — guarana ekstrakti bilan, ishlab chiqaruvchi maʼlumotiga koʻra yengil iliqlik beradi. Dolphi Sweet Pleasure — qaymoqli qulupnay hidi va taʼmi bilan. Dolphi Aloe Vera — universal gel: aloe vera va propolis ekstraktlari, A va E vitaminlari, moychechak hidi; tana massaji uchun ham.",
      ru: "Dolphi Ultra Comfort — с витаминами A и E, алоэ вера и гиалуроновой кислотой, для естественных ощущений. Dolphi Sensual Touch — с экстрактом гуараны, по данным производителя даёт лёгкое тепло. Dolphi Sweet Pleasure — с ароматом и вкусом клубники со сливками. Dolphi Aloe Vera — универсальный гель: экстракты алоэ вера и прополиса, витамины A и E, аромат ромашки; подходит и для массажа тела.",
    },
    {
      uz: "Buyurtma qora, shaffof boʻlmagan qadoqda keladi: ustida mahsulot nomi yoʻq, SMS va Telegram xabarlarida ham faqat buyurtma raqami. Toshkent boʻylab kuryer, viloyatlarga BTS Express orqali yetkazamiz. Qoʻllashdan oldin qadoqdagi yoʻriqnomani oʻqing.",
      ru: "Заказ приходит в чёрной непрозрачной упаковке: на ней нет названия товара, в SMS и Telegram — только номер заказа. По Ташкенту доставляет курьер, в регионы — BTS Express. Перед применением прочитайте инструкцию на упаковке.",
    },
  ],
  faqTitle: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
  faq: [
    {
      q: { uz: "Qanday qadoqda yetkaziladi?", ru: "В какой упаковке привозят?" },
      a: {
        uz: "Qora, shaffof boʻlmagan qadoqda. Ustida mahsulot nomi va toifasi yozilmaydi.",
        ru: "В чёрной непрозрачной упаковке. На ней нет названия товара и категории.",
      },
    },
    {
      q: { uz: "Qaysi birini tanlay?", ru: "Какой выбрать?" },
      a: {
        uz: "Kayfiyatga qarab: Aloe Vera — universal, massaj uchun ham, Ultra Comfort — yumshoq va namlovchi, Sensual Touch — guarana bilan isituvchi, Sweet Pleasure — qaymoqli qulupnay hidi bilan. Bilmasangiz — toʻrttasini ham oling, hammasi bitta qadoqda keladi.",
        ru: "По настроению: Aloe Vera — универсальный, и для массажа, Ultra Comfort — мягкий и увлажняющий, Sensual Touch — согревающий, с гуараной, Sweet Pleasure — с ароматом клубники со сливками. Не знаете — возьмите все четыре, придут в одной упаковке.",
      },
    },
    {
      q: { uz: "Bu dori vositasimi?", ru: "Это лекарство?" },
      a: {
        uz: "Yoʻq. Bu intim gel — shaxsiy gigiyena vositasi. Tarkib va qoʻllash yoʻriqnomasi qadoqda yozilgan; sezgir teri yoki allergiya boʻlsa, avval yoʻriqnomani oʻqing.",
        ru: "Нет. Это интимный гель — средство личной гигиены. Состав и инструкция указаны на упаковке; при чувствительной коже или аллергии сначала прочитайте инструкцию.",
      },
    },
    {
      q: { uz: "Qaytarib berish mumkinmi?", ru: "Можно ли вернуть?" },
      a: {
        uz: "Qaytarish va almashtirish — oferta (3.10-band) va amaldagi qonunchilik boʻyicha, shaxsiy gigiyena vositalari qoidasida. Savol boʻlsa, operatorga yozing.",
        ru: "Возврат и обмен — по оферте (пункт 3.10) и действующему законодательству, по правилам для средств личной гигиены. Если есть вопрос, напишите оператору.",
      },
    },
    {
      q: { uz: "Bu boʻlimni kim koʻradi?", ru: "Кто видит этот раздел?" },
      a: {
        uz: "Faqat 18 yoshdan kattaligini tasdiqlagan foydalanuvchi. Tasdiq brauzeringizda 30 kun saqlanadi.",
        ru: "Только тот, кто подтвердил, что ему больше 18 лет. Подтверждение хранится в вашем браузере 30 дней.",
      },
    },
  ],
  note: {
    uz: "Shaxsiy gigiyena vositasi, dori emas. Qoʻllashdan oldin qadoqdagi yoʻriqnomani oʻqing. 18 yoshgacha boʻlganlarga sotilmaydi.",
    ru: "Средство личной гигиены, не лекарство. Перед применением прочитайте инструкцию на упаковке. Лицам до 18 лет не продаётся.",
  },
} as const;

type Deep<T> = T extends Record<Locale, string> ? string : T extends readonly (infer U)[] ? Deep<U>[] : { [K in keyof T]: Deep<T[K]> };

function pick<T>(value: T, locale: Locale): Deep<T> {
  if (Array.isArray(value)) return value.map((v) => pick(v, locale)) as Deep<T>;
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    if ("uz" in o && "ru" in o && typeof o.uz === "string") return o[locale] as Deep<T>;
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pick(v, locale)])) as Deep<T>;
  }
  return value as Deep<T>;
}

export type AdultCopy = Deep<typeof COPY>;

export function adultCopy(locale: Locale): AdultCopy {
  return pick(COPY, locale);
}

/** Every string, both languages — for the claims test. */
export function allAdultStrings(): string[] {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(COPY);
  return out;
}

export type { L as AdultText };
