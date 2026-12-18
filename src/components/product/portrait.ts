// These localized posters have text up to the edges of the 1800 × 2400 artwork.
export function isPortraitPhoto(url?: string) {
  return !!url && /^\/products\/(govita|picot|dolphi)\/[^/]+-(ru|uz)-[1-5]\.webp$/.test(url);
}

// Picot cover artwork has a white logo strip above the photograph.
export function hasPicotHeader(url?: string) {
  return !!url && /^\/products\/picot\/[^/]+-(ru|uz)-1\.webp$/.test(url);
}
