# SEO — holat, qoidalar va reja

Maqsad: asosiy tijoriy so'rovlarda (Toshkent / O'zbekiston, uz + ru) Google va
Yandex'da top-3. **Kod buni yolg'iz ta'minlay olmaydi.** Texnik va on-page
qism — kirish chiptasi; o'rinni kontent hajmi, havolalar (backlink), brend
qidiruvi, xaritalar va sharhlar hal qiladi. Pastdagi reja shu tartibda.

## 1. Texnik holat (kodda, crawl bilan o'lchangan)

Crawl: `sitemap.xml` dagi har bir URL (216 ta, uz + ru) production build'da.

| tekshiruv | holat |
|---|---|
| 200 bo'lmagan URL sitemap'da | 0 |
| canonical o'z URL'iga teng emas | 0 |
| sitemap'da `noindex` sahifa | 0 |
| `h1` soni ≠ 1 | 0 |
| hreflang (uz, ru, x-default) yo'q | 0 |
| `alt` siz rasm | 0 |
| takror `<title>` | 0 |

Qilingan ishlar va sababi:

- **Title/description kalit so'z bilan** — `src/lib/seo/page-meta.ts` +
  `meta.seo` / `meta.pages` (uz + ru). Avval title faqat nom edi
  ("Vitaminlar — Go Vita"), endi xaridor yozadigan so'rov:
  "… narxi, Toshkentda sotib olish", "… купить в Ташкенте, цена". Description'da
  haqiqiy narx, mahsulot soni va yetkazish muddati (`COMMERCE` dan) — CTR uchun.
  Uzunlik `page-meta.test.ts` da qo'riqlanadi (title ≤ 70, description 70–160).
- **Sitemap** — ru URL'lar ham `<loc>` (avval faqat uz yuborilardi, ru faqat
  hreflang orqali ma'lum edi), mahsulot rasmlari (image sitemap), `lastmod`
  faqat haqiqiy sana bo'lganda (blog). Bo'sh kategoriya sitemap'da yo'q va 404.
- **Filtr/saralash/qidiruv URL'lari** (`?sort=`, `?brand=`, `?q=`…) —
  `noindex, follow`, canonical va hreflang **yo'q** (noindex bilan zid
  bo'lmasin); ShopView'dagi bunday havolalarda `rel="nofollow"` — filtr
  kombinatsiyalari crawl tuzog'i bo'lmaydi. **Faqat `?page=N`** (boshqa
  parametrsiz) — indekslanadi, o'z canonical'i va "— N-sahifa" title bilan
  (`plainPageNumber`), aks holda 24-dan keyingi mahsulotlarga faqat noindex
  sahifalar orqali yetilardi.
- **Bir sakrash**: `/` → `/uz` va `/en/...` → `/uz/...` — `next.config.ts`
  da 308 (next-intl'ning 307 aniqlashi o'chiq, `localeDetection: false`);
  next-intl'ning `Link:` hreflang sarlavhasi ham o'chiq (`alternateLinks:
  false`) — hreflang faqat HTML'da, `buildAlternates` dan.
  Boshqa lokalsiz yo'llar (`/delivery`, `/product/x`) ham **308** —
  `middleware.ts` → `permanentLocaleRedirect` (next-intl 307 berardi; GSC
  2026-11 da 26 ta "Page with redirect" shundan edi).
- **GSC holati (2026-11-18)**: 105 indekslangan / 127 yo'q. 48 noindex —
  atayin (`?sort`, `/search`, `/wishlist`, `/profile`); 404 `/&`, `/$` —
  JS bundle satrlari, zararsiz; "Crawled – not indexed" asosan blog —
  3 ta ~100 so'zli maqola (omega-3, vitamin D, magniy) 5 bo'limgacha
  kengaytirildi. Maqola ~100 so'z bo'lsa Google indekslamaydi — yangi
  maqola kamida 4–5 bo'lim.
- **`*.fly.dev`** — `X-Robots-Tag: noindex, nofollow` (`/admin` dan tashqari):
  bitta indekslanadigan host.
- **Kontentsiz sahifalar** — `/reviews` (sharh yo'q), `/licenses` (raqam yo'q),
  `/offer` (yurist matni yo'q), `/loyalty` (ball/tavsiya/tug'ilgan kun o'chiq)
  `noindex` va sitemap'da yo'q; ikkalasi bitta predikatdan
  (`src/lib/seo/indexable.ts`). `/privacy` sitemap'da.
- **Title shabloni** — `[locale]/layout.tsx`: `%s — Go Vita`; `page-meta`
  title'lari allaqachon brendli va `absolute`, qo'lda brend qo'shilmaydi.
- **Mahsulot `lastmod`** — baza katalogida `products.updated_at` dan.
- **Feed'lar** — `/feeds/google.xml` (Merchant Center, uz) va
  `/feeds/yandex.yml` (YML, ru; `?lang=` almashtiradi): faqat sotuvdagi va
  ro'yxatdagi mahsulotlar, engine narxi (aksiya/kun taklifi bilan), haqiqiy
  eski narx, UZS, brend; GTIN yo'q — `identifier_exists=no`.
- **IndexNow** — `INDEXNOW_KEY` o'rnatilsa (faqat live), `afterProductChange()`
  narx yoki ombor o'zgarganda mahsulotning uz/ru URL'larini yuboradi; kalit
  fayli `/indexnow-key.txt`.
- **404 analitikasi** — `NotFoundView` `page_not_found` (yo'l + referrer,
  querysiz) hodisasini `lib/analytics/events.ts` orqali yuboradi.
- **JSON-LD**:
  - Product `brand` — ishlab chiqaruvchi (avval hamma mahsulotda "Go Vita");
  - o'ylab topilgan `datePublished`/`dateModified` va `priceValidUntil` olib tashlandi;
  - yetkazish narxi haqiqiy (chegaradan past — `shippingFee`);
  - `PharmacyOrDrugstore` → `Store` (litsenziya raqami hali yo'q);
  - WebSite + Store faqat bosh sahifada (Store kontaktda ham), har sahifada emas;
    `SearchAction` va `speakable` yo'q (Google ularni o'qimaydi);
  - kategoriya, brend va dastur sahifasida `CollectionPage` + `ItemList`
    (`isPartOf` — ichki WebSite tuguni); `BreadcrumbList` har doim bosh
    sahifadan boshlanadi;
  - yetkazish ikki va'da: Toshkent (`UZ-TK`, 0–1 kun) va viloyatlar (1–3 kun);
  - Organization va Store `sameAs` — bitta ro'yxat (`SAME_AS`).
- **2026-11-20 tekshiruvi** (jonli crawl, 268 URL): mahsulot title'ining oxirgi zaxira varianti
  brend qo'shilishidan oldin o'lchanardi (5 ta mahsulot 71–75 belgi bo'lib chiqardi) — endi
  `… | govita` bilan o'lchanadi va oxirida faqat nom qoladi; `/blog` (+ `ItemList`), `/ingredients`,
  `/quiz`, `/sale`, `/privacy` ga `BreadcrumbList` qo'shildi; mahsulot sahifasi o'zini nomlagan
  maqolalarga havola beradi (`HealthContext`, ≤ 3 ta). Infra: `http://govita.uz` → `https://govita.uz`
  → `https://www.govita.uz` → `/uz` — 3 sakrash (Coolify/Traefik'da bitta 301 ga qisqartirish kerak).
- **og:locale** — `uz_UZ` / `ru_RU` + `og:locale:alternate`.
- **Verifikatsiya** — `GOOGLE_SITE_VERIFICATION`, `YANDEX_VERIFICATION` env.
- **Kategoriya matnlari** — `src/lib/content/category-seo.ts`, 15 ta javon ×
  uz/ru, tibbiy va'dasiz (test tekshiradi).
- **Mock bug**: `productCount` `categoryId` bo'yicha sanalardi, javon esa
  `categorySlug` bo'yicha ko'rsatardi → "collagen", "herbal" bo'sh sahifa bo'lib
  menyu va sitemap'da turardi. Endi ikkalasi bir xil sanaydi.

### Qoidalar (yangi sahifa qo'shganda)

1. Metadata `buildPageMetadata` yoki `page-meta.ts` dagi helper orqali — qo'lda
   `title: \`${x} — Go Vita\`` yozilmaydi.
2. Title ≤ 70 belgi, so'rov so'zi oldinda, brend oxirida. Description 70–160.
3. Query-param varianti bo'lsa — `noindex: true` (canonical o'zi tushadi).
4. Bo'sh sahifa (0 mahsulot, 0 maqola) — 404 va sitemap'dan tashqarida.
   Ochiq qolishi kerak, lekin hali kontentsiz sahifa — `indexable.ts` dagi
   predikat bilan `noindex` + sitemap'dan chiqarish (ikkalasi bitta manbadan).
5. JSON-LD'da faqat haqiqiy ma'lumot: o'ylab topilgan sana, reyting, sharh,
   litsenziya yo'q (Google manual action xavfi, YMYL).
6. Reklama landing'i `/lp/<slug>` — slug katalogdagi javon, brend, mahsulot
   yoki `sale` bo'lsa ko'rsatiladi (`lib/marketing/campaign.ts`), aks holda 404;
   doim `noindex`.

### Modda sahifalari — tijoriy title (2026-12-26)

Planner: eng katta soʻzlar («магний б6» 6 600, «коллаген» 3 600, «kalsiy d3» 1 900, «biotin narxi» 170) aralash niyatli, landing — `/vitamins/*`. Asosiy tarkibi shu modda boʻlgan mahsulot bor 8 sahifa «купить / narxi» title va narxli description oldi (`content/vitamin-hub-seo.ts`). Moddani faqat tarkibida tutgan sahifalar (D3, sink, foliy, selen…) maʼlumot title'ida qoldi.

**Assortiment boʻshligʻi (kod emas, biznes qarori):** omega-3 — oyiga ~20 200 qidiruv («omega 3 narxi» 2 900), katalogda yoʻq; melatonin 8 260, ashvaganda 5 640, spirulina 5 310, ginkgo 4 920, L-karnitin 4 340, magniy sitrat 8 500.

### Maqsad va belgi sahifalari — qidiruvdagi nom (2026-12-26)

Google takliflari (gl=uz) boʻyicha tekshirildi: «Качественный сон», «Память и внимание» sarlavhalari boshqa maʼnoda qidiriladi,
vitamin uchun — «витамины для сна», «витамины для памяти и внимания». Title'dagi nom — `content/topic-search-names.ts`
(sarlavha oʻzgarmaydi). `shelf` — mahsulot bor boʻlsa «какие лучше, цены» shabloni; `title` — tonometr/termometr sahifalari
(ilgari «Контроль давления дома: какие витамины выбрать» edi). Yangi mavzu yozganda avval qidiruv taklifini tekshiring.

## 2. Ishga tushirishda — sizdan (1-hafta)

| # | ish | ta'sir | murakkablik |
|---|---|---|---|
| 1 | Google Search Console: domen tasdiqlash, `sitemap.xml` yuborish | Yuqori | Past |
| 2 | Yandex.Webmaster: tasdiqlash, sitemap, region = Toshkent | Yuqori | Past |
| 3 | Google Business Profile + Yandex Business + 2GIS kartochkasi (manzil, soat, telefon — saytdagi bilan **bir xil**) | Yuqori | Past |
| 4 | `NEXT_PUBLIC_SITE_URL=https://www.govita.uz`, www/non-www bitta yo'nalishga 301 | Yuqori | Past |
| 5 | Litsenziya raqami → `BRAND.legal.licence` (YMYL ishonch signali) | O'rta | Past |
| 6 | Haqiqiy logo fayli → Organization `logo` | Past | Past |

## 3. Kontent (1–3 oy) — top-3 ning asosiy dvigateli

Kalit so'zlar **taxmin** — Google Keyword Planner va Yandex Wordstat bilan
tasdiqlash kerak:

- Tijoriy (kategoriya/mahsulot): "vitaminlar sotib olish", "vitamin d3 narxi",
  "omega 3 sotib olish toshkent", "купить витамины ташкент", "магний B6 цена".
- Brend: "swiss energy vitamin", "dr frei tonometr", "delical".
- Ma'lumot (blog/mavzu): "vitamin d yetishmasligi belgilari", "какие витамины
  пить осенью", "homiladorlikda qaysi vitaminlar".

Reja:
- Haftasiga 2 maqola (uz + ru) — `/blog`, har biri 1–3 mahsulotga havola;
  hozir atigi 3 ta. Raqobatchilar yuzlab maqola bilan turibdi.
- Har bir mahsulotga noyob tavsif (ishlab chiqaruvchi matnini ko'chirish emas),
  tarkib jadvali, savol-javob.
- **Haqiqiy sharhlar** — buyurtmadan keyin Telegram orqali so'rash. Sharh
  yulduzchalari qidiruvda CTR ni sezilarli oshiradi.
- Haqiqiy ekspert (shifokor, rozilik bilan) — `/experts` qaytadi va
  `reviewedBy` paydo bo'ladi (YMYL uchun eng kuchli ishonch signali).

## 4. Havolalar va brend (doimiy)

- Brend saytlari (Swiss Energy, Dr. Frei) "qayerdan sotib olish" sahifasida
  rasmiy distribyutor sifatida havola.
- O'zbek media (kun.uz, gazeta.uz, daryo.uz) — PR maqolalar, ekspert izohlari.
- Hamkor dorixonalar (`/where-to-buy`) — o'z saytlarida havola.
- Spam/havola sotib olish yo'q — Google va Yandex jazolaydi.

## 5. O'lchash

Har oy: GSC/Yandex.Webmaster'da top so'rovlar, o'rin, CTR; indeksdagi sahifalar
soni = sitemap'dagi soni bo'lishi kerak. Core Web Vitals — GSC hisobotidan
(maydon ma'lumoti), Lighthouse emas.

## AI qidiruv: kuzatuv va monitoring (2026-11)

**Trafik.** `channelOf()` (`lib/journey/model.ts`) ChatGPT, Perplexity, Gemini, Copilot va Claude'dan kelgan tashrifni «AI qidiruv» kanaliga yig'adi (utm_source yoki referrer bo'yicha; ChatGPT havolaga `utm_source=chatgpt.com` qo'shadi). `gemini.google.com` Google qidiruvga tushmaydi. Hamma AI trafikni aniqlab bo'lmaydi: referrer'siz o'tishlar «Bevosita» ga ketadi.

**Crawler siyosati.** `robots.txt` da `*` hamma uchun ochiq (Googlebot, Bingbot, YandexBot, OAI-SearchBot, PerplexityBot; GPTBot ham). GPTBot (model treningi) alohida yopilmaydi: brend tanilishi ustun. Yopish kerak bo'lsa — `lib/seo/robots.ts` ga alohida `User-Agent: GPTBot` guruhi, `OAI-SearchBot` ochiq qoladi.

**Oylik AI-ko'rinish tekshiruvi** (har oy bir xil savollar, ChatGPT Search / Gemini / Perplexity / Copilot'da; qayd: GoVita tilga olindimi, havola berildimi, qaysi sahifa, raqobatchi kim). Bu tajriba, platforma reytingi emas. Natija jadvali `docs/AI-KORINISH.md` da.

Savollar (uz, ru — har biri alohida yoziladi, tarjima emas):
- magniy B6 va magniy sitrat farqi nima? / чем отличается магний B6 от цитрата магния?
- magniy uyquga ta'sir qiladimi? / помогает ли магний при бессоннице?
- multivitamin qanday tanlanadi? / как выбрать мультивитамины?
- shipuchi vitaminlar oddiy tabletkadan nimasi bilan farq qiladi? / шипучие витамины или таблетки — в чём разница?
- bolalar uchun multivitamin 7 yoshdan / мультивитамины для детей с 7 лет
- Toshkentda vitamin yetkazib berish / доставка витаминов в Ташкенте
- vitamin C shipuchi sotib olish Toshkent / купить шипучий витамин С в Ташкенте
- kalsiy D3 K2 komplekslari / кальций D3 K2 комплекс
- BAD va dori farqi nima? / чем БАД отличается от лекарства?
- eng yaxshi omega-3 / лучшая омега-3 (GoVita'da Omega-3 mahsuloti yo'q: bu savolda ko'rinishni kutmaymiz)

## Hublar: tartib

Hub faqat katalogda haqiqiy mahsuloti bor mavzuga quriladi (mahsulotsiz hub trafik beradi, sotmaydi).
- **Magniy** — `dr-frei-antistress-magniy-20` + `magniy-b6-va-magniy-sitrat-farqi`, `magniy-va-uyqu`. Birinchi.
- **Multivitamin** — `dr-frei-multivitamins-biotin-20`, `dr-frei-kids-multivitamins-20` + `multivitamin-qanday-tanlash`.
- **Kalsiy + D3 + K2** — `swiss-energy-calcivit-30` (alohida D3 mahsuloti yo'q).
- **Omega-3**: katalogda mahsulot yo'q; mavzu maqolada (`omega-3-nima-uchun-kerak`) qoladi, hub yo'q. Mahsulot qo'shilgach ochiladi.

**Maqola ichki havolalari** (`lib/content/related-articles.ts`): maqola oxiridagi «Yana o'qing» endi ro'yxat tartibi bilan emas, mavzu bo'yicha tanlanadi: avval `relatedArticleSlugs` (muharrir tanlovi, masalan ikki magniy maqolasi bir-biriga), keyin umumiy mahsulotlar ulushi, keyin kategoriya, keyin sana. Yangi maqolada mavzudosh maqola bo'lsa `relatedArticleSlugs` ni yozing.

## Search Console oʻqishi — 2026-12-27 (28 kun, 25-dekabrgacha)

| | Klik | Koʻrsatish | CTR | Oʻrin |
|---|---|---|---|---|
| Hammasi | 119 | 14 300 | 0,8% | 22,1 |
| **Faqat Oʻzbekiston** | **107** | 5 920 | 1,8% | **6,7** |
| Google AI javoblari (hamma davlat) | 50 | 2 340 | 2,1% | — (238 sahifa) |

- **Oʻrinni faqat `country=uzb` bilan baholang.** Ruscha maʼlumot maqolalari (magniy, sink, K2)
  boshqa davlatlarda 25–60-oʻrinda turadi va umumiy oʻrtachani buzadi; ular xaridor emas.
- Indeksda 499 sahifa. Yangi Picot yosh sahifalari chiqqanining ertasiga soʻrovsiz indekslangan —
  «Request indexing» faqat eski, ikki haftadan beri kirmagan sahifaga kerak.
- Oʻzbekistonda eng koʻp qidirilgan soʻzimiz — **«аминоморин форте»** (barcha yozilishi bilan
  ~400 koʻrsatish, 5–9-oʻrin, CTR ~1%): «состав», «инструкция», «цена в ташкенте». Sarlavha nom bilan
  boshlanadi (`productSearchName`), davlat Xitoyga tuzatildi (0056). Qolgani — toʻliq tarkib va
  doza: qadoq ichidagi yoʻriqnoma rasmi kerak (egasidan).
- Oʻzbekcha yozilish: «**A vitamini bor mahsulotlar**» (vitamin A qaysi… emas), «**ichish tartibi**»,
  «qaysi payt ichiladi», «magniy **B6** qachon ichiladi». Maqola sarlavhasi (`<title>`) shularga
  moslanadi — `content/article-search-titles.ts`; sahifadagi sarlavha oʻzgarmaydi.
- Yandex: Alisa AI hisobotida hali maʼlumot yoʻq (koʻrsatish kam); sayt hududi belgilanmagan.

## Search Console oʻqishi — 2027-01-02 (28 kun, 31-dekabrgacha)

| | Klik | Koʻrsatish | CTR | Oʻrin |
|---|---|---|---|---|
| Hammasi | 126 | 14 100 | 0,9% | 20,9 |
| **Faqat Oʻzbekiston** | **114** | 5 900 | 1,9% | **6,2** |
| Oʻzbekiston, 3 oy | 181 | 9 200 | 2,0% | 6,4 |

- Indeksda **537**, sitemap'da 536 — deyarli hammasi indeksda. Indeksdan tashqaridagi 484 ning 468 tasi atayin:
  redirect 170, `noindex` 149 (filtr/qidiruv/kabinet), alternate canonical 149 (`?sort`, `?brand`, `contact?about=`).
  404 — 4 ta: `/&`, `/$` (JS satrlari), `/uz/products/collagen` (boʻsh javon, toʻgʻri 404), `/ru/brands/dolphi` —
  18+ mahsulot sahifasidagi brend havolasi 404 ga olib borardi (tuzatildi: 18+ brend nomi havolasiz).
- **Asosiy boʻshliq — tijoriy soʻrovlar.** Oʻzbekistondan 3 oyda «narxi / цена / купить» soʻzli soʻrovlar deyarli yoʻq
  (eng kattasi «амино марин форте цена в ташкенте» — 15 koʻrsatish). Trafik maʼlumot maqolalaridan
  («… qaysi mahsulotlarda bor», «… qachon ichiladi») va Aminomorin Forte'dan keladi. «магний б6», «витамин д3»,
  «kalsiy d3» kabi soʻzlarda sayt koʻrinmaydi — bu kontentdan koʻra ishonch signallari (Google Business Profile,
  havolalar, brend qidiruvi) masalasi, §2 va §4.
- Aminomorin Forte: `/ru/product/aminomorin-forte-30` — 234 koʻrsatish, 5,8-oʻrin, 3 klik (1,3%). Title 2026-12-27 da
  nom bilan boshlandi — natijani 2027-01-10 dan keyin solishtiring.
- «Sahifa kerak» (admin → Talab tahlili): yod (3 830/oy) va kaliy (1 600/oy) — `/vitamins/iodine` va
  `/vitamins/potassium` qoʻshildi (`health-topics-demand.ts`, `subjects.ts` dagi `topic`).
