/**
 * Background-removed pack shots for the V3 product card and gallery, keyed by
 * product slug. Source: design/data/products.json (`imageCutout`). They sit on
 * the `tile` ground with object-fit: contain, so a product without one keeps
 * its photo from PRODUCT_PHOTOS.
 */
export const PRODUCT_CUTOUTS: Record<string, string> = {
  "aminomorin-forte-30": "/images/products/c-aminomorin-forte-30-4.png",
  "delical-abrikos-200ml": "/images/products/c-delical-abrikos-200ml-3.png",
  "delical-shokolad-200ml": "/images/products/c-delical-shokolad-200ml-3.png",
  "delical-vanil-200ml": "/images/products/c-delical-vanil-200ml-white.png",
  "dr-frei-antistress-magniy-20": "/images/products/c-dr-frei-antistress-magniy-20-3.png",
  "dr-frei-gold-vitamins-20": "/images/products/c-dr-frei-gold-vitamins-20-2.png",
  "dr-frei-kids-multivitamins-20": "/images/products/c-dr-frei-kids-multivitamins-20-3.png",
  "dr-frei-multivitamins-biotin-20": "/images/products/c-dr-frei-multivitamins-biotin-20-4.png",
  "dr-frei-thermometer-t10": "/images/products/c-dr-frei-thermometer-t10-3.png",
  "dr-frei-thermometer-t30": "/images/products/c-dr-frei-thermometer-t30-hero.png",
  "dr-frei-tonometr-a20": "/images/products/c-dr-frei-tonometr-a20-4.png",
  "dr-frei-turbo-base-ingalyator": "/images/products/c-dr-frei-turbo-base-ingalyator-white.png",
  "dr-frei-turbo-lex-ingalyator": "/images/products/c-dr-frei-turbo-lex-ingalyator-hero.png",
  "hamdard-safi-eks1-200ml": "/images/products/c-hamdard-safi-eks1-200ml-2.png",
  "hiew-cooling-plaster-16": "/images/products/c-hiew-cooling-plaster-16-hero.png",
  "peano-balzam-30g": "/images/products/c-peano-balzam-30g-3.png",
  "swiss-energy-calcivit-30": "/images/products/c-swiss-energy-calcivit-30-hero.png",
  "swiss-energy-coffee-crema-250g": "/images/products/c-swiss-energy-coffee-crema-250g-1.png",
  "swiss-energy-coffee-crema-500g": "/images/products/c-swiss-energy-coffee-crema-500g-hero.png",
  "swiss-energy-coffee-edel-250g": "/images/products/c-swiss-energy-coffee-edel-250g-2.png",
  "swiss-energy-coffee-edel-500g": "/images/products/c-swiss-energy-coffee-edel-500g-hero.png",
  "swiss-energy-coffee-mokka-500g": "/images/products/c-swiss-energy-coffee-mokka-500g-hero.png",
  "swiss-energy-hair-nail-skin-30": "/images/products/c-swiss-energy-hair-nail-skin-30.png",
  "swiss-energy-immunovit-30": "/images/products/c-swiss-energy-immunovit-30-hero.png",
  "swiss-energy-nature-collagen": "/images/products/c-swiss-energy-nature-collagen.png",
  "swiss-energy-neuroforce-30": "/images/products/c-swiss-energy-neuroforce-30-front.png",
  "swiss-energy-potenton-30": "/images/products/c-swiss-energy-potenton-30-hero.png",
  "swiss-energy-prenatal-forte-60": "/images/products/c-swiss-energy-prenatal-forte-60.png",
  "swiss-energy-visiovit-30": "/images/products/c-swiss-energy-visiovit-30-2.png",
  "swiss-energy-vitamin-c-20": "/images/products/c-swiss-energy-vitamin-c-20-2.png",
  "picot-trilacta-1-400g": "/images/products/c-picot-trilacta-1.png",
  "picot-trilacta-1-800g": "/images/products/c-picot-trilacta-1.png",
  "picot-trilacta-2-800g": "/images/products/c-picot-trilacta-2.png",
  "picot-croissance-3-800g": "/images/products/c-picot-croissance-3.png",
  "picot-ar-1-400g": "/images/products/c-picot-ar-1.png",
  "picot-ar-1-800g": "/images/products/c-picot-ar-1.png",
  "picot-picogest-1-800g": "/images/products/c-picot-picogest-1.png",
  "picot-picogest-2-800g": "/images/products/c-picot-picogest-2.png",
  "picot-pepti-junior-caseine-400g": "/images/products/c-picot-pepti-junior-caseine.png",
  "picot-pepti-junior-riz-800g": "/images/products/c-picot-pepti-junior-riz.png",
  "atoxil-gel-20": "/images/products/c-atoxil-gel-20.png",
  "eliminal-gel-20": "/images/products/c-eliminal-gel-20.png",
};

export function productCutout(slug: string): string | undefined {
  return PRODUCT_CUTOUTS[slug];
}

/**
 * The pack shot that stands for a category in the catalogue menus, as in the
 * design's MegaMenuV3 / MenuMobileV3. A category without one shows its icon.
 */
const CATEGORY_CUTOUT_SLUG: Record<string, string> = {
  vitamins: "swiss-energy-neuroforce-30",
  minerals: "dr-frei-antistress-magniy-20",
  immunity: "swiss-energy-immunovit-30",
  beauty: "swiss-energy-hair-nail-skin-30",
  kids: "dr-frei-kids-multivitamins-20",
  effervescent: "swiss-energy-vitamin-c-20",
  "clinical-nutrition": "delical-vanil-200ml",
  skin: "peano-balzam-30g",
  devices: "dr-frei-tonometr-a20",
  collagen: "swiss-energy-nature-collagen",
  coffee: "swiss-energy-coffee-edel-250g",
  "baby-formula": "picot-trilacta-1-800g",
  digestion: "atoxil-gel-20",
};

export function categoryCutout(slug: string): string | undefined {
  const product = CATEGORY_CUTOUT_SLUG[slug];
  return product ? PRODUCT_CUTOUTS[product] : undefined;
}
