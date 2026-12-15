# 18+ «Juftliklar uchun» — Dolphi (2026-11-26)

govita Dolphi mahsulotlarini Oʻzbekistonga rasmiy import qiladi. **Hozirgi assortiment — 4 ta intim gel, 100 ml** (prezervativ yoʻq): Aloe Vera (narx roʻyxatida «MINT», slug `dolphi-mint-gel-100`), Ultra Comfort, Sensual Touch, Sweet Pleasure — har biri 92 000 soʻm (egasining narx roʻyxati, 2026-12-11; ishlab chiqaruvchi Turkuaz Sağlık, Turkiya; MXIK 03304006007000000).
Egasi qarorlari (2026-11-25): havola faqat katalog menyusi va footerda, sahifa qidiruvda
indekslanadi, yosh tasdigʻi 30 kun eslab qolinadi.
**2026-12-11 yangilanishi:** havola mahsulot boʻlmasa ham har doim koʻrinadi — menyu, footer va `/goals` dagi «18+ · Juftliklar uchun» eshigi (rasm — oddiy juftlik, ochiq-oydin emas). Sitemap va indekslash hamon faqat mahsulot boʻlsa.

## Qanday ishlaydi

- **Kategoriya** `adult` (`lib/catalog/adult.ts`, migratsiya `0038_adult_category.sql`).
  Mahsulot admin'da shu kategoriyaga qoʻyilsa, 18+ boʻladi — boshqa belgi kerak emas.
- **Izolyatsiya — katalog dvigatelida** (`engine.ts`, `ProductListParams.adult`):
  `getProducts` 18+ ni sukut boʻyicha chiqarmaydi (katalog, qidiruv, bosh sahifa, tavsiyalar,
  upsell, quiz, feed, bot doʻkoni). `category: "adult"` → faqat 18+. `adult: "include"` —
  mijoz oʻzi tanlagan joylar: savat narxi, sevimlilar, taqqoslash, buyurtma, sitemap.
  `getCategories` 18+ ni umumiy roʻyxatga bermaydi.
- **Yosh darvozasi** `components/adult/AgeGate.tsx`: `/couples` va har 18+ mahsulot sahifasi
  blur + `inert`, dialog «18 yoshdan kattaman» / «Yoʻq» (bosh sahifaga). Cookie `gv_age18`
  30 kun; `<html class="age-ok">` boʻyashdan oldin qoʻyiladi — sahifa statik (ISR) qoladi,
  qaytgan mijozda blur miltillamaydi. Kontent HTML'da — qidiruv tizimlari oʻqiydi.
- **Sahifa** `/couples` (`app/[locale]/couples`, `components/adult/CouplesView.tsx`, `CouplesShelf.tsx`,
  `NightVideo.tsx`, `tones.ts`, matn `lib/content/adult.ts`) — **oʻz «tungi dunyosi»** (egasi qarori
  2026-12-11, Dolphi brend sayti uslubida): qora fon (`--color-night`), neon ranglar (`--color-neon-*`,
  har gel oʻz tubasi rangida: Aloe Vera — ice, Ultra Comfort — koʻk, Sensual Touch — amber, Sweet Pleasure —
  qulupnay qizil), herodа ovozsiz neon video (Adobe Stock 484578449; reduced-motion/data saver — poster),
  yuguruvchi qator, kayfiyat tanlagichli vitrina (tanlangan gel porlaydi), «Toʻrttasini ham» (haqiqiy
  narxlar yigʻindisi, oʻylab topilgan chegirma yoʻq), dumaloq neon belgilar, qora qadoq + foto, FAQ (oq).
  Packshot yuklanmaguncha karta gel nomini neon harf bilan chizadi (qadoq chizilmaydi).
  **SEO** (2026-12-12): H1 kalit soʻz bilan boshlanadi («Dolphi intim gel-lubrikantlari, 100 ml» / «Интимные гели-смазки
  Dolphi»), title/description «gel-lubrikant / гель-смазка», JSON-LD — BreadcrumbList + CollectionPage (ItemList) + FAQPage,
  pastda «Intim gel-lubrikantni qanday tanlash» matni (narx — haqiqiy minimal narxdan). Mahsulot nomlari qisqa va maxfiy
  («Dolphi Sensual Touch, 100 ml»), qidiruv soʻzi — `PRODUCT_KEYWORDS` (title, H1), breadcrumb `/couples` orqali
  (`/products/adult` 404 edi). Google Ads Planner'da bu mavzu boʻyicha maʼlumot yoʻq (eksportda 0 soʻz).
  Glow/blur va neon — faqat shu sahifada; umumiy sayt qoidalari (gradient yoʻq, qizil — chegirma) oʻzgarmaydi. Mahsulot boʻlmaguncha `noindex`,
  sitemap'da yoʻq (menyu/footer/`/goals` havolasi — doim; `layout.tsx`).
- **Maxfiylik**
  - analytics: `itemOf` 18+ ni `item_id: "adult"`, `item_name: "18+"` qiladi; Meta Pixel'ga
    umuman yuborilmaydi (`forPixel`);
  - «yaqinda koʻrilgan» va personalizatsiyaga yozilmaydi (`ViewTracker`);
  - savat qatori `adult: true` belgisi bilan (`CartLine.adult`).
- **Maxfiy qadoq**: server buyurtmada 18+ boʻlsa `delivery.discreet = true` qoʻyadi
  (brauzerga ishonilmaydi); operator xabarida «🖤 MAXFIY QADOQ (18+)» qatori; savatda belgi;
  email chekida va eslatma xatlarida 18+ qator «18+» deb yoziladi, mahsulot havolasisiz.
  Holat SMS/Telegram xabarlarida mahsulot nomi hech qachon boʻlmagan (faqat raqam va jami).
- **Hujjatlar**: maxfiylik siyosati §7 «18+ mahsulotlar», yetkazish FAQ.

## Ochiq

- **Mahsulotlar** — 0048 bilan bazada (faqat allaqachon toʻldirilgan katalogga yoziladi, toza bazada
  autoSeed'ni toʻsmasligi uchun). **Packshot** (2026-12-12): Sensual Touch va Sweet Pleasure — Dolphi'ning oʻz kartochka rasmlari (egasi yubordi, telefon skrinshotidan ~400 px; asl PNG kelsa almashtiriladi), `public/products/dolphi-*-gel-100-{1,2,3}.webp`, 0048 oxirida; kartada oq studiya plitkasi, bosh qismda ikkita qiyshaygan karta. Ultra Comfort va Mint — hali rasmsiz: egasi 100 ml (INT) tubalarining rasmlarini
  yuklasin — `/admin/products` (rasm yuklash). Egasi yuborgan rasmlar 50 g UA tubasi — 100 ml INT qadogʻi
  boshqacha boʻlishi mumkin, tekshirilsin. 0050 (2026-12-12): narx roʻyxatidagi «MINT» — yashil Aloe Vera tubasi (egasi); nom, tarkib (aloe vera, propolis, A+E, moychechak hidi, massaj uchun ham) va 2 ta packshot qoʻyildi, slug oʻzgarmadi; «200 ml» yozuvli kompozitsiya atayin olinmadi. 0051 (2026-12-15): Ultra Comfort — dolphi.com.ua dagi rasmiy 2026 tubasi rasmlari (oq fonga tekislangan, 800 px), `dolphi-ultra-comfort-gel-100-{1,2}.webp`; endi 4 ta gelning hammasida packshot bor. Rasmda «50 g» UA tubasi — 100 ml INT qadogʻi kelsa almashtiriladi.
- **Hujjatlar**: distributor sertifikati va roʻyxatdan oʻtganlik guvohnomasi — `/licenses` va
  `/couples` dagi «Rasmiy distributor» blokiga.
- **Yurist**: kontratseptiv reklamasi va 18+ onlayn savdo boʻyicha matnni koʻrib chiqsin.
  Oferta chop etilgan (2026-12-09); 18+ bandi 3.10 sifatida kiritilgan:
  «18+ mahsulotlar faqat 18 yoshga toʻlgan shaxslarga sotiladi; buyurtma berish orqali xaridor
  18 yoshdan kattaligini tasdiqlaydi. Bunday buyurtma maxfiy qadoqda yetkaziladi. Qaytarish va
  almashtirish amaldagi qonunchilikka muvofiq (shaxsiy gigiyena vositalari)».
- **Fiskal chek**: mahsulot nomi chekda qonun boʻyicha yoziladi — yashirib boʻlmaydi.
- **Foto**: juftlik lifestyle fotolari (odobli) — Adobe limiti tiklangach.
- **Telegram Mini App**: 18+ bot doʻkonida koʻrinmaydi (kategoriya roʻyxatda yoʻq) — yosh
  darvozasi u yerda yoʻq, shuning uchun shunday qolsin.
