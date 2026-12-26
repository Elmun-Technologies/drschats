import { DOLPHI_SLUGS } from "@/lib/catalog/adult";
import type { Locale } from "@/lib/i18n/routing";

// Rendered by `scripts/cards/render.mjs`; `localized-photos.test.ts` keeps this list and the files in step.
export const CARD_SLUGS = [
  "aminomorin-forte-30",
  "atoxil-gel-20",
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
  "eliminal-gel-20",
  "hiew-cooling-plaster-16",
  "peano-balzam-30g",
  "picot-ar-1-400g",
  "picot-ar-1-800g",
  "picot-croissance-3-800g",
  "picot-pepti-junior-caseine-400g",
  "picot-pepti-junior-riz-800g",
  "picot-picogest-1-800g",
  "picot-picogest-2-800g",
  "picot-trilacta-1-400g",
  "picot-trilacta-1-800g",
  "picot-trilacta-2-800g",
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
] as const;

const cards = new Set<string>(CARD_SLUGS);
const dolphi = new Set<string>(DOLPHI_SLUGS);

export function localizedGallery(slug: string, locale: Locale, images: string[] | undefined, defaults: string[]) {
  const folder = cards.has(slug) ? "cards-2" : dolphi.has(slug) ? "dolphi" : null;
  if (!folder) return undefined;

  // Dolphi galleries were seeded by SQL, separate from the built-in photo table.
  if (images?.length) {
    const seeded = folder === "dolphi"
      ? images.every((url, i) => url === `/products/${slug}-${i + 1}.webp`)
      : images.length === defaults.length && images.every((url, i) => url === defaults[i]);
    if (!seeded) return undefined;
  }
  const frames = folder === "cards-2" ? [1, 2, 3] : [1, 2, 3, 4, 5];
  return frames.map((frame) => `/products/${folder}/${slug}-${locale}-${frame}.webp`);
}
