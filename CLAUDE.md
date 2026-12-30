# Go Vita — Storefront

Next.js 16 App Router sayt. Vitaminlar, BAD va med-kosmetika, O'zbekiston bozori.

Oddiy internet-magazin emas: navigatsiya mahsulotlarga emas, foydalanuvchining
sog'liq maqsadlariga quriladi (`/goals`, `/symptoms`, `/vitamins`, `/quiz`), va
katalog o'sha yo'lning oxirida turadi.

**Yangi sessiya boshida**: bu fayl konventsiyalarni biladi, lekin "hozir nima
qilindi, nima qolgan, qaysi branch'da ishlanmoqda" — **[`docs/HOLAT.md`](docs/HOLAT.md)**
da. Katta ish tugagach shu faylni yangilang.

## Loyiha haqida

- **Stack**: Next.js 16, TypeScript, Tailwind CSS v4, Framer Motion, Zustand, next-intl, Zod, react-hook-form
- **Tillar**: `uz` (default) va `ru`. **`en` yo'q** — `locales = ["ru", "uz"]` (`src/lib/i18n/routing.ts`), `src/messages/` ichida faqat shu ikkitasi
- **Admin panel**: `/admin` — o'z panelimiz (Postgres + Drizzle, Fly.io), sayt V3 uslubida. Analitika, mijozlar yo'li (birinchi tomon kuzatuv), voronka, segmentlar va retarget (CSV/Meta/Google eksport, Telegram kampaniya), aksiyalar (bazada), integratsiyalar markazi, katalog, buyurtmalar. To'liq: **[`docs/ADMIN.md`](docs/ADMIN.md)**. `DATABASE_URL` bo'lmasa `/admin` 404 va sayt o'rnatilgan katalogda ishlaydi. Birinchi ishga tushishda o'rnatilgan katalog bazaga o'zi ko'chadi (`lib/admin/seed.ts`)
- **Admin tili — uz / ru** (`lib/admin/i18n/`): panelning manba tili o'zbekcha; har matn `t("o'zbekcha matn")` ga o'raladi, ruscha matn `dict-ru.ts` da **o'sha o'zbekcha matn kaliti** bilan turadi. Server: `import { t } from "@/lib/admin/i18n/server"` (til `requireAdmin()` da cookie `gv_admin_lang` dan o'rnatiladi — shuning uchun sahifa/action ichida `t()` to'g'ridan-to'g'ri ishlaydi); client komponent: `const t = useT()` (`AdminLocaleProvider` layout'da). Modul darajasidagi yorliq jadvali — `labels({...})` (server, har so'rovda o'qiladi) yoki ishlatilgan joyda `t(JADVAL[x])`; `export const metadata` o'rniga `generateMetadata = () => adminTitle("…")`. `{n}` kabi o'zgaruvchi — `t("{n} ta buyurtma", { n })`; jumlani bo'laklab yozmang. Lug'atda yo'q matn o'zbekcha chiqadi; `i18n.test.ts` har `t("…")` ning ruscha kaliti borligini tekshiradi. Yangi sahifani o'rash: `node scripts/admin-i18n-wrap.mjs --write <fayl>`. Holat: `docs/HOLAT.md`
- **Admin rollari, 2FA va audit** (0016, `lib/admin/roles.ts`, `totp.ts`, `audit.ts`): rollar `owner` / `manager` / `operator`; ruxsat jadvali bitta — menyu, sahifa (yo'l bo'yicha, middleware `x-govita-admin-path` beradi) va server action (**har action `requireAdmin("<permission>")` bilan ruxsatini o'zi aytadi** — `roles.test.ts`). Ro'yxatda yo'q sahifa faqat egaga ochiq. Kirish 2 bosqichli bo'lishi mumkin (TOTP, QR `/admin/security`, 10 ta tiklash kodi, sir `ADMIN_SESSION_SECRET` dan olingan kalit bilan AES-GCM), ega uni hammaga majburiy qila oladi. Pul, kalit, katalog, buyurtma holati va har bir eksport `auditLog()` bilan `/admin/audit` ga yoziladi
- **Talab tahlili** (0030, `lib/keywords/`, `/admin/keywords`): Google Keyword Planner uchun kalit so'zlar ro'yxati (ru / uz lotin / uz kirill, mavzular `subjects.ts`, katalogdan ham) va Planner eksportini yuklash (UTF-16/UTF-8, en/ru, diapazonlar). Har mavzu bo'yicha oylik talab, mavsum, bizda bormi, sahifa, saytdagi qidiruv va «talab bor — bizda yo'q». Planner apostrofni bo'sh joy qilib qaytaradi — moslash `matchKey()` orqali. Bozor talabi sayt bilan birga keladi: 0037 — 2026-11-02 Planner eksporti (1 913 so'z, okt 2025 – sen 2026), faqat bo'sh jadvalga yoziladi, keyingi yuklash uni almashtiradi. Hisobot qismlari (talab darajasi, tillar, mavsum, «sahifa kerak», o'sayotgan/pasayayotgan so'zlar) — sof `lib/keywords/report.ts`
- **Ona va bola parvarishi** (`/care/mom`, `/care/baby`, `lib/care/`, `components/care/`): homiladorlik haftasi va bola 0–3 yosh kuzatuvi — hozir **faqat brauzerda** (`govita-care`), serverga yozilmaydi; Prenatal Forte oylik qutisi (Subscribe & Save, foizlar `/admin/commerce`), bola uchun uy aptechkasi. Matn `lib/care/content.ts` (uz/ru, test bilan); mahsulot bosqichga faqat qadoqdagi koʻrsatmaga mos boʻlsa. 0–7 yosh vitaminlar katalogda yoʻq — halol yoziladi. Reja va keyingi bosqichlar: **[`docs/ONA-BOLA.md`](docs/ONA-BOLA.md)**
- **18+ «Juftliklar uchun» — Dolphi** (0038, 0048, 0050 — 4 ta intim gel 100 ml; narx roʻyxatidagi «MINT» = Aloe Vera, `lib/catalog/adult.ts`, `/couples` — «tungi dunyo», Istisno 4): `adult` kategoriyasidagi mahsulot **hech bir umumiy joyda chiqmaydi** — `getProducts` uni sukut boʻyicha chiqarmaydi (`adult: "include"` faqat savat/sevimlilar/taqqoslash/buyurtma/sitemap, `category: "adult"` — oʻz sahifasi); `/couples` va 18+ mahsulot sahifasi `AgeGate` ortida (blur, cookie `gv_age18` 30 kun); analytics'da «18+» (nomsiz), Meta Pixel'ga yoʻq, personalizatsiyaga yozilmaydi; buyurtma `delivery.discreet` (server qoʻyadi) → operator xabarida «🖤 MAXFIY QADOQ». **`/couples` havolasi har doim koʻrinadi** (egasi qarori, 2026-12-11: menyu, footer, `/goals` dagi «18+ · Juftliklar uchun» eshigi; mahsulot boʻlmasa — halol boʻsh holat va `noindex`); sitemap — faqat mahsulot boʻlsa. Yangi mahsulot roʻyxati yoki rail qoʻshsangiz — `getProducts` sukutini oʻzgartirmang. To'liq: **[`docs/KATTALAR-18.md`](docs/KATTALAR-18.md)**
- **Picot — bolalar sut aralashmalari** (0049, `lib/shopflow/picot.ts`, `lib/catalog/formula.ts`, `/brands/picot`): govita — rasmiy diler; 10 SKU, narx — prays-varaqdan **NDSsiz** (egasi qarori). Sut aralashmasi BAD emas: «Ona suti — eng yaxshi ozuqa» eslatmasi, **hech qanday chegirma/obuna/upsell yoʻq** (`isFormula`/`isFormulaSlug` — klient va server), AR/Picogest/Pepti-Junior «Pediatr tavsiyasi bilan». Landing — `PicotLanding` (Picot navy `--color-picot` faqat shu sahifada). **Yosh va ehtiyoj sahifalari** `/products/baby-formula/<bosqich>` (`content/formula-stages.ts`, `FormulaStageNav`) — oʻzbekcha nom «smes» (odamlar shunday qidiradi), faqat qadoqdagi fakt, suv harorati yozilmaydi. Panel uchun yalangʻoch quti rasmi — `packshotOf` (`cutoutOf` kartochkali mahsulotda boʻsh). Fiskal paket kodi hali yoʻq → Picot bor savat naqd. To'liq: **[`docs/PICOT.md`](docs/PICOT.md)**
- **Sorbent gellar — Atoxil va Eliminal** (0055, `lib/shopflow/sorbents.ts`, `lib/catalog/sorbent.ts`, javon `/products/digestion` «Hazm uchun»): sorbent dori va vitaminni ham bogʻlaydi, kursi 3–12 kun — shuning uchun `takenOnItsOwn()` (sorbent + sut aralashmasi) mahsulotga **obuna, zinapoya, «Birga qoʻshsangiz» va savat toʻldiruvchisi taklif qilinmaydi**, turi alohida (`productKind` = `sorbent`). Matn, narx yoki ogohlantirish oʻzgarsa — yangi migratsiya (`sorbents.test.ts` kodni 0055 bilan solishtiradi). MXIK — BAD kodi (0057, egasi qarori), onlayn toʻlov ochiq. Atoxil dozasi yozilmaydi: eski va yangi qadoqda har xil
- **AI yordamchi** (0039, `lib/assistant/`, `/admin/assistant`): admin panel ichidagi Claude agenti (sukut `claude-haiku-5-5`, Messages API + tool use, loop o'z serverimizda). Kalit va model `/admin/integrations` → «AI yordamchi» (shifrlangan; env `ANTHROPIC_API_KEY` zaxira). Har asbob o'z `Permission`ini aytadi; **yozish asboblari faqat admin «Tasdiqlash» bosgandan keyin** va panelning o'z server action'i orqali bajariladi (audit, validatsiya bir xil). Mijoz telefoni modelga yashirilib ketadi. Yangi asbob — `tools.ts` + `labels.ts` + `dict-ru.ts`. To'liq: `docs/ADMIN.md` → AI yordamchi
- **Sharhlar va obunalar** (0017): sharh mahsulot sahifasida `pending`, `/admin/reviews` tasdiqlagach reyting va ro'yxatga kiradi (o'ylab topilgan sharh yo'q). Obuna qatori buyurtma bilan `subscriptions` ga yoziladi, `/admin/subscriptions` muddati kelganlarni ko'rsatadi, eslatma `subscription_due` oqimi (sukut: o'chiq)
- **Saytning o'z kuzatuvi**: `lib/journey/` + `POST /api/t` (`gv_vid` cookie, `visitors`/`visitor_events`). `lib/analytics/events.ts` dagi har bir hodisa u yerga ham yoziladi — **yangi hodisani faqat `events.ts` orqali qo'shing**. Buyurtma `linkOrderToVisitor` bilan tashrif buyuruvchiga bog'lanadi
- **Vitrina** (`/admin/storefront`, 0008): bannerlar (`banners`: hero / header ostidagi `strip` / `category`), eʼlon qatori (`site_settings` → `storefront.announcements`), bugungi taklif (`deals`). Saytda `lib/merch/store.ts` (kesh tag `merch`). Faol hero banner bo'lmasa — `home.slides` aynan avvalgidek (**hech qachon bo'sh hero emas**); taymer faqat haqiqiy `ends_at` bilan. **Bugungi taklif mahsulot qatorini o'zgartirmaydi**: narx har o'qishda `lib/catalog/deals.ts` (`dealPrice`, engine ichida) bilan oyna bo'yicha hisoblanadi — cron yo'q, checkout ham shu engine'dan narxlaydi. Batafsil: `docs/ADMIN.md` → Vitrina
- **Savdo qoidalari panelda** (`/admin/commerce`, `site_settings` `commerce.rules`, `lib/commerce/`): bepul yetkazish chegarasi, kuryer narxi, viloyatlar muddati, bugun yetkazish chegarasi (env `NEXT_PUBLIC_DELIVERY_CUTOFF` endi faqat standart, runtime'da o'qiladi), upsell zinapoyasi foizlari/sovg'a, obuna %, savat takliflari chegarasi, pop-up'lar (yoqish, kechikish, cool-down, matn uz/ru). `lib/config/commerce.ts` dagi konstantalar — **faqat standart**: narxlaydigan yoki iqtibos keltiradigan kod samarali qiymatni o'qiydi (server `getCommerceSettings()`, klient `useCommerce()`/`usePricingRules()` — layout'dagi `CommerceProvider`), sof funksiyalarga qiymat argument bilan beriladi (`computeTotals(..., { rules })`, `repriceOrder(..., { pricing, ladder })`, `buildUpsellLadder(..., ladder)`, `gapFillers(..., { window })`, `subscriptionPricing(price, percents)`). Server qabul qiladigan zinapoya foizlari shu sozlamadan (`ladderPercentsAccepted`). To'liq: `docs/ADMIN.md` §Savdo qoidalari
- **Aksiyalar bazada** (`promotions`): qator bo'lsa jadval to'liq haqiqat, bo'lmasa `mock.ts` dagi `rawPromotions`. **Integratsiya ID'lari** (GA4/GTM/Metrika/Pixel, tasdiqlash kodlari) — `site_settings`, shifrlashsiz; maxfiylar — `integration_settings`
- **Katalog manbai**: `DATABASE_URL` bo'lsa — baza (bo'sh yoki ishlamasa o'rnatilgan katalogga qaytadi, **hech qachon bo'sh do'kon emas**); bo'lmasa — o'rnatilgan katalog. Tashqi Shopflow faqat `CATALOG_SOURCE=shopflow` bilan — `SHOPFLOW_MODE` endi **o'qilmaydi**: production'da eski `SHOPFLOW_MODE=http` qolib, katalog butunlay bo'shab qolgan edi (2026-10)
- **Operatsiyalar** (0020–0022, `lib/ops/`): `/api/health` (baza, `degraded`, ishchi kechikishi/xatolar), operator ogohlantirishlari (3 soatda bir), «Tizim holati» `/admin/integrations` da, saqlash muddati (soatlik), to'lanmagan onlayn buyurtma `orders.releaseUnpaidHours` dan keyin bekor (ombor qaytadi; kuzatiladigan mahsulot buyurtmada ≤ 10), operator xabari yetmasa qayta yuboriladi, CSP hisobotlari `/api/csp-report`, mijoz ma'lumotini o'chirish `/admin/customers/[phone9]` (egasi). Runbook: `docs/DEPLOY-FLY.md`
- **SMS va avtomatlashtirish** (0010): har marketing xabari `outbound_messages` navbatidan o'tadi (`lib/messaging/`) — Telegram `bot_jobs` ga beriladi, SMS Eskiz orqali (`lib/sms/`, sozlash `/admin/integrations`). Ishchi sayt jarayonida (`instrumentation.ts`, har 60 s; `/api/cron/messages`). **Qoidalar kodda**: 18:00–09:00 Toshkent yuborilmaydi (09:00 ga suriladi; 2026-11-01 dan qonun: reklama SMS va qoʻngʻiroqlari shu vaqtda taqiqlangan), **reklama SMS faqat oldindan rozilik bergan raqamga** (`sms_marketing_consents`, 0032: savatdagi belgi; yoʻq boʻlsa `no_consent` bilan oʻtkaziladi; «Xabar ber» soʻrovi — `requested`, oʻsha bitta xabar uchun rozilik; Telegram va buyurtma SMS bunga kirmaydi), yuboruvchi pd.gov.uz reyestrida roʻyxatdan oʻtgan boʻlishi shart, `marketing_optouts` har yuborishdan oldin (STOP rozilikdan ustun), **chastota cheklovi** (`lib/messaging/frequency.ts`, sukut 24 soatda 1 / 7 kunda 3, bitta oqimning oʻz qadamlari sanalmaydi; buyurtma va «Xabar ber» xabarlari cheklanmaydi), Telegram marketing faqat mijozning oʻz roziligi bilan (0045, `bot_members.offers_consent_at`, bot «Aksiya va takliflar»), operator xabarida mijoz shaxsiy maʼlumoti yoʻq (`lib/orders/notify.ts`), Telegram xabar tugmasi — Mini App (`web_app`), har SMS oxirida STOP havolasi (`/s/<token>`), promokod yuborish paytida, havolalar `/r/<id>` (bosish + `utm_campaign=flow-…|campaign-…`). Oqimlar `/admin/flows` (sukut: o'chiq), jurnal `/admin/messages`. Yangi marketing xabarini **faqat `queueMessage` orqali** yuboring. To'liq: **[`docs/MARKETING.md`](docs/MARKETING.md#5e-sms-avtomatlashtirish-va-atributsiya-adminflows-adminmessages)**
- **Onlayn toʻlov — Payme va Click** (0015, `lib/payments/`): kalitlar faqat `/admin/integrations` da (shifrlangan; env — zaxira), yoqilgan + kalit + `ORDERS_IN_DB` boʻlsa checkoutʼda chiqadi (`readOnlineProviders()` — server, `getOnlineProviders()` — keshlangan sahifalar). Callbacklar `/api/payments/payme` (JSON-RPC, har doim HTTP 200), `/api/payments/click/{prepare,complete}`; protokol sof (`payme.ts`, `click.ts`, testli), baza `store.ts` — toʻlov va `orders.payment_status` bitta tranzaksiyada, buyurtma qatori qulflangan. Toʻlov havolasi faqat serverda, saqlangan jamidan (`links.ts`); qaytish — imzolangan `/track`. Fiskal chek MXIK kodlaridan (`fiscal.ts`, Σ = jami, boʻlmasa yuborilmaydi); chek havolasi qaytib keladi (Payme `SetFiscalData`, Click `ofd_data` GET — `receipt.ts`) va buyurtma sahifasida «Fiskal chekni koʻrish» boʻlib chiqadi. To'liq: [`docs/ADMIN.md`](docs/ADMIN.md#onlayn-toʻlov-payme-click)
- **Visa va Mastercard — Octobank (OCTO)** (0058, `lib/payments/octo*.ts`, sukut: **oʻchiq**, haqiqiy bank bilan hali sinalmagan): toʻlov tugma bosilganda yaratiladi, holat **faqat bankdan soʻraladi** (callback matniga ishonilmaydi). Test rejimi mijozga koʻrinmaydi (imzolangan sinov havolasi). Mahsulot kodlari bankda oldindan roʻyxatdan oʻtadi — CSV `/admin/integrations` da. Provayder nomi va belgisi — `ONLINE_PROVIDER_LABELS` / `PROVIDER_MARKS` (`lib/config/payments.ts`), qoʻlda «Payme yoki Click» yozilmaydi. To'liq: `docs/ADMIN.md` → Octobank
- **Yetkazish — BTS Express** (0040, `lib/shipping/bts/`, `/admin/integrations`): tasdiqlangan (yoki «toʻlov kelishi bilan» — toʻlangan) kuryer buyurtma BTSʼda **oʻzi** yaratiladi (shtrix-kod, yorliq, narx, kuzatish), holat webhook `/api/shipping/bts/<token>` + har 10 daqiqalik poll bilan buyurtmaga oʻtadi (faqat oldinga, `applyOrderStatus`). Naqd — BTS kuryeri oladi (`back_money`), onlayn toʻlangan — 0; 18+ — «Черный пакет», nomlarsiz. Sukut: faqat viloyatlar. Holat oʻzgartiradigan yangi yoʻl `afterStatusChange()` (`lib/orders/after-status.ts`) ni chaqirsin. To'liq: `docs/ADMIN.md` → Yetkazish — BTS
- **Buyurtmalar doskasi va toʻlov nazorati** (0060, `/admin/orders`, `lib/orders/stage.ts`): bosqichlar chapdan oʻngga, toʻlanmagan onlayn buyurtma — qizil ustun. **Toʻlanmagan buyurtma tasdiqlanmaydi va joʻnatilmaydi** — operator holat oʻzgartiradigan yangi yoʻl `moveOrder` / `moveBlock` dan oʻtsin; toʻlov belgisi faqat `PAYMENT_MARK[paymentMark(o)]`. «Toʻlovni eslatish» — `remindPayment` (Telegram, boʻlmasa SMS; 3 soatda bir, 3 martagacha). To'liq: `docs/ADMIN.md` → Buyurtmalar doskasi
- **Yetkazish — Yandex Dostavka, Toshkent** (0059, `lib/shipping/yandex/`, sukut: **oʻchiq**, haqiqiy Yandex bilan hali sinalmagan): toʻlangan Toshkent buyurtmasiga kuryer oʻzi chaqiriladi. Toʻlov callbacki faqat qator yozadi, Yandexʼga ishchi har daqiqada murojaat qiladi (webhook yoʻq, holat soʻraladi). Narx chegaradan qimmat, nuqta yoʻq yoki sozlama yetishmasa — operator qarori. Naqd — faqat qoʻlda va oldindan toʻlangan belgisi bilan. Bitta buyurtma — bitta tashuvchi (`lib/shipping/carrier.ts`). To'liq: `docs/ADMIN.md` → Yetkazish — Yandex Dostavka
- **1C integratsiyasi** (0044, `lib/onec/`, `/api/1c/exchange`, `/admin/onec`): 1C ning standart «Обмен с сайтом» (CommerceML 2.08) — **1C oʻzi ulanadi** (ofis serveri ochilmaydi). 1C → sayt: tovarlar (`onec_items`), qoldiq va (yoqilsa) narx — faqat `/admin/onec` da bogʻlangan mahsulotga, qoldiq = 1C − 1C hali olmagan ochiq buyurtmalar (`stock_movements` `import`, `afterProductChange`); sayt → 1C: buyurtmalar «Заказ клиента» (`onec_sent_at` → `onec_exported_at`, bir marta, chegirma qatorlarga taqsimlanadi). Login/parol `/admin/integrations` (shifrlangan; env `ONEC_LOGIN`/`ONEC_PASSWORD` zaxira). Siz tomondan A–Z: **[`docs/1C.md`](docs/1C.md)**
- **Buyurtmani kuzatish va buyurtma SMS'lari** (0014): `/track` (raqam + telefon) → imzolangan `/track/<raqam>.<imzo>` (`orderTrackToken`), shaxsiy maʼlumotsiz. Holat xabari faqat `notifyCustomerOfOrder` orqali — Telegram klubda boʻlsa bot, aks holda SMS (`kind='transactional'`: opt-out/STOP/tungi soat qoidalari yoʻq), `/admin/flows` da yoqiladi (sukut: oʻchiq), matnlar Eskiz shablonlari sifatida kodda. To'liq: [`docs/MARKETING.md`](docs/MARKETING.md#5g-buyurtma-smslari-va-buyurtmani-kuzatish-track)
- **Telegram klub** (bot + Mini App; pastki doimiy tugmalar `bot/reply_menu.py`, «⭐ Klub» — ballar va doʻst kodi, saytga kirish tasdigʻi `bot/login.py`): Python bot (`govita-vip-bot/`, Fly app `govita-bot`) hech narsa saqlamaydi — saytning `/api/bot` iga murojaat qiladi; ma'lumot Postgres'da (`0003_telegram_club.sql`), boshqaruv `/admin/bot`. Mini App buyurtmasi Telegram imzosi bilan serverda tekshiriladi va chat id buyurtmaga yoziladi. To'liq: **[`docs/BOT-ADMIN.md`](docs/BOT-ADMIN.md)**. `backend/app/bot_*` (FastAPI) endi ishlatilmaydi
- **Bot murojaatlari — suhbat** (0061, `lib/bot/support.ts`, `/admin/bot/tickets`): har mijoz bilan bitta suhbat (`bot_messages`), har xabar, rasm va ovozli xabar saqlanadi. Bot faqat «buyurtmam qachon / qayerda» ga oʻzi javob beradi — buyurtmaning haqiqiy holati, **sana vaʼda qilinmaydi**, savol baribir operatorga qoladi. Mijoz xabari haqida nima deyishni sayt hal qiladi (`receiveMessage` → `reply`), bot faqat koʻrsatadi; saqlanmagan xabarga «yuborildi» deyilmaydi. To'liq: [`docs/BOT-ADMIN.md`](docs/BOT-ADMIN.md#murojaatlar-suhbat-0061)
- **Doktorlar QR** (0062, `lib/doctors/`, `/admin/doctors`, `/d/<kod>`): 50 ta bosma karta, har birida raqam va oʻz havolasi. Doktor ismi kartani **topshirish paytida** panelda yoziladi (kartalar tasodifiy beriladi). Skaner `/d/<kod>` da sanaladi, kod brauzerda `govita-attribution.doctor` da 30 kun turadi va keyingi reklama uni almashtirmaydi; buyurtmada — `orders.attribution.doctor`. Bosilgan karta oʻzgarmaydi: `/d/` marshruti, migratsiyadagi kodlar buzilmasin (qayerga olib borishi — `doctorLanding`, hozir `/uz/search`). **Kartada mahsulot nomi (Picot ham) yozilmaydi** — aralashma reklamasi cheklangan. Bemorga chegirma, doktorga haq hisoblanmaydi. To'liq: `docs/ADMIN.md` → Doktorlar QR
- **Ombor soni va kutayotganlar** (`0009_stock_waitlist.sql`): `products.stock_qty` — `null` = kuzatilmaydi (avvalgidek, faqat `in_stock`). Kuzatilsa buyurtma sonni **buyurtma bilan bitta tranzaksiyada** shartli `UPDATE … WHERE stock_qty >= n` bilan kamaytiradi (yetmasa butun buyurtma rad, «Faqat N ta qoldi»), 0 da `in_stock=false`; bekor qilish **bir marta** qaytaradi (buyurtmaning `stock_movements` netosi). Saytda «Omborda N ta qoldi» faqat haqiqiy son ≤ chegara (`low_stock_at`, standart `site_settings.stock.lowStockAt`=5) va > 0 bo'lsa. Qoidalar sof: `lib/catalog/stock-rules.ts`; baza: `stock.ts`. «Xabar ber» / «Narxi tushsa xabar bering» — `restock_requests`; qaytganda/arzonlashganda `lib/notify/` (`Notifier`: telegram → `bot_jobs` `restock:<id>`, sms — `queueMessage` orqali, faqat avval buyurtma bergan raqamga va kuniga ≤ 300 ta (`WAITLIST_SMS_PER_DAY`), qolgani operatorga qo'ng'iroq ro'yxati). Admin: `/admin/waitlist`. Narx yoki ombor holatini o'zgartiradigan yangi yo'l `afterProductChange()` ni chaqirsin
- **Sodiqlik** (`/admin/loyalty`, `0011`, hammasi sukut boʻyicha **oʻchiq**): keshbek ballari (`lib/loyalty/` — balans saqlanmaydi, `loyalty_ledger` yigʻindisi, muddat dangasa; «Yetkazildi» da beriladi, bekor qilinsa qaytadi; **ishlatish faqat SMS kod bilan**, ball — toʻlov, `adjustments` oxirida `points`), tavsiya kodlari `GV` + 6 belgi (`lib/referral/`, promokod maydonida, faqat birinchi buyurtma), tugʻilgan kun roziligi (`/profile` → `customer_birthdays`, `birthday` oqimi), bannerlar A/B (`lib/merch/ab.ts`: `gv_ab` cookie + `<head>` skripti, ISR va nol CLS). Holat oʻzgarishi — `afterOrderStatus` (ikkala admin yoʻli). To'liq: [`docs/MARKETING.md`](docs/MARKETING.md#5f-sodiqlik-keshbek-tavsiya-tugʻilgan-kun-bannerlar-ab-adminloyalty)
- **Kassada va birinchi kirishda Telegram** (2026-12): kassa Step 1 ustida «Telegram orqali bir bosishda» kartasi (`TelegramStart`, `lib/customer/use-telegram-login.ts` — so'rov bosilganda yaratiladi, `SESSION_EVENT` forma o'zi to'ladi), `WelcomeOffer` ham shu tugmani «tanishish» deb ko'rsatadi. **Hech qachon majburiy emas** — hisobsiz buyurtma ishlaydi. Buyurtmadan keyingi qadamlar (operator Telegrami, email, bot kvitansiyasi) baza bor bo'lsa `after()` ichida — javob kutmaydi (qayta urinish `retryOperatorPings`). Joylashuv nuqtasi kassada OSM xaritasi bilan ko'rsatiladi (CSP `frame-src` da `openstreetmap.org`). To'lov tushganda mijozga Telegram'da «to'lov qabul qilindi», Click OFD qabul qilsa «fiskal chek rasmiylashtirildi» (`announceOrderNotice`); naqd to'lovda chekni BTS kuryeri beradi (bizning vazifa emas, egasi qarori).
- **Saytga Telegram orqali kirish** (0033, `lib/customer/`): `/account` da «Telegram orqali kirish» → `t.me/<bot>?start=login_<token>` → botda «✅ Tasdiqlash» → sayt soʻrab turadi va imzolangan `gv_customer` cookie beradi (60 kun). Telefon — chat oʻz kontakti bilan isbotlagan raqam. Mini App ichida `initData` bilan oʻzi kiradi. Telefonda (0041): tugma Telegram ilovasini joyida ochadi (`tg://`, sahifa qoladi), kutilayotgan soʻrov `sessionStorage` da (`lib/customer/login-link.ts`) — qayta yuklansa davom etadi; botdagi «Saytga qaytish» — bir martalik kod (`/api/customer/login/<code>`, `claimReturn`), qaysi brauzerda ochilsa (Telegram ichkisi ham) oʻshani kirgizadi. Kabinet: buyurtmalar (bot bilan bir xil, `/track` havolalari) va klub kartasi (`clubCard`). Kassada sessiya raqami = tasdiqlangan telefon (`placeOrder(..., { phoneVerified })`) va holat xabarlari shu chatga. Yoqilishi `NEXT_PUBLIC_TELEGRAM_CLUB_BOT` dan (`cabinetAvailable`) — FastAPI kabinet sozlangan boʻlsa u ustun. Batafsil: `docs/BOT-ADMIN.md`
- **Huquqiy matnlar** (`src/content/legal/{ru,uz}/`): siyosat, rozilik shakllari, oferta — markdown; `/privacy` va `/offer` shulardan oʻqiydi (`lib/legal/`). **Oferta chop etilgan** (2026-12-09, `OFFER_PUBLISHED` bayrogʻi olib tashlandi; yurist javob bermadi — egasi qarori, matn yurist tasdigʻisiz chiqdi): saytning oʻzida, rekvizitlar bilan; kassada «buyurtma berish = oferta qabuli» qatori; 18+ band 3.10. Matnni oʻzgartirsangiz ikkala tilni va sanani yangilang. Siyosat 7.3 — chet elda saqlash davlat roʻyxatiga (VMQ 415, 2026-07-29; Germaniya roʻyxatda deb yozilgan, matni lex.uz'da tekshirilmagan), rozilikka emas. **Aloqa/hamkorlik/konsultatsiya formalari bazaga yoziladi** (`leads`, 0046, `/admin/leads`, 1 yildan keyin oʻchadi); operator Telegramiga faqat «ariza keldi». **Fiskal kodi yoʻq mahsulotli savat faqat naqd** (`productIdsWithoutFiscalCodes`, kassa va server).
- **Akkaunt backend**: `backend/` — FastAPI + SQLAlchemy + Alembic (auth, orders). **Deploy qilinmagan**; `NEXT_PUBLIC_API_URL` bo'sh bo'lsa `/account` `notFound()` qaytaradi va header'da havola chizilmaydi. Demo kabinet kerak bo'lsa `NEXT_PUBLIC_ACCOUNT_DEMO=on` (`src/lib/config/demo.ts`)
- **CMS**: Sanity — sxemalar `src/sanity/schemas/` da tayyor, ma'lumot kiritilmagan, shuning uchun sayt i18n fallback'idan o'qiydi. `/studio` production'da **yopiq** (`SANITY_STUDIO_ENABLED=on` + haqiqiy project id talab qilinadi; `src/app/studio/layout.tsx`)
- **Deploy — hozir Hetzner/Coolify** (2026-11-14 dan): `www.govita.uz` → Coolify `govita-web` (Dockerfile, Node 22), baza `govita-postgres`, bot `govita-bot` (`@go_vitabot`). `main` ga merge → **image GitHub'da yig'iladi** (`.github/workflows/image.yml`, arm64, sahifalari ochib tekshiriladi) → digest `production` branch'iga → webhook → Coolify tayyor image'ni almashtiradi (server build qilmaydi; uzilishsiz almashish `HEALTHCHECK` (`/uz`) ga tayanadi — `/api/health` emas). Qaysi commit jonli: `/version.txt`. `production` ni qo'lda tahrirlamang; build qiymati (`NEXT_PUBLIC_*`) — `image.yml` da. Zaxira: Coolify → `govita-web` → Git Source → `main` → Redeploy. Vercel'dan chiqildi (domen, cron, Git olib tashlangan; DNS hozircha Vercel nameserverlarida). To'liq: **[`docs/DEPLOY-HETZNER.md`](docs/DEPLOY-HETZNER.md)** → «Hozirgi holat: Coolify». Fly (`fly.toml`, `docs/DEPLOY-FLY.md`) va `deploy/hetzner/` Compose to'plami — ishlatilmayapti (zaxira reja)

## Hozirgi bo'shliqlar

Kod emas, kontent va konfiguratsiya bo'shliqlari. To'liq ro'yxat va har birining
qadamlari: **[`docs/QOLGAN-ISHLAR.md`](docs/QOLGAN-ISHLAR.md)**.

Qisqacha (ishlab turgan saytdan sanaldi): `/vitamins` **22**, `/symptoms` **16**,
`/goals` **26** mavzu; `/programs` 7, `/blog` 41, `/ingredients` 12,
`/where-to-buy` 11 ta dorixona tarmog'i. Mahsulot rasmlari **haqiqiy** — har bir SKU
o'z fotosiga ega (`photos-coverage.test.ts`). 2026-12 da (#226 + 0045) asosiy rasmlar va
galereyalar rasmiy manbalardan yangilandi; generatsiya qilingan packshot qolmadi. **Kartochka va galereya** (2026-12-22): 41 mahsulot × 3 kadr × 2 til — `scripts/cards` dan render qilinadi, qoidalar [`docs/KARTOCHKALAR.md`](docs/KARTOCHKALAR.md). **Bazadagi mahsulot
qatorlari seed'da bir marta yoziladi** — `PRODUCT_PHOTOS`/`mock.ts` o'zgarishi ishlab turgan saytga
faqat migratsiya bilan yetadi (0045 namunasi: admin o'zgartirmagan qatorlargina yangilanadi).
`/experts` va `/news` — **bo'sh, shuning uchun 404** (menyu, footer va sitemap'da yo'q):
demo ekspertlar va o'ylab topilgan yangiliklar olib tashlangan; birinchi haqiqiy yozuv
qo'shilishi bilan bo'lim o'zi qaytadi. `BRAND.contact` va `BRAND.social` Go Vita
manzillariga o'tkazilgan.

Hali bo'sh: `/reviews` (tasdiqlangan sharh bo'lmaguncha halol bo'sh holat va `noindex`) va `BRAND.legal.licence`
("yangilanmoqda" qatori chiziladi). Ikkalasi ham atayin: o'ylab topilgan
litsenziya raqami yo'q raqamdan yomon.

Uchta qoida shu bo'shliqlardan kelib chiqadi va kodda yozilgan. Uchalasining
umumiy tamoyili: **o'ylab topilgan ma'lumot default'da ko'rinmaydi** — uni
ko'rsatish uchun bayroqni atayin yoqish kerak.

- **Menyuda faqat javonlar + «Kim uchun»** (CJM 1-bosqich, 2026-12-15): katalog menyusi va mobil katalog ekrani `MENU_HEALTH_LINKS` (`nav-links.ts`: quiz, Onalar uchun, Bola 0–3, 18+) ni koʻrsatadi. Maqsadlar, belgilar, vitaminlar va dasturlar menyudan olib tashlangan, lekin indeksda qoladi va footer (`HEALTH_LINKS`), sitemap, mahsulot va blog sahifalaridan havola oladi.
- **Bo'sh bo'lim menyuda ko'rinmaydi** (`src/lib/content/nav-sections.ts`).
  Header, mobil menyu, footer, katalog paneli va sitemap bitta manbadan o'qiydi;
  birinchi mavzu yozilishi bilan bo'lim o'zi qaytadi.
- **Namuna sharh/reyting/"sotib oldi" xabarlari default'da chiqmaydi**
  (`src/lib/content/sample-social-proof.ts`). Yoqish uchun
  `NEXT_PUBLIC_SAMPLE_SOCIAL_PROOF=on`. Filtr mock katalogda turadi, shuning
  uchun Sanity va real API'dan kelgan haqiqiy sharhlar undan o'tmaydi.
- **Demo akkaunt kabineti default'da yo'q** (`src/lib/config/demo.ts`).
  `NEXT_PUBLIC_API_URL` bo'sh va `NEXT_PUBLIC_ACCOUNT_DEMO=on` yo'q bo'lsa
  `/account` `notFound()` qaytaradi. Mock kabinet istalgan telefon va istalgan
  kodni qabul qilib, birovning buyurtmalarini ko'rsatadi — demo uchun yaxshi,
  ishlayotgan do'kon uchun yolg'on. Havola va marshrut **bitta** predikatni
  o'qiydi (`accountAreaAvailable`), shuning uchun havola hech qachon 404 ga
  olib bormaydi.

## Muhim buyruqlar

```bash
npm run dev         # development server
npm run build       # production build (TypeScript + ESLint tekshiradi)
npm run lint        # eslint . (flat config: eslint.config.mjs)
npm test            # unit testlar (vitest)
npm run audit       # render sifati auditi — production build kerak
npm run audit:deps  # production paketlari auditi
```

Build har doim `npm run build` orqali tekshirilsin — `npx next build` boshqa Next.js versiyasini yuklab olishi mumkin.

**Lint `next lint` emas, `eslint .`.** `next lint` Next 16 da olib tashlanadi va
15.5.27 da ham har ishga tushishda migratsiya xabarini chop etardi. Konfiguratsiya
ESLint 9 flat config (`eslint.config.mjs`); `eslint-config-next` hali faqat
eslintrc shaklida chiqadi, shuning uchun `FlatCompat` ko'prigi ishlatiladi va
faqat `next/core-web-vitals` extends qilinadi — `.eslintrc.json` dagidek,
qoidalar to'plami o'zgarmagan.

Qamrov **kengaygan**: `next lint` faqat `/src`, `/app`, `/pages`, `/components`,
`/lib` ni ko'rardi; ESLint CLI ignore qilinmagan hammani ko'radi, ya'ni
`scripts/` (audit harness va dep ratchet) va ildizdagi konfiguratsiyalar ham
endi lint qilinadi. Yangi fayl qo'shganda buni hisobga oling.

`eslint.config.mjs` `@eslint/eslintrc` ni import qiladi — u `devDependencies`
da **ochiq e'lon qilingan**. U faqat `eslint` orqali keladigan bo'lsa (phantom
dependency), ESLint yangilanishi lint'ni va CI'ni sindirishi mumkin edi.

## Arxitektura

### Routing
```
src/app/[locale]/          # barcha sahifalar locale prefix bilan
  page.tsx                 # bosh sahifa
  quiz/                    # AI konsultant (savol → tavsiya), quiz/result/
  goals/ symptoms/ vitamins/   # sog'liq mavzulari — [slug] bilan
  programs/                # 30 kunlik dasturlar, [slug] bilan
  search/                  # qidiruv natijalari (?q=, &category=), noindex
  products/page.tsx        # mahsulotlar katalogi (filter, sort, pagination)
  products/[category]/     # kategoriya sahifasi
  product/[slug]/          # mahsulot detail sahifasi
  cart/                    # savat + buyurtma formasi bitta sahifada (V3)
  checkout/                # → /cart redirect; checkout/success/ va server action shu yerda
  account/                 # kabinet (kirish + buyurtmalar), orders/[id]/, subscriptions/ — API yoki demo bo'lmasa notFound() (lib/account/gate.ts)
  profile/                 # sog'liq profili — API'siz ham ishlaydi (brauzerda)
  email/preferences/       # obuna sozlamalari (xatdagi havolalar shu yerga tushadi)
  sale/                    # aksiyalar (V3) — SALE_HREF shu yerga
  brands/ brands/[slug]/   # brendlar va brend sahifasi (mahsulotsiz brend → 404)
  compare/                 # taqqoslash (govita-compare, brauzerda)
  blog/ news/ experts/ ingredients/ reviews/ loyalty/
  delivery/ payment/ guarantee/ about/ licenses/ contact/ partners/   # InfoShell (InfoNavV3) layout'ida; partners — B2B ariza
  requisites/ privacy/ offer/ where-to-buy/                            # ham InfoShell'da
  lp/[campaign]/           # landing pages (kampaniyalar)
src/app/admin/             # admin panel (locale'siz, i18n middleware'dan tashqarida): login, setup, (panel)/…
  not-found.tsx error.tsx
```

`app/layout.tsx` — passthrough; haqiqiy `<html lang>` `[locale]/layout.tsx` da.
`loading.tsx` **qo'shmang**: Suspense chegarasi status'ni `notFound()` dan oldin
yuboradi va soft-404 hosil qiladi. Bu qoida bir marta buzildi va
`/uz/products/<istalgan-narsa>` 200 qaytara boshladi; endi
`scripts/audit/checks/soft404.mjs` har bir PR'da tekshiradi va buzilsa CI
yiqiladi. Skeleton kerak bo'lsa — uni sahifaning o'zida, `notFound()`
chaqirilgandan **keyin** chizing.

### Lib katalogi (`src/lib/`)

| Papka | Vazifa |
|---|---|
| `shopflow/` | Klient fabrikasi (`index.ts`: shopflow → baza → o'rnatilgan), types, schemas, o'rnatilgan katalog ma'lumoti (`mock.ts`) |
| `catalog/` | `engine.ts` (o'qish mantig'i, ikkala manbaga bitta), `db.ts` (bazadan o'qish + kesh + fallback, buyurtma yozish), `product-facts.ts` (`cutoutOf`/`unitOf`/`brandOf` — slug jadvallari o'rniga shularni ishlating) |
| `db/` | Postgres ulanishi va Drizzle sxema turlari; sxemaning o'zi `db/migrations/*.sql` |
| `admin/` | Admin auth (scrypt, imzolangan cookie), mahsulot forma codec'i, so'rovlar, Tigris yuklash |
| `cart/` | Zustand store (localStorage TTL 30 kun), pricing (discount, shipping, upsell) |
| `upsell/` | Savings Ladder algoritmi, Zustand upsell store |
| `personalization/` | Viewtracker, recency-decay engine, recommendation scoring, katalogni sog'liq signallariga solishtirish |
| `profile/` | Sog'liq profili — foydalanuvchi o'zi kiritgan ma'lumot, eslatma qoidalari |
| `email/` | Provayder, imzolangan havolalar, kampaniya matnlari (uz + ru) |
| `subscription/` | Subscribe & Save shartlari — oraliqlar, chegirmalar |
| `marketing/` | Backend'ning navbatiga server-to-server klient |
| `notifications/` | Telegram — operator va mijoz kanallari |
| `bot/` | Telegram klub: `api.ts` (bot kontrakti), `store.ts` (a'zolar, bog'lanish, tiketlar, outbox), `webapp.ts` (Mini App initData HMAC), `messages.ts` (uz/ru, HTML escape) |
| `telegram/` | Mini App klient tomoni: initData'ni sessiyaga olish, `postEvent` (Telegram skriptisiz) |
| `wishlist/` | Zustand persist store (`govita-wishlist`) |
| `compare/` | Taqqoslash store'i (`govita-compare`, 4 tagacha — eng eskisi tushadi) |
| `analytics/` | GTM dataLayer, Meta Pixel, Yandex Metrika events |
| `i18n/` | next-intl routing, navigation helpers |
| `seo/` | Metadata builder, JSON-LD (WebSite, LocalBusiness, Product, FAQ, Breadcrumb) |
| `content/` | Blog, ekspertlar, ingredientlar — static content. **Ekspert kengashi bo'sh**: `rawExperts = []`, `/experts` 404, `MedicalWebPage` JSON-LD `reviewedBy`/`author` ni chiqarmaydi. Haqiqiy ekspert (rozilik bilan, o'z fotosi) qo'shilganda hammasi o'zi paydo bo'ladi (`docs/QOLGAN-ISHLAR.md` §2). Blog maqolalaridagi mahsulot slug'lari katalogda borligini `blog.test.ts` tekshiradi |
| `ui/` | Toast Zustand store |
| `quiz/` | Savollar, ball (`engine`), reja (`recommend`), `audience-fit` — mahsulot faqat o'z auditoriyasiga; bolaga/homiladorga faqat ularga mo'ljallangan |

### Components katalogi (`src/components/`)

| Papka | Asosiy komponentlar |
|---|---|
| `layout/` | Header (desktop + mobil, V3), CatalogMenu (mega-menyu), TopBar (utility qator), SearchBox, Footer (telefonda **qisqa**: aloqa + bitta havola qatori + huquqiy qator; ustunlar, klub kartasi, to'lov va ijtimoiy qatorlar faqat `md+`), CookieConsent. Umumiy havolalar `nav-links.ts` da — server komponent `"use client"` moduldan konstanta ololmaydi |
| `nav/` | MobileBottomNav — 5 tab (V3 TabBar), `lg:hidden`; "Katalog" tabi katalog ekranini (dialog) ochadi, "Savat" — drawer. **`/cart` va `/product/*` da yo'q** (o'sha sahifalarning o'z xarid paneli bor): `data-no-tab-bar` belgisi `--tab-bar` ni 0 qiladi, fixed elementlar ekran chetiga tushadi |
| `home/` | Bosh sahifa (2026-12-07 dizayni, **CJM 1-bosqichda qisqartirilgan** — 2026-12-15, egasi qarori: ikki eshik — javonlar va quiz): `HomeHero` (foto slayder + haqiqiy «Savatga»), `HomeHeroSide` (quiz + yetkazish foto kartalari), `HomeIntro` (`h1`), «Sara mahsulotlar» (boshida yangi kelganlar — `NEW_ARRIVALS`, `page.tsx`), kategoriyalar, Picot (`HomePicot` — yosh boʻyicha 3 karta + pediatr tavsiyasi bilan beriladiganlar narxi bilan), quiz kartasi, aksiyalar, `HomeBrands` (Swiss Energy qizil paneli), `CuratedTabs`, ishonch, FAQ, SEO; `home-ui.tsx` (umumiy: `Marked`, `HomeHead`, `PHOTO_TILE`…), `HomeBlocks` (kategoriyalar, ishonch, rail/grid, FAQ+yordam, SEO). Maqsadlar, Ona-bola, 2+1, auditoriya, xizmatlar va maqolalar bloklari olib tashlangan — yangi blok qoʻshishdan oldin egasi bilan kelishing. `TrustRibbon`/`BestSellers` faqat `/lp/[campaign]` uchun qolgan |
| `cart/` | CartDrawer (Framer Motion slide-in; tugmasi `/cart` ga), CartLines (V3 qatorlar + upsell ladder takliflari) |
| `product/` | ProductCard (V3: kesma rasm, birlik narxi, savatda bo'lsa stepper; `onCard` — qora panel uchun), ProductTemplate (PDP V3, server; bitta DOM, telefonda `order-*`), BuyBox (+ `MobileBuyBar`, `MiniBuyCard`), `purchase.ts` (uchala «qo'shish» tugmasining umumiy holati — rejim, oraliq, miqdor), SubscribeToSave, ProductGallery, ProductSections (`SectionNav` scrollspy, `Collapsible` — desktopda ochiq, telefonda akkordeon), WishlistButton, ShareButton, OutOfStockNotify |
| `shop/` | ShopView (server, v2: katta sarlavha + faktlar, rangli javon plitkalari, faol chiplar, setka, mavsumiy banner, brendlar, "Yana N ta"), CatalogFilterPanel (client: desktop yon panel, `SortMenu`, mobil filtr sheet). Filtr logikasi — `lib/shop/catalog-filters.ts` (sof, testli; «Aksiyada» = haqiqiy eski narx yoki mahsulotni nomlagan aksiya, «Tez tugaydi» = haqiqiy tugash ≤ 72 soat, filtr ham saralash ham), saralash — `lib/shop/catalog-sort.ts`, brend — `lib/content/product-brands.ts` |
| `account/` | AccountShell (AccountNavV3: desktopda yon menyu, telefonda sahifa oxirida ro'yxat), AccountView (kirish yoki bosh sahifa), AuthForm (OTP, 6 katak — bitta input), OrderHistory (+ `useMyOrders`, `StatusBadge`), OrderDetail, MySubscriptions (+ `SubscriptionsView`). Holatlar — `lib/account/orders.ts` |
| `quiz/` | QuizFlow (V3: 3–5 savol — kim uchun, yosh, nima bezovta qiladi, dori, homiladorlik; turmush tarzi savollari 2026-11 da olib tashlandi: natijani o'zgartirmasdi, `questions.ts` izohi; savol = `h1`, segmentli progress, «Kim uchun» foto kartalari — `lib/content/audience.ts`; telefonda fixed «Keyingi» paneli), QuizPlanView (natija: qora toʻplam paneli, «Nega»/«Izoh» qatorlari, shifokor ogohlantirishi), QuizPlanActions (+ `QuizAddOne`). Logika — `lib/quiz/` |
| `info/` | InfoShell (InfoNavV3: desktopda chap menyu + yordam kartasi, telefonda chip qatori; `InfoHeader`, `InfoFaq`), LeadForms (`PartnerForm`, `ContactForm` → `app/actions/leads.ts` → operator Telegram'i) |
| `blog/` | BlogIndex (blog va kategoriya bitta komponent, `ArticleTile`), ShareRow, ArticleToc |
| `editorial/` | v2 umumiy qismlar (blog, info, aksiya, qidiruv, kuzatish, 404): Crumbs, Kicker, SectionHead2, HeadLink, NoteBand, DarkBand, TONES |
| `health/` | HealthTopicTemplate, TopicIndex, `world/TopicWorldView`; umumiy qismlar — `v2.tsx`. **Oʻlchov — bosh sahifa** (2026-12-09): har mavzu `PhotoHero` bilan ochiladi (matn — sahifa tusidagi panelda, foto — yonida, telefonda ustida; **fotodagi odam ustiga parda yoki tugma qoʻyilmaydi**, egasi, 2026-12-23; auditoriya «dunyosi»da `h1` — mavzu nomi, ostida odam haqidagi jumla — `topic-worlds.ts` → `feel`, tus rangidagi urgʻu `hl`); `Head` — `home-ui` `H2` + `mark` (oxirgi soʻzga shaftoli marker) + `MoreLink`; bosqichlar — foto plitkalar (`PHOTO_TILE`/`PACK`; foto yuklanguncha fon — iliq jigarrang `--color-veil`, qora emas), nuqtalar — tusli plitkalar (`TILE_TONES`); telefonda uzun qatorlar suriladi. Chiziqli roʻyxat, nuqtali «vaqt chizigʻi», ramkali karta va maʼnosiz sanoq plitkalari ishlatilmaydi |
| `brands/` | BrandParts (Kicker, BrandShelf…) — brend va Ona-bola sahifalari. Sahifa boshi ostidagi raqamlar — `ui/FactTiles` (tusli plitkalar; chiziqli quruq qator ishlatilmaydi) |
| `checkout/` | CheckoutForm — `/cart` sahifasining o'zi: savat, 3 qadam, xulosa, mobil fixed panel; bitta `<form>` (react-hook-form + Zod, sxema va payload o'zgarmagan) |
| `upsell/` | UpsellLadderModal (step-by-step, free gift), UpsellSavingsBar |
| `personalization/` | ViewTracker, PurchaseTracker, PersonalizedRail, RecentlyViewed, SimilarProducts |
| `social-proof/` | LivePurchaseToast (har 35s, Framer Motion) |
| `exit-intent/` | ExitIntentPopup (faqat `mouseleave` — ya'ni desktop; telefonda chiqmaydi), sessionStorage once |
| `pwa/` | ServiceWorkerRegistration |
| `ui/` | Button (`primary`/`light`/`secondary`/`ghost`), Badge (`sale`/`hit`/…), Price (+ `DiscountBadge`, `layout="inline"`), Chip, Field/Input, Choice (Checkbox, RadioCard), StarRating, BackToTop |
| `analytics/` | Analytics (GTM Script) |

## State Management

Barcha localStorage kalitlari `src/lib/storage-keys.ts` da. Rebrendda
`alimkhanov-*` → `govita-*` o'zgardi; eski qiymatlar birinchi yuklashda
ko'chiriladi, aks holda qaytgan mijozning savatchasi bo'shab qolardi.
Migratsiya test qilingan (`src/lib/storage-keys.test.ts`).

### Cart Store (`govita-cart`)
```typescript
// src/lib/cart/store.ts
useCart() → { lines, isOpen, add, remove, setQuantity, clear, open, close, toggle }
// _savedAt: 30 kunlik TTL, merge paytida tekshiriladi
```

### Upsell Store
```typescript
// src/lib/upsell/store.ts
useUpsell() → { steps, currentStep, isOpen, cumulativeSavings, shown, openLadder, nextStep, skipStep, closeLadder }
```

### Wishlist Store (`govita-wishlist`)
```typescript
// src/lib/wishlist/store.ts
useWishlist() → { items, toggle, has }
```

## Shopflow Backend

```typescript
// src/lib/shopflow/index.ts
shopflow.getProducts(params)     // list, filter, sort, pagination
shopflow.getProduct(slug, locale)
shopflow.getCategories(locale)
shopflow.getUpsells(productId, locale)
shopflow.getPromotions(locale)
shopflow.createOrder(payload)
```

**Real API-ga o'tish** (rejada yo'q — o'z admin paneli quriladi):
```env
CATALOG_SOURCE=shopflow
SHOPFLOW_API_URL=https://api.shopflow.uz
SHOPFLOW_API_KEY=your_key
```

## Tarjimalar

```
src/messages/uz.json   # default til
src/messages/ru.json
```

**`en.json` yo'q** — sayt ikki tilli (`locales = ["ru", "uz"]`). Ikkala faylda
ham 1822 ta kalit va ular teng: bitta tarjima qo'shilsa, ikkinchisiga ham
qo'shiladi.

Kodda o'qiladigan har bir kalit ikkala faylda borligini
`src/messages/keys-used.test.ts` tekshiradi: yo'q kalit next-intl'da xato emas,
sahifada kalit nomining o'zi (`common.savings`) chiqadi. Teskarisi —
`keys-unused.test.ts`: hech qayerda o'qilmaydigan kalit qolsa test qizil, ya'ni
komponentni o'chirganda uning kalitlarini ham o'chiring.

**Klientga faqat kerakli namespace'lar ketadi** (`lib/i18n/client-messages.ts`,
`CLIENT_MESSAGE_PATHS`). Client komponentda yangi `useTranslations("x")` yozsangiz
`x` ni shu ro'yxatga qo'shing — `client-messages.test.ts` import grafigini
kuzatib, yetishmasa yiqiladi.

**Namespace-lar** (ikkala faylda bir xil; `track` — kuzatish sahifasi, `popups` — pop-up matnlari): `about`, `account`, `badges`, `blog`, `cart`, `categoryNames`, `checkout`, `common`, `contact`, `cookie`, `countdown`, `delivery`, `emailPreferences`, `exit`, `experts`, `footer`, `header`, `health`, `home`, `ingredients_page`, `legal`, `loyalty`, `meta`, `nav`, `outOfStock`, `pages`, `popups`, `privacy`, `product`, `profile`, `programs`, `quiz`, `reviews`, `shop`, `socialProof`, `subscription`, `topbar`, `track`, `upsell`, `wishlist`

## SEO

To'liq holat, qoidalar va off-page reja: **[`docs/SEO.md`](docs/SEO.md)**.

- **Title/description** — faqat `src/lib/seo/page-meta.ts` orqali (matn `meta.seo` /
  `meta.pages`, uz + ru). Qo'lda `${x} — Go Vita` yozilmaydi. Title ≤ 70, so'rov so'zi
  oldinda ("… narxi, Toshkentda sotib olish" / "… купить в Ташкенте, цена");
  description 70–160, haqiqiy narx/son/muddat bilan (`page-meta.test.ts`)
- **Mahsulot kalit so'zi** (`content/product-keywords.ts`, `Product.keyword`): odamlar qidiradigan
  tarkib/shakl («Kalsiy D3 K2, kapsula», «Магний B6 шипучий») — title boshida (`firstFitting`: ≤ 70
  bo'lguncha qisqaroq shablon), H1 ostida, rasm `alt` va saytdagi qidiruvda. Karta nomi o'zgarmaydi.
  Faqat qadoqdagi tarkib, ta'sir va'dasi yo'q (`product-keywords.test.ts`). Yangi mahsulotga ham yozing. Oʻz nomi bilan qidiriladigan mahsulot (Aminomorin, Peano) — `productSearchName`: title nom bilan boshlanadi
- **Maqola title'i** — qidiruvdagi soʻzlar sarlavhadan farq qilsa `content/article-search-titles.ts` (Search Console'dan, faqat `<title>`)
- **Query-param variantlari** (`?sort`, filtrlar — `sale`, `ending` ham, `?page`) — `noindex, follow`
- **Bo'sh javon** (0 mahsulot) — 404 va sitemap'da yo'q; `productCount` javon
  ko'rsatgandek (`categorySlug`, sotuvdagilar) sanaladi
- **JSON-LD** (`src/lib/seo/jsonld.tsx`): WebSite + Store — faqat bosh sahifada (Store
  kontaktda ham); Product (`brand` — ishlab chiqaruvchi, yetkazish narxi haqiqiy,
  o'ylab topilgan sana yo'q); kategoriyada CollectionPage + ItemList + Breadcrumb; FAQ
- **Sitemap**: uz **va** ru `<loc>`, mahsulot rasmlari, `lastmod` faqat haqiqiy sanada.
  Priority: mahsulot 0.8 (reyting ≥4.5 → 0.9 qoidasi kodda bor, lekin haqiqiy reyting hali yo'q — amalda hammasi 0.8); kategoriya 0.7 — `src/app/sitemap.ts`
- **Kategoriya matnlari**: `src/lib/content/category-seo.ts` (tibbiy va'dasiz, test bilan)
- **Auditoriya sahifalari** (`content/audience-topics.ts`: women, pregnancy, kids, men…): title — xaridor soʻrovi («… какие лучше, цены в Ташкенте» / «… qaysi yaxshi, narxi Toshkentda»), description — haqiqiy son va eng past narx; `llms.txt` «Kim uchun» shu roʻyxatdan. Har mavzu sahifasida mahsulotlar `ItemList` (`#products`). Klasterlar: `docs/KEYWORDS-2026-11-19.md`
- **Modda sahifalari** (`/vitamins/<slug>`, `content/vitamin-hub-seo.ts`): asosiy tarkibi shu modda boʻlgan mahsulot sotilsa (`VITAMIN_BUY_HUBS`: magniy, kollagen, C, kalsiy, multivitamin, B-kompleks, lyutein, biotin) title — «… купить в Ташкенте, цена и для чего нужен» / «… narxi, Toshkentda sotib olish va nima uchun kerak», description — haqiqiy son va eng past narx. Qolganlari (moddani faqat tarkibida tutgan multivitaminlar) — maʼlumot title'i: «купить витамин D3» multivitaminga olib bormasin. Qidiruvdagi nom farq qilsa — `vitaminSearchName` (kalsiy → «Kalsiy D3», temir → «Temir (xelat)»)
- **Maqsad/belgi sahifasi title'i** — qidiruvdagi nom sarlavhadan farq qilsa `content/topic-search-names.ts` («Качественный сон» → «Витамины для сна»); audience sahifalari bunga kirmaydi
- **hreflang**: `buildAlternates` (x-default = uz); `og:locale` `uz_UZ`/`ru_RU`
- **robots.txt**: `/cart`, `/checkout`, `/studio` — disallow
- **Verifikatsiya**: `/admin/integrations` (Google, Yandex, Bing) — `site_settings`; env (`GOOGLE_SITE_VERIFICATION`, `YANDEX_VERIFICATION`) zaxira

## Analytics

```typescript
// src/lib/analytics/events.ts — GA4 ecommerce shape (items[], currency UZS)
itemOf(product|line, qty, offerPercent)  // AnalyticsItem
trackViewProduct(item) · trackViewItemList(list, items) · trackViewCart(items)
trackAddToCart / trackRemoveFromCart     // FAQAT cart store'dan (useCart.add/remove/setQuantity)
trackBeginCheckout(value, items)         // /cart formasiga birinchi fokusda
trackOrder(orderId, totals, items)       // purchase + generate_lead (+ Pixel Purchase/Lead, Metrika goal)
trackSearch(term) · trackAddToWishlist(item) · trackPageView(url)
trackRecImpression(list, items) · trackRecClick(list, item, position)   // tavsiya rail'lari
track(event, payload)                    // custom event
```

- **Tavsiya rail'lari o'lchanadi** (0034, `lib/reco/lists.ts`): har rail'ning id'si
  (`home_for_you`, `pdp_similar`, `toast_similar`, `cart_gap`…) va algoritm varianti (`RECO_VARIANT`).
  Rail ko'rinishga kirganda `rec_impression` (meta: `list`, `slugs`, `variant`), kartaga bosilganda
  `rec_click` (`position`) — GA4 da `view_item_list`/`select_item` + `item_list_id`. Yangi rail —
  `RECO_LISTS` ga id va `useRecoTracking` (client) yoki `<TrackedRail>` (server sahifa) bilan o'rash;
  karta `data-slug` bilan topiladi (`ProductCard` da bor). `rec_impression` 120 kun saqlanadi.
  Reja: [`docs/REJA-JALB-QILISH.md`](docs/REJA-JALB-QILISH.md)
- **`add_to_cart` komponentdan chaqirilmaydi** — store o'zi yuboradi, shuning
  uchun har qanday qo'shish yo'li bir xil narxni (taklif bilan) beradi va
  ikki marta sanalmaydi.
- GTM bo'lsa — `dataLayer` (`ecommerce` oldin tozalanadi); faqat GA4 bo'lsa —
  `gtag("event")` (gtag.js oddiy obyektni o'qimaydi).
- **Attribution** (`lib/analytics/attribution.ts`): har sahifada
  (`RouteAnalytics`) utm_*, `gclid/fbclid/yclid/ttclid` va tashqi referrer
  first + last touch sifatida 30 kun saqlanadi (`govita-attribution`).
  Buyurtma bilan ketadi, Telegram'da `📣 Manba:` qatori, admin'da «Manba».
  Ilgari `/cart` ning o'z URL'idan o'qilardi — hech narsa yozilmasdi.

GTM ID: `NEXT_PUBLIC_GTM_ID` · GA4: `NEXT_PUBLIC_GA4_ID`

## Checkout va Buyurtmalar

**Birinchi xarid yoʻli (CJM, 2026-12)**: mahsulot sahifasida asosiy tugma — «Hoziroq sotib olish»
(`useBuyNow`, `components/product/purchase.ts`), «Savatga qoʻshish» — ikkinchi darajali (telefonda —
yonidagi kichik savat tugmasi). U `/cart?buy=now` ga olib boradi: oʻsha bitta forma, lekin `express`
rejimida — qoʻshimcha takliflar (upsell, bepul yetkazish toʻldiruvchilari) va Telegram kartasi yoʻq.
Roʻyxatdan oʻtish, parol, SMS kod yoʻq; backend oʻzgarmagan. Sabab: birinchi marta kirgan odam uchun
bitta aniq yoʻl, hech narsa chalgʻitmasin. E2E naqd buyurtma shu yoʻl bilan oʻtadi.

**Server Action** (`src/app/[locale]/checkout/actions.ts`):
- Zod validation (server-side), chegaralar bilan (miqdor ≤ 99, ≤ 50 qator). Telefon — faqat
  O'zbekiston raqami (`lib/phone.ts`: 998 + 9 raqam), server `+998XXXXXXXXX` ga normallashtiradi
- Buyurtma saqlangandan keyingi qadamlar (visitor, kvitansiya, email) yiqilsa ham mijozga
  "failed" qaytmaydi — aks holda u qayta yuborib, buyurtma ikki marta tushardi. Operator xabari
  3 marta qayta uriniladi (`notifyOperator`); kuzatuv uchun `/api/health` (baza o'lsa 503)
- Rate limiting: Postgres'da (`lib/rate-limit-store.ts`, baza sekin bo'lsa xotiraga tushadi) — 30 ta / IP va 8 ta / telefon / 10 daqiqa (CGNAT ortidagi butun tuman bitta IP)
- **Narx va jami serverda qayta hisoblanadi** (`lib/cart/reprice.ts`): brauzer
  yuborgan `unitPrice`/`totals` ishlatilmaydi; mahsulot katalogdan olinadi, taklif
  chegirmasi faqat saytdagi qiymatlar (10/12/15/20/100%), bepul sovg'a faqat
  zinapoyaning oxirgi qadami. Savatcha narxlari ham `/cart` da katalog bilan
  sinxronlanadi (`useCart.syncPrices`)
- O'zi olib ketishda yetkazish 0 (`computeTotals(..., { pickup })`)
- Shopflow `createOrder()` chaqiradi, keyin operatorga Telegram xabari — **oddiy
  matn**, Markdown emas (mijoz ismidagi `_`/`*` Markdown xabarni rad ettirardi)
- **Real backend bo'lmasa (mock) Telegram xabari buyurtmaning yagona yozuvi.**
  Live deploy'da (`lib/config/live.ts`) kanal sozlanmagan yoki xabar yetib
  bormasa buyurtma rad etiladi va mijozga telefon raqami aytiladi — "qabul
  qilindi" deb hech kim ko'rmaydigan buyurtma qoldirilmaydi
- Katalog manbai `CATALOG_SOURCE=shopflow` bilangina tashqi API'ga o'tadi

**Telegram sozlash:**
```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
```

## PWA

- `public/manifest.json` — name, icons (192/512), theme `#ffffff` (bilan `<meta name="theme-color">` bir xil), display `standalone`
- `public/sw.js` — cache-first static, network-first API/data
- `public/icons/icon-192.png`, `icon-512.png`
- `ServiceWorkerRegistration` — layout-da, faqat client-side

## Security

`next.config.ts` headers (barcha marshrutlarga, `/studio` bundan mustasno):
- `X-Frame-Options: SAMEORIGIN` — `NEXT_PUBLIC_TELEGRAM_CLUB_BOT` o'rnatilsa uning o'rniga **enforced** `Content-Security-Policy: frame-ancestors 'self' https://web.telegram.org` (Telegram Web Mini App'ni iframe'da ochadi; XFO boshqa origin'ni nomlay olmaydi). `framingHeaders()` — `csp.ts`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains` — `preload`
  atayin yo'q: u amalda qaytarib bo'lmaydigan va domen qaroriga tegishli
- `Content-Security-Policy` (yoki `-Report-Only`) — `src/lib/security/csp.ts`
  tomonidan **hisoblanadi**, pastda

**CSP qotirilgan ro'yxat emas.** Har bir uchinchi tomon origin'i uni kerak
qiladigan integratsiya yoqilgan bo'lsagina paydo bo'ladi: analytics host'i faqat
o'z ID'si (`NEXT_PUBLIC_GTM_ID` va h.k.) o'rnatilganda, API origin'i faqat
`NEXT_PUBLIC_API_URL` bo'lsa. Shuning uchun **yangi teg qo'shganda CSP'ni qo'lda
yangilash shart emas** — ID'ni o'rnatishning o'zi siyosatni ham kengaytiradi.
Aksincha, ID'ni o'chirish origin'ni siyosatdan ham olib tashlaydi.

Rasm hostlari `images.remotePatterns` bilan bitta ro'yxatdan (`REMOTE_IMAGE_HOSTS`)
olinadi, shuning uchun optimizator va `img-src` zid kela olmaydi. `csp.test.ts`
buni drift ga qarshi ushlab turadi: `next.config.ts` da `hostname: "` literal
qayta paydo bo'lsa, test qizil bo'ladi.

`CSP_MODE` — `report-only` (sukut) | `enforce` | `off`. **Build paytida
o'qiladi**: `headers()` build vaqtida yechilib routes manifest'iga yoziladi,
shuning uchun ishlayotgan serverda o'zgartirish qayta build'gacha hech narsa
qilmaydi. `src/instrumentation.ts` boot'da build rejimini runtime rejimi bilan
taqqoslaydi va farq qilsa ogohlantiradi — ko'rinadigan lekin ishlamaydigan
o'zgaruvchi bo'lmasligi uchun. Vercel har deploy'da qayta build qiladi, shuning
uchun u yerda bu muammo emas.

Siyosat `'unsafe-inline'` talab qiladi (sahifada 1000+ inline RSC skripti va
400+ inline `style=` bor), ya'ni **u ichkariga kiritilgan inline skriptni
to'xtatmaydi** — faqat boshqa joydan yuklanadigan skriptni, clickjacking'ni,
`<base>` hijack'ni, plaginlarni va forma ma'lumotini tashqariga chiqarishni.
`enforce` ga o'tishdan oldin haqiqiy analytics teglari bilan bir necha kun
DevTools konsolini kuzatish kerak: GTM/Pixel/Metrika o'z resurslarini runtime'da
o'zi yuklaydi va ularni build'dan sanab bo'lmaydi.

**Hisobotlar o'zimizda**: siyosat `report-uri /api/csp-report` va `report-to`
(`Reporting-Endpoints`) bilan chiqadi; endpoint kunlik sonni (direktiva + bloklangan
origin, sahifa manzili va IP'siz) `csp_reports` ga yozadi, IP boshiga va mashina
boshiga cheklangan. Haftalik ro'yxat `/admin/integrations` → «Tizim holati».

**`/admin` ning o'z siyosati — har doim enforce** (`adminCspHeader`): skript,
so'rov va forma faqat o'z origin'iga, uchinchi tomon yo'q (`ADMIN_ANALYTICS_CSP`
admin'ga tegmaydi), `frame-ancestors 'self'`. Ikkinchi CSP sarlavhasi do'kon
siyosatini toraytiradi. Rasm optimizatori Tigris'dan faqat o'z bucket'imizni oladi
(`BUCKET_NAME` build arg; bo'lmasa wildcard qoladi).

`/studio` header ro'yxatidan chetlatilgan, chunki Studio o'z frame'lari bilan
ishlaydi. Shu sababli u production'da **umuman xizmat qilmaydi** —
`src/app/studio/layout.tsx` `SANITY_STUDIO_ENABLED=on` va haqiqiy
`NEXT_PUBLIC_SANITY_PROJECT_ID` bo'lmasa `notFound()` qaytaradi. Development'da
har doim ochiq. `@sanity/vision` (GROQ konsoli) production konfiguratsiyasida
ro'yxatdan o'tkazilmaydi (`sanity.config.ts`).
Production image'da (`BUILD_STANDALONE=1`) haqiqiy `NEXT_PUBLIC_SANITY_PROJECT_ID` bo'lmasa Studio
umuman kompilyatsiya qilinmaydi (`src/sanity/studio-build.ts`) — build serverning o'zida yuradi va
RAM'ni tejaydi. Project id build argumenti sifatida berilsa, Studio keyingi build'da qaytadi.

**Shaxsiy ma'lumotlar log'ga yozilmaydi.** Telefon va email manzili
`src/lib/privacy.ts` dagi `redactPhone` / `redactEmail` orqali o'tadi. Server
log'i so'rovdan uzoq yashaydi va uchinchi tomon panelida turadi — mijoz
aloqa ma'lumotini saqlash uchun joy emas. Backend'dagi yagona istisno
`OTP_DEBUG_ECHO` — `main.py` uni production'da rad etadi.

**Dependency holati.** `npm run audit:deps` CI’da production paketlarini tekshiradi.
High yoki critical natijalar uchun istisno yo‘q. Sanity Studio 7 uchun Node 22.21+ (22.x) ishlating.

Backend xavfsizligi `backend/app/` da: OTP kodi HMAC bilan va telefon bilan
tuzilgan holda saqlanadi (`app/otp.py`), `hmac.compare_digest` — constant-time,
`main.py` esa production'da uchta narsani **boot paytida** tekshiradi:
`JWT_SECRET` placeholder bo'lmasligi, `OTP_DEBUG_ECHO` yopiqligi va
`OTP_HMAC_KEY` o'rnatilgan hamda kamida 32 bayt ekanligi.

**OTP kaliti JWT kalitidan ajratilgan.** `JWT_SECRET` 30 kun yashaydigan token'ni
imzalaydi, `OTP_HMAC_KEY` esa 5 daqiqada o'ladigan kodni kalitlaydi — bitta
kalit sizsa ikkala tizim ham zararlanadi, va `JWT_SECRET` har bir autentifikatsiya
so'rovida ishlatilgani uchun u "eng uzoqqa sayohat qiladigan" kalit. Development'da
`OTP_HMAC_KEY` bo'sh qoldirilsa, kalit `JWT_SECRET` dan domen ajratish belgisi
ostida keltirib chiqariladi (`docker compose up` konfiguratsiyasiz ishlashi uchun).
Keltirib chiqarish ikki kalitning **qiymatini** ajratadi, lekin **taqdirini** emas:
`JWT_SECRET` ni bilgan odam keltirilgan kalitni ham hisoblay oladi. Shuning uchun
production'da bu fallback rad etiladi. Batafsil: `backend/README.md`.

## Upsell Savings Ladder

```
src/lib/upsell/ladder.ts — buildUpsellLadder(cartLines, allProducts)
```

**Algoritm:**
1. Step 1 — cart subtotal × 30–90% narxdagi mahsulot, **−p₁** (standart 10%)
2. Step 2 — boshqa kategoriyadan, **−p₂** (15%)
3. Step 3 — sovg'a yoqilgan va narx ≤ saved₁+saved₂ bo'lsa → **BEPUL 🎁**, aks holda eng arzon mahsulot **−p₃** (20%)

Foizlar va yoqish/sovg'a — `/admin/commerce` (`LADDER_PERCENT_CHOICES` dan, o'suvchi).

Modal: bir vaqtda bitta taklif, faqat birinchi `add()` da va faqat `ladder.modal` yoqilgan bo'lsa
(sukut: **o'chiq** — mahsulot tanlangan zahoti ekranni to'sardi; takliflar savat sahifasida qoladi).
**Taklif savatga mos** (`relevantTo`, `ladder.ts`): qahva/jihoz/klinik ovqatlanish faqat savatda
shu turdagi mahsulot bo'lsa, bolalar/homilador/erkak mahsuloti faqat shu auditoriya savatda bo'lsa;
mos taklif bo'lmasa zinapoya yo'q (Calcivit qo'shgan mijozga qahva taklif qilinardi).

**Taklif qoidalari (klient va server bir xil — `lib/cart/pricing.ts`, `reprice.ts`):**
- Taklif foizi qator kalitining qismi (`cartLineId(id, sub, percent)`): −15% qo'shish
  to'liq narxli qatorga qo'shilib ketmaydi.
- Bepul sovg'a (`freeGiftAllowed`): 1 dona, oldin 2 ta pullik qadam, narxi ular
  tejaganidan oshmaydi. Shart buzilsa store sovg'ani o'zi olib tashlaydi (`settle`);
  modal skip'dan keyin sovg'aga o'tmaydi.
- Ladder foizi bir marta (savat sahifasi band foizni yashiradi, server ikkinchisini
  rad etadi); taklif qatori ≤ 3 dona (`MAX_OFFER_QTY`).
- Pool bitta: `lib/upsell/pool.ts` (core, sotuvda) — modal, savat va server.
- Server rad etsa `slug` qaytaradi; savat o'sha qatorni olib, nomini aytadi.
- Aksiyalar (2+1, percent_off) o'z taklifi/obunasi bor qatorga **qo'shilmaydi**
  (`promotionApplies`); `productSlugs` bo'lsa faqat o'shalarga.
- Savatda: 2+1 eslatmasi (2 dona bo'lsa), bepul yetkazishgacha ≤150 000 so'm
  (panelda o'zgaradi, 0 — o'chiq) qolsa uni yolg'iz yopadigan mahsulotlar (`lib/cart/gap.ts`).
- Bepul yetkazish chegarasi bitta va **hamma** buyurtmaga (panel); `free_shipping_over`
  aksiyasi uni faqat pasaytiradi.

## Promokodlar

To'liq: **[`docs/ADMIN.md`](docs/ADMIN.md#promokodlar)**. Faqat baza bo'lsa
(`ORDERS_IN_DB`) — kod va redemption bazada sanaladi; bo'lmasa savatda maydon yo'q.

- Qoidalar `lib/promo/rules.ts` (sof): kod taklif/obuna qatoriga qo'shilmaydi,
  buyurtmaga bitta kod, birinchi buyurtma chegirmasi bilan **qo'shilmaydi —
  kattasi** (teng — birinchi buyurtma), bepul yetkazish chegirmadan oldin o'lchanadi
- Buyurtma `lib/promo/server.ts` `placeOrder` orqali: telefon lock + kod `for update`,
  qayta tekshiruv, redemption, `uses + 1` — bitta tranzaksiya. Kod yaroqsiz bo'lib
  qolsa `promo_invalid` — savat kodni olib tashlaydi, mijoz qayta yuboradi
- Chegirma `orders.totals.adjustments` da (+ `orders.promo_code`); Telegram'da
  `🏷 Promokod` / `🎁 Birinchi buyurtma` qatori; `trackOrder` `coupon` yuboradi
- Birinchi buyurtma: `site_settings` `discount.firstOrder` (admin `/admin/promocodes`).
  Birinchi buyurtma va referal chegirmasi **faqat isbotlangan telefonga** avtomatik
  (`phoneProven`: SMS kod tokeni `phoneToken`/`pointsToken`, yoki bot do'konida Telegram
  kontakti); aks holda operator xabarida «tasdiqlanmagan — qo'ng'iroqda qo'llang». Rejim
  `auto` faqat SMS sozlangan bo'lsa, aks holda `operator`. Savat kodi: `sendPhoneCode` /
  `confirmPhoneCode` (`app/actions/loyalty.ts`). Matnlar `FirstOrderOffer` rejimiga qarab
- **Kampaniya kodi — Yangi yil 2027** (0047, `lib/promo/campaign.ts`, `components/marketing/CampaignOffer.tsx`): `YANGIYIL` (uz) va `NOVYYGOD` (ru) — −10%, faqat vitamin/mineral/shipuchka/immunitet/bolalar mahsulotlariga (`product_slugs`), 31-dek 23:59 Toshkent gacha. Mijoz «Новый год», «novyy god», «Yangi yil» deb yozsa ham topiladi (`CODE_ALIASES`, `normalizePromoCode`). Kod bazada (`promo_codes`, `campaign_id='newyear-2027'`) — `getLiveCampaign()` uni oʻqib, **haqiqiy `ends_at` bilan** pop-up (`welcome` oʻrnida), chiqish pop-upi va banner/eʼlon qatoriga beradi; kod tugasa/oʻchirilsa hammasi oʻzi yoʻqoladi. `?promo=KOD` havolasi savat maydonini toʻldiradi (`ReferralCapture`). Yangi vitamin mahsuloti keyin qoʻshilsa kodga `/admin/promocodes` da qoʻlda qoʻshiladi
- Avtomatik kod kerak bo'lsa (SMS, referal, tug'ilgan kun) — `issuePromoCode()` /
  `issuePromoCodeBatch()`; kodni o'zingiz yasamang

## Pop-up va taymerlar (marketing)

- **Bitta navbat** (`lib/ui/popups.ts`): welcome, exit, quiz — bir vaqtda bitta,
  sessiyada bittadan ko'p emas, har birining kutish muddati (30/3/7 kun), boshqa
  dialog ochiq bo'lsa yoki `/cart`, `/checkout`, `/quiz`, `/account`, `/profile`
  da chiqmaydi. `navigator.webdriver` (botlar, audit) — umuman chiqmaydi.
- Har pop-up'ning yoqilishi, kechikishi, cool-down'i va matni — `/admin/commerce`
  (standart 30/3/7 kun); o'chirilgani yuklanmaydi ham (`DeferredUi`).
- **Welcome** (sukut: **o'chiq**, `/admin/commerce` da yoqiladi) — birinchi buyurtma chegirmasi (`FirstOrderOffer`: baza bo'lsa avtomatik, bo'lmasa operator qo'llaydi, o'chirilsa karta yo'q;
  Telegram'da `🎁 Yangi mijoz` / `🔁 Qaytgan mijoz` — baza bo'lsa telefon bo'yicha
  `ordersFromPhone`). **Exit** — savat bo'lsa savat + jami, bo'lmasa Telegram.
  **Quiz** — 3-sahifadan keyin burchak kartasi, quiz o'tilgan bo'lsa yo'q.
- **"Qo'shildi" kartasi** (`Toaster`) — mahsulot + 2 ta mos (`getSimilarProducts`)
  + «Savatga o'tish»; upsell ladder ochiq bo'lsa yoki `/cart` da qisqa holatda.
- **Taymerlar faqat real**: aksiya — admin'da «Aksiya tugashi» (`products.sale_ends_at`,
  Toshkent vaqti); muddat o'tgach engine narxni eski narxga qaytaradi (server ham).
  Yetkazish — `/admin/commerce` → «Bugun yetkazish chegarasi» (standart
  `NEXT_PUBLIC_DELIVERY_CUTOFF`; bo'sh — taymer yo'q), qayta build'siz.

## Personalizatsiya

```
src/lib/personalization/tracker.ts — trackView(), trackPurchase()
src/lib/personalization/engine.ts  — scoreProduct(), getRecommendations(), getSimilarProducts()
```

- `govita-user` localStorage kaliti
- Recency decay: 7 kunlik yarim yemirilish (`0.5 ** (hours / 168)`) — 14 soatlik
  eski qiymat dam olishdan qaytgan mijozni unutardi
- Tavsiyalar sotuvda yo'q, core bo'lmagan va savatdagi mahsulotni chiqarmaydi;
  o'xshash va PDP rail'i auditoriyani saqlaydi (`audienceOf`: bolalar/homilador/erkak)
- `PersonalizedRail` bosh sahifada (2+ ko'rishdan yoki profil maqsadlaridan)
- Xarid tarixi checkout'da `clear()` dan **oldin** yoziladi (eslatmalar shundan)
- Content-based filtering: category + ingredient affinity

**Ikkinchi profil — `src/lib/profile/`** (`govita-profile`). Bu foydalanuvchi
**o'zi aytgan** ma'lumot: ism, tug'ilgan kun, oila a'zolari, maqsadlar, kanal
ruxsatlari. Ikkalasi atayin ajratilgan — birinchisi klikdan kelib chiqadi va
hech qachon ko'rsatilmaydi, ikkinchisi `/profile` da to'liq ko'rinadi va
o'chiriladi.

Maqsadlar → mahsulot moslashuvi bitta joyda: `personalization/catalogue.ts`.
Uni ham quiz, ham profil ishlatadi, shuning uchun "nega bu mahsulot" javobi
har doim aniq ingredient yoki mavzu nomiga tayanadi.

## Email va eslatmalar

To'liq hujjat: **[`docs/MARKETING.md`](docs/MARKETING.md)**.

- Matnlar: `src/lib/email/campaigns.ts` (uz + ru, bitta faylda — cron'da
  next-intl konteksti yo'q)
- Eslatma qoidalari: `src/lib/profile/reminders.ts` — sof funksiyalar, `now`
  argument sifatida. Panel, email va Telegram **bir xil qoidani** o'qiydi
- `RESEND_API_KEY` bo'lmasa `sendCampaign` log yozadi va davom etadi — checkout
  hech qachon pochta tufayli sinmaydi
- Marketing xatida har doim obunani bekor qilish havolasi bor, tranzaksionda —
  yo'q

## Obuna (Subscribe & Save)

```
src/lib/subscription/plans.ts — oraliqlar, chegirmalar, bepul yetkazish chegarasi
```

Birinchi buyurtmada −10%, keyingi yetkazishlarda −15% (standart; `/admin/commerce` → Obuna). Takrorlanadigan narx
mahsulot sahifasidayoq ko'rsatiladi. `CartLine.subscription` → checkout →
backend'da `subscriptions` jadvali. Boshqaruv `/account` da: to'xtatish,
o'tkazib yuborish, oraliqni o'zgartirish, bekor qilish.

## Environment Variables

```env
# Majburiy (production)
NEXT_PUBLIC_SITE_URL=https://www.govita.uz

# Analytics (ixtiyoriy)
NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=xxxxxxxxxx
NEXT_PUBLIC_YANDEX_METRIKA_ID=xxxxxxxx

# Backend (tashqi Shopflow — faqat atayin)
CATALOG_SOURCE=shopflow
SHOPFLOW_API_URL=https://api.shopflow.uz
SHOPFLOW_API_KEY=your_key

# Telegram bot (buyurtma xabarlari)
TELEGRAM_BOT_TOKEN=your_token
TELEGRAM_CHAT_ID=your_chat_id
# Mijozning o'z Telegram kanali (bo'lmasa /profile da bu kanal ko'rsatilmaydi)
NEXT_PUBLIC_TELEGRAM_BOT_USERNAME=govita_bot

# Email (bittasi butun dasturni yoqadi)
RESEND_API_KEY=re_...
EMAIL_FROM=Go Vita <no-reply@govita.uz>
EMAIL_REPLY_TO=info@govita.uz
EMAIL_TOKEN_SECRET=...        # production'da majburiy — bo'lmasa kod ishga tushmaydi

# Eslatmalar cron'i
CRON_SECRET=...               # bo'lmasa endpoint yopiq turadi
MARKETING_API_KEY=...         # backend'da ham xuddi shu qiymat

# Namuna ijtimoiy-isbot (default: o'chiq)
NEXT_PUBLIC_SAMPLE_SOCIAL_PROOF=on   # faqat demo deploy uchun

# Live deploy belgisi (Vercel'da VERCEL_ENV=production yetarli; o'z serverida):
GOVITA_PRODUCTION=1                  # demo bayroqlari yoqilgan bo'lsa build yiqiladi

# Demo akkaunt kabineti (default: o'chiq)
NEXT_PUBLIC_ACCOUNT_DEMO=on          # faqat demo deploy uchun

# Qidiruv tizimlari verifikatsiyasi (ixtiyoriy, meta teg sifatida chiqadi)
GOOGLE_SITE_VERIFICATION=...
YANDEX_VERIFICATION=...

# Admin panel va baza (docs/ADMIN.md) — faqat Production muhitida
DATABASE_URL=postgres://…?sslmode=require
ADMIN_SESSION_SECRET=...      # ≥ 32 belgi
ADMIN_SETUP_TOKEN=...         # birinchi admin yaratilgach o'chiriladi
# Rasm yuklash (Fly Tigris, `fly storage create` beradi)
AWS_ENDPOINT_URL_S3=... AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=... BUCKET_NAME=... AWS_REGION=auto

# SMS (Eskiz) — yoki /admin/integrations (shifrlangan); xabar havolalari kaliti
ESKIZ_EMAIL=... ESKIZ_PASSWORD=... ESKIZ_SENDER=4546
MESSAGE_LINK_SECRET=...              # bir marta qo'ying, o'zgartirmang (STOP va /r/ havolalari); live'da majburiy
SMS_FAKE=1                           # faqat lokal: live deploy'da e'tiborga olinmaydi
MESSAGE_WORKER=off                   # ixtiyoriy: jarayon ichidagi ishchini o'chirish
SMS_FAKE_LOG=/tmp/sms.jsonl          # faqat lokal (SMS_FAKE bilan): matnlar faylga — E2E kodni o'qiydi

# Sodiqlik: SMS kod HMAC va kvitansiya imzosi (live'da majburiy; lokal — ADMIN_SESSION_SECRET dan alohida yorliq bilan)
LOYALTY_SECRET=...                   # o'zgartirilsa faqat ochiq kodlar/tokenlar bekor bo'ladi

# Panelga kiritilgan maxfiy kalitlarni (Eskiz, Payme, Click, bot tokeni) shifrlash — yo'qolsa ular qayta kiritiladi
INTEGRATION_ENCRYPTION_KEY=...       # openssl rand -hex 32; parol menejerida nusxa (docs/DEPLOY-FLY.md → Runbook)
RATE_LIMIT_SALT=...                  # ixtiyoriy: rate_limit_hits dagi IP/telefon HMAC kaliti
CSP_REPORT_URI=                      # bo'sh — /api/csp-report; "off" — o'chiq; build vaqtida

# Telegram klub boti (docs/BOT-ADMIN.md) — operator botidan alohida bot
BOT_API_KEY=...                      # ≥ 32 belgi; bo'lmasa /api/bot yopiq (401)
TELEGRAM_CLUB_BOT_TOKEN=...          # Mini App initData imzosini tekshirish
NEXT_PUBLIC_TELEGRAM_CLUB_BOT=govita_club_bot   # build arg: web.telegram.org framing

# Yetkazish taymeri standarti (Toshkent vaqti) — /admin/commerce uni runtime'da almashtiradi
NEXT_PUBLIC_DELIVERY_CUTOFF=16:00

# Sanity Studio (production'da default: yopiq)
SANITY_STUDIO_ENABLED=on             # + haqiqiy NEXT_PUBLIC_SANITY_PROJECT_ID kerak
```

## Dizayn tizimi (GoVita V3 — 2026-10)

UI `design/` dagi yakuniy dizaynga bosqichma-bosqich koʻchirilmoqda. Bosqichlar:
`design/TASKS.md`; holat va qarorlar: [`docs/DIZAYN-V3-REJA.md`](docs/DIZAYN-V3-REJA.md).
**Bosqichlar faqat foydalanuvchi aytganda, bittadan.** Biznes-logika (store'lar,
i18n kalitlari, checkout oqimi, SEO/JSON-LD, analytics) oʻzgarmaydi — faqat
koʻrinish qatlami.

**Har UI ishining tartibi:**
1. Oldin `design/pages/<Sahifa>.html` va `design/screenshots/<Sahifa>.jpg` ni oʻqing.
2. Oxirida Playwright bilan 1440 va 390 kenglikda skrinshot olib, dizayn
   skrinshoti bilan solishtiring va farqlarni roʻyxat qiling.
3. Dizayn audit nolini buzsa (kontrast, tap-target, fokus…) — audit yutadi va
   farq foydalanuvchiga aytiladi.

**`legacy-*` tokenlar o'chirilgan (12-bosqich).** Eski "apothecary" palitrasi
(`surface`, `fg`, `signal`, `accent`, `brand-deep`, `legacy-*`…) `globals.css` dan
olib tashlangan; birinchi `@theme` blokida faqat shrift, radius, easing va animatsiya
qolgan. Rang va soya — faqat V3 tokenlari. `grep -rE "legacy-|text-fg|bg-surface" src`
bo'sh bo'lishi kerak.

**Breakpoint:** desktop header va footer ustunlari `lg` (1024px) dan; undan
pastda mobil header + tab bar. `--bottom-nav` ham 1023.98px gacha nolmas.
`--bottom-nav` = `--tab-bar` + `--buy-bar`: mahsulot sahifasining fixed xarid
paneli `data-buy-bar` atributi bilan `--buy-bar` ni yoqadi (`:root:has(...)`),
shuning uchun footer va toast'lar panelni o'zi chetlab o'tadi. Tab bar o'zi
`--tab-bar` dan balandlik oladi. `--header-sticky` — scroll qilingan desktop
header balandligi (130px); uning ostidagi sticky element shundan `top` oladi —
header o'zgarsa, qiymatni qayta o'lchang.
Faqat desktop header sticky — telefonda tab bar `/cart` va mahsulot sahifasidan boshqa joyda ko'rinadi.

**Yopiq akkordeon kontentini chizmang** (`<details>` emas). Chrome yopiq
`details` ichidagi havolalarni `content-visibility: hidden` bilan joylashtirib
qo'yadi va bottom-edge/tap-target auditi ko'rinmaydigan havolalarni sanaydi
(footer akkordeoni shu sabab telefonda olib tashlangan: qisqa havola qatori bor).

**Global `border-color` `@layer base` ichida.** U layer'siz turganda har qanday
`border-*` rang utility'sini bosib ketardi (layer'siz qoida har doim yutadi).

`design/` Tailwind skaneridan (`@source not`) va ESLint'dan chiqarilgan — u
maʼlumot, kod emas.

**Kesma rasmlar:** `public/images/products/c-*.png`, slug → fayl
`src/lib/content/product-cutouts.ts` da (test fayllar mavjudligini tekshiradi).
**Birlik narxi** (`3 950 soʻm / tabletka`): `src/lib/content/product-units.ts` —
`Product` turiga maydon qo'shilmadi; real API'ga o'tilganda bu ma'lumot API'dan
kelishi kerak.

**`cn()` V3 shrift o'lchamlarini biladi** (`src/lib/utils.ts`,
`extendTailwindMerge`). Yangi `--text-*` token qo'shsangiz, uni o'sha ro'yxatga
ham qo'shing — aks holda `cn("text-yangi", "text-muted")` o'lchamni tashlab
yuboradi. `formatMoney` uz uchun `soʻm` (U+02BB) yozadi.
Foto: rasm banki `public/images/bank/*.webp` (Adobe Stock, roʻyxat `docs/IMAGE-BANK.md`; mavzu — `topic-images.ts`, dastur/ingredient — `page-images.ts`). Eski `public/images/stock/st-*` faqat bazadagi kategoriya rasmlari uchun qoldirilgan.

Manba: `design/` papkasi. Har bir UI ishi oldidan tegishli `design/pages/<Sahifa>.html` va `design/screenshots/<Sahifa>.jpg` ni oʻqing. Dizayndan chetga chiqish faqat kelishilgan holda.

### Qatʼiy qoidalar
- **Brend: govita (brendbook v1, 2026-11).** Nom — har doim `govita`, kichik harf, bitta soʻz, tarjima/skloneniya yoʻq (`BRAND.name`). Logo — faqat fayldan: `public/brand/govita-logo.png` (oq/tile fon) va `govita-logo-white.png` (toʻq fon), `<Logo className="h-*" />`; qayta terilmaydi (sariq nuqta glif emas). Ikonka/favicon — «g•» (`src/app/icon.png`, `public/icons/`). `forest`/`gold` va Playfair olib tashlangan.
- **Yashil rang yoʻq. Gradient yoʻq.** Asosiy harakat — `ink` (#17191B) tugma, oq matn. **Istisno — mahsulot kartochkasi** (egasi qarori, 2026-12-22): kartada qora yoʻq, nom/narx/tugma — `cocoa` (#6B4226).
- **Qizil (#C8161D)** faqat chegirma uchun (pill badge «−11%», «Aksiyalar» havolasi). **Istisno:** Swiss Energy brend paneli — `swiss` (#D52B1E) fon + oq xoch (egasi qarori, 2026-10); chegirma qizili bilan aralashtirilmaydi. **Admin panel** (egasi qarori, 2026-12-29): `red` — puli kelmagan buyurtma, yashil `paid` (#15803D) — faqat «✓ Toʻlandi» belgisi; doʻkonning oʻzida yashil yoʻq. **Istisno 2 — auditoriya «dunyolari»** (egasi qarori, 2026-11-25): auditoriya sahifasi (`/goals/sport`, `kids`, `women`, `men`, `seniors`) faqat oʻz ichida Pantone ranglarini oladi (`--color-pantone-*`: Cloud Dancer, Very Peri, Peach Fuzz, Illuminating, Viva Magenta, Mocha Mousse, Classic Blue, Flame); header, tugmalar, chegirma qizili umumiy qoladi; gradient va yashil yoʻq. Konfiguratsiya `lib/content/topic-worlds.ts` (hero, «kun» lentasi, toʻplam), koʻrinish `components/health/world/`. **Istisno 3 — v2 tuslar** (2026-12): mahsulot sahifasidagi tarkib plitkalari va savat qatoridagi rasm foni och Pantone tuslarini oladi (`--color-tint-*`, katta raqam — `pantone-*`/`on-tint-*`; mayda matn har doim `ink`). Katalog (javon plitkalari, mavsumiy banner, quiz kartasi), buyurtma qabul qilindi sahifasi va footer klub kartasi ham (3-bosqich). Bosh sahifa ham (2026-12, 2-bosqich): hero slaydlari, maqsad kartalari, Ona va bola, 2+1 banner, xizmat kartalari shu tuslarda; `--shadow-float` faqat hero mahsulot kartasi va chek kartasida. **Istisno 4 — 18+ «tungi dunyo»** (egasi qarori, 2026-12-11): `/couples` qora fon (`--color-night`), neon ranglar (`--color-neon-*`) va porlash/blur (`.couples-*`, `globals.css`) oladi — Dolphi brend sayti uslubi, faqat shu sahifada; animatsiya reduced-motion'da toʻxtaydi. **Sariq (#FFD43B)** — brendning yagona aksenti: logo nuqtasi, ikonka, bannerdagi «katta nuqta» (bitta kompozitsiyada bitta), «Xit» / «Arzon narx kafolati»; sahifaning ~5% gacha. Sariq fonda faqat siyoh matn; oq fonda sariq matn yoʻq.
- **Faqat real maʼlumot.** Taymer, toʻqima sharh/reyting, «N kishi sotib oldi», oʻylab topilgan eski narx — yoʻq. Sharh boʻlmasa: «Hali sharh yoʻq» + «Sharh yozish».
- **AI-generatsiya rasm ishlatilmaydi.** Mahsulot — haqiqiy packshotning fonidan ajratilgan PNG (`c-*.png`), `tile` (#F1F3F0) fonida `object-fit: contain`. Lifestyle — litsenziyali stok foto.
- **BAD ogohlantirishi** mahsulot, test va maqola sahifalarida: «Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing.»
- **Tibbiy vaʼda yoʻq:** «davolaydi», «stressni kamaytiradi», «100% natija» kabi soʻzlar ishlatilmaydi.
- **Auditoriya nomi — «… uchun»** (egasi qarori, 2026-12-09): «Ayollar uchun», «Erkaklar uchun», «Bolalar uchun», «Xaridorlar uchun» — joʻnalish kelishigi («Ayolga», «Erkakka», «Xaridorlarga») yorliq sifatida yozilmaydi; ruschada «Для женщин». Sarlavha va kartadagi matn avval odam haqida (his, vaziyat), keyin tarkib — lekin tibbiy vaʼdasiz va oʻylab topilgan raqamsiz.
- **Oʻzbek apostrofi** — `ʻ` (U+02BB): oʻ, gʻ, soʻm. Oddiy `'` emas. `uz.json` va kontent fayllari normallashtirilgan (oʻ/gʻ → `ʻ`, tutuq → `ʼ`). Qidiruv `lib/search/fold.ts` orqali barcha apostrof shakllarini bitta deb hisoblaydi — mijoz `go'zallik` yozsa ham topadi
- **Narx formati:** `79 000 soʻm` (minglik boʻsh joy bilan). Birlik narxi kartada: `3 950 soʻm / tabletka`.
- **Toʻlov logotiplari** — faqat `PaymentMark`/`PaymentMarks` (`components/ui/PaymentMarks.tsx`), roʻyxat `lib/config/payment-brands.ts`. Uzcard, Humo, Visa, Mastercard — rasmiy belgilar (`public/images/payments/`), onlayn toʻlov (Payme/Click/Uzum) orqali qabul qilinadi. **Yetkazib berishda toʻlov faqat naqd pul** (2026-10 qaror) — kuryer karta qabul qilmaydi. Payme va Click — rasmiy logotiplar (`payme.svg` — cdn.payme.uz, `click.svg` — docs.click.uz qora varianti, oq fon uchun); Uzum — hozircha nom. Yetkazish hamkori BTS Express — `CarrierMark` (`lib/config/carriers.ts`, `public/images/delivery/bts.svg`): bosh sahifa, footer, `/delivery`, kassa (viloyat tanlanganda), `/track`. Provayder va karta belgilari (`paymentMarks(providers)`, `lib/config/payments.ts`) faqat provayder `/admin/integrations` da yoqilib, kalitlari kiritilganda chiqadi — undan oldin faqat «Naqd pul»

### Tokenlar (`design/tokens.json` → `src/styles/globals.css` ikkinchi `@theme` bloki)
- Ranglar: `bg #FFFFFF`, `tile #F1F3F0`, `tile-hover #E6E8E5`, `chip-strong #E3E6E9`, `line #E4E6E8`, `line-strong #D9DCDF`, `ink #17191B`, `ink-2 #44494E`, `muted #63686E`, `dark-panel #1C1F22`, `on-dark-2 #C9CDD1`, `red #C8161D`, `yellow #FFD43B`, `yellow-banner #FFE58A`.
- Shrift: **Onest** (variable, latin + latin-ext + cyrillic + cyrillic-ext) → `font-sans`/`font-onest` (400/500/700/800; logo ham Onest 800, lekin rasm sifatida). **Self-hosted**: fayllar `public/fonts/<nom>-v<versiya>/`, `@font-face` `globals.css` da, preload `[locale]/layout.tsx` da. `next/font/google` ishlatilmaydi — build vaqtidagi Google so'rovi bir marta yiqilib CI'ni sindirdi. Yangi versiya — yangi papka (fayllar `immutable` keshlanadi).
- Radius: badge `9999px`, tugma/input/chip `12px`, mahsulot rasmi `16px`, karta/panel `20px`, plitka/banner `24–28px`.
- Soya: faqat strelka tugmalari, xarid bloki va popoverlarda (`tokens.json` → `shadow`).
- Konteyner: `max-width: 1296px; padding: 0 24px`. Mobil gutter 16px.

### Tipografiya (desktop / mobil)
- Sahifa sarlavhasi 36/42 · 800 · mobil 28/34 (`text-h-page` tokenida ogʻirlik bor — `font-bold` qoʻshmang, u 700 ga qaytaradi).
- Boʻlim sarlavhasi 30/36 · 700 · mobil 22/28.
- Asosiy matn 15–17px, `ink-2`. Meta 13–14px, `muted`.
- Narx: kartada 20px, PDP'da 34px — 800 (`Price`).

### Komponentlar (dizayn fayli → React)
| Dizayn | React komponenti | Eslatma |
|---|---|---|
| `HeaderV3` | `Header` | utility qator + logo + qora «Katalog» + qidiruv + ikonlar + kategoriya qatori; `active`, `cartCount` props |
| `HeaderMobileV3` | `MobileHeader` | logo, shahar, til, telefon, qidiruv maydoni (bosilganda qidiruv ekrani) |
| `TabBarV3` | `MobileTabBar` | `position: fixed; bottom: 0` + `env(safe-area-inset-bottom)`; kontentga pastdan joy |
| `FooterV3` / `FooterMobileV3` | `Footer` | mobilda ustunlar akkordeon |
| `ProductCardV3` | `ProductCard` | props: product, inCart/qty, fav; rasm `contain` + 9% padding; `onCard` (qora panel ichida oq fon) |
| `AccountNavV3` | `AccountSidebar` | kabinet sahifalari |
| `InfoNavV3` | `InfoSidebar` | maʼlumot sahifalari |

### Mobil pastki panellar
Tab bar va PDP/savatdagi xarid paneli — **`position: fixed`**. Hech qachon `position: absolute; top: Npx` bilan emas (avvalgi «sahifa boʻsh koʻrinadi» xatosi shundan edi). Dizayndagi «birinchi ekran» (390×844) artboardlari panelning ekrandagi oʻrnini koʻrsatadi.

### Accessibility
- Interaktiv elementlar — `<button>` / `<a href>`; ikon tugmalarida `aria-label`.
- Teginish maydoni ≥ 44px. Matn kontrasti ≥ 4.5:1 (muted oqda 5.6:1).

## Ishlab chiqish qoidalari

- Barcha yangi komponentlar TypeScript strict mode bilan yoziladi
- `"use client"` faqat kerak bo'lganda — default server component
- Stil: Tailwind utility classes, `cn()` helper (`src/lib/utils.ts`)
- i18n: `useTranslations()` client-da, `getTranslations()` server-da
- Rasm: `next/image` bilan, `fill` + `sizes` prop majburiy
- Cart, wishlist, upsell — Zustand persist (localStorage)
- Server actions — `"use server"` + Zod validation + try/catch
- **Server komponentga kerak bo'lgan konstanta/funksiya `"use client"` faylda turmasin.** U serverga qiymat emas, client reference bo'lib keladi va `.map is not a function` kabi xato faqat runtime'da chiqadi (V3 da ikki marta: `nav-links.ts`, `catalog-sort.ts`). Oddiy modulga chiqaring
- Komment yozmaslik (obvious bo'lmasa) — kod o'zi gapirsin
- Build tekshirish: `npm run build` — 0 xatolik (avval `db:migrate`, `DATABASE_URL` bo'lmasa o'tkazib yuboriladi). Fly'da migratsiya `release_command`, build'da baza yo'q
- **Baza ulanishi `prepare: false`** (`db/client.ts`, `migrate.mjs`): Fly Managed Postgres PgBouncer orqali ulanadi; migratsiya bitta tranzaksiyada `pg_advisory_xact_lock` bilan — sessiya lock'i pooler ortida xavfli
- **`NEXT_PUBLIC_*` Fly'da `fly.toml [build.args]` da** (secret emas — bundle'ga yoziladi), maxfiylari `fly secrets set`
- **Client komponent server modulni import qilmasin.** `shopflow/index.ts` endi `postgres` ni tortadi; client fayl `lib/quiz/recommend` kabi loader'dan sof funksiya olsa, build `Can't resolve 'net'` bilan yiqiladi. Sof qismni alohida modulga chiqaring (`quiz/answers-codec.ts`)
- **Mahsulot rasmi/brendi/birligi** — `Product` qo'lda bo'lsa `cutoutOf(p)`, `brandOf(p)`, `unitOf(p)` (`lib/catalog/product-facts.ts`); `productCutout(slug)` faqat mahsulot obyekti yo'q joyda (savat/buyurtma qatori, statik havola) — u admin'da qo'shilgan mahsulot rasmini bilmaydi
- **Bazaga yangi ustun** — `db/migrations/00NN_*.sql` (yangi fayl, eskisini o'zgartirmang) + `src/lib/db/schema.ts`
- **Migratsiya faqat kengaytiradi (expand/contract)**: jadval/ustun/indeks qo'shiladi, eski kod yangi sxemada ishlay olishi shart (rollback va rolling deploy). Ustunni olib tashlash yoki nomini o'zgartirish — ikki relizda: avval kod o'qishni to'xtatadi, keyingi relizda `drop`. Batafsil: `docs/DEPLOY-FLY.md` → Runbook
- **Telefon bo'yicha qidiruv** — `lib/phone9.ts` (`phone9Of`) va SQL'da `lib/db/phone.ts` (`phone9Sql`, `ORDER_PHONE9`): indeks bilan aynan bir xil ifoda (`'\D'`); `'[^0-9]'` yoki `right(phone, 9)` indeksni ishlatmaydi
- **Tezlik (2026-11-30)**: `Link` (`lib/i18n/navigation.ts` → `IntentLink`) ko'rinishda emas, niyatda (hover/touch/focus) prefetch qiladi — bosh sahifadagi ~140 havolaning prefetchi telefonni 3 s bloklardi; `prefetch` ochiq berilsa u ustun. Cookie paneli server HTML'ida, javob bergan mehmonga `<head>` skripti (`consent-head.ts`) yashiradi. Hero birinchi slayd animatsiyasiz (`hero-still`). Rasm formati faqat WebP (AVIF kodlash deploydan keyin serverni bo'g'ardi); boot'dan 30 s keyin `lib/ops/warm.ts` asosiy sahifalar va rasmlar keshini isitadi. Ro'yxatning birinchi qatori kartalari `priority`
- **Joylashuv (2026-12-01)**: kassada «Joylashuvimni aniqlash» (`components/checkout/LocationPicker.tsx`) — brauzer GPS'i, faqat bosilganda; nuqta `delivery.location` bilan buyurtmaga yoziladi (server faqat O'zbekiston ichidagisini oladi, `lib/checkout/location.ts`), operator xabarida, admin'da va BTS manzilida xarita havolasi. Manzil maydonlari `/api/geo/reverse` (server → OpenStreetMap Nominatim, ISO kod + `district`) dan **almashtiriladi** (`withLiveAddress`): jonli joylashuv eski yoki avtomatik toʻldirilgan manzildan ustun; chet eldagi nuqta (`isForeign`) va xatosi 2 km dan katta aniqlash qabul qilinmaydi. **Tuman — faqat roʻyxatdan** (`lib/checkout/districts.ts`, 208 ta, hamma viloyat; `matchDistrict` har xil yozuvni topadi), manzil maydonlari brauzer avtotoʻldirishidan yopilgan (`NO_AUTOFILL` — Chrome `off` ni eʼtiborsiz qoldiradi). Oxirgi manzil: brauzerda `govita-address`, Telegram orqali kirgan/Mini App mijozga — tasdiqlangan telefonining oxirgi kuryer buyurtmasidan (`lib/orders/last-address.ts`). `Permissions-Policy: geolocation=(self)`
- **Rate limit** — forma/checkout/login uchun `hitRateLimit` (`lib/rate-limit-store.ts`, Postgres, kalit HMAC); `withinRateLimit` (xotira) faqat arzon endpoint'lar uchun
- **Fon ishidan kesh yangilash** — worker so'rovdan tashqarida `revalidateTag` chaqira olmaydi; `revalidateFromWorker()` (`lib/ops/revalidate.ts`) ishlating
- **Muhit o'zgaruvchisi** — yangi o'zgaruvchi `.env.example` ga ham yoziladi (`env-sync.test.ts` tekshiradi); qiymat `lib/config/env.ts` (`serverEnv()`) orqali o'qilsin
- **Xom `sql` ichida `Date` uzatmang** — `prepare: false` bilan postgres-js turini aniqlay olmaydi va so'rov yiqiladi; ISO matn + `::timestamptz` (`crm.ts` dagi `ts()`)
- **Har admin `page.tsx` birinchi `await` sifatida `requireAdmin()` ni chaqiradi** — `(panel)/layout.tsx` dagisi to'siq emas: Next layout va page'ni parallel render qiladi va page ma'lumoti login'ga 307 javobining tanasida ketib qolardi (2026-11, mijoz ismi/telefoni/manzili). `src/app/admin/admin-guard.test.ts` buni har sahifa uchun tekshiradi; middleware esa cookie'siz so'rovni `/admin/login` ga qaytaradi (`lib/admin/cookie.ts`), lekin u faqat ikkinchi devor
- **Admin sessiyasi**: chiqish `sessionEpoch` ni oshiradi (cookie nusxasi ham o'ladi); 12 soat harakatsizlikdan keyin sessiya tugaydi — middleware sahifa ochilganda cookie'ni qayta imzolaydi (`lib/admin/session-edge.ts`, Web Crypto). Login bloki (IP, email) juftligiga; mahsulot rasmi `products/upload/route.ts` orqali (server action'lar 1 MB)
- **Admin formasi — `ActionForm`**: har deploy server action ID larini almashtiradi, shuning uchun deploydan oldin ochilgan sahifadagi «Saqlash» yangi serverda topilmaydi. `ActionForm` buni formaning oʻzida aytadi va yozilganini saqlaydi (`error.tsx` ham «Sahifa eskirgan» deydi); muvaffaqiyatli saqlashdan keyin `select` lar tanlangan qiymatda qoladi (React reset ularni sahifa ochilgandagi qiymatga qaytarardi va keyingi saqlash eskisini yozardi). Yangi formani shu komponentda yozing
- **Admin sahifalari** `components/admin/ui.tsx` dagi qismlardan (`Card`, `Metric`, `ChipNav`, `Pill`, `BarList`, jadval klasslari) quriladi; matn ≥ 12px, tugma `ink`, hex rang yozilmaydi

## Sifat darajasi — nolda turadi

```bash
npm run build
npx next start -p 3000 &
BASE_URL=http://localhost:3000 npm run audit
```

`scripts/audit/` — CI'da har bir PR'da yuradi (`audit` job). **Production build
kerak**: dev build boshqa CSS va boshqa vaqtlash bilan ishlaydi, ya'ni boshqa
narsani o'lchaydi. Nuqson topilsa `npm run audit` nolmas kod bilan chiqadi.

Quyidagilar o'lchangan va **nol** holatga keltirilgan. Yangi ish ularni buzmasin.
Birinchi qator boshqalardan farq qiladi: u sahifaning qanday **ko'rinishini**
emas, qanday **javob berishini** o'lchaydi va shu sababli brauzersiz, oddiy
`fetch` bilan yuradi (`scripts/audit/checks/soft404.mjs`).

| tekshiruv | holat |
|---|---|
| WCAG kontrast (uz + ru) | 0 ta muvaffaqiyatsiz uslub |
| Nomsiz interaktiv element | 0 |
| `alt` yo'q rasm | 0 |
| Sarlavha darajasi sakrashi | 0 |
| Gorizontal overflow | 0 |
| Tap-target (WCAG 2.2 + spacing istisnosi) | 0 |
| Fokus ko'rinmaydigan element | 0 |
| Kesilgan matn (uz + ru) | 0 |
| Pastki chekka elementlari kesishuvi | 0 |
| 404 bo'lishi kerak URL 404 qaytaradi (soft-404 yo'q) | 0 |
| Hydration xatosi (#418/#423/#425) va konsol xatosi | 0 |

Amaliy qoidalar, har biri haqiqiy nuqsondan chiqqan:

- **Pastga biriktirilgan har qanday element** `--bottom-nav` tokenidan offset olsin
  (`globals.css`). Beshta element o'z offsetini alohida tanlagani uchun
  "yuqoriga" tugmasi mobil tab-barning ustida turgan edi.
- **Modal/drawer/overlay** — `useDialog` hookiga ulansin (`src/lib/ui/useDialog.ts`):
  Escape, fokusni ichkariga olish va qaytarish, Tab tuzog'i. Ustiga
  `role="dialog"`, `aria-modal`, nom.
- **Grid ichidagi karta** — o'ramchada `h-full` bo'lsin, aks holda grid o'ramchani
  cho'zadi, karta esa o'z balandligida qoladi.
- **Audit faqat o'zi yetgan holatni qamraydi.** Sahifa yuklanishini tekshirish
  yetarli emas — menyu, drawer, modal ochilgan holatda ham tekshiring. Bir
  klaviatura tuzog'i aynan shu sabab uzoq vaqt sezilmay qolgan.
- **"Oldin/keyin" o'lchashda** eski `next start` serveriga qaytmang: u bir xil
  `.next` papkasini o'qiydi va siz orada qayta build qilgan bo'lasiz. To'g'ri
  yo'l — o'zgarishni stash qilib, qayta build qilib o'lchash.
