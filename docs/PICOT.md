# Picot — bolalar sut aralashmalari (2026-12)

govita — Laboratoires Picot (Lactalis Nutrition Santé, Fransiya) aralashmalarining Oʻzbekistondagi **rasmiy dileri**.

## Nima qayerda

| Narsa | Joy |
|---|---|
| 10 SKU (uz/ru), «Bolalar sut aralashmalari» javoni (`baby-formula`) | `src/lib/shopflow/picot.ts` |
| Production bazasiga yozish (bir marta, faqat yoʻq boʻlsa) | `db/migrations/0049_picot_infant_formula.sql` — `picot.ts` dan generatsiya qilingan; `picot.test.ts` narxlar mosligini tekshiradi |
| Sut aralashmasi qoidalari | `src/lib/catalog/formula.ts` (`isFormula`, `isFormulaSlug`) |
| Landing `/brands/picot` | `src/components/brands/PicotLanding.tsx`, matn `pages.picot`, SEO `meta.seo.picot` |
| Bosh sahifa bloki | `src/components/home/HomePicot.tsx`: 1/2/3-bosqich kartalari (800 g) + «Pediatr tavsiyasi bilan» roʻyxati; Picot 1 ning 400 g qutisi `/brands/picot` da |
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

## SEO (2026-12-12)

- **Soʻrovlar**: `lib/keywords/subjects.ts` → «baby food and infant formula» guruhi (детское питание, детская смесь, bosqichlar, AR, gidrolizat, sanchiq, raqib brendlar). Talab maʼlumoti hali yoʻq — `/admin/keywords` dan roʻyxatni Plannerʼga yuklab, eksportni qaytarish kerak
- **Kategoriya sarlavhasi** — alohida `meta.seo.formula` («Детское питание, смеси — купить онлайн в Узбекистане»), kategoriya nomi oʻzgarmagan
- **Viloyatlar**: 14 ta alohida sahifa **atayin qilinmadi** — muddat, narx va kuryer hamma viloyatda bir xil, bunday sahifalar Google uchun «doorway». Oʻrniga `RegionsDelivery` (`/delivery` va `/brands/picot`): har viloyat, uning shaharlari (`lib/content/region-cities.ts`) va yetkazish usuli. Viloyatga xos haqiqiy maʼlumot paydo boʻlsa (BTS filiallari soni, haqiqiy muddat) — oʻshanda alohida sahifa
- **Maqolalar** (`blog-articles-2026-12-12-formula.ts`): tanlash, tayyorlash (JSST), qayt qilish va AR, sigir suti oqsiliga allergiya (ESPGHAN). Yakuni — BAD emas, «Ona suti…» eslatmasi; maqola sahifasi formula ogohlantirishini koʻrsatadi (bogʻlangan mahsulot formula boʻlsa). Landing pastida shu 4 maqola
- **Siz tomondan**: Picot rasmiy saytida «Oʻzbekistondagi rasmiy diler» havolasi; Google Business Profile, Yandex Biznes, 2GIS kartochkasi

### Yosh va ehtiyoj sahifalari (2026-12-26)

`/products/baby-formula/<bosqich>` — 7 sahifa × 2 til: `0-6-months`, `6-12-months`, `from-10-months`, `anti-reflux`,
`comfort-digestion`, `hydrolysate`, `without-palm-oil`. Matn — `src/lib/content/formula-stages.ts` (faqat qadoqdagi fakt; test
bilan), title — `formulaStageSeo`. Havolalar `FormulaStageNav`: javon, landing, har Picot mahsuloti. Sitemap va `llms.txt` da.
Sotuvda mahsulot qolmasa sahifa 404. **Suv harorati yozilmaydi**: JSST (70 °C) va qadoq farq qiladi, buni maqola tushuntiradi.
Oʻzbekcha nom — «smes» ([soʻrovlar tahlili](KEYWORDS-2026-12-26-SUGGEST.md)).

## Ochiq masalalar

- Fiskal chek uchun MXIK `01901001008000000`, qadoq kodi `30605` (bir dona). 0054 migratsiyasi mavjud kodlarni saqlaydi.
- Excel'da Picot 1 400 g va 800 g bir xil shtrix-kod (3551101545343) bilan — prays-varaqni tekshirish kerak.
- Rasm manbalari: packshotlar — pharma-gdd.com (rasmiy qadoq fotosi), brend elementlari — boutique-picot.fr, foto — Adobe Stock (litsenziyali, `docs/IMAGE-BANK.md`).
