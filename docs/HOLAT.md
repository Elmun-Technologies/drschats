# Holat (har ishdan keyin yangilanadi)

Bu fayl — yangi chat/sessiya uchun **joriy holat**. CLAUDE.md konventsiyalarni biladi,
bu fayl esa "hozir nima qilindi, nima qolgan" ni biladi. Yangi sessiya boshida shuni o'qing,
eski chat tarixini o'qishga harakat qilmang.

**Qoida**: katta ish tugagach (PR, muhim o'zgarish, bloklangan narsa) — shu faylni yangilang.

## Branch

Ish branch'i: `claude/dreamy-ride-p434h5` (asosiy: `main`). Rebrend va Hetzner to'plami
#140 bilan `main` ga tushgan; branch merge'dan keyin `main` dan qayta boshlanadi.

**Deploy (2026-11-14): sayt Hetzner/Coolify'da jonli.** `www.govita.uz` → Coolify `govita-web`
(server `2.29.137.243`); baza `govita-postgres` (oʻsha asosiy baza), 6 soatlik backup, bot `@go_vitabot`
(`govita-bot`) yangi saytga ulangan. `main` ga merge → image GitHub'da → `production` branch → Coolify;
qarang: «Image GitHub'da yigʻiladi». Vercel `drschats` loyihasida domen, cron va Git ulanishi olib tashlangan.
DNS hozircha Vercel nameserverlarida (Pro tarif 2026-12-14 gacha toʻlangan) — `@` va `www` A yozuvi serverga;
keyingi qadam: DNS'ni Cloudflare'ga koʻchirish (Ahost'da NS almashtirish). Payme/Click kalitlari
`/admin/integrations` da **qayta kiritilishi** kerak (shifrlash kaliti yangilandi). Tafsilot:
[`DEPLOY-HETZNER.md`](DEPLOY-HETZNER.md) → «Hozirgi holat: Coolify».

## Doktor QR kodlari — Picot (2026-12-27, branch `claude/picot-doctor-qr`, draft PR)

30–40 pediatr uchun shaxsiy QR: `/d/<kod>` skaner, cookie, buyurtmani doktorga yozish, kassada kod maydoni, `/admin/doctors`
(roʻyxat, doktor sahifasi, QR SVG/PNG, A6 kartochka), qoidalar `doctors.rules`. Migratsiya 0062 (+0063: DR-001…DR-050). Yurist tasdigʻi kutilmoqda
(OʻRQ-574) — bonus toʻlovi qurilmagan. Tafsilot: [`DOKTORLAR.md`](DOKTORLAR.md).

## Bosh sahifa: Atoxil/Eliminal va Picot bloki (2026-12-26, branch `claude/clever-sagan-5bodva`)
## Image GitHub'da yigʻiladi, server build qilmaydi (2026-12-28, branch `claude/image-build-on-github`)

Egasi: «sayt umuman qotmasligi kerak». Build serverning 8 GB xotirasidan ~3 GB olardi. Endi `.github/workflows/image.yml`: GitHub'da
build → image ochib tekshiriladi → `production` branch'i → Coolify `govita-web` tayyor image'ni almashtiradi → `/version.txt` tekshiriladi.
Tartib, orqaga qaytarish va zaxira yoʻl: [`DEPLOY-HETZNER.md`](DEPLOY-HETZNER.md) → «Deploy (avtomatik…)». Shu kuni Coolify'da ortiqcha
loyihalar toʻxtatildi (Comfort, Forest, original-agents, SOF, Sofo, Tinglovchi, travel-buddy, Yeppo — maʼlumotlari saqlangan).
Qolgan xavf: shu serverdagi boshqa saytlar (Gulf, SPS, launch-cv) hali oʻsha yerda yigʻiladi; baza nusxalari serverning oʻzida.

## Bot murojaatlari — suhbat (2026-12-29, branch `claude/clever-sagan-5bodva`)

Mijoz botga yozgan har bir xabar (ketma-ket yozilgani, rasm, ovozli xabar, joylashuv) endi saqlanadi va panelda suhbat boʻlib chiqadi; ilgari 30 soniya
ichidagi ikkinchi xabar va hamma media yoʻqolardi. «Qachon / qayerda» savoliga bot buyurtma holati bilan oʻzi javob beradi, 30 daqiqa javobsiz qolsa
operator guruhiga eslatadi (0061). Qoidalar: [`BOT-ADMIN.md`](BOT-ADMIN.md#murojaatlar-suhbat-0061). **Tekshirish:** deploydan keyin haqiqiy botga matn,
rasm va ovozli xabar yuborib, panelda ochilishini koʻrish.

## Fiskal chek panelda (2026-12-29, branch `claude/clever-sagan-5bodva`)

Toʻlangan buyurtma sahifasida «Fiskal chekni koʻrish» — soliq saytidagi chek (Payme `SetFiscalData`, Click `ofd_data`). Soxta toʻlov bilan sinalgan;
haqiqiy Payme va Click javobi bilan hali emas (rasmiy hujjat saytlari bizning serverni 403 bilan rad etadi, format qidiruvdagi rasmiy sahifa va ochiq
kutubxonalardan). **Tekshirish:** ishga tushgach birinchi haqiqiy Payme toʻlovida tugma chiqishi kerak.

## Kassa manzili va joylashuv (2026-12-29, branch `claude/clever-sagan-5bodva`)

Toʻlangan sinov buyurtmasida manzil «Dushanbe» boʻlib chiqdi. Sabab GPS emas: Chrome saqlangan eski manzilni shahar va koʻcha maydoniga oʻzi yozgan,
«Joylashuvimni aniqlash» esa faqat boʻsh maydonni toʻldirgan. Endi: jonli joylashuv manzilni almashtiradi, chet eldagi nuqta rad etiladi, tuman hamma
viloyatda roʻyxatdan tanlanadi, avtotoʻldirish yopilgan, BTS nomaʼlum tumanga yubormaydi, panelda «Manzilni tuzatish» bor. Yandex xarita (nuqtani qoʻlda
surish) — keyingi qadam, Yandex Maps API kaliti kerak.

## Buyurtmalar doskasi va toʻlov nazorati (2026-12-29, branch `claude/clever-sagan-5bodva`)

`/admin/orders` — bosqichlar doskasi (0060): toʻlanmagan qizil ustunda, uni tasdiqlab yoki BTSʼga berib boʻlmaydi, «Toʻlovni eslatish» bitta tugma
(Telegram, boʻlmasa SMS). «Toʻlov qabul qilindi» endi botda yoʻq mijozga SMS bilan ham boradi. **Qolgani (egasi):** Eskiz login/paroli `/admin/integrations` ga,
14 ta SMS shabloni (`/admin/flows` → Shablonlar) Eskizda tasdiqlansin, soʻng «Buyurtma SMS'lari» yoqilsin — ungacha faqat Telegram yetib boradi. Qoidalar: [`ADMIN.md`](ADMIN.md#buyurtmalar-doskasi-0060).

## Yandex Dostavka — Toshkent (2026-12-28, branch `claude/clever-sagan-5bodva`)

Toshkentdagi toʻlangan buyurtmaga kuryer oʻzi chaqiriladi (0059, `lib/shipping/yandex/`), sukut **oʻchiq**. Soxta server bilan sinalgan, haqiqiy
Yandex bilan hali emas (test serveri yoʻq). **Qolgani (egasi):** delivery.yandex.uz shartnomasi va API tokeni → `/admin/integrations`, ombor nuqtasi,
bitta haqiqiy buyurtma bilan sinash. Qadamlar: [`ADMIN.md`](ADMIN.md#yetkazish--yandex-dostavka-toshkent-0059).

## Octobank — Visa va Mastercard (2026-12-28, branch `claude/clever-sagan-5bodva`)

Shartnoma ketyapti, toʻlov yangi yildan keyin yoqiladi. Kod tayyor, sukut **oʻchiq** (0058, `lib/payments/octo*.ts`), soxta bank bilan sinalgan; haqiqiy
Octobank bilan hali emas. **Qolgani (egasi va bank):** doʻkon ID va maxfiy kalit → `/admin/integrations`; oʻsha kartadagi kodlar roʻyxati (CSV) → bank
menejeriga; test toʻlovi (sinov havolasi); test rejimini oʻchirish. Qadamlar: [`ADMIN.md`](ADMIN.md#octobank--visa-va-mastercard-0058).
Maxfiylik siyosatiga toʻlov tashkiloti sifatida Octobank qoʻshildi (tahrir 28-dekabr).

## Admin: deploydan keyin «Sahifani ochib boʻlmadi» (2026-12-28, branch `claude/clever-sagan-5bodva`)

BTS sozlamasini saqlashda xato sahifasi chiqdi, kodi boʻsh («—»). Sabab: har deploy server action ID larini almashtiradi, deploydan oldin ochilgan
sahifaning «Saqlash» tugmasini yangi server tanimaydi. `ActionForm` endi buni formada aytadi va yozilganini saqlaydi. Yoʻl-yoʻlakay topildi:
saqlagandan keyin `select` lar eski qiymatga qaytib, **keyingi saqlash eskisini yozardi** — tuzatildi. CI: `scripts/e2e/ci.mjs` (2 ta tekshiruv).

## BTS sozlamasi — bitta «Saqlash» (2026-12-28, branch `claude/clever-sagan-5bodva`)

Egasi formani toʻldira olmadi (tuman roʻyxati uchun avval saqlash, keyin tekshirish, keyin yana saqlash kerak edi). Endi «Saqlash» BTSʼga oʻzi ulanadi,
ombor tumanini manzildan topadi (`cityInAddress`) va birinchi toʻliq saqlashda webhookʼni roʻyxatdan oʻtkazadi; nom, telefon va rejim oldindan qoʻyilgan.
Sozlama saqlandi, haqiqiy BTS serveri javob beradi (2026-12-29). Birinchi joʻnatmani BTS rad etdi: mahsulot nomi va kodi 20 belgidan uzun — tuzatildi. Qolgani: birinchi joʻnatmani qayta yuborish.

## Serverni toʻxtatgan build — sabab va himoya (2026-12-28, branch `claude/build-ram-guard`)

27-dek 23:35 – 28-dek 01:22: sayt va Coolify ochilmadi. Coolify logi va metrikasi: bitta `govita-web` build'i (PR #303) xotirani ~96% ga
yetkazgan, yuklama 300+ ga chiqqan, build 1 soat 51 daqiqa osilib, timeout (3600 s) bilan toʻxtagach sayt oʻzi tiklangan. «Concurrent builds» = 1 —
yaʼni ikki build ustma-ust tushmagan. PR #304 ning webhook'i shu payt yetib bormagan; ikkalasi keyingi merge (#305) bilan chiqdi.
**Himoya:** Studio image'dan chiqarildi (quyida, PR #288) va `Dockerfile` da build 25 daqiqada majburan toʻxtaydi. Oddiy holatda serverning
55–65% xotirasi band (23 ta resurs) — **toʻliq yechim: image'ni GitHub Actions'da yigʻib, Coolify faqat yuklab olishi**.

## Build xotirasi: Studio image'dan tashqarida (2026-12-22, branch `claude/build-without-studio`)

22-dekabr 12:39 atrofida, `main` ga ikki merge'dan keyin, server haddan tashqari yuklanib, undagi hamma sayt ochilmay qoldi
(Coolify logi bilan hali tasdiqlanmagan). Production build'ning eng yuqori RAM'i 3.8 → 2.8 GB: Sanity loyihasi ulanmagan image'ga
Studio kirmaydi (`src/sanity/studio-build.ts`). **Qolgan (egasidan)**: Coolify → Server → Advanced → Concurrent builds = 1;
keyingi qadam — image'ni GitHub Actions'da yig'ish.

## BTS: sozlama yetishmasa jim qolardi (2026-12-27, branch `claude/clever-sagan-5bodva`)

GV-000025 (Payme, toʻlangan) BTSʼga ketmadi: panelda joʻnatuvchi nomi, telefoni, manzili va tumani boʻsh. Tasdiqlashda tizim buni hech kimga
aytmagan edi — endi buyurtmada qizil xabar va operatorga Telegram. Forma: tuman roʻyxatdan, saqlashda yetishmaydigan maydonlar aytiladi,
test serverida ogohlantirish. **Egasidan:** joʻnatuvchi maʼlumoti va (ishchi rejim uchun) BTSʼning ishchi API manzili. Haqiqiy BTS bilan hali sinalmagan.

## Bosh sahifa: Atoxil/Eliminal va Picot bloki (2026-12-26, PR #298 — merge qilingan)

Egasi: ikkala gel bosh sahifada chiqsin, Picot joylashuvi yaxshilansin. «Sara mahsulotlar» shu ikkitasi bilan ochiladi (`NEW_ARRIVALS`),
«Hazm uchun» — oltinchi kategoriya plitkasi (Qahva «Barcha kategoriyalar» da qoldi). Picot: 10 ta bir xil mayda plitka oʻrniga yosh
boʻyicha 3 karta (narx, «Savatga») va pediatr tavsiyasi bilan beriladigan 6 tasi narxi bilan (`HomePicot`).

## Atoxil va Eliminal qoʻshildi (2026-12-25, PR #295 — merge qilingan)

Egasi: ikkita mahsulotning rasmini internetdan topib, kartochka dizayn qilib joylash. Katalogda yoʻq edi — yangi «Hazm uchun» javoni
(`/products/digestion`), ikkita brend va ikkita SKU (№20 gel), har biriga 3 kadr uz/ru kartochka; migratsiya 0055.
**Egasi tasdiqlashi kerak**: narx (liki.uz, Toshkent dorixonalari: Atoxil 250 000, Eliminal 270 000 soʻm), sotuvdagi qadoq (№20; Atoxil
eski yoki yangi dizayn), import hujjati (javon va brend sahifasi shabloni «rasmiy import» deydi), qoldiq (hozir kuzatilmaydi). Qadoq fotosi liki.uz dan — oʻz suratimiz yaxshiroq.
**2026-12-28**: egasi ikkalasini BAD deb tasdiqladi — BAD MXIK `02106999028000000`, qadoq 1490779 (0057), onlayn toʻlov va fiskal chek ochiq.

## 15 ta foto mahalliy koʻrinishga yaqinlashtirildi (2026-12-24, branch `claude/sleepy-archimedes-xmtsb8`)

Egasi soʻradi: odamlar Markaziy Osiyoga mos boʻlsin. `/goals/seniors`, `/goals/heart`, `/goals/beauty`, `/goals/blood-pressure`,
`/symptoms/joint-pain`, `/symptoms/eye-strain`, `/care`, dasturlar, biotin, quiz va blogdagi 15 ta foto almashdi (alt matnlari ham);
roʻyxat — [`IMAGE-BANK.md`](IMAGE-BANK.md). Aniq oʻzbek oilalari uchun oʻz suratga olishimiz kerak.

## Foto ustidagi jigarrang parda olib tashlandi (2026-12-23, branch `claude/sleepy-archimedes-xmtsb8`)

Egasi Yangi yil bannerini koʻrsatdi: matn ostidagi `TEXT_VEIL` pardasi bola va otaning yuzini yopib qoʻygan edi. Endi matn och
tusli panelda, foto yonida (telefonda ustida) — `PhotoSlide` (bosh sahifa bannerlari va slaydlari), `HomeQuizCard`,
`HomeDeliveryCard`, `PhotoHero` (barcha `/goals`, `/symptoms`, `/vitamins` mavzulari). Slayder tugmalari ham panelda.
`TEXT_VEIL` oʻchirildi: fotodagi odam ustiga parda qoʻymang.

## Sayt fotolari iliqlashtirildi (2026-12-22, branch `claude/sleepy-archimedes-xmtsb8`)

Egasi: sayt boʻylab fotolar his-tuygʻuli boʻlsin. 96 ta eski foto 77 ta yangi litsenziyali Adobe Stock fotosiga almashdi
(bosh sahifa, `/goals`, `/symptoms`, `/care`, dasturlar, quiz, Picot, blog); roʻyxat — [`IMAGE-BANK.md`](IMAGE-BANK.md).
Odamlar — mahalliy koʻrinishga yaqin, kiyimi yopiq, kadr yorugʻ. Foto ostidagi fon qora emas, `--color-veil`
(#6B4226, `cocoa` bilan bir xil).
Eski fayllar oʻchirilmagan: admin bannerlari ularga ishora qilishi mumkin. Bazadagi rasmlar (`st-*`, Yangi yil banneri) — faqat panelda.

## Mahsulot kartochkalari qayta ishlandi (2026-12-22, branch `claude/sleepy-archimedes-xmtsb8`)

Egasi: kartochkalar «AI qilgandek» va sovuq, Picot'da bola yoshi/koʻrinishi mos emas. 39 ta mahsulotga yangi muqova, foto va tarkib kadri (uz/ru):
[`KARTOCHKALAR.md`](KARTOCHKALAR.md). Kartada yurakcha rasm ustida, brend va narx orasidagi boʻshliq kamaydi. Dolphi (18+) oʻz uslubida qoldi.
Egasining ikkinchi izohi boʻyicha odamlar fotosi almashtirildi: koreys/xitoy koʻrinishidagi modellar oʻrniga mahalliy oilalarga oʻxshash odamlar.
Uchinchi izoh — «kartochkada qora ishlatmaylik»: rasm matnlari fon tusida, qorongʻi fotolar almashtirildi (papka `cards-2`), kartadagi nom/narx/yurakcha/«Savatga» — `cocoa`.
**Qolgan**: eski `public/products/{govita,picot}` posterlari (~70 MB) endi ishlatilmaydi — egasi tasdiqlasa oʻchiriladi.

## Auditoriya soʻrovlari — SEO va AI (2026-12-15, branch `claude/govita-audience-seo`)

Egasi: «vitamin для женщин / беременных / детей…» soʻrovlarini toʻliq olish, AI javoblarida chiqish. Sahifalar allaqachon bor edi
(`/goals/women|men|kids|pregnancy|breastfeeding|school-kids|teens|seniors|sport`, `/care/mom`, `/brands/picot`), qilingani:
title/description xaridor soʻrovi bilan (`content/audience-topics.ts`, `meta.seo.audienceGoal*`), mavzu sahifalarida mahsulotlar
`ItemList` JSON-LD, `llms.txt` da «Kim uchun / Для кого», `/care/mom` title'i `/goals/pregnancy` bilan raqobatlashmaydi.
Klasterlar, talab va blog navbati: [`KEYWORDS-2026-11-19.md`](KEYWORDS-2026-11-19.md) → «Auditoriya klasterlari».
**Qolgan (egasidan)**: `/admin/keywords` roʻyxatini Planner'ga qayta yuklash (sut aralashmasi soʻrovlari oʻlchanmagan), Search Console.

## CJM 2-bosqich — mahsulot sahifasi va katalog (2026-12-15, branch `claude/project-thread-qygnwx`)

Egasi: «davom et» (1-bosqich jonli). Savat va formaga tegilmadi — 1-bosqich funnel oʻlchovi buzilmasin. Faqat telefon (< lg), desktop oʻzgarmagan:

- **PDP**: yetkazish/toʻlov 4 qatori bitta yigʻiladigan qatorda («Yetkazish va toʻlov» + kuryer xulosasi, `MobileFold`); 8+ tarkibli jadval birinchi 6 qator + «Yana N ta koʻrsatish» (`RowsFold`); «Birga qoʻshsangiz» boʻlsa «Oʻxshash mahsulotlar» faqat desktopda (bitta cross-sell).
- **Katalog**: sarlavha ostidagi raqam plitkalari, mavsumiy banner (telefonda faqat quiz plitkasi qoladi) va brendlar bloki — faqat `lg`/`md`+.
- Oʻlchov (390 px, lokal build): PDP ~5 000 → ~3 900 px, `/products` ~8 300 → ~7 000 px.

## CJM 1-bosqich — soddalashtirish (2026-12-15, branch `claude/magical-heisenberg-xqokjw`)

Egasi: «CJM juda murakkab». Saytni 390 px da yurib oʻlchandi: 43 mahsulotga 8 xil kirish yoʻli (~75 mavzu sahifasi),
bosh sahifa ≈11 ekran / 118 havola, savatda formadan oldin 6 ta mahsulot taklifi, formada 14 maydon. 1-bosqich (egasi «boshla» dedi):

- **Menyu**: katalog menyusi va mobil katalog ekranida javonlar + «Kim uchun» (quiz, Onalar uchun, Bola 0–3, 18+). Maqsadlar/belgilar/vitaminlar/dasturlar — faqat footer, sitemap, ichki havolalar (SEO saqlanadi).
- **Bosh sahifa**: hero → intro → kategoriyalar → quiz → (kun taklifi, shaxsiy rail) → aksiyalar → Swiss Energy → saralangan → ishonch → FAQ → SEO. Olib tashlandi: `HomeGoals`, `HomeCare`, `HomeArticles`, `PromoBanner` (2+1), `HomeAudience`, `HomeServices` (+ 30 i18n kalit).
- **Savat**: bitta taklif bloki — bepul yetkazishga «bittasini qoʻshing» chiqsa, chegirma zinapoyasi koʻrsatilmaydi; toʻldiradigan narsa boʻlmasa zinapoya chiqadi.
- **Forma**: xonadon, moʻljal, izoh — «+ Xonadon, moʻljal yoki izoh (ixtiyoriy)» havolasi ortida (qiymat boʻlsa oʻzi ochiq). Payload va sxema oʻzgarmagan.
- **Cookie paneli** telefonda ixchamroq.
- **Qilinmagan (atayin)**: viloyatni avtomatik «Toshkent» qilish — saytda shahar tanlovi yoʻq (headerdagi «Toshkent» — statik havola), notoʻgʻri tanlov viloyat mijozini notoʻgʻri narxga olib boradi. Chegirma xabarlari — zinapoya yashirilgani bilan savatda bitta qoldi; qoida (`lib/promo/rules.ts`) oʻzgarmadi.
- **Keyingi**: 2 hafta `/admin/funnel` da oldin/keyin; 2-bosqich — maʼlumotga qarab.

## Picot bolalar sut aralashmalari (2026-12-11, branch `claude/nifty-heisenberg-8evf6a`, PR #252)

10 SKU katalogda (`baby-formula` javoni), `/brands/picot` — alohida landing, `0049` migratsiya production bazasiga
(faqat katalog seed qilingan bazada, insert-only). Qoidalar va ochiq masalalar: [`PICOT.md`](PICOT.md).
**Qolgan**: fiskal paket kodi (tasnif.soliq.uz), Excel'dagi Picot 1 shtrix-kodi, yurist bilan reklama cheklovlari.

## Mavzu sahifalari bosh sahifa tilida (2026-12-09, branch `claude/optimistic-hawking-t49pnb`)

Egasi qoidasi: **har sahifa chizilganda oʻlchov — bosh sahifa** (2026-12-07 tasdiqlangan). 64 ta mavzu sahifasi
(`/goals/…`, `/symptoms/…`, `/vitamins/…`, shu jumladan 5 ta auditoriya «dunyosi») shunga keltirildi:

- **Hero** — hammasida `PhotoHero` (`components/health/v2.tsx`): toʻliq foto + qora parda, oq matn, oq/konturli tugmalar,
  mahsulot kartasi. Auditoriyada `feel` jumlasi katta (sariq urgʻu), oddiy mavzuda `h1` — mavzu nomi. Yon rasmli
  tusli panel (`TopicHero`) faqat fotosi yoʻq mavzu uchun zaxira (hozir hammasida foto bor). Foto oʻz `position` ini
  aytmasa — `50% 30%` (yuzlar kadrda qoladi).
- **Sarlavhalar** — `Head` endi bosh sahifa oʻlchamida (`home-ui` `H2`), `mark` bilan oxirgi soʻz ortida shaftoli
  marker, havola — dumaloq strelkali `MoreLink`. `TopicIndex` va `/ingredients` ham shu `Head` dan.
- **«Kun»/bosqichlar** (`WorldDay`) — nuqtali chiziq va ulkan «01…05» raqamlar olib tashlandi: bosh sahifadagi
  auditoriya plitkalari kabi foto + parda, vaqt yorligʻi, nom foto ustida, mahsulot qadogʻi oq kvadratda. Telefonda — suriladigan qator.
- **«Asosiy nuqtalar»** — chiziqli roʻyxat oʻrniga tusli plitkalar (`TILE_TONES`, `FactTiles` bilan bir xil navbat).
- **Nutriyent kartalari** — ramkasiz `tile` kartalar, telefonda suriladigan qator (sahifa 390 da ~10 700 → ~7 400 px).
- **Sanoq plitkalari** («3 mos mahsulot», «2 savolga javob»…) oddiy mavzulardan olib tashlandi — maʼnosiz raqam;
  `health.v2.stats.*` kalitlari oʻchirildi. Auditoriyada qadoqdagi faktlar (`world.stats`) qoldi.

- **Yalangʻoch raqamlar qatori yana ikki joyda bor edi** — `/products` boshi (mahsulot / brend / soat) va `/blog` boshi
  (maqola / boʻlim): ikkalasi ham `FactTiles`. `/goals`, `/symptoms`, `/vitamins` roʻyxatidagi chiziqli, raqamli qatorlar —
  rasmli `tile` qatorlar (`TopicIndex`).

Tekshiruv: tsc, eslint, vitest, build, toʻliq audit (uz + ru).

`QuizPlanView` reja roʻyxati ham tusli kartalarda (`bg-tile`, raqamsiz). Hali bosh sahifa tilida emas (keyingi ish): `CareTracker` bosqich chiziqlari.

## Matn, galereya, auditoriya sahifalari (2026-12-09, branch `claude/optimistic-hawking-t49pnb`, PR #244)

Egasi fikri boʻyicha toʻrtta ish:

- **Auditoriya yorliqlari «… uchun»**: test savoli («Kim uchun tanlayapsiz?») va bosh sahifa kartalari — «Ayollar uchun», «Erkaklar uchun», «Boʻlajak onalar uchun», «Bolalar uchun», «Ota-onalar uchun · 60+» (`lib/quiz/questions.ts`); «Xaridorlarga» → «Xaridorlar uchun». Bosh sahifa matnlari (hero slaydlari, karta taglavhalari, boʻlim sarlavhalari) odam haqida yozildi — tibbiy vaʼdasiz. Qoida `CLAUDE.md` da.
- **Mahsulot galereyasi**: fotolar endi kesilmaydi (`object-contain`) — 150 fotoning 118 tasi 3:4 infografika, kvadrat katakda yuqorisi va pasti kesilib, matni oʻqilmasdi.
- **Auditoriya sahifalari** (`/goals/women|men|kids|seniors|sport`): hero bosh sahifa uslubida (`WorldHero` — toʻliq foto, oq matn, sariq urgʻu, mahsulot kartasi); dumaloq ikkinchi foto olib tashlandi. Qolgan qismi — yuqoridagi boʻlimda (keyingi PR).
- **CI**: `main` ga dependabot (vitest 5, @hookform/resolvers 7) qoʻshilgach `vite` zaifligi yoʻqoldi, `audit:deps` roʻyxatidagi qator eskirib build yiqilardi — qator olib tashlandi. Testlar vitest 5 da oʻtadi (`--minWorkers` bayrogʻi endi yoʻq).
- Hero ostidagi qora tasma (kontrast tuzatishidan qolgan) — shu PR dagi 7b165ef.
- **Yoʻl xaritasi suriladi** (`/care/mom`, `/care/baby`, `CareTracker`): nuqta — haqiqiy slayder (`role="slider"`: surish, shkalani bosish, strelkalar/Home/End), pastdagi hafta paneli ergashadi; mijoz oʻzi surganda «Namuna» yorligʻi yoʻqoladi.
- **Raqamlar qatori → tusli plitkalar** (`components/ui/FactTiles.tsx`): brend, Ona-bola, mavzu va ingredient sahifalaridagi chiziqli quruq qator (`FactStrip`, `StatsRow` — oʻchirildi) oʻrniga yumshoq Pantone tusli plitkalar. Egasi: «shunchaki raqamning oʻzini berish mumkin emas».

## Bosh sahifa — tasdiqlangan dizayn (2026-12-08, branch `claude/optimistic-hawking-t49pnb`)

Egasi 2026-12-07 da tasdiqlagan `Main` boardi boʻyicha qayta qurildi (faqat koʻrinish; maʼlumot, JSON-LD, tracking oʻzgarmagan).

- **Hero**: toʻliq foto slayd, sariq ajratilgan soʻz (`slides[].hl`), oq narx tugmasi — haqiqiy «Savatga» (`cartLineOf`, `useLiveProduct`; sotuvda yoʻq boʻlsa chiqmaydi), packshot kartasi. Veil — tekis `bg-ink/50` (gradient yoʻq)
- **Yon kartalar**: quiz (foto + oq savol kartasi) va yetkazish (foto)
- **Statistika qatori olib tashlandi** (egasi: «kerak emas»); intro — faqat H1 + bir qator
- Maqsad kartalari (Pantone tus, ikon, packshot), kategoriyalar + qora «Barcha», Ona va bola (matn + 2 foto), ishonch qatori, Swiss Energy qizil paneli (brend plitkalari oʻrniga), «Sara mahsulotlar», 2+1 chek bilan, «Kim uchun» foto kartalari, xizmatlar (Telegram, obuna, yetkazish, dorixonalar), foto maqolalar, FAQ + qora yordam kartasi
- Umumiy qismlar: `components/home/home-ui.tsx` (`Marked`, `HomeHead`, `MoreLink`, `ArrowDot`, `PHOTO_TILE`). Fotoning ustidagi matn `bg-veil` ota-element (iliq jigarrang, 2026-12-22) ichida (kontrast auditi)
- Yangi fotolar (6 ta, 2026-12-07 litsenziyalangan): `docs/IMAGE-BANK.md` → «Bosh sahifa»

## Dizayn v2 — 4-bosqich: qolgan sahifalar (2026-12-08, branch `claude/optimistic-hawking-t49pnb`)

4 ta parallel ish (worktree) birlashtirildi. Hammasi faqat koʻrinish qatlami; maʼlumot, JSON-LD, metadata, tracking oʻzgarmagan.

- **Quiz va dasturlar**: `QuizFlow` (desktopda yon panel + qadamlar roʻyxati, segmentli progress, foto kartalar), `QuizPlanView` (shifokor banneri, peach + qora hero, raqamlangan mahsulotlar), `/programs` (statistika, tanlangan dastur, «qanday ishlaydi»), `ProgramTemplate` (koʻk hero, bosqich kartalari, qora toʻplam paneli). `AddProgramButton` ga `label`/`tone`. Kalitlar `quiz.v2`, `programs.v2`
- **Sogʻliq mavzulari**: `components/health/v2.tsx` (umumiy hero, statistika qatori, sarlavha, quiz banneri), `HealthTopicTemplate`, `TopicIndex`, `TopicWorldView`, `/ingredients`. Statistika — haqiqiy son (moddalar, mahsulotlar, FAQ, bogʻliq mavzu). Yangi token `--color-on-tint-flame`. Kalitlar `health.v2`
- **Brendlar, Ona va bola, 18+**: `components/brands/BrandParts.tsx`, brend sahifalari (Swiss qizil panel — istisno), `CareTemplate`/`CareTracker` + `CareFeature`, `BoxPanel`, `KitBuilder` (matn `lib/care/content.ts`), `CouplesView`, `AgeGate` (cookie va qoidalar oʻzgarmagan). Kalitlar `shop.brands.v2`
- **Blog va maʼlumot sahifalari**: `components/editorial/Editorial.tsx` (Crumbs, Kicker, SectionHead2, NoteBand, DarkBand), blog roʻyxati/maqola (`ArticleToc`), `/sale` (`SaleDeals`), `/search`, `InfoShell` (hamma info sahifalar), `/about`, `/track`, sevimlilar, 404, kabinet. Bekor qilingan buyurtma belgisi kulrang (qizil — faqat chegirma)
- **Atayin chizilmagan** (maʼlumot yoʻq yoki oʻylab topilgan boʻlardi): quiz natijasida obuna/yetkazish qatorlari va ulashish havolasi, dastur kun tasmasi, mavsumiy «hozir» bloklari (katalogdan tashqari), D3 manbalari/taqqoslash, maqoladagi RDA jadvali va manbalar, aksiyadagi oʻylab topilgan summalar, sevimlilarni ulashish, kabinetdagi «Keyingi yetkazish» bloki
- `WishlistButton` — birinchi render serverdagidek (`mounted`), saqlangan sevimlilar bilan hydration xatosi yoʻq

## Dizayn v2 — 3-bosqich: katalog, buyurtma qabul qilindi, umumiy qismlar (2026-12-08, branch `claude/optimistic-hawking-t49pnb`)

`Catalog`, `CatalogMobile`, `OrderSuccess` boardlari boʻyicha.

- **Mahsulot kartasi** (`ProductCard`): brend qatori, nom 2 qator, narx + birlik narxi, chip (aksiya taymeri → «Omborda N ta» → «Obunada N soʻm», `subscriptionPricing` + `useCommerce().subscription`), 48px «Savatga» / stepper. «24 soatda yetkazish» qatori olib tashlandi (`common.delivery24` oʻchirildi)
- **Katalog** (`ShopView`): katta H1 + lead + faktlar (sotuvdagi mahsulot, brend, Toshkent soati — hammasi haqiqiy son); «Hammasi» + rangli javon plitkalari (`SHELF_TINTS`); filtr paneli — «Tozalash», almashtirgichlar (Aksiyada / Sotuvda bor / Tez tugaydi), maqsadlar rangli nuqta bilan (6 ta + «Yana N ta»), narx «dan/gacha», shakl, mamlakat; quiz kartasi (peri) va operator kartasi; saralash — `SortMenu` (client, dropdown); mobil: qora «Filtrlar (n)», «Saralash: …», «Aksiyada» tezkor tugmasi
- **Mavsumiy banner** (obuna banneri oʻrniga, faqat toza katalogda): oy → maqsad (dek–fev, sen–noy immunitet; mar–may energiya; iyun–avg goʻzallik), maqsad sahifasi fotosi va shu maqsadga mos 3 ta sotuvdagi mahsulot. Mos mahsulot boʻlmasa chiqmaydi
- **Brendlar bloki** (faqat katalog/javon, qidiruvda emas) va SEO matni 2 ustun, oxirida BAD ogohlantirishi. `Disclaimer` v2: «i» belgisi, birinchi jumla qalin
- **Buyurtma qabul qilindi**: pantone hero + kuryer fotosi, 4 qadam («Hozir»), oʻngda buyurtma tarkibi (brauzerdagi `OrderSummary`) va operator kartasi. Mijoz ismi, jami va toʻlov serverda yoʻq — dizayndagi «Rahmat, Dilnoza» / «Jami» / «Toʻlov» kartalari atayin chizilmadi; «Mahsulotlar kelgach» qabul qilish kartalari ham yoʻq (qadoqdagi koʻrsatma maʼlumoti yoʻq)
- **Footer** toʻq (`bg-ink`), klub kartasi peri tusida; header «Onalar uchun» / «Bola 0–3 yosh» chiplari `tint-peach` (sariq oʻrniga — sariq faqat aksent)

## Dizayn v2 — 2-bosqich: bosh sahifa (2026-12-08, branch `claude/optimistic-hawking-t49pnb`)

`Main.dc.html` (desktop) va `HomeMobile.dc.html` (mobil) boʻyicha `/uz` va `/ru` qayta chizildi. 1-bosqich #238 da merge qilingan.

- **Tartib:** hero (slayder + xl da oʻngda quiz va yetkazish kartalari) → intro (H1 + 4 fakt: rasmiy import, brendlar soni, Toshkent soati, bepul chegarasi — hammasi haqiqiy, `getCommerceSettings`) → maqsadlar (6 ta foto karta, tusli, ingredient teglari) → quiz kartasi (xl dan past) → Ona va bola (40 hafta / 36 oy) → bugungi taklif → shaxsiy rail → aksiyadagilar → «Sara mahsulotlar» (tablar, `CuratedTabs`) → brendlar (Swiss Energy paneli + plitkalar, `HomeBrands`) → 2+1 banner (chek kartasi) → auditoriya → kategoriyalar → xizmatlar (klub, obuna, yetkazish, hamkorlar) → maqolalar → FAQ + yordam → SEO matn.
- **Hero:** foto + suzuvchi mahsulot kartasi yoki kesma + sariq nuqta; tus `peach/peri/blue`; hisoblagich «01 / 03», nuqtalar. Banner/fallback mantigʻi oʻzgarmagan (boʻsh hero yoʻq).
- **Olib tashlandi:** `BrandPanel`, `WeeklyDeal`, `HomePayDelivery`, `QuickChips`, `HomeOrigin`, `HomeNews` (+ ularning i18n kalitlari). `HomePartners.tsx` → `HomeArticles.tsx`. `HomeTrust` qoldi (Care va LP ishlatadi).
- **Tokenlar:** `--color-tint-flame`, `--color-on-tint-peri`, `--shadow-float` (faqat hero mahsulot kartasi va 2+1 chek kartasi).
- **Dizayndan farqlar (atayin):** hero'da «Savatga» yoʻq (slayd — banner havolasi); auditoriya kartalarida mahsulot stikeri yoʻq; brendlar 6 ta (katalogdagi haqiqiy son); deals rail, DealOfDay va PersonalizedRail saqlandi; «Xit» oʻrniga «Sara mahsulotlar» (sotuv reytingi yoʻq); quiz kartasi xl dan past — maqsadlardan keyin.
- Biznes-logika, reco tracking (`home_deals`, `home_popular`, `home_brand`), SEO/JSON-LD oʻzgarmagan.

## Dizayn v2 — 1-bosqich: mahsulot va savat (2026-12-08, branch `claude/optimistic-hawking-t49pnb`)

v2 artboardlari (claude.ai artifact «govita v2», 38 board) koddagi saytga bosqichma-bosqich koʻchiriladi:
1) mahsulot + savat — **shu PR**, 2) bosh sahifa, 3) katalog + buyurtma qabul qilindi, 4) qolganlari.

- **Mahsulot sahifasi:** hero 2 ustun (galereya chapda, sticky; oʻngda brend · kelib chiqish, H1, xarid usuli kartalari narxi bilan, katta narx, miqdor + «Savatga» + yurakcha, «Yana N soʻm — bepul yetkazib berish» paneli (savat + shu xarid, mount'dan keyin), xizmat qatorlari). BAD ogohlantirishi — toʻliq kenglikdagi band. Boʻlimlar navigatsiyasi oʻngida narx + «Savatga» (yon `MiniBuyCard` olib tashlandi). Tarkib ≤ 8 ingredient — Pantone tusli plitkalar (`splitAmount`, `lib/catalog/amount.ts`), koʻp boʻlsa jadval. Qabul — 2px chiziq, qarshi koʻrsatma — Very Peri karta. Savol-javob 2 ustun, sharh yoʻq — punktir karta.
- **Savat:** katta sarlavha + 3 qadam belgisi, qator rasmlari Pantone tusida, takliflar Very Peri kartada (desktop), xulosa — tile karta (soyasiz), ishonch roʻyxati — chegarali qatorlar.
- Biznes-logika (store, narx, checkout, analytics, SEO, JSON-LD) oʻzgarmagan. Yangi tokenlar: `--color-tint-*`, `--color-on-tint-*` (`globals.css`).
- v2 da boʻlib, maʼlumoti yoʻq — chizilmadi: ingredient tavsifi/kickeri, 30 kunlik kalendar, «bitta kapsulada» bayonoti.

## Yuridik tayyorlik (2026-12-06, branchlar `claude/prod-readiness` va `claude/legal-docs`)

- **1-PR (merge qilindi, #227):** operator Telegram xabarida mijoz ism, telefon, manzil yoʻq (siyosat 7.4). Telegram marketing faqat mijoz roziligi bilan (0045, `bot_members.offers_consent_at`, bot «⚙️ Aksiya va takliflar»). AI yordamchi mijoz ismini bosh harfi bilan koʻradi.
- **2-PR (`claude/legal-docs`):** huquqiy matnlar `src/content/legal/{ru,uz}/` da markdown (`privacy`, `consents`, `offer`). `/privacy` siyosat va rozilik matnlarini koʻrsatadi. Siyosat tuzatildi: 7.3 chet elda saqlash davlat roʻyxatiga (VMQ 415) asoslanadi; AI va joylashuv xizmatlari, avtomatik qarorlar boʻlimi, 6.3 (yoʻlda xabari), saqlash jadvali kodga mos.
- **`/offer` chop etildi (2026-12-09)**: uz tarjimasi qoʻshildi, sanalar qoʻyildi, imzo/muhr qatorlari olib tashlandi, 18+ band (3.10) va kassada oferta havolasi qoʻshildi. Yurist tasdigʻi **olinmadi** (egasi qarori) — yurist topilganda koʻrib chiqishi kerak.
- **Formalar bazaga** (0046 `leads`, `/admin/leads`, 1 yil saqlanadi; Telegram guruhiga faqat «ariza keldi»). Rozilik 3 yillik saqlash vazifasi: `retention.ts`. 6.3 «yoʻlda» SMS shabloni siyosatga mos (raqam + havola).
- **Fiskal kodi yoʻq mahsulotli savat faqat naqd** (kassa va server): chek chiqarilmaydigan onlayn toʻlov olinmaydi.
- **Yuristga ochiq:** sana `«___»` (direktor tasdiqlaganda); 6.3 «yoʻlda» xabari — hozirgi SMS/Telegram shabloni buni qamraydi; rozilik 3 yillik saqlash (8.1) uchun hozircha oʻchirish vazifasi yoʻq; aloqa/hamkorlik formalari hali Telegram guruhiga ketadi (bazaga yozish keyingi PR).
- **Keyingi kod ishlari:** aloqa formalarini bazaga yozish (PII Telegram'ga ketmasin), `/offer` uz tarjimasi, jonli sinov roʻyxati.

## Fiskal chek kodlari (2026-12-01, `0043_fiscal_package_codes.sql`)

- Qadoq kodlari tasnif.soliq.uz API'dan (har MXIK'ning `isUnitPackage=1` birligi): BAD 1490779 «шт. (упаковка)», intim gel 1343256, tonometr 1489936, ingalyator 1460304, termometr 1461086, plastir 1344093. Yetkazish: MXIK 10112006002000000 «Служба доставки товаров», qadoq 1209779 «услуга (раз)».
- 21/30 SKU chekka tayyor. Kodsiz qolgan: 5 ta Swiss Energy qahvasi, Neuroforce, Aminomorin Forte, Peano balzam, Hamdard Safi — buxgalter ro'yxatida yo'q, panelda «Fiskal chek» dan to'ldiriladi. Bular bor buyurtmaga chek ketmaydi (`missingFiscalCodes`).

## Kassada joylashuv (2026-12-01, branch `claude/checkout-location`)

- «Joylashuvimni aniqlash»: GPS nuqtasi buyurtmaga (`delivery.location`), manzil OpenStreetMap'dan bo'sh maydonlarga; operator/admin/BTS'da xarita havolasi.
- Oxirgi manzil avtomatik: brauzer xotirasi + Telegram orqali kirgan / Mini App mijozning oxirgi kuryer buyurtmasi.
- Kutilmoqda: Coolify → Server → Advanced → Concurrent builds 2 → 1 (egasi rozi, Chrome ulanmagan edi).

## Tezlik, deploy va logotiplar (2026-11-30, branch `claude/perf-speed`)

- **Deploy to'xtab qolgan edi**: #217 build Coolify'da 1 soatlik limitdan oshib bekor bo'ldi (server 8 GB, 23 ta resurs, build paytida RAM ~100%) — #217/#218 jonli saytga chiqmagan. Build vaqti: 8 daq (#213) → 37 daq (#215) → 60+ (#217).
- Tezlik (Lighthouse mobil, bosh sahifa): 0.49 → ~0.85, TBT 3.3 s → ~0.5 s. `IntentLink` (niyatda prefetch), cookie paneli SSR, hero birinchi slayd animatsiyasiz, WebP, boot'dan keyin kesh isitish (`lib/ops/warm.ts`), ro'yxat birinchi qatori `priority`.
- Logo SVG (Onest 800 konturlari): «i» ustida faqat sariq nuqta, nuqta va «g» kesilmaydi.
- Kassa: «BTS filiali boʻlsa…» olib tashlandi; BTS — eshikkacha kuryer. Visa/Mastercard — faqat `/payment` da «Tez orada».

## Bosh sahifa va hamkor logotiplari (2026-11-30, branch `claude/home-logos`)

- Payme, Click (rasmiy SVG) va BTS Express (`CarrierMark`) — bosh sahifa, footer, `/payment`, `/delivery`, kassa (viloyat), `/track`.
- Bosh sahifa «boʻsh» joylari toʻldirildi (faqat real maʼlumot): haftalik taklif boʻlmasa hero yonida «Onlayn toʻlov» + «Butun Oʻzbekiston boʻylab» (xl ≥ 1280; undan pastda hero ostida qator), «Foydali maqolalar» (blogning 4 ta yangisi), «Sara mahsulotlar» faqat toʻliq qatorlar.
- Komponentlar: `components/home/HomePartners.tsx` (`HomePayDelivery`, `HomeArticles`), `components/ui/CarrierMark.tsx`.

## Yuridik tuzatishlar — 1-PR (2026-12-06, branch `claude/prod-readiness`)

- Operator Telegram xabarida mijoz ism, telefon, email, manzil va xarita nuqtasi yoʻq (siyosat 7.4): faqat viloyat, buyurtma summasi va `/admin/orders/<raqam>` havolasi.
- Telegram marketing faqat mijoz roziligi bilan (0045). Bot: «⚙️ Aksiya va takliflar» (yangi, `remote.py`). Mavjud mijozlarda rozilik yoʻq — ular qayta «Yoqish» bosishi kerak. Rozilik matnini yurist tekshirishi kerak.
- AI yordamchi mijoz ismini bosh harfi bilan koʻradi; `find_customers` ham.
- Keyingi PR: hujjatlar (`/privacy`, `/offer`, 4 ta hujjat uz+ru), BTS va boshqa yetkazish uchinchi shaxslarga xabar, siyosatda AI/geo boʻlimi.

## 1C integratsiyasi (2026-11-29, branch `claude/onec-exchange`)

- **Qurildi (saytdagi qism)**: `/api/1c/exchange` (CommerceML 2.08, 1C oʻzi ulanadi), `/admin/integrations` → «1C»,
  `/admin/onec` (tovarlarni bogʻlash, jurnal), 0044. Lokal Postgres'da toʻliq sikl sinaldi (checkauth → file boʻlaklari → import → qoldiq/narx; query → success, ikki marta ayirmaslik).
- **Haqiqiy 1C bilan sinalmagan** — konfiguratsiya (UT/Розница/УНФ?) va versiya hali nomaʼlum. Siz tomondan A–Z: [`1C.md`](1C.md).
- **Keyingi**: 1C → sayt buyurtma holati (`sale/file`, hozir faqat jurnal), toʻlov rekvizitlari.

## Bot marketingi — B1 (2026-11-29, branch `claude/bot-marketing-b1`)

- **Tuzatildi — oqimlar umuman yaratilmasdi**: `flows.trigger` check'ida `subscription_due`/`review_request` yoʻq edi,
  standart oqimlar bitta INSERT bilan yoziladi → yangi bazada `/admin/flows` boʻsh, bot savatlari oqimga tushmasdi.
  0042 check'ni kengaytiradi; `flows.test.ts` endi har trigger migratsiyada borligini tekshiradi.
- **Qoʻshildi**: chastota cheklovi (sukut 1/kun, 3/hafta, `/admin/flows`); Telegram xabaridagi tugma — Mini App;
  Telegram orqali kirgan brauzerning tashrifiga telefon yoziladi (buyurtmasiz savat ham oqimga tushadi);
  bot savati saytda tiklanadi (`slug`); Android Telegram'dan bosish endi sanaladi.
- **Jonli saytda qilish kerak**: deploy → `/admin/flows` da oqimlar paydo boʻladi (oʻchiq) → «Tashlab ketilgan savat»
  matnini koʻrib yoqish. Telegram klub yoqilgan boʻlishi kerak; SMS (Eskiz) hali ulanmagan — Telegram'siz mijozga xabar ketmaydi.
- **Haqiqiy telefonda tekshirilmagan**: Mini App tugmasi `/r/` orqali yoʻnaltirilganda `initData` (URL `#` qismi) saqlanadimi.
- **Keyingi**: B2 (yangi obunachi seriyasi, `checkout_dropped` oqimi), B3 (sharh soʻrash, xariddan keyin), B4, B5.

## Toʻlov va yetkazish (2026-11-29)

- **Jonli holat (kechqurun)**: Payme haqiqiy kassada ishlayapti (test rejimi oʻchirildi). Click servisi 115271 (govita.uz)
  Click kabinetida «Не активен» — ilova QR «Поставщик не найден» deydi; faollashtirishni Click menejeri qiladi.
  Prepare/Complete URL `https://www.govita.uz/api/payments/click/{prepare,complete}`. BTS login/parol kutilmoqda.

- **Payme/Click lokal bazada toʻliq sinaldi** (Payme: Check/Create/Perform/Cancel/CheckTransaction/GetStatement,
  takroriy soʻrov, refund; Click: Prepare/Complete, imzo, summa, ikki marta toʻlash) — protokol toʻgʻri.
  Jonli saytda hozir faqat **Click** yoqilgan; Payme kalitlari kiritilmagan.
- **Fiskal chek — asosiy ochiq muammo**: mahsulotlarda **qadoq kodi (package code) yoʻq** → Payme `detail` yubormaydi,
  Click cheki `missing_codes`. tasnif.soliq.uz da BAD MXIK `02106999028000000` uchun yuzlab qadoq turi bor —
  har SKU uchun toʻgʻrisini buxgalter tanlaydi (panel → mahsulot → «Fiskal chek»). Yetkazish MXIK/qadoq va Click
  «Merchant user ID» ham kerak.
- **Yangi**: bekor qilingan toʻlangan buyurtma uchun operatorga «pulni kabinetdan qaytaring» xabari.
- **BTS Express integratsiyasi qurildi** (0040, `docs/ADMIN.md` → Yetkazish — BTS). Lokal soxta BTS serveri bilan
  sinaldi: toʻlov→joʻnatma, tasdiq→joʻnatma, 18+ qora paket, bekor qilish, takroriy tasdiq, BTS oʻchganda qayta urinish,
  webhook va poll. **Haqiqiy BTS bilan hali sinalmagan** — BTS login/parol (test), ombor manzili va tuman kodi kerak;
  ishchi API manzili shartnoma bilan.

## AI yordamchi (2026-11-25, branch `claude/admin-assistant`)

- **1-bosqich qurildi**: `/admin/assistant` — chat, rasm, tasdiqli yozish amallari (promokod, mahsulot yaratish/o'zgartirish, buyurtma holati) va o'qish (mahsulot, buyurtma, mijoz, savdo, promokod, bozor talabi). Model sukut Haiku 5.5. Hujjat: `docs/ADMIN.md` → AI yordamchi.
- **Ishga tushirish**: merge → deploy (0039 migratsiya oʻzi) → `/admin/integrations` → «AI yordamchi» → Anthropic API kaliti. Haqiqiy API bilan hali sinalmagan (sessiyada kalit yo'q) — birinchi suhbatlarni kuzatish kerak.
- **Tuzatildi (2026-11-29)**: chat birinchi javobdan keyin «Sahifani ochib boʻlmadi» bilan yiqilardi — yangi Chrome'da `scrollIntoView` Promise qaytaradi, arrow-effekt uni React'ga «cleanup» sifatida berardi (`destroy is not a function`). Ro'yxat endi o'z ichida aylanadi (telefonda sahifa tortilmaydi). Shuningdek: javoblar Markdown'da (`RichText`, HTML'siz), sanasiz «…gacha» 23:59 gacha, route'dagi har xato JSON bo'lib chatga chiqadi. Lokal E2E (Postgres + Anthropic API'ni taqlid qiluvchi server + Playwright) bilan tekshirildi.
- **2-bosqich (keyin)**: aksiya, banner, bugungi taklif, kategoriya/brend, kampaniya qoralamasi; suhbatni o'chirish; sifat testlari to'plami.

## Integratsiyalar holati (2026-11-23, `/admin/integrations`, kodsiz sozlandi)

- **Analitika ulandi**: GA4 `G-WBYMBW0ZEZ` va Yandex Metrika `114537981` (Webvisor **o'chiq** — forma
  maydonlarida telefon/manzil bor). Teglar saytda yuklanadi; cookie-rozilik berilgandagina
  (`Analytics.tsx`), do'kon CSP'si `report-only` va ikkala host ro'yxatda. GTM va Meta Pixel — ulanmagan
  (Pixel: Business Manager qarori kutilmoqda). GA4 hisobi va Metrika schyotchigi `n4zvi` Yandex akkauntida —
  kompaniya akkauntiga o'tkazish kerak.
- **Click** kalitlari kiritilgan (INN `307895851`), lekin **fiskal chek ketmaydi**: har SKU uchun package code
  va yetkazish MXIK/package code buxgalterdan kutilmoqda (`0035_mxik_codes.sql` faqat MXIK'ni to'ldirgan;
  Neuroforce, Aminomorin, Peano, Hamdard Safi, qahvalar qoplanmagan). Shu paytgacha Click'ni yoqmaslik xavfsizroq.
- **Payme**: kalitlar hali kiritilmagan. **Eskiz SMS**: keyinga qoldirilgan. Operator Telegram tokeni va
  Resend panelda sozlanmagan.
- `integration_settings` dagi 2 ta eski (yangi `INTEGRATION_ENCRYPTION_KEY` bilan ochilmaydigan) qator
  o'chirildi — `decrypt-error` yo'qoldi. Kalitni qayta o'zgartirmang.
- **Rejalashtirilgan SEO vazifalari**: «govita SEO 12 soatlik tsikl» (09:07/21:07, GSC va Merchant Center —
  Chrome kerak), «govita SEO haftalik kontent va raqobatchi» (dushanba) va «govita kunlik 3 blog maqola»
  (04:32, PR + o'zi merge). 2026-11-21 da tsikl usage limit tufayli yiqilgan edi.

## Talab tahlili → yangi sahifalar (2026-11-23)

`/admin/keywords` (Planner 2026-11-02): bozor ≈ 250 470 qidiruv/oy, ruscha 62% / o'zbekcha 35%.
«Mahsulot bor, sahifa yo'q» bo'yicha 12 ta `/vitamins/<slug>` sahifa qo'shildi
(`lib/content/health-topics-demand.ts`, uz + ru): `folic-acid`, `vitamin-a`, `vitamin-e`,
`vitamin-a-e`, `biotin`, `selenium`, `vitamin-k2`, `multivitamins`, `vitamin-b-complex`,
`vitamin-b6`, `vitamin-b1`, `lutein` (≈ 44 000 qidiruv/oy). Mahsulotlar faqat tarkibida shu modda
borlari; miqdor — faqat katalogda yozilgani. `keywords/subjects.ts` da `site.topic` ulandi —
admin'da «Нужна страница» belgisi o'zi yo'qoladi.

**Auditoriya sahifalari (2026-11-23)**: `/goals/kids`, `/goals/pregnancy`, `/goals/men`, `/goals/women`, `/goals/eyes`
(`lib/content/health-topics-audience.ts`; talab: bolalar 520, homilador 220, erkaklar 180, koʻz 170, ayollar 110). Mahsulotlar
faqat shu auditoriyaga mos katalogdagilar; `keywords/subjects.ts` da `topic` ulangan.

**Ona va bola parvarishi (2026-11-23):** `/care/mom` va `/care/baby` qurildi (Claude Design canvas «govita — Ona va Bola parvarishi» asosida, egasi «go» dedi). Mehmon rejimi: kuzatuv faqat brauzerda. Header'da 2 sariq pill, bosh sahifada `HomeCare` bloki. Kutilmoqda (egasidan): shifokor/pediatr ismi, Dr. Frei/Swiss Energy 0–3 narx-listi + MXIK, huquqshunos (maʼlumotni saqlash) — keyin hisob, eslatmalar va bola qutisi. Reja: `docs/ONA-BOLA.md`. Hero'dagi onalar rasmi hozir Prenatal Forte qadoq fotosi — litsenziyali homilador ayol fotosi kerak.

**2026-11-24 — 5 ta yangi sahifa:** `/goals/teens`, `/goals/seniors`, `/goals/sport`, `/symptoms/brittle-nails`, `/symptoms/muscle-cramps` (`health-topics-more.ts`, talab hisobotidagi `aud-teens`, `aud-elderly`, `aud-sport`, `sym-nails`, `sym-cramps` shu sahifalarga bogʻlandi).

**Kunlik reja: ≥5 yangi sahifa** (egasi talabi). Navbat: shakl sahifalari (shipuchi, marmelad, tomchi), auditoriya
(sportchilar, keksalar, oʻsmirlar), simptom sahifalari (kamqonlik, mushak tortishishi, soch toʻkilishi — hozir vitamin
sahifasiga bogʻlangan), brend sahifalari; har biri — katalogdagi haqiqiy mahsulotlar va testdan oʻtgan matn.

Qolgan (qaror kerak, kod emas): katalogda yo'q mahsulotlar — Omega-3 (20 440), Melatonin (8 270),
Ashvaganda (5 780), Spirulina (5 350), Ginkgo (4 960), L-karnitin (4 340), Inulin, Yod, Q10.
Mavjud 6 sahifa kengaytirildi (2026-11-23): Magniy B6 (nom ham «Магний B6»), D3, Rux, C, Kollagen, Kalsiy —
bo'limlar + 3–4 FAQ (uz/ru), faqat katalogdagi tarkib; isbotsiz raqamlar (D3 «70%», IU dozalar, kollagen «1.5 baravar»,
«gialuron kislotasi») olib tashlandi. **Ochiq savol:** kollagen sahifasi nomi «Dengiz kollageni» dan «Kollagen» ga
o'zgardi — katalog kartasida manba (dengiz/qoramol) yozilmagan, `ingredients.ts` va `health-topics.ts` (beauty/joints)
da hamon «dengiz» deyiladi; egasidan tasdiq kerak.

## 2026-11-24 / 25 — rasm banki, hero foto, yangi mavzular va blog

- **Rasm banki** (#186, #193): Adobe Stock'dan litsenziyalangan **210 ta foto va 14 ta video** —
  `public/images/bank/*.webp`, `public/videos/bank/*.mp4`, roʻyxat va Adobe ID'lar `docs/IMAGE-BANK.md`,
  `docs/image-bank.tsv`. Yangi sahifa yoki maqola rasmi avval shu bankdan olinadi.
- **Mavzu sahifalariga hero foto** (#187): `lib/content/topic-images.ts` — har mavzuga bankdan bitta noyob
  foto (test buni tekshiradi), OG rasm va `primaryImageOfPage`.
- **Kesma rasmlar** (#188): 11 ta mahsulot (qahvalar, termometr, ingalyator, Safi, Hiew, Potenton) Adobe
  bilan fondan ajratildi, 640×640 PNG.
- **Yangi mavzular** (#191, #193): `/symptoms/dry-skin`, `eye-strain`, `fever`, `numbness`, `bleeding-gums`,
  `period-pain`, `cracked-lips`; `/goals/blood-pressure`, `menopause`, `vegetarian`
  (`health-topics-1125.ts`, `health-topics-1126.ts`; `subjects.ts` ga `topic` ulangan). Isitma va 180/120
  bosim boʻyicha Codex tuzatishlari (AAP/AHA) kiritilgan.
- **Ona va bola SEO sahifalari** (2026-11-25 kech): 5 ta yangi maqsad sahifasi (uz + ru, `health-topics-1127.ts`) —
  homiladorlikni rejalashtirish, emizish davri, trimestrlar, maktab oʻquvchilari (7–13), bola uchun uy aptechkasi.
  Planner talabidan («витамины для планирования беременности», «для кормящих», «для школьников»), kalit soʻzlar
  `subjects.ts` da shu sahifalarga koʻchirildi. Emizish sahifasida mahsulot yoʻq — qadoqda emizish yozilgan mahsulot
  katalogda yoʻq. `/care` hisob/eslatma bosqichi hamon egasining maʼlumotini kutyapti (`docs/ONA-BOLA.md`).
- **Eski rasmlar almashtirildi** (2026-11-25): Adobe Stock'dan yana 32 ta yorqin, eʼtibor tortadigan foto
  (sariq/rangli fon, makro). `public/images/stock/st-*` endi saytda ishlatilmaydi (faqat bazadagi eski kategoriya
  rasmlari uchun qoldi): blog muqovalari (11 ta eski + standart), bosh sahifa plitkalari, «Biz haqimizda»,
  «Yetkazish», «Hamkorlar», test «Kim uchun» kartalari, `/care`. Yangi: 7 ta dastur sahifasi va kartasiga hamda
  12 ta ingredient kartasiga foto (`lib/content/page-images.ts`, test bilan, OG rasm). Admin rasm tanlash oynasida
  «Rasm banki (Adobe)» boʻlimi.
- **Blog** (#189, #190, #192, #193): +9 maqola (probiotiklar, doimiy charchoq, 60+ vitaminlar, ichish
  vaqti, soch toʻkilishi, stress va magniy, imtihon davri, telefon va uyqu, qoʻl-oyoq sovushi) — jami 41.
- **GSC indekslash** (kvota ~10/kun): 24-noyabr kvota tugagan; yangi URL'lar navbatda.
- **Ishga tushirish auditi** (2026-11-25, repodan tashqarida): P0 — oferta yoʻq, operator Telegram/Resend
  sozlanmagan, fiskal chek (package code, 9 SKU'da MXIK yoʻq), `/licenses` dagi raqamsiz daʼvolar,
  shaxsiy maʼlumotlar (pd.gov.uz, server UZ tashqarisida), DNS Vercel'da (2026-12-14 gacha).
  **Repo public** — hujjatlardagi infratuzilma maʼlumotlari ochiq; egasining qarori kutilmoqda.
- **Test javoblari analitikaga ketmaydi** (audit H8): quiz javoblari (homiladorlik, dorilar) natija sahifasiga
  URL emas, 1 kunlik `gv_quiz` cookie bilan oʻtadi (`QUIZ_ANSWERS_COOKIE`), shuning uchun GA4/GTM/Pixel/Metrika
  URL'ida yoʻq. Eski `?a=` havola hamon ochiladi va `redactUrl` uni oʻz kuzatuvdan, GA4/Metrika birinchi
  hitidan olib tashlaydi.

## Yaqinda tugagan (main'ga merge qilingan)

- **Rasm banki** (2026-11-24): Adobe Stock bepul davrida 160 ta haqiqiy foto (AI emas) va 5 ta qisqa video litsenziyalandi — `public/images/bank/`, `public/videos/bank/`, reyestr `docs/IMAGE-BANK.md` (+ `docs/image-bank.tsv`). Yangi sahifa/blog/banner uchun rasm avval shu yerdan olinadi. Mavzu sahifalariga hero foto #187 bilan qoʻshildi (yuqoridagi boʻlim).
- **Yandex Vebmaster**: govita.uz huquqi tasdiqlandi (HTML-fayl, 2026-11-24). «Фиды» boʻlimida faqat koʻchmas mulk/vakansiya/transport/xizmat toifalari bor — tovar YML feedi bu yerga ulanmaydi (Yandex Business / Tovarlar kabineti kerak, egasi).

- **Talab tahlili — bozor maʼlumoti oldindan** (2026-11-12): `0037_keyword_market_baseline.sql` 2026-11-02 Planner eksportini (1 913 soʻz, oyiga 250 800 qidiruv) boʻsh jadvalga yozadi — `/admin/keywords` fayl yuklamasdan toʻladi. Sahifaga qoʻshildi: talab darajasi (1000+/100–999/10–99/10 dan kam), tillar ulushi, mavsum, «Sahifa kerak», oʻsayotgan/pasayayotgan soʻzlar (`lib/keywords/report.ts`, testli). **Keyingi qadam (foydalanuvchi tanlagan «a» variant)**: «Sahifa kerak» roʻyxatidagi mavzuga tugma bilan uz/ru sahifa qoralamasi — Anthropic API kaliti va bazadagi qoralama sahifalar kerak.

- Real narxlar (Dr Schatz prays-listi) — PR #133
- SMS qonun muvofiqligi (reklama rozilik, tungi soat) + zod 4 — PR #134
- Friksiyani kamaytirish: 4–5 savolli test, upsell oynasi o'chiq, bitta manzil
  maydoni, rasmiy distribyutor belgisi, kunlik narx, welcome pop-up — #135

## Yaqinda tugagan (2026-11, #140)

- **Hetzner deploy tayyorlandi** (commit 28b9051): `deploy/hetzner/` (Compose: Caddy +
  app + Postgres + kunlik backup + bot), `.github/workflows/hetzner-deploy.yml`,
  `docs/DEPLOY-HETZNER.md`. Hali jonli serverga **ulanmagan** — foydalanuvchi
  "Hezner serveriga uladik" desa hujjat bo'yicha bosqichma-bosqich bajarish kerak.
  **Diqqat**: ZRU-547 (shaxsiy ma'lumotlar O'zbekistonda saqlanishi) — Hetzner
  Germaniya/Finlyandiyada, yurist tekshiruvi kerak (hujjatda yozilgan).

- **Rebrend «govita» (brendbook v1, 2026-11)**: nom `govita` (kichik harf) — sayt, uz/ru
  matnlar, SEO, email, SMS, bot matnlari; logo fayldan (`public/brand/`), favicon/ilova ikonkasi
  «g•», Playfair va forest/gold olib tashlandi, sarlavha/narx Onest 800, hero'da «katta sariq
  nuqta». Brendbook PDF — foydalanuvchida (repoda yoʻq). **Diqqat**: SMS matnlari «govita:» bilan
  boshlanadi — Eskiz shablonlarini qayta tasdiqlatish kerak.

## Admin panel ruscha (2026-11, qilindi)

- **Qilindi (2026-11-11)**: butun admin panel — menyu, bosh sahifa, buyurtmalar, katalog, mijozlar, segmentlar,
  kampaniyalar, oqimlar, vitrina, aksiya/promokod, sodiqlik, savdo qoidalari, integratsiyalar, bot, kontent, audit,
  login/2FA, server action xabarlari. Lug'at `dict-ru.ts` (~2100 yozuv), `i18n.test.ts` har `t("…")` ni tekshiradi.
- **Atayin o'zbekcha**: mijozga boradigan matnlar (SMS/Telegram shablonlari, vitrina kontenti), mahsulot/kategoriya
  nomlari (maʼlumot), Keyword Planner eksporti, kutayotganlar CSV sarlavhalari.

## Navbatdagi ish (reja tayyor, qurilish foydalanuvchi aytganda)

- **Jalb qilish: animatsiya + tavsiya algoritmi v2** — [`docs/REJA-JALB-QILISH.md`](REJA-JALB-QILISH.md).
  **D1 qilindi** (o'lchash: `rec_impression`/`rec_click`, 8 ta rail, migratsiya 0034).
  Tartib: D1 (o'lchash hodisalari) → A (animatsiya auditi) → B (mikro-interaksiyalar) →
  C1 (server signallari) → C2 (algoritm v2) → C3 (rail'lar) → D2 (A/B + `/admin/reco`).

## Trafik: mahsulot SEO (2026-11)

- **T1 qilindi**: 30 ta mahsulotga uz/ru kalit so'z (`content/product-keywords.ts`) — title, H1, alt, qidiruv.
- **T2 qilindi — 12 ta maqola** (`content/blog-articles-2026-11.ts` va `-11b.ts`, uz+ru, FAQ bilan, mos mahsulot
  havolalari, rasm — litsenziyali stok foto): kalsiy+D3, bolalar vitaminlari, homiladorlik, kollagen, tonometr,
  nebulayzer, shipuchi vitaminlar, C vitamini, koʻz/lyutein, soch-tirnoq/biotin, erkaklar, immunitet.
  Qoidalar: sarlavha ≤ 55 belgi, tibbiy va'da yo'q (`claims.ts`, `blog.test.ts`). AI-rasm ishlatilmaydi.
  Keyingi: Search Console'da yangi sahifalarni kuzatish, talab ma'lumoti bo'yicha yangi mavzular.
- **T3 bloklangan**: prays-listdagi ~30 yangi SKU (Picot, Gummy Monsters, Omega 3 Premium, Fertilex, choylar…) —
  haqiqiy rasm kerak. Dorilar (Nimdol, Rovatineks, Rovaxol, Chervujid) saytga qo'yilmaydi.
  Narxlar (21.10.2026 prays) saytdagi 30 SKU bilan to'liq mos — #133 da qo'yilgan.

## Bloklangan (davom ettirish uchun nima kerak)

- **BTS**: kod tayyor (0040); faqat BTS test login/parol va joʻnatuvchi maʼlumoti kerak.
- **Yangi mahsulotlar (prays-listdagi ~35 SKU)**: ma'lumot yig'ilgan
  (`deck/mahsulotlar-tadqiqoti.md` — scratchpad'da, repoga commit qilinmagan, chunki
  biznes-maxfiy), lekin rasmlar kerak. Ishlab chiqaruvchi domenlarini (dr-frei.com,
  swissenergy-vitamins.com, delical.fr, picot.fr va h.k.) tarmoqqa qo'shish yoki
  distribyutor sifatida rasmiy rasm so'rash kerak.

## Ochiq PR'lar (dependabot)

- **#130** next-intl 3→4 — migratsiya tekshirilmagan, `/ru/contact` prerender xatosi
  chiqishi mumkin.
- **#132** ESLint 9→10 — `eslint-config-next` hali qo'llamaydi (Next 16'gacha kutish
  kerak); hozircha yopish mumkin.

## Scratchpad'da (repoga COMMIT QILINMAGAN — biznes-maxfiy, repo ochiq)

- `deck/govita-seo-qiymat-rejasi.pdf`, `deck/govita-marketing-strategiya-6-oy.pdf`
  (v2, 12 kanal), `deck/mahsulotlar-tadqiqoti.md`, `research/*.json`.
  Bular foydalanuvchiga `SendUserFile` bilan yuborilgan; sessiya tugagach scratchpad
  o'chadi — qayta kerak bo'lsa qaytadan generatsiya qilinadi.

## Limitni tejash (har sessiyada yodda tutish)

- Og'ir subagent/workflow kerak bo'lmasa chaqirmang.
- Javoblar qisqa, to'g'ridan-to'g'ri; ortiqcha tushuntirish yozmang.
- claude-mem kabi "cloud memory" vositalari bu muhitda (har sessiya = yangi konteyner)
  ishlamaydi — faqat git'ga commit qilingan narsa saqlanadi. Shu HOLAT.md — aynan shu
  uchun.

## Auditoriya «dunyolari» (2026-11-25, pilot)

- `/goals/sport` — umumiy shablon oʻrniga oʻz dunyosi: toʻq hero + foto + raqamlar, «Mashgʻulot kuni» lentasi (5 qadam, mahsulot bilan), «Sportchi toʻplami» (3 mahsulot, bitta tugma bilan savatga, `topic_bundle_add_all`). Aksent `--color-world-sport`.
- v2 (egasi fikri: «boʻsh, emotsiya yoʻq»): Pantone ranglari (`--color-pantone-*`), hero-kollaj (arka foto + dumaloq foto + mahsulot stikerlari narxi bilan), rangli raqam kartalari, har qadamda foto (test majburiy). Dunyolar: sport (Flame + qora), bolalar (Very Peri, «yoʻl»), ayollar (Peach Fuzz + Viva Magenta), erkaklar (qora + Classic Blue), keksalar (Mocha Mousse, yirik qatorlar).
- Qolgani: homiladorlar (yangi foto kerak), ofis, goʻzallik, menopauza.

## 18+ «Juftliklar uchun» — Dolphi (2026-11-26)

- Infratuzilma tayyor: `adult` kategoriyasi (0038), katalog izolyatsiyasi, yosh darvozasi, `/couples` sahifasi, maxfiy qadoq belgisi, analytics/pixel maskasi, maxfiylik siyosati §7, yetkazish FAQ. Batafsil va ochiq ishlar: `docs/KATTALAR-18.md`.
- 2026-12-11: `/couples` qayta chizildi — «tungi dunyo» (neon, video, kayfiyat tanlagich); 4 ta gel 0048 bilan bazaga (92 000 soʻm).
- Packshot: 4 ta gelning hammasida bor (Ultra Comfort — 0051, dolphi.com.ua rasmiy rasmlari; «Mint» = Aloe Vera, 0050). Kutilmoqda: distributor hujjatlari, yurist koʻrigi.

## 2026-12-06 — Mahsulot galereyalari (0045)
- 18 ta mahsulotga 34 ta yangi rakurs (orqa yorliq, tarkib, quti, ichidagisi): rasmiy saytlar + apteka911.ua (suv belgisiz). `public/products/<slug>-g<N>.webp`.
- 0045: bazadagi `images` (faqat hammasi `/products/` bo'lsa) va #226 matnlari (faqat eski qiymat turgan maydon) ko'chiriladi. Calcivit/Visiovit tarkibi atayin ko'chirilmagan — javondagi formula tasdiqlanmagan.
- Kutilmoqda: yangi ~20 mahsulot (prays-list 53 ta) — chakana narx kerak; retseptli dorilar (Nimdol, Rovatineks, Rovaxol, Chervujid) — yurist javobigacha qo'shilmaydi.

## Kassa, footer va tab bar (2026-12-09)

- **Qotib qolgan «Yuborilmoqda…»**: buyurtmadan keyingi qadamlar (operator Telegrami — 3 urinish × 4 s, email, bot kvitansiyasi) javobdan oldin kutilardi. Baza bo'lsa endi `after()` ichida (`checkout/actions.ts`); operator xabari yetmasa `retryOperatorPings` qayta yuboradi. Baza bo'lmasa (Telegram — yagona yozuv) avvalgidek kutiladi.
- **Joylashuv**: nuqta qo'yilgach kassada OSM xaritasi (iframe, CSP `frame-src`), aniqlik (±m, 150 m dan past bo'lsa ogohlantirish), «Qayta aniqlash». Xarita tile'lari bu konteynerdan ochilmaydi — jonli saytda telefonda tekshirilsin.
- **Telegram bilan tanishish**: kassada Step 1 ustida karta (`TelegramStart`), `WelcomeOffer` ichida «Telegram orqali tanishish» (popup sukut: o'chiq — `/admin/commerce` da yoqiladi). Majburiy emas.
- **Tab bar** `/cart` va `/product/*` da yo'q; **footer** telefonda qisqa (aloqa + 4 havola + Telegram + huquqiy qator).
- **To'lov va chek**: to'lov tushganda mijozga Telegram'da xabar; Click OFD qabul qilsa «fiskal chek rasmiylashtirildi». Ochiq: 9 SKU'da MXIK/qadoq kodi yo'q (chek ketmaydi); naqd to'lovda chek — BTS kuryeri tomoni (egasi qarori, bizning vazifa emas); Payme/Click chekining havolasini Telegram'ga yuborish provayder API'sini tekshirishni talab qiladi.
