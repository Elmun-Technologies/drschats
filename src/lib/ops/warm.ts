/*
  A fresh container starts with an empty image cache: every product shot on
  the home page is resized and re-encoded on its first request, all at once,
  while that first visitor waits. After boot the server asks itself for the
  busiest pages and the images they reference, a couple at a time, so the
  first real visitor gets cached files.
*/

const PAGES = ["/uz", "/ru", "/uz/products", "/ru/products"];
const MAX_WIDTH = 1080;
const CONCURRENCY = 2;

/** The optimiser URLs a page's HTML references (src and every srcset width up to `maxWidth`). */
export function imageUrlsIn(html: string, maxWidth = MAX_WIDTH): string[] {
  const found = new Set<string>();
  for (const match of html.matchAll(/\/_next\/image\?url=[^"'\s,]+/g)) {
    const url = match[0].replace(/&amp;/g, "&");
    const width = Number(/[?&]w=(\d+)/.exec(url)?.[1] ?? 0);
    if (width > 0 && width <= maxWidth) found.add(url);
  }
  return [...found];
}

async function inBatches(urls: string[], run: (url: string) => Promise<void>) {
  let next = 0;
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (next < urls.length) await run(urls[next++]);
  });
  await Promise.all(workers);
}

export async function warmCaches(): Promise<{ pages: number; images: number }> {
  const origin = `http://127.0.0.1:${process.env.PORT || 3000}`;
  const images = new Set<string>();
  let pages = 0;
  for (const path of PAGES) {
    try {
      const res = await fetch(origin + path, { headers: { "user-agent": "govita-warmup" } });
      if (!res.ok) continue;
      pages++;
      for (const url of imageUrlsIn(await res.text())) images.add(url);
    } catch {
      // A page that cannot be fetched now is rendered on its first visit, as before.
    }
  }
  let warmed = 0;
  await inBatches([...images], async (url) => {
    try {
      const res = await fetch(origin + url, { headers: { accept: "image/webp,image/*", "user-agent": "govita-warmup" } });
      await res.arrayBuffer();
      if (res.ok) warmed++;
    } catch {
      // Skipped: that image is encoded on its first real request instead.
    }
  });
  return { pages, images: warmed };
}
