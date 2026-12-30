# Admin panel — `/admin`

Saytning o'z boshqaruv paneli: mahsulotlar, kategoriyalar, brendlar,
buyurtmalar va administratorlar. Shopflow ishlatilmaydi.

## Qanday ishlaydi

```
Sayt (Next.js)  ──►  CatalogEngine  ──►  Postgres (DATABASE_URL)
                         │                 └─ bo'sh yoki ishlamasa ↓
                         └──────────────►  o'rnatilgan katalog (shopflow/mock.ts)
Buyurtma  ──►  orders jadvali (GV-000123)  ──►  Telegram xabari (operatorga)
Admin     ──►  /admin  ──►  saqlash  ──►  revalidateTag + revalidatePath ──► sayt darhol yangilanadi
Rasm      ──►  Tigris (Fly object storage)  ──►  https://<bucket>.fly.storage.tigris.dev/...
```

- **Hech qachon bo'sh do'kon yo'q.** Baza o'qilmasa yoki unda hali mahsulot
  bo'lmasa, sayt o'rnatilgan katalogni ko'rsatadi va log'ga yozadi
  (`src/lib/catalog/db.ts`). 2026-10 dagi "hamma narsa o'chib ketdi" xatosi aynan
  "hech narsa" deb javob bergan manbaga ishonishdan bo'lgan.
- **Buyurtma avval bazaga yoziladi**, keyin Telegram'ga. Baza bo'lsa Telegram —
  ogohlantirish, yozuvning o'zi emas.
- **Narx serverda** bazadagi qiymat bo'yicha qayta hisoblanadi
  (`lib/cart/reprice.ts`) — admin narxni o'zgartirsa, eski savatdagi narx o'tmaydi.
- `DATABASE_URL` yo'q bo'lsa `/admin` 404 qaytaradi va sayt avvalgidek ishlaydi.

## Ishga tushirish (bir marta)

Sayt, baza va rasmlar Fly.io'da — qadamlar: **[`DEPLOY-FLY.md`](DEPLOY-FLY.md)**
(`fly mpg create` → `fly mpg attach` → `fly storage create` → `fly secrets set`
→ `fly deploy`). Migratsiyalar har deploy'da `release_command` bilan yuradi.

Kerakli secret'lar: `DATABASE_URL` (`fly mpg attach` qo'yadi),
`ADMIN_SESSION_SECRET` (≥ 32 belgi), `ADMIN_SETUP_TOKEN` (≥ 16 belgi, birinchi
admin yaratilgach o'chiriladi), ixtiyoriy Tigris (`AWS_*`, `BUCKET_NAME`).
`/admin/integrations` ichidan Telegram operator yoki Resend Email sozlamalarini
saqlamoqchi bo'lsangiz, `INTEGRATION_ENCRYPTION_KEY` ni `openssl rand -hex 32`
bilan yarating va deploy secret sifatida qo'ying. Keyin uni o'zgartirmang yoki
yo'qotmang: u Postgresdagi maxfiy qiymatlarni ochish uchun kerak. Analytics
ID’larini paneldan boshqarish uchun build vaqtida `ADMIN_ANALYTICS_CSP=on` ni
qo'ying va qayta deploy qiling; bu CSP’da faqat qo'llab-quvvatlangan analytics
vendor hostlarini ochadi. Maxfiy qiymatlarni chatga yoki kodga yozmang.

### 5. Birinchi kirish

1. `https://www.govita.uz/admin/setup` — sozlash kaliti (`ADMIN_SETUP_TOKEN`),
   ism, email, parol (≥ 12 belgi). Sahifa birinchi admin yaratilgach yopiladi.
2. Katalog **o'zi** bazaga ko'chadi: server birinchi marta baza bilan ishga
   tushganda, `products` bo'sh bo'lsa, o'rnatilgan katalog (30 mahsulot,
   15 kategoriya, brendlar) yoziladi va `site_settings.catalog.seededAt` belgisi
   qo'yiladi (`src/lib/admin/seed.ts`, `instrumentation.ts`). Belgi bor ekan bu
   qayta ishlamaydi — admin o'chirgan mahsulot qaytib kelmaydi. Yetishmaganini
   qo'lda olib kelish: `/admin/products` dagi «Saytdagi N ta mahsulot hali
   panelda yo'q» kartasi → «Panelga olish» (takror bosish xavfsiz: faqat
   yo'g'ini qo'shadi, rasmi ham kesmasi ham bo'sh mahsulotga saytdagi rasmni
   yozadi, boshqa hech narsani o'zgartirmaydi). Ataylab o'chirilgan bo'lsa —
   «Kerak emas» (`site_settings.catalog.importDismissed`).
3. `fly secrets unset ADMIN_SETUP_TOKEN -a govita`.

## Bo'limlar

Dizayn — saytning V3 uslubi: oq fon, `tile` kartalar, qora (`ink`) tugmalar,
yashil yo'q (`src/components/admin/ui.tsx`).

| bo'lim | nima qiladi |
|---|---|
| Bosh sahifa | hozir saytdagilar, tashrif / konversiya / buyurtma / savdo / o'rtacha chek (oldingi davr bilan), «E'tibor talab qiladi» (yangi buyurtmalar, tashlab ketilgan savatlar, kursi tugayotganlar, ochiq murojaatlar), kunlik grafiklar, sayt voronkasi, kanallar |
| Analitika | tashrif, sessiya, sahifa ko'rish, konversiya; kanallar jadvali (tashrif → xaridor → savdo), mahsulot qiziqishi (ko'rdi / savatga / sotildi), qurilmalar, sahifalar, saytdagi qidiruvlar |
| Buyurtmalar | sukut — **bosqichlar doskasi** ([pastda](#buyurtmalar-doskasi-0060)); «Roʻyxat va hisobot» (`?view=list`): toʻlov ustuni, holat va davr chiplari, qidiruv, manba, CSV; tafsilotda mijoz profili va «Saytdagi yo'li» havolasi |
| Mijozlar | telefon bo'yicha birlashtirilgan mijozlar: bosqich (yangi / qayta / VIP / faolligi pasaygan), jami xarid, oxirgi xariddan beri kunlar; profilda buyurtmalar, xarid oralig'i, saytdagi harakatlari (barcha qurilmalar), izohlar |
| Mijozlar yo'li | saytga kirgan har bir odam: manba, bosqich (kirdi → mahsulot ko'rdi → savat → rasmiylashtirish → sotib oldi), savatdagi mahsulotlar, tashriflar bo'yicha harakatlar tarixi |
| Voronka | sayt voronkasi va har bosqichdagi yo'qotish (retarget segmentiga havola) + buyurtma bajarilishi va holatlar kanbani |
| Segmentlar va retarget | avtomatik auditoriyalar: kursi tugayapti (25–40 kun), bir marta sotib olgan, 60+ kun, yo'qotilgan (180+), VIP, yangi (7 kun), savatni tashlab ketgan, rasmiylashtirishda to'xtagan, ko'rib ketgan. CSV (jamoa), Meta Custom Audience va Google Customer Match (SHA-256) eksporti, Telegram orqali shaxsiy xabar (`{ism}`) |
| Vitrina | bannerlar (bosh sahifa slayderi, header ostidagi qator, katalog sahifalari — muddat, taymer, bosishlar soni), eʼlon qatori (TopBar), bugungi taklif (hozirgi + navbat). Pastda batafsil |
| Aksiyalar | foizli chegirma, 2+1, summadan bepul yetkazish — mahsulotlar, boshlanish/tugash, yoqish/o'chirish. Jadvalda qator bo'lmasa kod ichidagi aksiyalar ishlaydi; «Panelga olish» ularni tahrirlanadigan qiladi. Pastda mahsulot chegirmalari (eski narx + muddat) |
| Promokodlar | kodlar ro'yxati (holat: faol / tugagan / shaxsiy; manba bo'yicha), ishlatildi / limit, kod keltirgan buyurtma va tushum, 30 kunlik ko'rsatkichlar; yaratish (kod qo'lda yoki avtomatik `GV-7K3P9Q`), tahrir, o'chirish (faqat ishlatilmagan — ishlatilgani faqat faolsizlantiriladi), N ta bir martalik kod toʻplami → CSV (SMS/Telegram uchun); «Birinchi buyurtma chegirmasi» kartasi (yoqish, foiz). Buyurtma sahifasida promokod / birinchi buyurtma qatori. Pastda [Promokodlar](#promokodlar) |
| Sodiqlik | `/admin/loyalty`: keshbek (yoqish, %, minimal buyurtma, ball bilan toʻlash ulushi, muddat), doʻstni taklif qilish (doʻst chegirmasi, mukofot — ball yoki promokod, oylik limit), tugʻilgan kun (profil formasi, necha kun oldin, oqim holati); majburiyat / berilgan / ishlatilgan / muddati tugagan, eng faol taklif qiluvchilar. Mijoz sahifasida balans, ball tarixi, tavsiya kodi, tugʻilgan kun roziligi va «Balansni tuzatish» (izoh majburiy). [MARKETING.md](MARKETING.md#5f-sodiqlik-keshbek-tavsiya-tugʻilgan-kun-bannerlar-ab-adminloyalty) |
| Kampaniyalar | yuborilgan xabarlar (Telegram / SMS / Telegram→SMS, shaxsiy promokod): auditoriya, yuborildi, yetkazildi, bosildi, buyurtma, tushum, konversiya |
| Avtomatlashtirish | `/admin/flows`: 5 ta oqim (savat, birinchi xarid, kurs, qaytarish, omborga keldi) — yoqish/oʻchirish, hozir oqimda, 30 kunlik yuborildi / bosildi / qaytdi / tushum; muharrir: qadamlar (muddat, kanal, havola, promokod), uz/ru matn, oʻzgaruvchi chiplari, jonli koʻrinish va SMS qismlari; «Bir marta ishga tushirish». [MARKETING.md](MARKETING.md#5e-sms-avtomatlashtirish-va-atributsiya-adminflows-adminmessages) |
| Xabarlar | `/admin/messages`: har bir SMS/Telegram xabari — kanal, holat, manba (oqim/kampaniya) filtrlari, yashirilgan telefon, sabab, bosishlar; obunadan chiqqanlar soni |
| UTM havolalar | havola yaratish + `utm_campaign` bo'yicha natija (tashrif, xaridor, savdo) |
| Mahsulotlar | Mahsulotlar / Kategoriyalar / Brendlar — bitta tab qatori. Holat chiplari (sotuvda / tugagan / chegirmada / rasmsiz / sotuvdan olingan), kategoriya va brend filtri, saralash (tartib, nom, narx, yangi), o'rnatilgan katalogdan import, yangi, tahrir (uz/ru). Rasmlar: saytdagi rasmlardan tanlash oynasi (`public/products`, `public/images/products/c-*.png`, `public/images/stock` — so'rov paytida o'qiladi, `lib/admin/repo-images.server.ts`), tartib strelkalari, Tigris bo'lsa yuklash. Kategoriya selekti yonida «+ Yangi kategoriya». Saqlash saytni darhol yangilaydi |
| Ombor | mahsulot formasida «Ombordagi soni» (bo'sh — kuzatilmaydi) va «Kam qoldi chegarasi»; ro'yxatda ombor tugmasi («12 ta», «kam: 3», «tugagan», «kuzatilmaydi») → ± / aniq son / kuzatmaslik oynasi (izoh bilan), «Kam qolganlar» chipi, standart chegara kartasi; tahrir sahifasida «Ombor tarixi» |
| Kutayotganlar | `/admin/waitlist`: mahsulot × omborni / narxni kutayotganlar soni, «Hozir xabar yuborish», so'rovlar (telefon yashirin, bosilganda to'liq), holat va tur chiplari, bekor qilish, CSV |
| Kategoriyalar | kartalar setkasi (rasm, uz/ru nom, mahsulot soni), `categories/new`, `categories/[slug]` tahrir; slug bo'sh bo'lsa uz nomdan; mahsuloti bor kategoriya o'chirilmaydi |
| Brendlar | qo'shish (slug nomdan), tahrir, o'chirish, mahsulot soni |
| Telegram klub | [`BOT-ADMIN.md`](BOT-ADMIN.md) |
| Savdo qoidalari | `/admin/commerce` — yetkazish (bepul yetkazish chegarasi, kuryer narxi, viloyatlar muddati uz/ru, bugun yetkazish chegarasi SS:DD), upsell zinapoyasi (yoqish, 3 qadam foizi xavfsiz to'plamdan, bepul sovg'a), obuna (birinchi / keyingi %), savat takliflari (bepul yetkazishgacha qancha qolsa), pop-up'lar (welcome / exit / quiz: yoqish, kechikish, qayta ko'rsatish kuni, sarlavha/matn uz/ru). Har kartada «Mijoz ko'radi» qatori, «Standartga qaytarish», «Oxirgi o'zgartirgan». Pastda [Savdo qoidalari](#savdo-qoidalari) |
| Integratsiyalar | GA4, GTM, Yandex Metrika (+ Vebvizor), Meta Pixel, Google Search Console / Yandex Webmaster / Bing tasdiqlash kodi, Telegram operator, Resend, SMS — Eskiz (+ test SMS, ʻ→' sozlamasi); saytning o'z kuzatuvi holati |
| Administratorlar | qo'shish, o'chirish (o'zini va oxirgisini emas), parol almashtirish, barcha qurilmalardan chiqish |

## Vitrina — `/admin/storefront`

Uchta tab, hammasi saqlash bilan saytni darhol yangilaydi (`revalidateTag("merch")`,
taklifda `catalog` ham, + `revalidatePath("/", "layout")`). Saytdagi o'qish
`src/lib/merch/store.ts` (kesh, tag `merch`, xato bo'lsa jim — o'rnatilgan
ko'rinish), sof qism `src/lib/merch/model.ts` (testli).

- **Bannerlar** (`banners`, 0008). Joyi: `hero` (bosh sahifa slayderi),
  `strip` (header ostidagi ingichka qator, har sahifada), `category` (katalog
  va kategoriya sahifasida setka ustida; qidiruvda yo'q). uz/ru sarlavha,
  qo'shimcha matn, tugma; havola — saytdagi yo'l yoki `https://` (`safeHref`,
  boshqasi rad etiladi); rasm — saytdagi rasmlar oynasi yoki Tigris yuklash,
  telefon uchun alohida rasm ixtiyoriy; fon ochiq/qora; muddat (Toshkent vaqti).
  **Taymer faqat tugash sanasi bilan** — baza `check` bilan ham ushlaydi.
  Banner muddatidan oldin ko'rinmaydi, tugash daqiqasida ochiq sahifadan ham
  yo'qoladi (`useUnexpired`). **A/B test**: ikki banner bitta kalit bilan A/B
  variant — tafsilot [MARKETING.md](MARKETING.md#bannerlar-ab-testi). **Faol slayder banneri bo'lmasa — `home.slides`
  dagi o'rnatilgan slaydlar aynan avvalgidek**; oxirgi banner sahifada tugasa
  ham o'rnatilgan slaydlar qaytadi: hero hech qachon bo'sh emas.
  Bosishlar: `trackPromotionClick` (`lib/analytics/events.ts`, GA4
  `select_promotion`) + `POST /api/b/:id` beacon — bot UA, boshqa sayt
  so'rovi va bitta manzildan 30 daqiqada takror bosish sanalmaydi.
- **Eʼlon qatori** — `site_settings` → `storefront.announcements` (JSON,
  ≤ 5 qator: uz/ru matn, havola, tugash vaqti, taymer, yoqilgan). Kompyuterda
  TopBar o'rtasida (havolalar o'rnida), telefonda header ustida; bir nechta
  bo'lsa 6 soniyada almashadi (hover/fokusda to'xtaydi, pauza tugmasi,
  reduced-motion'da aylanmaydi). Yoqilgan qator bo'lmasa — odatiy TopBar.
- **Bugungi taklif** (`deals`, 0008) — mahsulot + foiz yoki yangi narx +
  boshlanish/tugash (sukut: hozir → bugun 23:59 Toshkent). Navbatga keyingi
  kunlar uchun ham qo'yiladi; ikki taklif vaqti **ustma-ust tushmaydi**
  (`exclude using gist`).

### Bugungi taklif narxi qanday ishlaydi (qaror)

Mahsulot qatori (`price`/`old_price`/`sale_ends_at`) **o'zgartirilmaydi**.
Taklif — jadvaldagi yozuv; narx har o'qishda o'sha paytdagi soat bilan
hisoblanadi (`lib/catalog/deals.ts` → `dealPrice`, `CatalogEngine.resolveProduct`
ichida). Sabablar:

- Taklif boshlanishi/tugashi paytida hech qanday jarayon uyg'oq turishi shart
  emas (cron yo'q) — keshdagi ro'yxatda kelgusi taklif bor, oyna o'qishda tekshiriladi.
- Qatorni o'zgartirish varianti taklif tugagach eski narxni «tiklash»ni talab
  qilardi; admin shu orada narxni o'zgartirsa, tiklash uni bosib ketardi.
- Buyurtma action'i narxni o'sha engine'dan oladi (`shopflow.getProduct` →
  `repriceOrder`), shuning uchun checkout aynan sahifadagi narxni oladi va
  oynadan tashqarida taklif narxida sotib bo'lmaydi.

Taklif davomida: `oldPrice` = taklifdan oldingi **haqiqiy** narx (mahsulotning
o'z chegirmasi bo'lsa, o'sha chegirma narxi — o'ylab topilgan «eski narx»
yo'q), `price` = foiz (yuzlikkacha yaxlitlanadi) yoki yangi narx, `saleEndsAt`
= taklif tugashi — PDP'dagi haqiqiy taymer va brauzerdagi `livePrice` narxni
aynan o'sha soniyada qaytaradi. Yangi narx hozirgidan past bo'lmasa taklif
hech narsa qilmaydi. Bosh sahifadagi «Bugungi taklif» bloki faqat taklif
amalda bo'lganda (va mahsulot sotuvda bo'lsa) chiziladi. Kesh: katalog 60 s,
sahifalar ISR 300 s — boshlanish bosh sahifada 5 daqiqagacha kechikishi
mumkin, lekin **narx serverda har doim to'g'ri**.

## Saytning o'z kuzatuvi (mijozlar yo'li)

- Brauzer: `src/lib/journey/client.ts`. `lib/analytics/events.ts` dagi har bir
  GA4 hodisasi (`view_item`, `add_to_cart`, `begin_checkout`, `search`…) va har
  bir sahifa ko'rish shu yerga ham yoziladi; savat holati `CartJourney` orqali.
  Sessiya — `sessionStorage` (30 daqiqa jimlik), kirish manbasi (landing +
  referrer) har paket bilan yuboriladi. Bot va `navigator.webdriver` sanalmaydi.
- Server: `POST /api/t` (`src/lib/journey/collect.ts`) — `gv_vid` httpOnly
  cookie (1 yil), `visitors` + `visitor_events` (0006 migratsiya). Bosqich faqat
  oldinga siljiydi. 400 kundan eski hodisalar o'chiriladi.
- Buyurtma: checkout `linkOrderToVisitor` — telefon, ism, `orders.visitor_id`,
  server tomonidagi `purchase` hodisasi. Shu tufayli bitta mijozning bir nechta
  qurilmasi telefon bo'yicha birlashadi.
- O'qish: `src/lib/admin/crm.ts` (voronka, kanallar, mahsulot qiziqishi),
  `segments.ts` (auditoriyalar), `segment-export.ts` (CSV, xesh).

## Buyurtmalar doskasi (0060)

`/admin/orders` — chapdan oʻngga bosqichlar (`lib/orders/stage.ts` sof qoida, `lib/admin/order-board.ts` oʻqish, `components/admin/OrderBoard.tsx`):

1. **Buyurtma bermadi** (`lib/admin/warm-leads.ts`) — faqat **telefoni maʼlum** odamlar: savatga solgan / buyurtma formasini ochgan (14 kun), bot savati, yangi ariza, mahsulot koʻrgan (7 kun). Anonim tashriflar chiqmaydi. Mijoz formaga yozib, yubormagan raqam **yigʻilmaydi** (siyosat 3-boʻlim).
2. **Toʻlanmadi** (qizil) — onlayn toʻlov tanlangan, pul kelmagan (`awaitsPayment`).
3. **Yangi buyurtma** — toʻlangan yoki naqd. 4. **Tasdiqlandi**. 5. **Yoʻlda** (tashuvchi bilan). 6–7. **Yetkazildi**, **Bekor qilindi** — oxirgi 7 kun.

- Har kartada toʻlov belgisi (`PAYMENT_MARK`), keyingi qadam tugmasi va holatni kim oʻzgartirgani (audit jurnalidan; tashuvchi oʻzi oʻzgartirgan boʻlsa — yozilmaydi).
- **Himoya**: `moveOrder` (`_actions/orders.ts`) toʻlanmagan yoki puli qaytarilgan onlayn buyurtmani tasdiqlash / joʻnatishga oʻtkazmaydi — doska, buyurtma sahifasi, «Holat va izoh» va AI yordamchi uchun bitta yoʻl. BTS va Yandex kartalari ham bunday buyurtmada chiqmaydi. Mijoz naqd toʻlamoqchi boʻlsa — sahifada «Naqd toʻlovga oʻtkazish» (belgi bilan, auditda).
- **«Toʻlovni eslatish»** (`lib/orders/payment-reminder.ts`): bot chati boʻlsa Telegram, boʻlmasa SMS (Eskizda shablon tasdiqlangan boʻlishi shart). Toʻlov havolasi (`/track`) va doʻkon telefoni bilan. 3 soatda bir, jami 3 marta; yetib bormagan boʻlsa darhol qayta mumkin. SMS 22:00–08:00 da ertalabga suriladi. Eslatmadan keyin 6 soat davomida avtomatik bekor qilish toʻxtab turadi.
- **Mijozga xabarlar** har bosqichda oʻzi ketadi: qabul qilindi → toʻlov qabul qilindi (`notifyCustomerOfPayment`) → tasdiqlandi → yoʻlda → yetkazildi / bekor qilindi. Botda boʻlsa Telegram, boʻlmasa SMS (Eskiz ulangan va `/admin/flows` → «Buyurtma SMS'lari» yoqilgan boʻlsa).
- **«Savatni eslatish»**: buyurtma yoʻq — qonunan reklama, shuning uchun marketing navbati qoidalari (rozilik, STOP, 09:00–18:00, chastota). Rozilik boʻlmasa tugma «faqat qoʻngʻiroq» deydi.

## Promokodlar

Migratsiya `0007_promo_codes.sql`: `promo_codes` (kod — katta harf, PK),
`promo_redemptions` (kod × buyurtma unikal, `(code, phone9)` indeks),
`orders.promo_code`. Chegirma qatori `orders.totals.adjustments` da
(`{kind:"promo",code,amount}` yoki `{kind:"first_order",percent,amount}`), u
`totals.discount` va `total` ga allaqachon kiritilgan.

**Qoidalar** (`src/lib/promo/rules.ts`, sof, testli):

- Promokod taklif (upsell, dastur, sovg'a) yoki obuna narxidagi qatorga
  **qo'shilmaydi** — `promotionApplies` tamoyili. Sayt aksiyasi (foiz, 2+1)
  qatorga avval qo'llanadi, kod qolgan narxdan hisoblanadi.
- Foiz — mos qatorlar summasidan; qat'iy summa — mos qatorlar summasidan oshmaydi.
- `min_subtotal` — taklif va aksiyalardan keyingi savat summasi (yetkazishsiz).
- Buyurtmaga **bitta** kod. Birinchi buyurtma chegirmasi va kod **qo'shilmaydi** —
  kattasi qo'llanadi; teng bo'lsa birinchi buyurtma (shaxsiy kod behuda sarflanmaydi).
- Bepul yetkazish chegarasi bu chegirmadan **oldin** o'lchanadi.
- Bekor qilingan buyurtma kodni qaytarmaydi (`uses` kamaymaydi).

**Atomiklik** (`src/lib/promo/server.ts` → `placeOrder`): bitta tranzaksiyada
telefon bo'yicha `pg_advisory_xact_lock`, kod qatori `for update`, limitlar
qayta tekshiriladi, buyurtma yoziladi, `promo_redemptions` qatori, `uses + 1`.
`max_uses = 1` kodni ikki parallel buyurtma ololmaydi — ikkinchisi
`promo_invalid` (`exhausted`) oladi, savat kodni olib tashlab sababini aytadi,
mijoz qayta yuboradi. Savatdagi tekshiruv (`app/actions/promo.ts`) faqat
maslahat: narxlar katalogdan, rate limit — kodli 15 / telefonli 40 ta / 10 daq / IP.

**Birinchi buyurtma chegirmasi** — `site_settings` `discount.firstOrder`
(`{"enabled":true,"percent":10}`, default `COMMERCE.discounts.firstOrderPercent`).
Baza bo'lsa (`ORDERS_IN_DB`): telefonning bekor qilinmagan oldingi buyurtmasi
bo'lmasa avtomatik qo'llanadi, savat telefon kiritilgach ko'rsatadi. Baza
bo'lmasa — avvalgidek: faqat eslatma, operator qo'llaydi. Welcome kartasi,
`/loyalty` va savat matni rejimga qarab (`lib/promo/offer.ts` → `FirstOrderOffer`:
`auto` / `operator` / `off`); o'chirilgan bo'lsa hech narsa va'da qilinmaydi.

**Keyingi bosqichlar uchun API:**

```ts
import { issuePromoCode, issuePromoCodeBatch } from "@/lib/promo/server";
const code = await issuePromoCode({
  kind: "percent", value: 10,          // yoki "fixed", soʻmda
  phone: "+998 90 123 45 67",          // ixtiyoriy — shaxsiy kod
  ttlHours: 72, source: "birthday",    // manual|campaign|flow|referral|birthday|first-order
  campaignId: "bd-2026-10", minSubtotal: 200_000, // ixtiyoriy
}); // → "GV-7K3P9Q" (default: bir martalik, 1 telefon — 1 marta)
```

## Ombor va kutayotganlar (0009)

- `products.stock_qty` `null` — son kuzatilmaydi, mahsulot avvalgidek faqat
  `in_stock` bilan ishlaydi. Son kiritilsa `in_stock` undan aniqlanadi (0 → tugagan).
- **Buyurtma**: `saveOrderToDb` bitta tranzaksiyada buyurtmani yozadi va har
  mahsulotdan `update … set stock_qty = stock_qty - n where stock_qty >= n`
  bilan oladi (mahsulotlar id bo'yicha tartibda — deadlock yo'q). Yetmasa
  tranzaksiya qaytadi va savat «Faqat N ta qoldi» deb qator sonini tushiradi.
  Keyin `catalog` tegi va mahsulot sahifalari yangilanadi.
- **Bekor qilish** (admin holat → «Bekor qilindi»): buyurtma qatori qulflanadi,
  uning `stock_movements` netosi qaytariladi — ikki marta bosilsa ham bir marta.
  Bekor qilingan buyurtma qayta ochilsa son yana olinadi (0 dan pastga emas).
- Har bir o'zgarish `stock_movements` da: `order`, `cancel`, `manual` (izoh bilan), `import`.
- Forma sonni faqat admin maydonni o'zgartirganda yozadi (`stockQtyBefore`) —
  forma ochiq turganda tushgan buyurtma qaytarib yozilmaydi.
- **So'rovlar**: «Xabar ber» (tugagan) va «Narxi tushsa xabar bering» (sotuvda,
  ko'rgan narxi saqlanadi) — `restock_requests`, telefon + mahsulot + tur bo'yicha
  bitta kutayotgan qator. Telefon klub botiga bog'langan bo'lsa chat id yoziladi.
- **Xabar**: mahsulot sotuvga qaytsa (forma, «Omborga keldi», ± oynasi, bekor
  qilish) yoki narxi saqlangan narxdan tushsa `afterProductChange` →
  `notifyWaitlist` (`lib/notify/waitlist.ts`): qatorlar band qilinadi, kanallar
  ketma-ket — Telegram (`bot_jobs`, dedupe `restock:<id>`, havola
  `utm_source=telegram&utm_medium=restock`), SMS (marketing outbox orqali,
  dedupe `waitlist:<id>`, emojisiz matn va qisqa `/r/` havola; SMS'ni rad etgan
  raqam SMS olmaydi — operatorga o'tadi), qolganlar operatorga qo'ng'iroq
  ro'yxati bo'lib boradi. Hech bir kanal qabul qilmasa qator yana «kutmoqda».
  Matndagi narx — sotuvdagi narx (bugungi taklif va tugagan aksiya hisobga
  olingan), «narxi tushdi» ham shu narx bilan solishtiriladi.

## Savdo qoidalari

`site_settings` `commerce.rules` — bitta JSON: `{ settings: {delivery, ladder,
subscription, cart, popups}, meta: {<bo'lim>: {by, at}} }`. Faqat saqlangan
bo'limlar yoziladi; «Standartga qaytarish» bo'limni o'chiradi va u yana
standartga ergashadi. **Standartlar = eski kod konstantalari**
(`lib/config/commerce.ts`, zinapoya 10/15/20 + sovg'a, pop-up 30/3/7 kun,
savat taklifi 150 000, cut-off — `NEXT_PUBLIC_DELIVERY_CUTOFF`), ya'ni qator
bo'lmasa yoki buzilgan bo'lsa sayt avvalgidek ishlaydi: har bir maydon o'z
standartiga alohida qaytadi (`coerceCommerceSettings`).

- **O'qish**: server — `getCommerceSettings()` (`lib/commerce/server.ts`,
  `unstable_cache`, teg `SITE_SETTINGS_TAG`); klient — `[locale]/layout.tsx`
  `CommerceProvider` orqali `useCommerce()` / `usePricingRules()`. Klient fayl
  server modulni import qilmaydi. Saqlash `revalidateTag` + `revalidatePath("/", "layout")`.
  ISR sahifa saqlangandan keyingi birinchi so'rovda eski nusxani berib, fonda
  yangilanadi (Next.js stale-while-revalidate) — keyingisi yangi; buyurtma narxi
  esa har doim yangi qiymat bilan hisoblanadi.
- **Narx**: `computeTotals(lines, promotions, { pickup, rules })` sof; savat
  (`CheckoutForm`, `CartDrawer`, exit popup) va server (`repriceOrder(..., { pricing,
  ladder })` checkout action'da, `promo/server.ts` `min_subtotal`) bitta
  qiymatdan. Bepul yetkazish chegarasi endi **hamma** buyurtmaga (bir martalik ham);
  `free_shipping_over` aksiyasi uni faqat pasaytira oladi — panel shunday aksiya
  faol bo'lsa ogohlantiradi.
- **Zinapoya**: foizlar `LADDER_PERCENT_CHOICES` (5, 10, 12, 15, 20, 25, 30)
  dan, o'suvchi. Server qabul qiladigan to'plam `ladderPercentsAccepted(ladder)` —
  savat qurgan to'plamning o'zi; o'chirilgan zinapoya — hech qanday foiz. Foiz
  o'zgarganda eski taklif qatori bor savat `invalid_offer` + `slug` oladi va
  qatorni olib tashlaydi (mavjud mexanizm).
- **Pop-up'lar**: o'chirilgani `DeferredUi` da yuklanmaydi ham; `usePopups.request(id, rule)`
  va `popupAllowed(id, rule)` o'chirilganini rad etadi, cool-down — sozlamadan.
- **Matnlar**: tarjimalar raqamni placeholder bilan oladi; `copy-literals.test.ts`
  standart chegarani/narxni qo'lda yozilgan tarjimani topsa yiqiladi.
- Testlar: `lib/commerce/settings.test.ts` (parse, fallback, forma),
  `pricing-agreement.test.ts` (generatsiya qilingan savatlar × 5 qoida to'plami —
  klient = server; zinapoya quriladi = qabul qilinadi), `lib/ui/popups.test.ts`.

## Integratsiya sozlamalari

- Ommaviy qiymatlar (analytics ID, Vebvizor, tasdiqlash kodlari) —
  `site_settings` jadvali, **shifrlash kalitisiz** (`src/lib/integrations/site-settings.ts`).
  Saqlash bilan `/api/public/analytics` va `<head>` meta-teglari yangilanadi.
- Maxfiylari (bot tokeni, Resend kaliti) — `integration_settings`, AES-256-GCM,
  `INTEGRATION_ENCRYPTION_KEY` kerak.
- CSP: `ADMIN_ANALYTICS_CSP=on` Dockerfile va `fly.toml` da yoqilgan — to'rtta
  vendorning hostlari va Vebvizor uchun `frame-ancestors` (metrika.yandex.*, webvisor.com).

## Onlayn toʻlov (Payme, Click)

`/admin/integrations` → «Onlayn toʻlov». Kod: `src/lib/payments/`, jadval `payments`
va `orders.payment_status`/`paid_at` (`0015_online_payments.sql`).

**Ulash (bir marta):**
1. **Payme Business** → Kassa: Merchant ID, kassa kaliti va test kaliti — panelga.
   Kassa sozlamasida *Endpoint URL* = `https://<domen>/api/payments/payme`,
   rekvizit maydoni `order_id` (boshqacha boʻlsa panelda «Hisob maydoni»).
   Avval «Test rejimi» bilan Payme «Pesochnitsa»sidan oʻtkazing, keyin test rejimini oʻchiring.
2. **Click** (merchant.click.uz) → Servis: Service ID, Merchant ID, Secret key — panelga.
   *Prepare URL* = `https://<domen>/api/payments/click/prepare`,
   *Complete URL* = `https://<domen>/api/payments/click/complete`.
3. «Checkoutʼda … yoqish» belgisi — provayder checkoutʼda, footerda va PDPʼda paydo boʻladi.
   Kalit yetishmasa yoqib boʻlmaydi; baza boʻlmasa (`DATABASE_URL`) hech biri chiqmaydi.
4. Fiskal chek: har mahsulot formasida «Fiskal chek» — MXIK (17 raqam, tasnif.soliq.uz)
   va qadoq kodi; panelda yetkazish xizmatining kodi va QQS (standart 12%). Kod
   yetishmasa Payme `detail` yuborilmaydi va panel qaysi mahsulotlar ekanini aytadi.
   0035, 0043 va 0054 migratsiyalari tasdiqlangan katalog kodlarini boʻsh maydonlarga yozadi.
   /admin/products?filter=fiscal orqali qolganlarini tekshiring. MXIK va qadoq kodi
   bir-biriga hamda sotiladigan birlikka mos boʻlishi kerak. Ikkalasidan biri
   yetishmasa ushbu savat uchun onlayn toʻlov yopiladi.
   **Click cheki** toʻlovdan keyin alohida yuboriladi (`ofd_data/submit_items`,
   `lib/payments/click-fiscal*.ts`): Complete'dan soʻng darhol va ishchi har daqiqada
   qayta urinadi (`payments.fiscal_status`, 0036). Kerak: Click «Merchant user ID»
   (Integratsiyalar → Click) va kompaniya STIRi (Fiskal chek bloki).
   **Chekni paneldan koʻrish** (`lib/payments/receipt.ts`, `FiscalReceipt`): buyurtma sahifasida «Toʻlov holati» ostida «Fiskal chekni koʻrish» —
   soliq saytidagi chekning oʻzi. Payme uni toʻlovdan keyin `SetFiscalData` bilan yuboradi (qaytarish cheki alohida, `CANCEL`), Click'dan ishchi
   `GET ofd_data/{service_id}/{payment_id}` bilan soʻraydi (30 martagacha, tobora siyrakroq). `payments.raw` da saqlanadi (`receipt`, `refundReceipt`);
   havola faqat soliq.uz / payme.uz / paycom.uz / click.uz ga chiziladi. Chek toʻlov holatini hech qachon oʻzgartirmaydi. Bu ishga tushgunga qadar
   oʻtgan Payme toʻlovlarining cheki kelmagan — toʻlov raqamini nusxalab, Payme kabinetidan qidiriladi. Octobank cheki hali olinmaydi.

**Oqim:** checkout buyurtmani `payment_status='pending'` bilan saqlaydi va mijozni
toʻlov sahifasiga yuboradi (summa — serverdagi jami, brauzerdan emas). Toʻlov tizimi
mijozni imzolangan `/track/<raqam>.<imzo>` sahifasiga qaytaradi: holat, kerak boʻlsa
«… orqali toʻlash» tugmasi. Callback toʻlovni va buyurtmani **bitta tranzaksiyada**
(buyurtma qatori qulflangan) `paid` qiladi va operatorga «💳 #N toʻlandi» ketadi.

**Qoidalar (kodda):**
- Payme: Basic auth (test rejimida test kaliti), summa tiyinda va aynan jamiga teng,
  buyurtmaga bitta ochiq tranzaksiya (`-31099`; sandbox testi `-31050…-31099` ni talab qiladi), 12 soatda yakunlanmagan tranzaksiya
  bekor (reason 4), takroriy Create/Perform/Cancel oldingi javobni qaytaradi,
  toʻlangan buyurtma bekor qilinsa (`-2`) — `refunded`, **yetkazilgan buyurtmani
  qaytarib boʻlmaydi** (`-31007`), doʻkon bekor qilgan buyurtma uchun pul olinmaydi.
  `ChangePassword` yangi kalitni shifrlab saqlaydi.
- Click: md5 imzo Secret key bilan, `service_id` va summa tekshiriladi, Prepare
  takrorlansa oʻsha `merchant_prepare_id`, Complete `error<0` — bekor (`-9`),
  allaqachon toʻlangan — `-4`.
- Ikki tizim bir buyurtmani ikki marta toʻlay olmaydi: ikkinchisi rad etiladi
  (Payme `-31008`, Click `-4`) va pul yechilmaydi.
- Qaytarish (refund) — toʻlov tizimi kabinetidan; Payme uni `CancelTransaction` bilan bizga aytadi.

### Octobank — Visa va Mastercard (0058)

OCTO API, hujjati [help.octo.uz](https://help.octo.uz/en/payment-via-web/two-stage.html). Sukut: **oʻchiq**. Kod: `octo.ts` (sof qoidalar),
`octo-server.ts` (soʻrov, holat, qaytarish, ishchi), `octo-test.ts` (sinov rejimi), `/api/payments/octo/*`.
**Haqiqiy Octobank serverida hali sinalmagan** — faqat hujjat boʻyicha yozilgan va soxta bank bilan (`scripts/e2e/octo-bank.mjs`) tekshirilgan.

**Ulash:**
1. Bankdan `octo_shop_id` va `octo_secret` — faqat `/admin/integrations` ga. «Fiskal chek» blokida STIR va yetkazish kodlari saqlangan boʻlsin.
2. Bank menejeriga kodlar roʻyxati (oʻsha kartadagi CSV): MXIK, qadoq kodi, QQS, STIR. Bank ularni **oldindan roʻyxatdan oʻtkazmasa** toʻlov ochilmaydi
   (xato 403). Yangi mahsulot yoki kod oʻzgarsa — yana yuboriladi.
3. «Test rejimi» + «yoqish» → saqlash kalitni bankda tekshiradi. Test toʻlovi pul yechmaydi, shuning uchun u mijozlarga **koʻrinmaydi**: faqat kartadagi
   imzolangan sinov havolasini ochgan brauzerda chiqadi (cookie `gv_octo_test`, 1 kun). Test buyurtma «TEST» deb belgilanadi va BTSʼga ketmaydi.
4. Test rejimini oʻchirish — Visa va Mastercard checkout, footer va `/payment` da chiqadi. Bank doʻkonga haqiqiy toʻlovga ruxsat bergan boʻlishi kerak (xato 5).

**Qoidalar (kodda):**
- Toʻlov mijoz tugmani bosganda yaratiladi (`/api/payments/octo/start/<imzo>`), 30 daqiqa ochiq; buyurtmaga bitta ochiq sahifa.
- Holat **faqat Octobankʼdan soʻraladi** (mijoz qaytganda, callbackʼda va ishchi har daqiqada) — callback matniga ishonilmaydi, hujjatdagi imzo
  formulasi sahifalarda har xil. Summa yoki raqam mos kelmasa `paid` boʻlmaydi va operatorga xabar ketadi.
- Chek toʻlov bilan birga ketadi; chegirma birlik narxiga singdiriladi, Σ = jami, boʻlmasa toʻlov ochilmaydi. Mijoz ismi, telefoni va manzili yuborilmaydi.
- Bekor qilingan yoki allaqachon toʻlangan buyurtmaga pul tushsa — yoziladi va operatorga aytiladi («ikki marta toʻlandi»).
- Qaytarish — buyurtma sahifasidagi «Pulni qaytarish» (faqat egasi, toʻliq summa, auditga yoziladi).

## Yetkazish — BTS Express (0040)

`/admin/integrations` → «Yetkazish — BTS Express». Kod: `src/lib/shipping/bts/` (`protocol.ts` — sof qoidalar,
testli; `client.ts` — HTTP va token; `server.ts` — bazaga yozish, triggerlar, ishchi), jadvallar `shipments`
(buyurtmaga bitta) va `bts_cities` (BTS tuman katalogi). API hujjati: docs.bts.uz (v1).

**Ulash (bir marta):**
1. BTS bergan login/parol, rejim (test — `apitest.bts.uz:28345`; ishchi — BTS bergan manzil), joʻnatuvchi
   (kompaniya, telefon, ombor manzili, tuman kodi), qadoq va bir dona ogʻirligi → «Saqlash». Login/parol shifrlanadi
   (env `BTS_LOGIN`/`BTS_PASSWORD` — zaxira).
   «Saqlash» qolganini oʻzi qiladi: BTSʼdan tuman katalogini oladi (`bts_cities`), ombor tumanini manzildan topadi (`cityInAddress`, uz/ru;
   aniq topilmasa «Ombor tumani» roʻyxatidan tanlanadi) va birinchi toʻliq saqlashda webhookʼni roʻyxatdan oʻtkazadi. Nom va telefon oldindan toʻldirilgan.
2. «Ulanishni tekshirish» — login va katalogni qoʻlda yangilash.
3. «Webhookʼni BTSʼda roʻyxatdan oʻtkazish» (qoʻlda qayta) — `/api/shipping/bts/<token>` (token `MESSAGE_LINK_SECRET` dan;
   BTS hech narsani imzolamaydi, manzilning oʻzi kalit; notoʻgʻri token — 404).
4. «BTS integratsiyasini yoqish».

**Oqim (avtomatik):**
- Operator «Tasdiqlash» bosadi (yoki «Onlayn toʻlov kelishi bilan» yoqilgan boʻlsa — toʻlov callbacki) →
  `shipOrder()` BTSʼda joʻnatma yaratadi: `/v1/order/add`, keyin yorliq (`/v1/order/sticker`). Buyurtmaga BTS
  raqami, shtrix-kod, kuzatish havolasi, yorliq PDF, BTS narxi yoziladi; operatorga Telegram xabari.
- Holat: webhook (darhol) + ishchi har 10 daqiqada (`runBtsTick`): 30 daqiqa jim turgan joʻnatmalarni
  `/v1/order/track` bilan soʻraydi, xato bilan qolganlarni qayta yuboradi (5 martagacha). BTS 200–1100 → buyurtma
  «Yoʻlda», 1200 → «Yetkazildi» — `applyOrderStatus` orqali, ya'ni mijoz xabari, ballar va referal admin tugmasidagidek.
  Holat faqat oldinga yuradi (kechikkan webhook «Yetkazildi»ni qaytarmaydi).
- Buyurtma bekor qilinsa (admin yoki mijoz) — BTS hali olmagan (100) joʻnatma BTSʼda ham bekor; olib ketilgan boʻlsa
  operatorga xabar. Toʻlangan buyurtma bekor qilinsa operatorga «pulni Payme/Click kabinetidan qaytaring».

**Qoidalar (kodda, `protocol.ts`):**
- Sozlama toʻliq boʻlmasa buyurtma jim oʻtib ketmaydi: sabab `shipments.last_error` ga yoziladi (`blockShipment`), operatorga bir marta
  Telegram xabari. Ishchi buni oʻzi qayta yubormaydi — sozlama toʻlgach «BTSʼga qayta yuborish» bosiladi. Qoʻlda «Yoʻlda» qilingan
  buyurtma ham avtomatik qayta yuborilmaydi (ikkinchi joʻnatma boʻlmasin).
- Kim BTS bilan ketadi: kuryer buyurtma, viloyat kaliti maʼlum; sukut — faqat viloyatlar (Toshkent — oʻz kuryerimiz,
  sozlamada «Hammasi»); «BTSʼga yuborish» tugmasi Toshkentni ham beradi. Onlayn buyurtma faqat toʻlov kelgach.
- Pul: naqd buyurtmada `bringBackMoney=1`, `back_money` = buyurtma jami (BTS kuryeri oladi); onlayn toʻlanganda 0.
- 18+ (`delivery.discreet`): qadoq 91 «Черный пакет», mahsulot nomlari (`postTypes`) yuborilmaydi.
- Mahsulot nomi va kodi (`postTypes`) — BTSʼda koʻpi bilan **20 belgi**, uzun boʻlsa BTS butun buyurtmani rad etadi (hujjatda yozilmagan,
  haqiqiy serverda chiqdi, 2026-12-29). Nom kesiladi, kod kesilib oxiriga nazorat belgisi qoʻshiladi — oʻxshash mahsulotlar aralashmaydi.
- Tuman: buyurtmadagi tuman `bts_cities` dan nomi boʻyicha topiladi (oʻzbek yoki rus yozuvi, shahar va tuman ajratiladi). **Topilmasa
  joʻnatma yaratilmaydi** — taxminan viloyat markaziga yuborilmaydi: operatorga bir marta xabar, buyurtma sahifasida «BTS tumani» roʻyxati
  chiqadi. Topilsa, tugmadan oldin «BTS olib boradi: …» koʻrinadi.
- **«Manzilni tuzatish»** (buyurtma sahifasi, `updateOrderAddress`): viloyat, tuman, koʻcha, xonadon, moʻljal; kerak boʻlsa xaritadagi
  nuqta olib tashlanadi. Posilka kuryer xizmatida boʻlsa yoki buyurtma yopilgan boʻlsa — mumkin emas. Narx va toʻlov oʻzgarmaydi, auditga yoziladi.
- Bitta buyurtmaga bitta joʻnatma: qator BTS chaqirilayotganda qulflanadi. BTS yaratib, bazaga yozib boʻlmasa —
  operatorga BTS raqami bilan 🚨 xabar (qayta yubormaslik uchun).
- BTS hujjatidagi noaniqliklar: webhook formatida maydon nomi berilmagan (har maydon JSON sifatida sinab koʻriladi),
  ishchi server manzili hujjatda yoʻq — shartnoma bilan olinadi.

## Yetkazish — Yandex Dostavka, Toshkent (0059)

`/admin/integrations` → «Yetkazish — Yandex Dostavka (Toshkent)», sukut **oʻchiq**. Kod: `src/lib/shipping/yandex/` (`protocol.ts` — sof
qoidalar, testli; `client.ts` — HTTP; `config.ts`; `server.ts` — qator, triggerlar, ishchi), jadval `yandex_deliveries` (buyurtmaga bitta).
Haqiqiy Yandex bilan **hali sinalmagan**: test serveri yoʻq, har tasdiqlangan chaqiruv — haqiqiy kuryer va pul. Soxta server bilan sinov:
`delivery.db.test.ts`, `scripts/e2e/yandex-delivery.mjs`.

**Ulash (bir marta):** Yandex Dostavka kabineti (delivery.yandex.uz, shartnoma) → «Integratsiya» → token → panelga (shifrlanadi; env
`YANDEX_DELIVERY_TOKEN` — zaxira) → ombor manzili va nuqtasi (Yandex xaritadan koordinata), masʼul, telefon, email → «Saqlash» → «Narxni soʻrab
tekshirish» (kuryer chaqirilmaydi) → «yoqish» → bitta haqiqiy buyurtma bilan sinash.

**Oqim:**
- Toʻlov keldi (yoki sozlamaga qarab «Tasdiqlash») → faqat qator yoziladi; Yandexʼga ishchi har daqiqada murojaat qiladi (`runYandexTick`), toʻlov
  callbacki kutmaydi: `claims/create` → narx → chegaradan oshmasa `claims/accept` → holatni soʻrab turish (webhook yoʻq: Yandex uni eskirgan deydi).
- Kuryer olib ketdi → «Yoʻlda», topshirdi → «Yetkazildi» (`applyOrderStatus`, faqat oldinga). `/track` da kuryer xaritasi havolasi.
- Operatorga xabar (mijoz maʼlumotisiz): kuryer chaqirildi, omborga kelmoqda, nuqta yoʻq, narx qimmat, topilmadi, qaytmoqda, qaytdi.
- «Kuryerni hozir chaqirish» (buyurtma sahifasi) — ish vaqtini kutmaydi. Naqd buyurtma faqat shu tugma bilan va «Mijoz pulni oldindan toʻladi» belgisi bilan.

**Qoidalar:**
- Faqat Toshkent shahri, kuryer usuli, toʻlangan. Yoqilganda BTS Toshkentni avtomatik olmaydi; bitta buyurtma — bitta tashuvchi (`lib/shipping/carrier.ts`).
- Nuqta: mijozning GPS nuqtasi ≤ 150 m aniqlikda va shahar ichida boʻlsa; boʻlmasa «Sizni kutmoqda» — operator koordinata yoki xarita havolasini qoʻyadi.
  Kassada nuqta majburiy emas (GPSʼni rad etgan mijoz buyurtmasiz qolmasin).
- Narx chegaradan (sukut 40 000 soʻm) qimmat boʻlsa kuryer chaqirilmaydi, operator rozi boʻlgach qayta soʻraladi (kelishilgan narx +10%).
- Ombor yopiq boʻlsa (sukut 09:00–18:00, yakshanba dam) ochilish vaqtiga qoldiriladi.
- Ikki kuryer boʻlmaydi: javobsiz qolgan chaqiruv oʻsha `request_id` bilan takrorlanadi; bekor qilingan qatorning kech tasdigʻi Yandexda ham bekor qilinadi.
- Bekor qilish kuryer omborga kelguncha bepul; keyin pullik — faqat operator belgilasa.
- Kuryerga mahsulot nomi yuborilmaydi (hammaga, 18+ dan qatʼi nazar), faqat buyurtma raqami.

## 1C — «Обмен с сайтом» (0044)

`/admin/integrations` → «Buxgalteriya va ombor — 1C» (login/parol, narx turi, qaysi sanadan buyurtma, valyuta, kalitlar)
va `/admin/onec` (1C tovarini sayt mahsulotiga bogʻlash — `catalog` huquqi; almashinuv jurnali). Protokol, oqim va siz
tomondan qilinadigan hamma narsa: **[`1C.md`](1C.md)**. Kod: `lib/onec/protocol.ts` (sof), `lib/onec/server.ts`,
`app/api/1c/exchange/route.ts`.

## Sharhlar, obunalar, mijoz yoʻli (0017, 0018)

- **Sharhlar** — `/admin/reviews` (huquq `marketing`). PDP dagi «Sharh yozish»
  (`ReviewForm` → `app/actions/reviews.ts`) `reviews` jadvaliga `pending` yozadi;
  faqat tasdiqlangani saytda chiqadi va reytingga qoʻshiladi (`lib/reviews/`,
  katalog oʻqishida). «Tasdiqlangan xarid» — telefon shu mahsulotli yetkazilgan
  buyurtmada boʻlsa. Oqim «Sharh soʻrash» (`review_request`, sukut: oʻchiq) —
  yetkazilgandan 7 kun keyin.
- **Obunalar** — `/admin/subscriptions` (huquq `orders`). «Obuna» qatori
  buyurtmadan keyin `subscriptions` ga yoziladi (telefon + mahsulot boʻyicha
  bitta faol). Avtomatik toʻlov/joʻnatish yoʻq: operator navbatni koʻradi,
  qoʻngʻiroq qiladi va «Yetkazildi» — keyingi sana bir oraliqqa suriladi. Oqim
  «Obuna: keyingi yetkazish» (`subscription_due`, sukut: oʻchiq) mijozga 3 kun
  oldin `queueMessage` orqali eslatadi.
- **Kuzatish sahifasi** `/track/<imzo>`: `new`/`confirmed` va onlayn toʻlanmagan
  buyurtmani mijoz oʻzi bekor qiladi (`lib/orders/cancel.ts`: qator qulflanadi,
  ombor qaytadi, `afterOrderStatus`, mijoz va operatorga xabar); toʻlangan —
  operatorga yoʻnaltiriladi. Ballar va tavsiya kodi, «Takrorlash». Brauzer
  koʻrgan buyurtmalar `/orders` («Buyurtmalarim», `lib/orders/last-order.ts`).
- **Checkout**: manzil qismlarga boʻlingan (`delivery.district/street/house/
  apartment/landmark`), `region` — kalit (`lib/checkout/regions.ts`, eski
  buyurtmalarda nomi saqlangan — `regionName()` ikkalasini oʻqiydi);
  `orders.idempotency_key` — bir forma sessiyasi = bitta buyurtma.
- **Mahsulot formasi**: qarshi koʻrsatmalar, yaroqlilik muddati, saqlash
  (uz/ru) va roʻyxatdan oʻtish raqami (`products.facts`, `registration_number`);
  PDP faqat toʻldirilganini chiqaradi.
- **Cookie**: «Rad etish» / «Qabul qilish» (`lib/analytics/consent.ts`); rozilikgacha
  GTM/GA4/Pixel/Metrika yuklanmaydi va `/api/t` ga hech narsa yuborilmaydi.

## AI yordamchi — `/admin/assistant` (0039)

Admin paneldagi agent: savollarga javob beradi va ish bajaradi. Kod: `lib/assistant/`.

- **Yoqish**: `/admin/integrations` → «AI yordamchi» → Anthropic API kaliti (`sk-ant-…`, shifrlangan `integration_settings` da; env `ANTHROPIC_API_KEY` — zaxira) va model. Kalit yo'q — sahifa «ulanmagan» deydi, boshqa hech narsa o'zgarmaydi.
- **Model**: sukut `claude-haiku-5-5` (eng arzoni). `claude-sonnet-5-5` — selectda, deploysiz. Ro'yxat bitta: `lib/assistant/config.ts`.
- **Arxitektura**: Messages API + tool use, loop bizning serverda (`agent.ts`): asboblar adminning o'z sessiyasi va ruxsati bilan ishlaydi. Bitta qadamda bitta tool (parallel o'chiq), har qadamda ko'pi bilan 12 ta chaqiriq, `effort: medium`, prompt caching (top-level `cache_control`).
- **Asboblar** (`tools.ts`): o'qish — mahsulot qidirish/o'qish, kategoriya va brendlar, savdo xulosasi, buyurtmalar, mijozlar, promokodlar, bozor talabi; yozish — promokod ochish/yoqish, mahsulot yaratish/o'zgartirish (narx, eski narx, ombor), buyurtma holati. Har asbob `Permission` ni aytadi, rol faqat o'z asboblarini ko'radi (`roles.ts` jadvali).
- **Yozish faqat tasdiq bilan**: model yozish asbobini chaqirsa loop to'xtaydi, admin «Tasdiqlash / Rad etish» kartasini ko'radi (`preview`), keyin asbob **panelning o'z server action'i** orqali bajariladi (`savePromoCode`, `saveProduct`, `setOrderStatus`) — validatsiya, audit, kesh bir xil. Qo'shimcha audit: `assistant.approve` / `assistant.reject`.
- **Rasmlar**: brauzer 1568 px JPEG ga kichraytiradi (model shuni ko'radi); `catalog` ruxsati va Tigris bo'lsa asl fayl `/admin/products/upload` ga yuklanadi va URL mahsulotga qo'yiladi.
- **Maxfiylik**: mijoz telefoni modelga yashirilgan holda ketadi (`redactPhone`). Tool natijasidagi matn — ma'lumot, buyruq emas (system prompt).
- **Saqlash**: `assistant_conversations` (har admin faqat o'zinikini ko'radi), tarix API'ga qanday yuborilgan bo'lsa shunday (thinking bloklari ham — o'zgartirilmaydi). 40 ta xabardan keyin yangi suhbat so'raladi. Sarf: tokenlar yoziladi, sahifada taxminiy $.
- **Cheklov**: 40 so'rov / 10 daqiqa / admin. Anthropic konsolida oylik limit qo'ying.
- **Yangi asbob qo'shish**: `tools.ts` ga (permission, zod sxema, yozish bo'lsa `preview`), `labels.ts` ga nom, `dict-ru.ts` ga tarjima; `assistant.test.ts` qoidalarni tekshiradi.

## Xavfsizlik

- Parol — scrypt (`node:crypto`), sessiya — HMAC imzolangan cookie
  (`/admin` path, httpOnly, SameSite=Strict, Secure), 7 kun.
- Har sahifa va har server action `requireAdmin()` dan boshlanadi.
- Admin orqali saqlangan Telegram bot tokeni va Resend API key `INTEGRATION_ENCRYPTION_KEY`
  bilan AES-256-GCM formatida shifrlanadi; ciphertext va setting nomi
  autentifikatsiyalangan. Kalit hech qachon brauzerga yuborilmaydi.
- Kirish: email bo'yicha 5 ta **noto'g'ri** urinish / 10 daqiqa (muvaffaqiyatli
  kirish sanalmaydi), IP bo'yicha 20; noto'g'ri email va parolga bir xil javob.
- Sessiya `session_epoch` bilan: parol almashtirish yoki «barcha qurilmalardan
  chiqish» oldingi barcha cookie'larni bekor qiladi.
- `/admin` — `robots.txt` da disallow, `noindex`.

## Kod

| fayl | vazifa |
|---|---|
| `db/migrations/*.sql` | sxema (haqiqat manbai) |
| `src/lib/db/` | ulanish, Drizzle sxema turlari |
| `src/lib/catalog/engine.ts` | katalog o'qish mantig'i (ikkala manba uchun bitta) |
| `src/lib/catalog/db.ts` | bazadan o'qish (kesh, fallback), buyurtma yozish |
| `src/lib/catalog/product-facts.ts` | kesma rasm / birlik / brend — mahsulotdan, bo'lmasa jadvaldan |
| `src/lib/admin/` | auth, forma codec, order reporting, mijoz lifecycle va so'rovlar |
| `src/app/admin/` | sahifalar va server action'lar |
| `db/migrations/0004_admin_customer_notes.sql` | mijozga biriktirilgan ichki xizmat izohlari |
| `db/migrations/0005_admin_integration_settings.sql` | panel sozlamalari uchun shifrlangan integration ciphertext jadvali |
| `db/migrations/0006_crm_marketing.sql` | `visitors`, `visitor_events`, `orders.visitor_id`, `promotions`, `campaigns`, `site_settings`, `admin_users.session_epoch` |
| `db/migrations/0007_promo_codes.sql` | `promo_codes`, `promo_redemptions`, `orders.promo_code` |
| `db/migrations/0010_sms_flows.sql` | `marketing_optouts`, `flows`, `flow_enrollments`, `outbound_messages`, `campaigns.promo/link`, kanal `sms`/`telegram_then_sms` |
| `src/lib/sms/`, `src/lib/messaging/`, `src/lib/flows/` | SMS (Eskiz), xabarlar navbati va ishchisi, oqimlar — [MARKETING.md](MARKETING.md) |
| `src/lib/promo/` | promokod qoidalari (`rules.ts`, testli), tranzaksiya va `issuePromoCode` (`server.ts`), birinchi buyurtma sozlamasi (`settings.ts`, `offer.ts`), savat store'i (`store.ts`, `govita-promo`) |
| `db/migrations/0011_loyalty_referral_ab.sql` | `loyalty_ledger`, `loyalty_otps`, `referral_codes`, `referrals`, `customer_birthdays`, `banners.experiment/variant`, `banner_exposures` |
| `src/lib/loyalty/`, `src/lib/referral/`, `src/lib/birthday/` | keshbek (ledger — sof, testli; OTP; buyurtma holati → ball), tavsiya kodlari, tugʻilgan kun roziligi — [MARKETING.md](MARKETING.md) |
| `src/lib/merch/ab.ts`, `ab-stats.ts` | bannerlar A/B: taqsimot, `<head>` skripti, z-test (sof, testli); admin natijalari |
| `db/migrations/0009_stock_waitlist.sql` | `products.stock_qty`, `products.low_stock_at`, `stock_movements`, `restock_requests` |
| `src/lib/catalog/stock-rules.ts`, `stock.ts`, `order-stock.ts` | ombor qoidalari (sof, testli), bazadagi o'zgarishlar, buyurtma holati → ombor |
| `src/lib/notify/` | kutayotganlar: `Notifier` interfeysi, kanallar, xabar matnlari (uz/ru), dispatch |
| `db/migrations/0008_storefront_merchandising.sql` | `banners`, `deals` (Vitrina) |
| `src/lib/merch/` | Vitrina: `model.ts` (sof, testli), `store.ts` (saytdagi o'qish, kesh `merch`) |
| `src/lib/catalog/deals.ts` | bugungi taklif narxi (sof, testli) |
| `src/lib/commerce/` | savdo qoidalari: model, standartlar, parse (`settings.ts`), admin forma (`form.ts`), o'qish/yozish (`server.ts`), klient context (`context.tsx`) |
| `src/lib/journey/` | kuzatuv: brauzer klienti, server yig'uvchi, sof qoidalar (`model.ts`, testli) |

## Doktorlar QR

`/admin/doctors` (hamma rol; 0062, `lib/doctors/`). Bosma karta (A6) doktorning stolida turadi: bemor «qayerdan olaman?» desa, doktor QR'ni
koʻrsatadi, bemor skaner qilib mahsulot nomini yozadi. Kartada raqam bor, ism yoʻq: karta kimga berilishi oldindan maʼlum emas. Mahsulot nomi ham
yoʻq: sut aralashmasini reklama qilish cheklangan (qonun matni yurist bilan tekshirilmagan).

1. Karta topshirilganda xodim undagi raqamni tanlaydi va doktorning ismini yozadi (klinika, telefon — ixtiyoriy). Band raqamga ikkinchi ism yozilmaydi;
   xato — «Tahrirlash» yoki «Ismni olib tashlash».
2. Bemor QR'ni skaner qiladi → `/d/<kod>` sanaydi (havola koʻrinishini oladigan robotlar sanalmaydi) → qidiruv sahifasi, `utm_source=doctor`, `utm_campaign=doctor-07`.
3. Kod brauzerda 30 kun saqlanadi (`lib/analytics/attribution.ts`, `doctor`); keyin kelgan reklama uni almashtirmaydi. Buyurtma bilan `attribution.doctor` ga yoziladi.

Doktor hisobiga bekor qilinmagan, puli qaytarilmagan va (onlayn boʻlsa) toʻlangan buyurtmalar kiradi. Ism yozilguncha boʻlgan skaner va buyurtmalar kartada
turadi, ism yozilgach doktorniki boʻladi. **Hisobga kirmaydi:** boshqa telefondan, telefon qilib yoki botning oʻz doʻkonidan berilgan buyurtma.

Yangi kartalar kerak boʻlsa — yangi migratsiya bilan `doctor_qrs` ga raqam va kod qoʻshiladi. Yoʻqolgan kartaning QR rasmi — «QR rasmi» tugmasi.
