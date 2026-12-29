import { TASHKENT_DISTRICTS, type RegionKey } from "./regions";

/*
  Every district and city of regional rank, region by region. The order form
  offers them as a list instead of a free text field: a browser's autofill
  once wrote «Dushanbe» into that field of a paid order, and a
  place BTS does not know would have sent the parcel to the wrong town.
  An order stores the Uzbek name as shown here («Urgut tumani»); Tashkent
  city keeps its own keys (TASHKENT_DISTRICTS).
*/
type Names = [uz: string, ru: string][];

const LIST: Record<Exclude<RegionKey, "tashkentCity">, { cities: Names; districts: Names }> = {
  tashkent: {
    cities: [["Nurafshon", "Нурафшан"], ["Angren", "Ангрен"], ["Bekobod", "Бекабад"], ["Chirchiq", "Чирчик"], ["Ohangaron", "Ахангаран"], ["Olmaliq", "Алмалык"], ["Yangiyoʻl", "Янгиюль"]],
    districts: [["Bekobod", "Бекабадский"], ["Boʻka", "Букинский"], ["Boʻstonliq", "Бостанлыкский"], ["Chinoz", "Чиназский"], ["Ohangaron", "Ахангаранский"], ["Oqqoʻrgʻon", "Аккурганский"], ["Oʻrta Chirchiq", "Уртачирчикский"], ["Parkent", "Паркентский"], ["Piskent", "Пскентский"], ["Qibray", "Кибрайский"], ["Quyi Chirchiq", "Куйичирчикский"], ["Toshkent", "Ташкентский"], ["Yangiyoʻl", "Янгиюльский"], ["Yuqori Chirchiq", "Юкоричирчикский"], ["Zangiota", "Зангиатинский"]],
  },
  samarkand: {
    cities: [["Samarqand", "Самарканд"], ["Kattaqoʻrgʻon", "Каттакурган"]],
    districts: [["Bulungʻur", "Булунгурский"], ["Ishtixon", "Иштыханский"], ["Jomboy", "Джамбайский"], ["Kattaqoʻrgʻon", "Каттакурганский"], ["Narpay", "Нарпайский"], ["Nurobod", "Нурабадский"], ["Oqdaryo", "Акдарьинский"], ["Pastdargʻom", "Пастдаргомский"], ["Paxtachi", "Пахтачийский"], ["Payariq", "Пайарыкский"], ["Qoʻshrabot", "Кошрабадский"], ["Samarqand", "Самаркандский"], ["Toyloq", "Тайлакский"], ["Urgut", "Ургутский"]],
  },
  fergana: {
    cities: [["Fargʻona", "Фергана"], ["Margʻilon", "Маргилан"], ["Qoʻqon", "Коканд"], ["Quvasoy", "Кувасай"]],
    districts: [["Bagʻdod", "Багдадский"], ["Beshariq", "Бешарыкский"], ["Buvayda", "Бувайдинский"], ["Dangʻara", "Дангаринский"], ["Fargʻona", "Ферганский"], ["Furqat", "Фуркатский"], ["Oltiariq", "Алтыарыкский"], ["Oʻzbekiston", "Узбекистанский"], ["Qoʻshtepa", "Куштепинский"], ["Quva", "Кувинский"], ["Rishton", "Риштанский"], ["Soʻx", "Сохский"], ["Toshloq", "Ташлакский"], ["Uchkoʻprik", "Учкуприкский"], ["Yozyovon", "Язъяванский"]],
  },
  andijan: {
    cities: [["Andijon", "Андижан"], ["Xonobod", "Ханабад"]],
    districts: [["Andijon", "Андижанский"], ["Asaka", "Асакинский"], ["Baliqchi", "Балыкчинский"], ["Boʻston", "Бостонский"], ["Buloqboshi", "Булакбашинский"], ["Izboskan", "Избасканский"], ["Jalaquduq", "Джалакудукский"], ["Marhamat", "Мархаматский"], ["Oltinkoʻl", "Алтынкульский"], ["Paxtaobod", "Пахтаабадский"], ["Qoʻrgʻontepa", "Кургантепинский"], ["Shahrixon", "Шахриханский"], ["Ulugʻnor", "Улугнорский"], ["Xoʻjaobod", "Ходжаабадский"]],
  },
  namangan: {
    cities: [["Namangan", "Наманган"]],
    districts: [["Chortoq", "Чартакский"], ["Chust", "Чустский"], ["Davlatobod", "Давлатабадский"], ["Kosonsoy", "Касансайский"], ["Mingbuloq", "Мингбулакский"], ["Namangan", "Наманганский"], ["Norin", "Нарынский"], ["Pop", "Папский"], ["Toʻraqoʻrgʻon", "Туракурганский"], ["Uchqoʻrgʻon", "Учкурганский"], ["Uychi", "Уйчинский"], ["Yangi Namangan", "Янги-Наманганский"], ["Yangiqoʻrgʻon", "Янгикурганский"]],
  },
  bukhara: {
    cities: [["Buxoro", "Бухара"], ["Kogon", "Каган"]],
    districts: [["Buxoro", "Бухарский"], ["Gʻijduvon", "Гиждуванский"], ["Jondor", "Жондорский"], ["Kogon", "Каганский"], ["Olot", "Алатский"], ["Peshku", "Пешкунский"], ["Qorakoʻl", "Каракульский"], ["Qorovulbozor", "Караулбазарский"], ["Romitan", "Ромитанский"], ["Shofirkon", "Шафирканский"], ["Vobkent", "Вабкентский"]],
  },
  khorezm: {
    cities: [["Urganch", "Ургенч"], ["Xiva", "Хива"]],
    districts: [["Bogʻot", "Багатский"], ["Gurlan", "Гурленский"], ["Hazorasp", "Хазараспский"], ["Qoʻshkoʻpir", "Кошкупырский"], ["Shovot", "Шаватский"], ["Tuproqqalʼa", "Тупраккалинский"], ["Urganch", "Ургенчский"], ["Xiva", "Хивинский"], ["Xonqa", "Ханкинский"], ["Yangiariq", "Янгиарыкский"], ["Yangibozor", "Янгибазарский"]],
  },
  kashkadarya: {
    cities: [["Qarshi", "Карши"], ["Shahrisabz", "Шахрисабз"]],
    districts: [["Chiroqchi", "Чиракчинский"], ["Dehqonobod", "Дехканабадский"], ["Gʻuzor", "Гузарский"], ["Kasbi", "Касбийский"], ["Kitob", "Китабский"], ["Koson", "Касанский"], ["Koʻkdala", "Кукдалинский"], ["Mirishkor", "Миришкорский"], ["Muborak", "Мубарекский"], ["Nishon", "Нишанский"], ["Qamashi", "Камашинский"], ["Qarshi", "Каршинский"], ["Shahrisabz", "Шахрисабзский"], ["Yakkabogʻ", "Яккабагский"]],
  },
  surkhandarya: {
    cities: [["Termiz", "Термез"]],
    districts: [["Angor", "Ангорский"], ["Bandixon", "Бандиханский"], ["Boysun", "Байсунский"], ["Denov", "Денауский"], ["Jarqoʻrgʻon", "Джаркурганский"], ["Muzrabot", "Музрабадский"], ["Oltinsoy", "Алтынсайский"], ["Qiziriq", "Кизирикский"], ["Qumqoʻrgʻon", "Кумкурганский"], ["Sariosiyo", "Сариасийский"], ["Sherobod", "Шерабадский"], ["Shoʻrchi", "Шурчинский"], ["Termiz", "Термезский"], ["Uzun", "Узунский"]],
  },
  syrdarya: {
    cities: [["Guliston", "Гулистан"], ["Shirin", "Ширин"], ["Yangiyer", "Янгиер"]],
    districts: [["Boyovut", "Баяутский"], ["Guliston", "Гулистанский"], ["Mirzaobod", "Мирзаабадский"], ["Oqoltin", "Акалтынский"], ["Sardoba", "Сардобский"], ["Sayxunobod", "Сайхунабадский"], ["Sirdaryo", "Сырдарьинский"], ["Xovos", "Хавастский"]],
  },
  jizzakh: {
    cities: [["Jizzax", "Джизак"]],
    districts: [["Arnasoy", "Арнасайский"], ["Baxmal", "Бахмальский"], ["Doʻstlik", "Дустликский"], ["Forish", "Фаришский"], ["Gʻallaorol", "Галляаральский"], ["Mirzachoʻl", "Мирзачульский"], ["Paxtakor", "Пахтакорский"], ["Sharof Rashidov", "Шараф-Рашидовский"], ["Yangiobod", "Янгиабадский"], ["Zafarobod", "Зафарабадский"], ["Zarbdor", "Зарбдарский"], ["Zomin", "Зааминский"]],
  },
  navoi: {
    cities: [["Navoiy", "Навои"], ["Zarafshon", "Зарафшан"], ["Gʻozgʻon", "Газган"]],
    districts: [["Karmana", "Карманинский"], ["Konimex", "Канимехский"], ["Navbahor", "Навбахорский"], ["Nurota", "Нуратинский"], ["Qiziltepa", "Кызылтепинский"], ["Tomdi", "Тамдынский"], ["Uchquduq", "Учкудукский"], ["Xatirchi", "Хатырчинский"]],
  },
  karakalpakstan: {
    cities: [["Nukus", "Нукус"]],
    districts: [["Amudaryo", "Амударьинский"], ["Beruniy", "Берунийский"], ["Boʻzatov", "Бозатауский"], ["Chimboy", "Чимбайский"], ["Ellikqalʼa", "Элликкалинский"], ["Kegeyli", "Кегейлийский"], ["Moʻynoq", "Муйнакский"], ["Nukus", "Нукусский"], ["Qanlikoʻl", "Канлыкульский"], ["Qoʻngʻirot", "Кунградский"], ["Qoraoʻzak", "Караузякский"], ["Shumanay", "Шуманайский"], ["Taxiatosh", "Тахиаташский"], ["Taxtakoʻpir", "Тахтакупырский"], ["Toʻrtkoʻl", "Турткульский"], ["Xoʻjayli", "Ходжейлийский"]],
  },
};

export interface DistrictOption {
  /** What the order stores. */
  value: string;
  uz: string;
  ru: string;
}

/** The choices for a region, cities first; empty for an unknown region. */
export function districtsOf(region: string | null | undefined): DistrictOption[] {
  if (region === "tashkentCity") return TASHKENT_DISTRICTS.map((d) => ({ value: d.key, uz: d.uz, ru: d.ru }));
  const list = region && region in LIST ? LIST[region as keyof typeof LIST] : null;
  if (!list) return [];
  return [
    ...list.cities.map(([uz, ru]) => ({ value: `${uz} shahri`, uz: `${uz} shahri`, ru: `г. ${ru}` })),
    ...list.districts.map(([uz, ru]) => ({ value: `${uz} tumani`, uz: `${uz} tumani`, ru: `${ru} район` })),
  ];
}

/** Lowercase, without apostrophes and the "district/city" words, for comparing place names. */
export function placeKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[ʻʼ'‘’`´ʹ]/g, "")
    .replace(/р-н\.?/g, " район ")
    .replace(/[^a-zа-яёўқғҳ0-9]+/gi, " ")
    .replace(/(^| )(tumani|tuman|shahri|shahar|sh|t|район|туман|тумани|г|город|шаҳри|district|city)(?= |$)/g, " ")
    .replace(/\s+/g, "")
    .trim();
}

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y", к: "k", қ: "q", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ў: "o", ф: "f", х: "x", ҳ: "h", ц: "s", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "", э: "e", ю: "yu", я: "ya",
};

/** One key for both spellings of a place: «Yakkasaroy tumani» and «Яккасарайский район». */
export function scriptKey(name: string): string {
  return [...placeKey(name)].map((ch) => CYRILLIC[ch] ?? ch).join("").replace(/skiy$/, "").replace(/o/g, "a").replace(/h/g, "x").replace(/q/g, "k");
}

/** Whether a name says it is a city or a district; null for a bare name. */
export function placeKind(name: string): "city" | "district" | null {
  const n = name.toLowerCase();
  if (/(^|[\s,])(shahri|shahar|sh\.|г\.|город|шаҳри|city)(?=[\s,]|$)/.test(n)) return "city";
  if (/(^|[\s,])(tumani|tuman|район|р-н\.?|туман|тумани|district)(?=[\s,]|$)/.test(n)) return "district";
  return null;
}

/**
 * The item whose name means the same place, whatever the script or the
 * apostrophe; null when nothing or no single thing does. «Samarqand» alone
 * is the city; «Samarqand tumani» is the district around it.
 */
export function findPlace<T>(name: string, items: T[], namesOf: (item: T) => string[]): T | null {
  const key = scriptKey(name);
  if (key.length < 3) return null;
  const same = items.filter((item) => namesOf(item).some((n) => scriptKey(n) === key));
  if (same.length <= 1) return same[0] ?? null;
  const kind = placeKind(name) ?? "city";
  const ofKind = same.filter((item) => placeKind(namesOf(item)[0]) === kind);
  return ofKind.length === 1 ? ofKind[0] : null;
}

/** The stored value for a place named in any spelling, or null when the region has no such district. */
export function matchDistrict(region: string | null | undefined, name: string | null | undefined): string | null {
  if (!name) return null;
  const options = districtsOf(region);
  return options.find((o) => o.value === name)?.value ?? findPlace(name, options, (o) => [o.uz, o.ru, o.value])?.value ?? null;
}
