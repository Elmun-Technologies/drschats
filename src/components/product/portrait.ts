// Product cards made by `scripts/cards` (1500 × 2000): the top-right corner is left free for the heart.
export function isCardPhoto(url?: string) {
  return !!url && /^\/products\/cards-2\/[^/]+-(ru|uz)-[1-3]\.webp$/.test(url);
}

// Everything drawn 3:4. The Dolphi posters have text up to their edges, so nothing may sit on them.
export function isPortraitPhoto(url?: string) {
  return isCardPhoto(url) || (!!url && /^\/products\/dolphi\/[^/]+-(ru|uz)-[1-5]\.webp$/.test(url));
}
