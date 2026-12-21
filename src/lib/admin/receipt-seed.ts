// Fresh installs seed products after the SQL backfills. Keep codes server-side.
const units = new Map<string, readonly [string, string]>([
  ["swiss-energy-calcivit-30", ["02106999028000000", "1490779"]],
  ["swiss-energy-visiovit-30", ["02106999028000000", "1490779"]],
  ["swiss-energy-immunovit-30", ["02106999028000000", "1490779"]],
  ["swiss-energy-hair-nail-skin-30", ["02106999028000000", "1490779"]],
  ["swiss-energy-potenton-30", ["02106999028000000", "1490779"]],
  ["swiss-energy-prenatal-forte-60", ["02106999028000000", "1490779"]],
  ["swiss-energy-vitamin-c-20", ["02106999028000000", "1490779"]],
  ["swiss-energy-nature-collagen", ["02106999028000000", "1490779"]],
  ["dr-frei-multivitamins-biotin-20", ["02106999028000000", "1490779"]],
  ["dr-frei-antistress-magniy-20", ["02106999028000000", "1490779"]],
  ["dr-frei-gold-vitamins-20", ["02106999028000000", "1490779"]],
  ["dr-frei-kids-multivitamins-20", ["02106999028000000", "1490779"]],
  ["delical-vanil-200ml", ["02106999028000000", "1490779"]],
  ["delical-shokolad-200ml", ["02106999028000000", "1490779"]],
  ["delical-abrikos-200ml", ["02106999028000000", "1490779"]],
  ["dr-frei-tonometr-a20", ["09018001227000000", "1489936"]],
  ["dr-frei-turbo-base-ingalyator", ["09018001229000000", "1460304"]],
  ["dr-frei-turbo-lex-ingalyator", ["09018001229000000", "1460304"]],
  ["dr-frei-thermometer-t10", ["09025001002000000", "1461086"]],
  ["dr-frei-thermometer-t30", ["09025001002000000", "1461086"]],
  ["hiew-cooling-plaster-16", ["03304999072000000", "1344093"]],
  ["picot-trilacta-1-400g", ["01901001008000000", "30605"]],
  ["picot-trilacta-1-800g", ["01901001008000000", "30605"]],
  ["picot-trilacta-2-800g", ["01901001008000000", "30605"]],
  ["picot-croissance-3-800g", ["01901001008000000", "30605"]],
  ["picot-ar-1-400g", ["01901001008000000", "30605"]],
  ["picot-ar-1-800g", ["01901001008000000", "30605"]],
  ["picot-picogest-1-800g", ["01901001008000000", "30605"]],
  ["picot-picogest-2-800g", ["01901001008000000", "30605"]],
  ["picot-pepti-junior-caseine-400g", ["01901001008000000", "30605"]],
  ["picot-pepti-junior-riz-800g", ["01901001008000000", "30605"]],
  ["swiss-energy-coffee-edel-250g", ["00901001001000000", "1390942"]],
  ["swiss-energy-coffee-crema-250g", ["00901001002000000", "1390950"]],
  ["swiss-energy-coffee-edel-500g", ["00901001001000000", "1390942"]],
  ["swiss-energy-coffee-crema-500g", ["00901001002000000", "1390950"]],
  ["swiss-energy-neuroforce-30", ["02106999028329019", "1339749"]],
]);

export function receiptSeed(slug: string) {
  const pair = units.get(slug);
  return pair ? { mxikCode: pair[0], packageCode: pair[1] } : {};
}
