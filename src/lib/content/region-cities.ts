import type { RegionKey } from "@/lib/checkout/regions";

/*
  The towns people name when they search "… в Бухаре" / "… Samarqandda": each
  region's centre first, then its larger towns. Shown on /delivery and the
  Picot landing so a regional shopper sees their own town on the page — the
  delivery itself is the same everywhere outside Tashkent (BTS, one window,
  one price), which is why there is one list and not a page per region.
*/
export const REGION_CITIES: Record<RegionKey, { uz: string[]; ru: string[] }> = {
  tashkentCity: { uz: ["Toshkent"], ru: ["Ташкент"] },
  tashkent: { uz: ["Nurafshon", "Chirchiq", "Olmaliq", "Angren", "Bekobod"], ru: ["Нурафшан", "Чирчик", "Алмалык", "Ангрен", "Бекабад"] },
  samarkand: { uz: ["Samarqand", "Kattaqoʻrgʻon", "Urgut"], ru: ["Самарканд", "Каттакурган", "Ургут"] },
  fergana: { uz: ["Fargʻona", "Qoʻqon", "Margʻilon", "Quvasoy"], ru: ["Фергана", "Коканд", "Маргилан", "Кувасай"] },
  andijan: { uz: ["Andijon", "Asaka", "Xonobod"], ru: ["Андижан", "Асака", "Ханабад"] },
  namangan: { uz: ["Namangan", "Chust", "Kosonsoy"], ru: ["Наманган", "Чуст", "Касансай"] },
  bukhara: { uz: ["Buxoro", "Kogon", "Gʻijduvon"], ru: ["Бухара", "Каган", "Гиждуван"] },
  khorezm: { uz: ["Urganch", "Xiva"], ru: ["Ургенч", "Хива"] },
  kashkadarya: { uz: ["Qarshi", "Shahrisabz", "Gʻuzor"], ru: ["Карши", "Шахрисабз", "Гузар"] },
  surkhandarya: { uz: ["Termiz", "Denov", "Sherobod"], ru: ["Термез", "Денау", "Шерабад"] },
  syrdarya: { uz: ["Guliston", "Yangiyer", "Shirin"], ru: ["Гулистан", "Янгиер", "Ширин"] },
  jizzakh: { uz: ["Jizzax", "Gʻallaorol"], ru: ["Джизак", "Галляарал"] },
  navoi: { uz: ["Navoiy", "Zarafshon", "Uchquduq"], ru: ["Навои", "Зарафшан", "Учкудук"] },
  karakalpakstan: { uz: ["Nukus", "Xoʻjayli", "Toʻrtkoʻl"], ru: ["Нукус", "Ходжейли", "Турткуль"] },
};
