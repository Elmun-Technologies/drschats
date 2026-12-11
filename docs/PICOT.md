# Picot — bolalar sut aralashmalari (2026-12)

govita — Laboratoires Picot (Lactalis Nutrition Santé, Fransiya) aralashmalarining Oʻzbekistondagi **rasmiy dileri**.

## Nima qayerda

| Narsa | Joy |
|---|---|
| 10 SKU (uz/ru), «Bolalar sut aralashmalari» javoni (`baby-formula`) | `src/lib/shopflow/picot.ts` |
| Production bazasiga yozish (bir marta, faqat yoʻq boʻlsa) | `db/migrations/0048_picot_infant_formula.sql` — `picot.ts` dan generatsiya qilingan; `picot.test.ts` narxlar mosligini tekshiradi |
| Sut aralashmasi qoidalari | `src/lib/catalog/formula.ts` (`isFormula`, `isFormulaSlug`) |
| Landing `/brands/picot` | `src/components/brands/PicotLanding.tsx`, matn `pages.picot`, SEO `meta.seo.picot` |
| Rasmlar | `public/products/picot-*.webp` (oq fon), `public/images/products/c-picot-*.png` (kesma), `public/brand/picot/` (logo, quyoncha, belgilar) |

## Narxlar

Dr. Schatz prays-varagʻi («Цена» ustuni, **NDSsiz**), soʻmgacha yaxlitlangan — egasining qarori (2026-12-11): saytda NDS
qoʻshilgan narx koʻrsatilmaydi. Prays-varaqdagi tannarx ustuni ichki maʼlumot — saytga chiqmaydi.

| SKU | Narx |
|---|---|
| Picot 1 Trilacta 400 g / 800 g | 118 750 / 208 036 |
| Picot 2 Trilacta 800 g | 219 643 |
| Picot Croissance 3 800 g | 171 600 |
| Picot AR 1 400 g / 800 g | 132 000 / 224 400 |
| Picot Picogest 1 / 2, 800 g | 198 000 |
| Picot Pepti-Junior Caséine 400 g | 233 200 |
| Picot Pepti-Junior Riz 800 g | 527 679 |

Narx keyin panelda (`/admin/products`) oʻzgartiriladi; migratsiya qayta ishlamaydi.

## Qoidalar (va nega)

Sut aralashmasi — BAD emas va ona suti oʻrnini bosuvchi mahsulot. Bunday mahsulot reklamasi va rag'batlantirilishi
cheklanadi (JSST kodeksi; Oʻzbekiston qonunchiligi — yurist tasdigʻi **olinmagan**). Shuning uchun:

- BAD ogohlantirishi oʻrniga — «Ona suti — chaqaloq uchun eng yaxshi ozuqa…» (`legal.formulaWarning`): mahsulot sahifasi, javon, landing;
- chegirma yoʻq: aksiyalar (2+1, %), promokodlar, birinchi buyurtma chegirmasi, obuna (Subscribe & Save) va upsell zinapoyasi aralashmaga qoʻllanmaydi (klient va server bir xil);
- AR, Picogest, Pepti-Junior — «Pediatr tavsiyasi bilan»; taʼsir vaʼdasi yoʻq, faqat qadoqdagi fakt (yosh, quyuqlashtiruvchi, gidrolizat);
- oʻylab topilgan reyting/sharh yoʻq (`rating: 0`).

## Ochiq masalalar

- **Fiskal paket kodi**: MXIK `01901001008000000` (prays-varaqdan) yozilgan, paket kodi yoʻq → Picot bor savat faqat naqd. `tasnif.soliq.uz` dan olib `/admin/products` ga kiriting.
- Excel'da Picot 1 400 g va 800 g bir xil shtrix-kod (3551101545343) bilan — prays-varaqni tekshirish kerak.
- Rasm manbalari: packshotlar — pharma-gdd.com (rasmiy qadoq fotosi), brend elementlari — boutique-picot.fr, foto — Adobe Stock (litsenziyali, `docs/IMAGE-BANK.md`).
