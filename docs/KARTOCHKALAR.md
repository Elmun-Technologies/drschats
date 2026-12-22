# Mahsulot kartochkalari

39 ta mahsulot (18+ dan tashqari hammasi) bitta tizimda: `public/products/cards/<slug>-<uz|ru>-<1..3>.webp`, 1500×2000.

1. **Muqova** — katta haqiqiy qadoq, iliq bir tusli fon va «stol», tarkibdagi ingredient fotosi, 2 qatorli sarlavha. Picot'da fon oʻrnida shu yoshdagi bola fotosi va yosh.
2. **Foto** — odam/oila fotosi + bitta fakt.
3. **Tarkibi / Asosiysi** — katalogdagi raqamlar va ogohlantirish.

## Qoidalar

- Bola fotosi **qadoqdagi yoshga mos** boʻlsin (0–6 oy, 6–12 oy, 10 oy – 3 yosh) va mahalliy oilalarga yaqin koʻrinsin.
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
**jonli saytdagi kartani almashtirsangiz, papka nomini ham oʻzgartiring** (`cards` → `cards-2`; `render.mjs`, `localized-photos.ts`, `portrait.ts`, testlar).
Yangi mahsulot: qadoq PNG/WebP, retsept, `CARD_SLUGS` ga slug. Admin oʻz rasmini yuklasa, kartochka oʻrnida oʻsha rasm chiqadi.

## Foto manbalari (Adobe Stock, `isGenTech: false`)

| Fayl (`design/cards/`) | Adobe ID |
|---|---|
| `photo/baby-lying-smile.webp` | 111947545 |
| `photo/baby-white-blanket.webp` | 510888679 |
| `photo/mother-baby-shoulder.webp` | 613250782 |
| `photo/mother-newborn-arms.webp` | 255973006 |
| `photo/mother-baby-sofa.webp` | 231830904 |
| `photo/baby-crawling-bow.webp` | 575551739 |
| `photo/baby-boy-toys.webp` | 164220968 |
| `photo/mother-baby-laugh.webp` | 501857021 |
| `photo/mother-baby-hands.webp` | 499840359 |
| `photo/mother-baby-window.webp` | 519573159 |
| `photo/mother-lifts-baby.webp` | 557049295 |
| `photo/mother-baby-legs.webp` | 591495717 |
| `photo/mother-baby-up.webp` | 512379627 |
| `photo/toddler-girl-laugh.webp` | 370916950 |
| `photo/mother-toddler-window.webp` | 635386909 |
| `photo/mother-toddler-park.webp` | 376709945 |
| `photo/mother-toddler-sunset.webp` | 196294708 |
| `photo/senior-couple-tea.webp` | 254140714 |
| `photo/senior-couple-kitchen.webp` | 654865364 |
| `photo/child-nebulizer.webp` | 137029704 |
| `photo/nurse-blood-pressure.webp` | 536360755 |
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

Qolgan fotolar — `public/images/bank/` ([`IMAGE-BANK.md`](IMAGE-BANK.md)).
