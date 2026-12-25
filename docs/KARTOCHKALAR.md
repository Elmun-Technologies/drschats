# Mahsulot kartochkalari

41 ta mahsulot (18+ dan tashqari hammasi) bitta tizimda: `public/products/cards-2/<slug>-<uz|ru>-<1..3>.webp`, 1500×2000.

1. **Muqova** — katta haqiqiy qadoq, iliq bir tusli fon va «stol», tarkibdagi ingredient fotosi, 2 qatorli sarlavha. Picot'da fon oʻrnida shu yoshdagi bola fotosi va yosh.
2. **Foto** — odam/oila fotosi + bitta fakt.
3. **Tarkibi / Asosiysi** — katalogdagi raqamlar va ogohlantirish.

## Qoidalar

- Bola fotosi **qadoqdagi yoshga mos** boʻlsin (0–6 oy, 6–12 oy, 10 oy – 3 yosh) va mahalliy oilalarga yaqin koʻrinsin.
- **Odamlar Markaziy Osiyoga mos** (egasi qarori, 2026-12-22): qora yoki toʻq soch, jigarrang koʻz — oʻzbek, qozoq, turk koʻrinishi. Koreys, xitoy, afrikalik yoki sariq sochli modellar ishlatilmaydi; kiyim ochiq boʻlmasin. Hamma kartada bir xil uslub.
  Stokda «uzbek» deb qidirsangiz bepul foto chiqmaydi — `brunette`, `turkish`, `middle eastern`, `latin` bilan qidiring va koʻz bilan tanlang.
- **Qora rang ishlatilmaydi** (egasi qarori, 2026-12-22): rasmdagi matn — fon rangining toʻq tusi (`ink`, stol ustida kontrast ≥ 4.5), Picot — brend koʻki, vazn yorligʻi oq; qorongʻi foto olinmaydi. Saytdagi kartaning oʻzi (`ProductCardView`: nom, narx, yurakcha, «Savatga») — `cocoa` tokeni. Qora faqat mahsulotning oʻzida (tonometr) qoladi.
- Faqat haqiqiy qadoq va litsenziyali foto, generatsiya yoʻq. Gradient, mayda matn va takroriy logo yoʻq.
- Raqam faqat katalogdan (`scripts/cards/facts.json`) yoki qadoqdan. NeuroForce va Potenton miqdorlari katalogda yoʻq — kartada ham yozilmagan.
- Muqovaning oʻng yuqori burchagi boʻsh: u yerda sevimlilar tugmasi (sarlavha kengligi ≤ 1060 px).

## Oʻzgartirish

Retseptlar — `scripts/cards/products.mjs` (rang, sarlavha, foto, qatorlar). Manba rasmlar — `design/cards/{pack,food,photo}`.

```bash
node scripts/cards/render.mjs                      # hammasi
node scripts/cards/render.mjs swiss-energy-calcivit-30
```

Playwright brauzeri boshqa joyda boʻlsa — `CHROMIUM_PATH`. Service worker va brauzer rasmni manzili boʻyicha keshlaydi:
**jonli saytdagi kartani almashtirsangiz, papka nomini ham oʻzgartiring** (`cards-2` → `cards-3`; `render.mjs`, `localized-photos.ts`, `portrait.ts`, testlar).
Yangi mahsulot: qadoq PNG/WebP, retsept, `CARD_SLUGS` ga slug. Admin oʻz rasmini yuklasa, kartochka oʻrnida oʻsha rasm chiqadi.

## Foto manbalari (Adobe Stock, `isGenTech: false`)

| Fayl (`design/cards/`) | Adobe ID |
|---|---|
| `photo/baby-crawl-floor.webp` | 358347046 |
| `photo/baby-girl-white.webp` | 507097367 |
| `photo/baby-mother-window.webp` | 394451197 |
| `photo/baby-pyramid.webp` | 262754000 |
| `photo/baby-tummy-smile.webp` | 579380796 |
| `photo/baby-white-bed.webp` | 408605981 |
| `photo/baby-white-towel.webp` | 171484206 |
| `photo/boy-nebulizer.webp` | 530098840 |
| `photo/couple-coffee-laugh.webp` | 345067370 |
| `photo/couple-coffee-talk.webp` | 425770231 |
| `photo/family-baby-girl.webp` | 206075627 |
| `photo/family-sofa.webp` | 338724362 |
| `photo/girl-braids.webp` | 141324176 |
| `photo/girl-smile.webp` | 439806066 |
| `photo/man-kitchen-breakfast.webp` | 484890056 |
| `photo/mother-baby-brick.webp` | 250999540 |
| `photo/mother-baby-kiss.webp` | 167698731 |
| `photo/mother-baby-lift.webp` | 509125415 |
| `photo/mother-boy-play.webp` | 458863632 |
| `photo/mother-kiss-feet.webp` | 472814306 |
| `photo/mother-kiss-newborn.webp` | 182388930 |
| `photo/mother-newborn-cheek.webp` | 451143686 |
| `photo/mother-window-newborn.webp` | 295880662 |
| `photo/newborn-asleep.webp` | 677886775 |
| `photo/newborn-smile.webp` | 321128792 |
| `photo/pregnant-smile.webp` | 284974129 |
| `photo/senior-couple-cups.webp` | 1693473301 |
| `photo/senior-couple-hug.webp` | 267548559 |
| `photo/tonometer-hands.webp` | 325260311 |
| `photo/woman-coffee-kitchen.webp` | 379237514 |
| `photo/woman-coffee-morning.webp` | 439114311 |
| `photo/woman-cup-window.webp` | 260109049 |
| `photo/woman-glasses-blue.webp` | 282721102 |
| `photo/woman-long-hair.webp` | 425838094 |
| `photo/woman-milk.webp` | 281958126 |
| `photo/woman-scarf.webp` | 243284378 |
| `photo/woman-sofa-rest.webp` | 310624266 |
| `photo/woman-water-kitchen.webp` | 474723701 |
| `food/strawberry.webp` | 115562145 |
| `food/wheat.webp` | 121745761 |
| `food/walnut.webp` | 136856173 |
| `food/apricot.webp` | 160601411 |
| `food/cotton.webp` | 184848101 |
| `food/vanilla.webp` | 190109198 |
| `food/honeycomb.webp` | 190999152 |
| `food/echinacea.webp` | 210057001 |
| `food/chocolate.webp` | 259876093 |
| `food/avocado.webp` | 268594555 |
| `food/orange.webp` | 269592200 |
| `food/cup.webp` | 277313468 |
| `food/eggs.webp` | 375927200 |
| `food/blueberry.webp` | 520618256 |
| `food/milk.webp` | 92082784 |
| `food/seeds.webp` | 271167229 |
| `food/beans.webp` | 299660055 |
| `food/spinach.webp` | 303185795 |
| `food/almonds.webp` | 599137932 |
| `food/banana.webp` | 541891941 |
| `food/barberry.webp` | 540449794 |

`pack/atoxil-gel-20.webp` va `pack/eliminal-gel-20.webp` — liki.uz dagi qadoq fotosi (800 px) dan; oʻz suratimiz boʻlsa almashtiring.

Qolgan fotolar — `public/images/bank/` ([`IMAGE-BANK.md`](IMAGE-BANK.md)).
