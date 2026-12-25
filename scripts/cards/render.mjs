/**
 * node scripts/cards/render.mjs [slug …]
 * facts.json — `scripts/cards/facts.json` (katalogdan olingan tarkib).
 * Natija: public/products/cards-2/<slug>-<uz|ru>-<1..3>.webp, 1500×2000.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PRODUCTS } from "./products.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { chromium } = require("playwright");
const root = resolve(import.meta.dirname, "../..");
const out = resolve(root, "public/products/cards-2");
const facts = JSON.parse(readFileSync(resolve(import.meta.dirname, "facts.json"), "utf8"));
const url = (p) => pathToFileURL(resolve(root, p)).href;
const only = process.argv.slice(2);
const LINE = 1500;

const T = {
  uz: { rows: "Tarkibi", spec: "Asosiysi", more: (n) => `va yana ${n} ta modda`, supplement: "Biologik faol qoʻshimcha. Dori vositasi emas.", formula: "Ona suti — eng yaxshi ozuqa. Aralashmani pediatr bilan birga tanlang.", nutrition: "Ixtisoslashgan ovqatlanish. Avval shifokor bilan maslahatlashing.", none: "", device: "Qoʻllashdan oldin yoʻriqnomani oʻqing." },
  ru: { rows: "Состав", spec: "Главное", more: (n) => `и ещё ${n}`, supplement: "Биологически активная добавка. Не является лекарством.", formula: "Грудное молоко — лучшее питание. Смесь выбирайте вместе с педиатром.", nutrition: "Специализированное питание. Сначала посоветуйтесь с врачом.", none: "", device: "Перед применением прочитайте инструкцию." },
};

const css = `
${["latin", "latin-ext", "cyrillic", "cyrillic-ext"].map((s, i) => `@font-face{font-family:Onest;src:url(${url(`public/fonts/onest-v11/onest-${s}.woff2`)});font-weight:100 900;unicode-range:${["U+0000-00FF,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2212", "U+0100-02FF", "U+0400-045F,U+0490-0491,U+2116", "U+0460-048F,U+0492-052F"][i]}}`).join("")}
*{box-sizing:border-box;margin:0}
body{width:1500px;height:2000px;overflow:hidden;font-family:Onest;position:relative;letter-spacing:-.02em}
.wall,.table,.photo{position:absolute;left:0;right:0}
.wall{top:0;height:${LINE}px}.table{top:${LINE}px;bottom:0}
.photo{top:0;width:100%;height:${LINE}px;object-fit:cover}
img.o{position:absolute;transform-origin:50% 90%}
.s{position:absolute;border-radius:50%;background:#4A2A14}
h1{position:absolute;left:96px;top:96px;font-weight:800;line-height:1.02;letter-spacing:-.045em;white-space:nowrap;z-index:9}
.pill{position:absolute;left:96px;z-index:9;background:#fff;font-weight:700;font-size:64px;line-height:1;padding:26px 42px 30px;border-radius:999px}
.low{position:absolute;left:96px;bottom:110px;font-weight:800;line-height:1.02;letter-spacing:-.045em;white-space:nowrap;z-index:9}
`;
const page = (p, body) => `<!doctype html><meta charset=utf8><style>${css}</style><body style="color:${p.ink}">${body}`;
const shadow = (x, bottom, w, k = 1) => `
<div class=s style="left:${x - w * 0.56}px;bottom:${bottom - w * 0.07}px;width:${w * 1.12}px;height:${w * 0.17}px;filter:blur(${w * 0.05}px);opacity:${0.26 * k}"></div>
<div class=s style="left:${x - w * 0.46}px;bottom:${bottom - w * 0.025}px;width:${w * 0.92}px;height:${w * 0.06}px;filter:blur(${w * 0.016}px);opacity:${0.5 * k}"></div>`;

async function size(p) {
  const m = await sharp(resolve(root, p)).metadata();
  return m.width / m.height;
}
async function pack(slug, p, h, x, bottom) {
  const file = `design/cards/pack/${slug}.webp`;
  const w = h * (await size(file));
  return `${shadow(x, bottom, p.lie ? w * 0.7 : w, p.lie || p.rot ? 0.5 : 1)}<img class=o src="${url(file)}" style="height:${h}px;left:${x - w / 2}px;bottom:${bottom}px;${p.rot ? `transform:rotate(${p.rot}deg)` : ""}">`;
}
async function food([name, x, bottom, w, rot]) {
  const file = `design/cards/food/${name}.webp`;
  const loose = ["almonds", "seeds", "spinach", "beans", "blueberry", "barberry"].includes(name);
  const X = (x / 100) * 1500;
  return `${loose ? "" : shadow(X, bottom + w * 0.055, w * 0.8, 0.8)}<img class=o src="${url(file)}" style="width:${w}px;left:${X - w / 2}px;bottom:${bottom}px;transform:rotate(${rot}deg);${loose ? "filter:drop-shadow(8px 14px 9px rgba(74,42,20,.38))" : ""}">`;
}
/** 1060 px — yurakcha tugmasi (o'ng yuqori burchak) sarlavhani yopmasin. Matnni bitta ustunga sig'diradi: eng uzun qatorga qarab o'lcham. */
const fit = (lines, max, width, k = 0.6) => Math.min(max, Math.floor(width / (Math.max(...lines.map((l) => l.length)) * k)));

async function cover(slug, p, L) {
  const h = p.h;
  const x = (p.x / 100) * 1500;
  const back = await Promise.all((p.food ?? []).filter((f) => f[5]).map(food));
  const front = await Promise.all((p.food ?? []).filter((f) => !f[5]).map(food));
  const wall = p.wall
    ? `<img class=photo src="${url(p.wall.src)}" style="object-position:${p.wall.pos}">`
    : `<div class=wall style="background:${p.bg}"></div>`;
  const lines = p.age ? p.age[L] : p.head[L];
  const text = p.wall
    ? `<div class=low style="font-size:${fit(lines, 186, 640)}px">${lines.join("<br>")}</div>`
    : `<h1 style="font-size:${fit(lines, 210, 1060)}px">${lines.join("<br>")}</h1>`;
  const pill = p.pill ? `<div class=pill style="top:${96 + fit(lines, 210, 1060) * 2.04 + 44}px">${p.pill[L]}</div>` : "";
  return page(p, `${wall}<div class=table style="background:${p.table}"></div>${back.join("")}${await pack(slug, p, h, x, p.wall ? 130 : 210)}${front.join("")}${text}${pill}`);
}
function photo(slug, p, L) {
  const s = fit(p.say[L], 128, 1300, 0.56);
  return page(p, `<img class=photo src="${url(p.photo.src)}" style="object-position:${p.photo.pos}"><div class=table style="background:${p.table}"></div>
  <div style="position:absolute;left:96px;right:96px;top:${LINE}px;bottom:0;display:flex;align-items:center;font-size:${s}px;font-weight:800;line-height:1.08;letter-spacing:-.04em">${p.say[L].join("<br>")}</div>`);
}
async function spec(slug, p, L) {
  const t = T[L];
  let rows = p.rows?.map((x) => x[L]);
  let more = 0;
  if (!rows) {
    const all = facts[`${slug}.${L}`].map(([n, v]) => [n.replace(/\s*\((?!B\d).*?\)/g, ""), v]);
    rows = all.slice(0, 6);
    more = all.length - rows.length;
  }
  const note = t[p.note ?? "supplement"] ?? "";
  const fs = rows.length > 5 ? 62 : 72;
  const file = `design/cards/pack/${slug}.webp`;
  const ratio = await size(file);
  const free = 2000 - 96 - 70 - (note ? 200 : 110) - rows.length * (rows.length > 5 ? 134 : 172) - (more ? 95 : 0);
  const h = Math.min(free, 1150, 620 / ratio);
  return page(p, `<div class=wall style="background:${p.bg};height:2000px"></div>
  ${`<div class=s style="right:110px;top:${96 + h - 26}px;width:${h * ratio * 0.95}px;height:46px;filter:blur(20px);opacity:.35"></div>`}
  <img src="${url(file)}" style="position:absolute;right:96px;top:96px;height:${h}px">
  <h1 style="font-size:${fit([p.rows ? t.spec : t.rows], 170, 760)}px">${p.rows ? t.spec : t.rows}</h1>
  <div style="position:absolute;left:96px;right:96px;bottom:${note ? 200 : 110}px">${rows
    .map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:40px;align-items:baseline;border-top:3px solid ${p.ink}33;padding:${rows.length > 5 ? 26 : 38}px 0 ${rows.length > 5 ? 30 : 42}px"><span style="font-size:${fs * 0.86}px;font-weight:500">${k}</span><b style="font-size:${fs}px;font-weight:800;text-align:right;letter-spacing:-.03em">${v}</b></div>`)
    .join("")}${more ? `<div style="border-top:3px solid ${p.ink}33;padding-top:26px;font-size:52px;font-weight:500">${t.more(more)}</div>` : ""}</div>
  ${note ? `<div style="position:absolute;left:96px;right:96px;bottom:84px;font-size:38px;font-weight:500;letter-spacing:0">${note}</div>` : ""}`);
}

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const tab = await browser.newPage({ viewport: { width: 1500, height: 2000 } });
const tmp = resolve(root, `node_modules/.cache/card-${process.pid}.html`);
mkdirSync(resolve(tmp, ".."), { recursive: true });
const { writeFileSync } = await import("node:fs");
for (const [slug, p] of Object.entries(PRODUCTS)) {
  if (only.length && !only.includes(slug)) continue;
  for (const src of [p.wall?.src, p.photo.src, `design/cards/pack/${slug}.webp`]) if (src && !existsSync(resolve(root, src))) throw new Error(`${slug}: ${src} yoʻq`);
  for (const L of ["uz", "ru"]) {
    const frames = [await cover(slug, p, L), photo(slug, p, L), await spec(slug, p, L)];
    for (const [i, html] of frames.entries()) {
      writeFileSync(tmp, html);
      await tab.goto(pathToFileURL(tmp).href);
      await tab.evaluate(() => document.fonts.ready);
      await sharp(await tab.screenshot()).webp({ quality: 84, effort: 5 }).toFile(resolve(out, `${slug}-${L}-${i + 1}.webp`));
    }
  }
  console.log(slug);
}
await browser.close();
