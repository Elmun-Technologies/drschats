import type { Locale } from "@/lib/i18n/routing";

const localizedSlugs = new Set([
  "aminomorin-forte-30",
  "delical-abrikos-200ml",
  "delical-shokolad-200ml",
  "delical-vanil-200ml",
  "dr-frei-antistress-magniy-20",
  "dr-frei-gold-vitamins-20",
  "dr-frei-kids-multivitamins-20",
  "dr-frei-multivitamins-biotin-20",
  "dr-frei-thermometer-t10",
  "dr-frei-thermometer-t30",
  "dr-frei-tonometr-a20",
  "dr-frei-turbo-base-ingalyator",
  "dr-frei-turbo-lex-ingalyator",
  "hiew-cooling-plaster-16",
  "peano-balzam-30g",
  "swiss-energy-calcivit-30",
  "swiss-energy-coffee-crema-250g",
  "swiss-energy-coffee-crema-500g",
  "swiss-energy-coffee-edel-250g",
  "swiss-energy-coffee-edel-500g",
  "swiss-energy-coffee-mokka-500g",
  "swiss-energy-hair-nail-skin-30",
  "swiss-energy-immunovit-30",
  "swiss-energy-nature-collagen",
  "swiss-energy-neuroforce-30",
  "swiss-energy-potenton-30",
  "swiss-energy-prenatal-forte-60",
  "swiss-energy-visiovit-30",
  "swiss-energy-vitamin-c-20",
]);

export function govitaPhotos(slug: string, locale: Locale) {
  if (!localizedSlugs.has(slug)) return undefined;
  return [1, 2, 3, 4, 5].map((frame) => `/products/govita/${slug}-${locale}-${frame}.webp`);
}
