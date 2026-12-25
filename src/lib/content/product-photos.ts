/**
 * Real product photography, keyed by product slug.
 *
 * Index 0 is always a white-background pack shot for catalogue cards.
 * Lifestyle / banner frames follow.
 * Consumed by src/lib/brand.ts (BRAND.productImageOverrides).
 */
export const PRODUCT_PHOTOS: Record<string, string[]> = {
  // Box front on white first; the foil close-up comes last.
  "aminomorin-forte-30": ["/products/aminomorin-forte-30-4.webp", "/products/aminomorin-forte-30-2.webp", "/products/aminomorin-forte-30-1.webp", "/products/aminomorin-forte-30-3.webp"],
  "delical-abrikos-200ml": ["/products/delical-abrikos-200ml-3.webp", "/products/delical-abrikos-200ml-g1.webp", "/products/delical-abrikos-200ml-4.webp", "/products/delical-abrikos-200ml-1.webp", "/products/delical-abrikos-200ml-2.webp"],
  "delical-shokolad-200ml": ["/products/delical-shokolad-200ml-3.webp", "/products/delical-shokolad-200ml-g1.webp", "/products/delical-shokolad-200ml-4.webp", "/products/delical-shokolad-200ml-1.webp", "/products/delical-shokolad-200ml-2.webp"],
  // Lead shot: the manufacturer's current (2026) bottle, delical.fr.
  "delical-vanil-200ml": ["/products/delical-vanil-200ml-white.jpg", "/products/delical-vanil-200ml-g1.webp", "/products/delical-vanil-200ml-1.webp", "/products/delical-vanil-200ml-2.webp", "/products/delical-vanil-200ml-3.webp", "/products/delical-vanil-200ml-4.webp"],
  "dr-frei-antistress-magniy-20": ["/products/dr-frei-antistress-magniy-20-3.webp", "/products/dr-frei-antistress-magniy-20-g1.webp", "/products/dr-frei-antistress-magniy-20-g2.webp", "/products/dr-frei-antistress-magniy-20-g3.webp", "/products/dr-frei-antistress-magniy-20-4.webp", "/products/dr-frei-antistress-magniy-20-1.webp", "/products/dr-frei-antistress-magniy-20-2.webp"],
  "dr-frei-gold-vitamins-20": ["/products/dr-frei-gold-vitamins-20-2.webp", "/products/dr-frei-gold-vitamins-20-3.webp", "/products/dr-frei-gold-vitamins-20-4.webp", "/products/dr-frei-gold-vitamins-20-1.webp"],
  "dr-frei-kids-multivitamins-20": ["/products/dr-frei-kids-multivitamins-20-3.webp", "/products/dr-frei-kids-multivitamins-20-g1.webp", "/products/dr-frei-kids-multivitamins-20-g2.webp", "/products/dr-frei-kids-multivitamins-20-g3.webp", "/products/dr-frei-kids-multivitamins-20-2.webp", "/products/dr-frei-kids-multivitamins-20-1.webp", "/products/dr-frei-kids-multivitamins-20-4.webp"],
  "dr-frei-multivitamins-biotin-20": ["/products/dr-frei-multivitamins-biotin-20-4.webp", "/products/dr-frei-multivitamins-biotin-20-g1.webp", "/products/dr-frei-multivitamins-biotin-20-g2.webp", "/products/dr-frei-multivitamins-biotin-20-g3.webp", "/products/dr-frei-multivitamins-biotin-20-2.webp", "/products/dr-frei-multivitamins-biotin-20-3.webp", "/products/dr-frei-multivitamins-biotin-20-1.webp"],
  "dr-frei-thermometer-t10": ["/products/dr-frei-thermometer-t10-4.webp", "/products/dr-frei-thermometer-t10-g1.webp", "/products/dr-frei-thermometer-t10-g2.webp", "/products/dr-frei-thermometer-t10-2.webp", "/products/dr-frei-thermometer-t10-3.webp", "/products/dr-frei-thermometer-t10-1.jpg"],
  "dr-frei-thermometer-t30": ["/products/dr-frei-thermometer-t30-hero.webp", "/products/dr-frei-thermometer-t30-g1.webp", "/products/dr-frei-thermometer-t30-g2.webp", "/products/dr-frei-thermometer-t30-4.webp", "/products/dr-frei-thermometer-t30-3.webp", "/products/dr-frei-thermometer-t30-2.webp", "/products/dr-frei-thermometer-t30-1.webp"],
  "dr-frei-tonometr-a20": ["/products/dr-frei-tonometr-a20-4.webp", "/products/dr-frei-tonometr-a20-g1.webp", "/products/dr-frei-tonometr-a20-g2.webp", "/products/dr-frei-tonometr-a20-g3.webp", "/products/dr-frei-tonometr-a20-3.webp", "/products/dr-frei-tonometr-a20-1.webp", "/products/dr-frei-tonometr-a20-2.webp"],
  // Lead shot: the manufacturer's pack shot (dr-frei.com); the mask/photo
  // frames follow.
  "dr-frei-turbo-base-ingalyator": ["/products/dr-frei-turbo-base-ingalyator-white.jpg", "/products/dr-frei-turbo-base-ingalyator-g1.webp", "/products/dr-frei-turbo-base-ingalyator-g2.webp", "/products/dr-frei-turbo-base-ingalyator-3.webp", "/products/dr-frei-turbo-base-ingalyator-4.webp", "/products/dr-frei-turbo-base-ingalyator-2.webp", "/products/dr-frei-turbo-base-ingalyator-1.webp"],
  "dr-frei-turbo-lex-ingalyator": ["/products/dr-frei-turbo-lex-ingalyator-hero.webp", "/products/dr-frei-turbo-lex-ingalyator-g1.webp", "/products/dr-frei-turbo-lex-ingalyator-3.webp", "/products/dr-frei-turbo-lex-ingalyator-4.webp", "/products/dr-frei-turbo-lex-ingalyator-2.webp", "/products/dr-frei-turbo-lex-ingalyator-1.webp"],
  "hamdard-safi-eks1-200ml": ["/products/hamdard-safi-eks1-200ml-2.webp", "/products/hamdard-safi-eks1-200ml-3.webp", "/products/hamdard-safi-eks1-200ml-1.webp", "/products/hamdard-safi-eks1-200ml-4.webp"],
  "hiew-cooling-plaster-16": ["/products/hiew-cooling-plaster-16-hero.webp", "/products/hiew-cooling-plaster-16-4.webp", "/products/hiew-cooling-plaster-16-3.webp", "/products/hiew-cooling-plaster-16-1.webp", "/products/hiew-cooling-plaster-16-2.webp"],
  "peano-balzam-30g": ["/products/peano-balzam-30g-3.webp", "/products/peano-balzam-30g-1.webp", "/products/peano-balzam-30g-2.webp", "/products/peano-balzam-30g-4.webp"],
  "swiss-energy-calcivit-30": ["/products/swiss-energy-calcivit-30-hero.webp", "/products/swiss-energy-calcivit-30-g1.webp", "/products/swiss-energy-calcivit-30-4.webp", "/products/swiss-energy-calcivit-30-2.webp", "/products/swiss-energy-calcivit-30-3.webp", "/products/swiss-energy-calcivit-30-1.webp"],
  // Bag front on white first; the back and the lifestyle frames follow.
  "swiss-energy-coffee-crema-250g": ["/products/swiss-energy-coffee-crema-250g-1.webp", "/products/swiss-energy-coffee-crema-250g-3.webp", "/products/swiss-energy-coffee-crema-250g-2.webp", "/products/swiss-energy-coffee-crema-250g-4.webp"],
  "swiss-energy-coffee-crema-500g": ["/products/swiss-energy-coffee-crema-500g-hero.webp", "/products/swiss-energy-coffee-crema-500g-4.webp", "/products/swiss-energy-coffee-crema-500g-2.webp", "/products/swiss-energy-coffee-crema-500g-1.webp", "/products/swiss-energy-coffee-crema-500g-3.webp"],
  "swiss-energy-coffee-edel-250g": ["/products/swiss-energy-coffee-edel-250g-2.webp", "/products/swiss-energy-coffee-edel-250g-1.webp", "/products/swiss-energy-coffee-edel-250g-3.webp", "/products/swiss-energy-coffee-edel-250g-4.webp"],
  "swiss-energy-coffee-edel-500g": ["/products/swiss-energy-coffee-edel-500g-hero.webp", "/products/swiss-energy-coffee-edel-500g-4.webp", "/products/swiss-energy-coffee-edel-500g-2.webp", "/products/swiss-energy-coffee-edel-500g-1.webp", "/products/swiss-energy-coffee-edel-500g-3.webp"],
  "swiss-energy-coffee-mokka-500g": ["/products/swiss-energy-coffee-mokka-500g-hero.webp", "/products/swiss-energy-coffee-mokka-500g-4.webp", "/products/swiss-energy-coffee-mokka-500g-2.webp", "/products/swiss-energy-coffee-mokka-500g-1.webp", "/products/swiss-energy-coffee-mokka-500g-3.webp"],
  // Jar and box: the manufacturer's pack shots (swissenergy-vitamins.com).
  "swiss-energy-hair-nail-skin-30": ["/products/swiss-energy-hair-nail-skin-30.jpg", "/products/swiss-energy-hair-nail-skin-30-g1.webp", "/products/swiss-energy-hair-nail-skin-30-g2.webp", "/products/swiss-energy-hair-nail-skin-30-g3.webp", "/products/swiss-energy-hair-nail-skin-30-box.webp"],
  "swiss-energy-immunovit-30": ["/products/swiss-energy-immunovit-30-hero.webp", "/products/swiss-energy-immunovit-30-g1.webp", "/products/swiss-energy-immunovit-30-4.webp", "/products/swiss-energy-immunovit-30-3.webp", "/products/swiss-energy-immunovit-30-1.webp", "/products/swiss-energy-immunovit-30-2.webp"],
  "swiss-energy-nature-collagen": ["/products/swiss-energy-nature-collagen.webp", "/products/swiss-energy-nature-collagen-g1.webp", "/products/swiss-energy-nature-collagen-g2.webp", "/products/swiss-energy-nature-collagen-g3.webp"],
  // Lead shot: the manufacturer's jar front (swissenergy-vitamins.com); our
  // own frames follow.
  "swiss-energy-neuroforce-30": ["/products/swiss-energy-neuroforce-30-front.jpg", "/products/swiss-energy-neuroforce-30-4.webp", "/products/swiss-energy-neuroforce-30-3.webp", "/products/swiss-energy-neuroforce-30-2.webp", "/products/swiss-energy-neuroforce-30-1.webp"],
  "swiss-energy-potenton-30": ["/products/swiss-energy-potenton-30-hero.webp", "/products/swiss-energy-potenton-30-g1.webp", "/products/swiss-energy-potenton-30-4.webp", "/products/swiss-energy-potenton-30-3.webp", "/products/swiss-energy-potenton-30-2.webp", "/products/swiss-energy-potenton-30-1.webp"],
  "swiss-energy-prenatal-forte-60": ["/products/swiss-energy-prenatal-forte-60.webp", "/products/swiss-energy-prenatal-forte-60-g1.webp", "/products/swiss-energy-prenatal-forte-60-g2.webp"],
  "swiss-energy-visiovit-30": ["/products/swiss-energy-visiovit-30-2.jpg", "/products/swiss-energy-visiovit-30-g1.webp", "/products/swiss-energy-visiovit-30-3.jpg", "/products/swiss-energy-visiovit-30-1.jpg", "/products/swiss-energy-visiovit-30-4.webp"],
  // Tube front on white first; the label text shots follow.
  "swiss-energy-vitamin-c-20": ["/products/swiss-energy-vitamin-c-20-2.webp", "/products/swiss-energy-vitamin-c-20-4.webp", "/products/swiss-energy-vitamin-c-20-1.webp", "/products/swiss-energy-vitamin-c-20-3.webp"],
  // Picot: the manufacturer's pack shots on white (pharma-gdd.com); 400 g and 800 g tins share one design.
  "picot-trilacta-1-400g": ["/products/picot-trilacta-1.webp"],
  "picot-trilacta-1-800g": ["/products/picot-trilacta-1.webp"],
  "picot-trilacta-2-800g": ["/products/picot-trilacta-2.webp"],
  "picot-croissance-3-800g": ["/products/picot-croissance-3.webp"],
  "picot-ar-1-400g": ["/products/picot-ar-1.webp"],
  "picot-ar-1-800g": ["/products/picot-ar-1.webp"],
  "picot-picogest-1-800g": ["/products/picot-picogest-1.webp"],
  "picot-picogest-2-800g": ["/products/picot-picogest-2.webp"],
  "picot-pepti-junior-caseine-400g": ["/products/picot-pepti-junior-caseine.webp"],
  "picot-pepti-junior-riz-800g": ["/products/picot-pepti-junior-riz.webp"],
  "atoxil-gel-20": ["/products/atoxil-gel-20.webp"],
  "eliminal-gel-20": ["/products/eliminal-gel-20.webp"],
};
