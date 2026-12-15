import { searchKey } from "./match-key";

/*
  What a shopper's words mean before they are matched against the catalogue.

  The demand report (/admin/keywords) is full of queries like «витамины для
  женщин», «vitamin bolalar uchun», «магний б6 купить цена». Every word had to
  be found in a product, so «для», «uchun», «купить» or «женщин» — words no
  product carries — turned the most-searched queries into «nothing found».

  - Service words (prepositions, «buy», «price», «Tashkent», «pharmacy») are
    dropped from every query.
  - A Cyrillic letter standing for a vitamin is read as one: «витамин с» is
    vitamin C (not the preposition), «в12» is B12. Alone and without a vitamin
    word, «с» / «в» are prepositions and are dropped.
  - Words that say who the vitamins are for name an audience; the search then
    keeps to products made for (or suitable for) that audience and answers
    with the audience page's own list (lib/search/catalogue.ts).

  Pure: tokens in, tokens out. Keys are `searchKey` output (Latin, no apostrophes).
*/

export type SearchAudience = "pregnancy" | "kids" | "teens" | "seniors" | "men" | "women" | "sport";

/** The goal topic (/goals/<slug>) that answers each audience. */
export const AUDIENCE_TOPIC: Record<SearchAudience, string> = {
  pregnancy: "pregnancy",
  kids: "kids",
  teens: "teens",
  seniors: "seniors",
  men: "men",
  women: "women",
  sport: "sport",
};

/*
  Word starts, in priority order: «для беременных женщин» is pregnancy, not
  women; «детские витамины для мальчиков» is kids.
*/
const AUDIENCE_STEMS: [SearchAudience, string[]][] = [
  ["pregnancy", ["beremen", "kormyash", "homilador", "emizikli", "emizuvchi", "onalar", "onaga", "mam"]],
  ["kids", ["deti", "detey", "detsk", "detyam", "rebenk", "rebyon", "malish", "mladen", "bola", "chaqaloq", "godak", "shkolnik", "maktab"]],
  ["teens", ["podrost", "osmir", "yunosh"]],
  ["seniors", ["pojil", "keksa", "qariya", "pensioner", "nafaqa"]],
  ["men", ["mujch", "mujsk", "erkak"]],
  ["women", ["jensh", "jensk", "devush", "ayol", "xotin", "qizlar"]],
  ["sport", ["sport"]],
];

/** Words that never narrow a catalogue search. */
const STOP = new Set([
  // ru
  "dlya", "i", "v", "vo", "so", "ot", "pri", "na", "po", "iz", "bez", "ili",
  "kupit", "kupite", "kuplyu", "tsena", "tseni", "tsenoy", "stoimost", "nedorogo", "deshevo", "deshevie",
  "luchshie", "luchshiy", "luchshe", "kakie", "kakoy", "kakoe", "otzivi", "otziv",
  "apteka", "apteke", "aptek", "aptekah", "tashkent", "tashkente", "uzbekistan", "uzbekistane",
  "zakazat", "zakaz", "dostavka", "dostavkoy", "internet", "magazin", "onlayn", "online", "original",
  "vzroslih", "vzroslim", "vzroslie", "lyudey", "lyudi",
  // uz
  "uchun", "va", "bilan", "narxi", "narx", "narxlari", "sotib", "olish", "olaman",
  "toshkent", "toshkentda", "ozbekiston", "ozbekistonda", "dorixona", "dorixonada", "dorixonalar",
  "eng", "yaxshi", "qaysi", "qanday", "buyurtma", "yetkazib", "berish", "dokon", "dokoni", "arzon",
  "kattalar", "kattalarga", "yoshlar", "yoshlarga",
]);

/** «Vitamins», «supplement», «complex»: once an audience is named they add nothing. */
const GENERIC = new Set([
  "vitamin", "vitamini", "vitaminov", "vitaminami", "vitaminka", "vitaminki",
  "vitaminlar", "vitaminlari", "vitaminlarni",
  "bad", "badi", "dobavka", "dobavki", "kompleks", "kompleksi", "kompleksni",
  "preparat", "preparati", "sredstvo", "sredstva",
]);

const VITAMIN_WORD = /^(vitamin|витамин)/;

/*
  Cyrillic letters a shopper types for a vitamin name, read before
  transliteration: «с» → C, «в12» → B12. «д», «е», «а», «б», «к» already
  transliterate to the vitamin's own letter.
*/
function vitaminLetters(query: string): string {
  const lower = query.toLowerCase();
  const hasVitamin = lower.split(/\s+/).some((w) => VITAMIN_WORD.test(w));
  return lower
    .replace(/(^|[^\p{L}\d])в(?=\d)/gu, "$1b")
    .replace(/(^|[^\p{L}\d])с(?![\p{L}\d])/gu, (_, before: string) => (hasVitamin ? `${before}c` : before));
}

/** The query's words, as keys, without service words. */
export function queryTokens(query: string): string[] {
  return searchKey(vitaminLetters(query))
    .split(" ")
    .filter((t) => t && !STOP.has(t));
}

function audienceOfToken(token: string): SearchAudience | null {
  for (const [audience, stems] of AUDIENCE_STEMS) if (stems.some((s) => token.startsWith(s))) return audience;
  return null;
}

export interface SearchIntent {
  /** Who the shopper is looking for, when a word says so. */
  audience: SearchAudience | null;
  /** The rest of the query, as keys: what to look for within that audience. */
  rest: string;
}

export function parseSearchIntent(query: string): SearchIntent {
  const tokens = queryTokens(query);
  let audience: SearchAudience | null = null;
  let rank = Infinity;
  const rest: string[] = [];
  for (const token of tokens) {
    const found = audienceOfToken(token);
    if (found) {
      const at = AUDIENCE_STEMS.findIndex(([a]) => a === found);
      if (at < rank) {
        rank = at;
        audience = found;
      }
      continue;
    }
    rest.push(token);
  }
  if (!audience) return { audience: null, rest: tokens.join(" ") };
  return { audience, rest: rest.filter((t) => !GENERIC.has(t)).join(" ") };
}
