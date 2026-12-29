import { fold } from "@/lib/search/fold";

/*
  What a customer's free text to the bot is about. Two questions only: is it
  «where is my order», which the site can answer from the order itself, and is
  it just «rahmat», which needs nobody. Everything else goes to a person.
  Pure; people write in both Uzbek scripts, in Russian and by ear, so the
  lists hold stems as typed, not dictionary forms.
*/

const ASKS = [
  "qachon", "qachan", "qacon", "качон", "қачон", "когда",
  "qayer", "qatta", "qayoq", "qani", "каерда", "қаер", "қани", "где",
  "necha kun", "necha soat", "nechada", "qancha vaqt", "qancha kun", "сколько ждать", "сколько дней", "сколько ещё", "сколько еще", "во сколько",
  "holat", "status", "статус", "ҳолат", "nega", "nima bo", "nma bo", "что с", "почему", "до сих пор", "hali", "ҳали", "отследить", "трек",
  "kelmad", "kemad", "kelmay", "келмад", "не приш", "не получ", "не достав", "yetib bormad", "yetib kelmad",
  "yuborildimi", "yubordilami", "yubordingiz", "chiqdimi", "keldimi", "отправили", "отправлен",
];

const DELIVERY = [
  "yubor", "yuvor", "юбор", "chiqar", "chiqaz", "chiqadi", "chiqdi", "чиқар", "чикар", "yetkaz", "yetqaz", "yetib", "етказ", "етиб",
  "keladi", "kelad", "keldi", "kelmad", "kemad", "kelmay", "келади", "келмад", "olib kel", "obkel", "opkel", "olib bor", "jo'nat", "jonat", "жўнат", "жунат",
  "kuryer", "kurer", "курьер", "buyurtma", "буюртма", "zakaz", "заказ", "posilka", "посылк", "dostavka", "достав", "привез", "придет", "придёт", "приед", "отправ", "не приш", "не получ", "pochta", "почта", "bts",
];

/** «Qachon ichish kerak», «omborga qachon keladi»: the same words, but not about an order on its way. */
const NOT_ORDER = /(^| )(ich(ish|ay|s|il|ad|am|ib)|ичиш|пить|принимать|пью)|ombor|sotuvga|в наличи|в продаж|поступ/;

const flat = (text: string) => fold(text).replace(/\s+/g, " ").trim();

export function isOrderQuestion(text: string): boolean {
  const s = flat(text);
  if (/gv-?\d{3,}/.test(s)) return true;
  if (NOT_ORDER.test(s)) return false;
  return ASKS.some((w) => s.includes(w)) && DELIVERY.some((w) => s.includes(w));
}

const CLOSING = new Set([
  "rahmat", "raxmat", "rahmad", "tashakkur", "katta", "kotta", "ok", "okey", "okay", "xop", "xo'p", "hop", "ho'p", "mayli", "tushundim", "tushunarli", "yaxshi", "sizga", "aka", "opa",
  "рахмат", "раҳмат", "катта", "хоп", "хўп", "майли", "спасибо", "большое", "вам", "ок", "окей", "хорошо", "ладно", "понял", "поняла", "понятно", "благодарю",
]);

/** A bare «rahmat» / «спасибо» / 👍 — nothing to answer. */
export function isClosing(text: string): boolean {
  const words = flat(text).replace(/[^\p{L}' ]/gu, " ").split(" ").filter(Boolean);
  if (words.length === 0) return /^[\s👍🙏❤️😊🤝]+$/u.test(text);
  return words.length <= 4 && words.every((w) => CLOSING.has(w));
}
