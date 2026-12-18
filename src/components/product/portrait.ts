// These localized posters have text up to the edges of the 1800 × 2400 artwork.
export function isPortraitPhoto(url?: string) {
  return !!url && /^\/products\/(govita|picot|dolphi)\/[^/]+-(ru|uz)-[1-5]\.webp$/.test(url);
}
