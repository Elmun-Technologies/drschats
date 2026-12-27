import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";

/*
  The doctor's branded QR (2026-12-27, owner: "rasmli bo'lsin"): Picot-navy
  rounded dots, rounded finder eyes and the Picot bunny's head in a white disc
  in the centre. Level H error correction keeps it readable with the centre
  covered (checked with a decoder at A6 print size). The bunny is embedded as
  a data URI so a downloaded SVG still shows it.
*/

export const PICOT_NAVY = "#1F3B6F";

let bunny: Promise<string | null> | null = null;
function bunnyDataUri(): Promise<string | null> {
  bunny ??= readFile(path.join(process.cwd(), "public/brand/picot/lapin-head.webp"))
    .then((b) => `data:image/webp;base64,${b.toString("base64")}`)
    .catch(() => null);
  return bunny;
}

export async function brandedQrSvg(url: string, colour = PICOT_NAVY): Promise<string> {
  const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
  const n = qr.modules.size;
  const quiet = 3;
  const size = n + quiet * 2;
  const lo = Math.floor(n / 2) - 4;
  const hi = Math.floor(n / 2) + 4;
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const dots: string[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!qr.modules.get(y, x) || finder(x, y) || (x >= lo && x <= hi && y >= lo && y <= hi)) continue;
      dots.push(`<circle cx="${x + quiet + 0.5}" cy="${y + quiet + 0.5}" r="0.46"/>`);
    }
  }
  const eyes = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ]
    .map(([fx, fy]) => {
      const x = fx + quiet;
      const y = fy + quiet;
      return `<rect x="${x}" y="${y}" width="7" height="7" rx="2.2" fill="${colour}"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1.6" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="1" fill="${colour}"/>`;
    })
    .join("");
  const c0 = lo + quiet + 0.3;
  const c1 = hi + 1 + quiet - 0.3;
  const mid = (c0 + c1) / 2;
  const r = (c1 - c0) / 2;
  const head = await bunnyDataUri();
  const hw = r * 2 * 0.78 * (312 / 240);
  const hh = r * 2 * 0.78;
  const badge = `<circle cx="${mid}" cy="${mid}" r="${r}" fill="#fff" stroke="${colour}" stroke-width="0.35"/>${
    head ? `<image href="${head}" x="${mid - hw / 2}" y="${mid - hh / 2}" width="${hw}" height="${hh}"/>` : ""
  }`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="geometricPrecision"><rect width="${size}" height="${size}" fill="#fff"/><g fill="${colour}">${dots.join("")}</g>${eyes}${badge}</svg>`;
}
