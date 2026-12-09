import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-10. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (vitamin K, selenium,
  vitamin B6), EFSA authorised health claims and tolerable upper intake levels. Figures are rounded
  and approximate; the exact amount depends on the product and on cooking.
  Demand: docs/KEYWORDS-2026-11-19.md and the 0037 export (selen 3 820 + «для чего» 1 330,
  vitamin K / K2 queries, B6 6 600 via the Magniy B6 cluster); ru "в каких продуктах" queries
  confirmed by a live search on 2026-12-10.
  Series: "qaysi mahsulotlarda" (food sources), same intent as the vitamin A / iron / B12 pieces.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026e: RawArticle[] = [
  {
    slug: "vitamin-k-qaysi-mahsulotlarda-bor",
    date: "2026-12-10",
    imageSeed: "bank4-healthy-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin K qaysi mahsulotlarda bor: roʻyxat va meʼyor",
      ru: "В каких продуктах есть витамин K: список и норма",
    },
    excerpt: {
      uz: "Vitamin K1 eng koʻp yashil bargli sabzavotlarda: ismaloq, karam, brokkoli; K2 esa natto, pishloq va tuxumda. Kunlik yetarli miqdor, mahsulotlar jadvali va qon suyultiruvchi dori ichadiganlar uchun ogohlantirish: NIH va EFSA.",
      ru: "Витамина K1 больше всего в зелёных листовых овощах: шпинате, капусте, брокколи; K2 — в натто, сыре и яйцах. Адекватная суточная доза, таблица продуктов и предупреждение для принимающих антикоагулянты: NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: vitamin K eng koʻp qayerda", ru: "Коротко: где больше всего витамина K" },
        paragraphs: {
          uz: [
            "Vitamin K1 (filloxinon) eng koʻp yashil bargli sabzavotlarda uchraydi: ismaloq, turli xil karam, brokkoli, salat va yashil piyoz barglarida. Vitamin K2 (menaxinonlar) esa fermentlangan va hayvon mahsulotlarida: yapon natto taomida, pishloqda, tuxum sarigʻida va goʻshtda bor. Odatdagi ratsionda vitamin Kning asosiy qismi K1 shaklida keladi.",
            "NIH Dietary Supplements ofisi (NIH ODS) kattalar uchun yetarli miqdor (AI) sifatida erkaklarga 120 mkg, ayollarga 90 mkg koʻrsatadi. Bu miqdor bir piyola xom ismaloq yoki yarim piyola qaynatilgan brokkoliga yaqin, shuning uchun sabzavotni muntazam yeydigan odam uchun meʼyorga yetish qiyin emas.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, K1 va K2 farqi, yogʻ bilan oʻzlashishi va qon suyultiruvchi dori ichadiganlar nimaga eʼtibor berishi kerakligi yoritilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; amaldagi miqdor navga va tayyorlash usuliga qarab farq qiladi.",
          ],
          ru: [
            "Витамина K1 (филлохинон) больше всего в зелёных листовых овощах: шпинате, разных видах капусты, брокколи, салате и листьях зелёного лука. Витамин K2 (менахиноны) — в ферментированных и животных продуктах: японском натто, сыре, яичном желтке и мясе. В обычном рационе основная часть витамина K приходится на форму K1.",
            "Управление пищевых добавок NIH (NIH ODS) указывает адекватное потребление (AI) для взрослых: 120 мкг для мужчин и 90 мкг для женщин. Это близко к чашке сырого шпината или половине стакана варёной брокколи, поэтому тому, кто регулярно ест овощи, набрать норму нетрудно.",
            "Ниже — примерное содержание по продуктам, разница между K1 и K2, усвоение с жирами и то, на что обращать внимание тем, кто принимает препараты, разжижающие кровь. Цифры взяты из таблиц NIH ODS и округлены; реальное количество зависит от сорта и способа приготовления.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha AI (mkg): 0–6 oy 2, 7–12 oy 2,5, 1–3 yosh 30, 4–8 yosh 55, 9–13 yosh 60, 14–18 yosh 75; 19 yoshdan katta ayollarda 90, erkaklarda 120. Homiladorlikda va emizish davrida yosh guruhiga mos qiymat saqlanadi: 18 yoshgacha 75, undan keyin 90. Vitamin K uchun yuqori chegara (UL) belgilanmagan, ammo bu «istagancha ichish mumkin» degani emas: qoʻshimchani yorliqdagi miqdorda oling.",
            "EFSA vitamin K uchun quyidagi umumiy bayonotlarni tan oladi: u qonning normal ivishiga va suyaklarning normal holatini saqlashga hissa qoʻshadi. Bu bayonotlar moddaning normal funksiyalari haqida; ular biror kasallikka taʼsir qilishni anglatmaydi.",
          ],
          ru: [
            "AI по NIH ODS (мкг): 0–6 месяцев — 2, 7–12 месяцев — 2,5, 1–3 года — 30, 4–8 лет — 55, 9–13 лет — 60, 14–18 лет — 75; женщины от 19 лет — 90, мужчины — 120. При беременности и кормлении грудью значение соответствует возрасту: до 18 лет — 75, после — 90. Верхний допустимый уровень (UL) для витамина K не установлен, но это не значит «можно сколько угодно»: добавку принимайте в количестве, указанном на этикетке.",
            "EFSA признаёт для витамина K следующие общие формулировки: он способствует нормальной свёртываемости крови и поддержанию нормального состояния костей. Эти формулировки описывают нормальные функции вещества и не означают влияния на какое-либо заболевание.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar (K1)", ru: "Примерное содержание по продуктам (K1)" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, yarim piyola qaynatilgan karam bargida (kolard) taxminan 530 mkg, yarim piyola qaynatilgan sholgʻom bargida taxminan 425 mkg vitamin K bor. Bir piyola xom ismaloqda taxminan 145, bir piyola xom jingalak karamda (keyl) taxminan 115, yarim piyola qaynatilgan brokkolida taxminan 110 mkg boʻladi.",
            "Boshqa manbalar: yarim piyola qovurilgan soyada taxminan 45, uch toʻrtdan bir stakan sabzi sharbatida taxminan 28, yarim piyola edamameda taxminan 20, yarim piyola pishirilgan qovoqda taxminan 20 mkg. Demak, bir porsiya yashil bargli sabzavot kundalik yetarli miqdorning katta qismini yopadi, yogʻli mahsulotlar va donlar esa kam beradi.",
            "Oʻzbek ratsionida bunday sabzavotlar mavsumga qarab keladi: ismaloq, shivit, kashnich, petrushka, koʻk piyoz, karam va brokkoli. Qishda muzlatilgan ismaloq yoki brokkoli ham yaxshi variant: muzlatish vitamin K ni sezilarli yoʻqotmaydi, qaynatish suvini esa toʻkib tashlamaslik ham foydali boʻlishi mumkin, chunki bir qismi suvga oʻtadi.",
          ],
          ru: [
            "По таблицам NIH ODS, в половине стакана варёных листьев сарептской капусты (коллард) около 530 мкг, в половине стакана варёной репной ботвы около 425 мкг витамина K. В стакане сырого шпината около 145, в стакане сырой кудрявой капусты (кейл) около 115, в половине стакана варёной брокколи около 110 мкг.",
            "Другие источники: половина стакана жареных соевых бобов — около 45, три четверти стакана морковного сока — около 28, половина стакана эдамаме — около 20, половина стакана варёной тыквы — около 20 мкг. То есть одна порция зелёных листовых овощей закрывает большую часть суточного адекватного уровня, а жирные продукты и крупы дают немного.",
            "В нашем рационе такие овощи приходят по сезону: шпинат, укроп, кинза, петрушка, зелёный лук, капуста и брокколи. Зимой хорошим вариантом будут замороженные шпинат или брокколи: заморозка заметно не снижает содержание витамина K, а воду после варки не всегда нужно выливать — часть витамина переходит в неё.",
          ],
        },
      },
      {
        heading: { uz: "K1 va K2: farqi nimada", ru: "K1 и K2: в чём разница" },
        paragraphs: {
          uz: [
            "K1 oʻsimliklarda hosil boʻladi va asosan qon ivishi bilan bogʻliq jarayonlarda ishtirok etadi. K2 esa bakteriyalar tomonidan hosil qilinadi va fermentlangan mahsulotlarda hamda hayvon yogʻlarida uchraydi; uning MK-4 va MK-7 kabi turlari bor. Natto — K2 (MK-7)ning eng boy ovqat manbai: 85 grammda taxminan 700 mkg vitamin K.",
            "Pishloq, tuxum sarigʻi, goʻsht va jigarda K2 oz miqdorda, odatda oʻnlab mkg ichida boʻladi. Bizdagi ratsionda natto uchramaydi, shuning uchun K2 ning kundalik ulushi kichik, K1 esa asosiy. Qoʻshimchalarda K2 koʻpincha kalsiy va vitamin D3 bilan birga uchraydi; bu uchlikning birga ishlatilishi haqida alohida maqolamiz bor.",
          ],
          ru: [
            "K1 образуется в растениях и в основном участвует в процессах, связанных со свёртыванием крови. K2 вырабатывают бактерии; он встречается в ферментированных продуктах и животных жирах, существуют его формы MK-4 и MK-7. Натто — самый богатый пищевой источник K2 (MK-7): в 85 граммах около 700 мкг витамина K.",
            "В сыре, яичном желтке, мясе и печени K2 немного, обычно десятки мкг. В нашем рационе натто не встречается, поэтому доля K2 в сутках небольшая, а основной — K1. В добавках K2 часто сочетают с кальцием и витамином D3; об этом сочетании у нас есть отдельная статья.",
          ],
        },
      },
      {
        heading: { uz: "Qanday qilib yaxshiroq oʻzlashtiriladi", ru: "Как улучшить усвоение" },
        paragraphs: {
          uz: [
            "Vitamin K yogʻda eriydi, shuning uchun sabzavotni oz miqdordagi oʻsimlik moyi, yongʻoq, avokado yoki qaymoq bilan yeyish oʻzlashishga yordam beradi. NIH ODS ham yogʻli ovqat bilan birga qabul qilishda oʻzlashish yaxshiroq boʻlishini taʼkidlaydi. Xom salatga bir osh qoshiq zaytun yoki kungaboqar moyi qoʻshish yetarli.",
            "Mayda toʻgʻralgan yoki sal dimlangan barglarda hujayra devori buzilgani uchun vitamin osonroq ajraladi. Haddan tashqari uzoq pishirish esa boshqa vitaminlarni yoʻqotadi, shuning uchun 3–5 daqiqa dimlash yaxshi oʻrta yoʻl. Ichak mikrobiotasi ham oz miqdorda K2 hosil qiladi, lekin bu manbaga ratsion oʻrnini bosuvchi sifatida tayanib boʻlmaydi.",
          ],
          ru: [
            "Витамин K жирорастворим, поэтому овощи полезно есть с небольшим количеством растительного масла, орехов, авокадо или сметаны — NIH ODS также отмечает лучшее усвоение вместе с жирной едой. В сырой салат достаточно добавить столовую ложку оливкового или подсолнечного масла.",
            "В мелко нарезанных или слегка припущенных листьях клеточные стенки нарушены, и витамин высвобождается легче. Слишком долгая варка снижает содержание других витаминов, поэтому 3–5 минут тушения — хороший компромисс. Кишечная микробиота тоже вырабатывает немного K2, но рассчитывать на этот источник вместо рациона не стоит.",
          ],
        },
      },
      {
        heading: { uz: "Qon suyultiruvchi dori ichadiganlar uchun muhim", ru: "Важно для принимающих препараты, разжижающие кровь" },
        paragraphs: {
          uz: [
            "Varfarin kabi vitamin K antagonistlari ichadigan odamlarda vitamin K miqdori dori taʼsiriga bevosita aloqador. NIH ODS maslahati: yashil bargli sabzavotni butunlay tark etish shart emas, lekin uning miqdori kundan kundan keskin oʻzgarmasligi kerak. Bir hafta ikki porsiya, keyingi hafta oʻn porsiya yeyish dori dozasini tanlashni qiyinlashtiradi.",
            "Shuning uchun bunday dori qabul qiluvchi odam vitamin K qoʻshimchasini, shu jumladan vitamin K bor multivitaminni ham, faqat shifokor bilan kelishib ichishi lozim. Ratsion yoki qoʻshimcha oʻzgarsa, shifokorni ogohlantiring: u qon ivishi koʻrsatkichini tekshirishni rejalashtiradi.",
          ],
          ru: [
            "У людей, принимающих антагонисты витамина K, например варфарин, количество витамина K напрямую связано с действием лекарства. Совет NIH ODS: зелёные листовые овощи не нужно исключать полностью, но их количество не должно резко меняться изо дня в день. Две порции на одной неделе и десять на следующей затрудняют подбор дозы препарата.",
            "Поэтому тому, кто принимает такие лекарства, добавку витамина K, в том числе мультивитамины с витамином K, следует принимать только по согласованию с врачом. Если меняется рацион или добавки, сообщите об этом врачу — он запланирует контроль показателей свёртываемости крови.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha kerakmi: ratsion yetarlimi", ru: "Нужна ли добавка: хватает ли рациона" },
        paragraphs: {
          uz: [
            "Koʻpchilik sogʻlom kattalar ratsion bilan yetarli K1 oladi. Yashil sabzavotni kam yeydigan, bir xil ovqatlanadigan yoki ovqat oʻzlashishi cheklangan odamlarda miqdor kam boʻlishi mumkin; bu holatni baholash shifokor ishi. Yangi tugʻilgan chaqaloqlarga vitamin K ni tugʻruqxona oʻzi taklif qiladi, bu alohida tibbiy tartib va ota-ona qaroriga qoʻshimcha emas.",
            "Agar qoʻshimchani tanlasangiz, yorliqdagi shaklni (K1 yoki K2) va bir kapsuladagi mkg miqdorini oʻqing. Masalan, Swiss Energy Calcivit tarkibida kalsiy va D3 bilan birga vitamin K2 bor, Dr.Frei Gold Vitamins yorligʻida esa 30 mkg vitamin K1 koʻrsatilgan. Qadoqdagi yoʻriqnomaga amal qiling va qoʻshimcha ratsion oʻrnini bosmasligini unutmang.",
          ],
          ru: [
            "Большинство здоровых взрослых получает достаточно K1 с рационом. Тем, кто мало ест зелёных овощей, питается однообразно или у кого ограничено усвоение пищи, количество может быть недостаточным; оценить это — задача врача. Новорождённым витамин K предлагает сам роддом — это отдельная медицинская практика, а не добавка по решению родителей.",
            "Если вы выбираете добавку, читайте форму (K1 или K2) и количество мкг в одной капсуле. Например, в составе Swiss Energy Calcivit вместе с кальцием и D3 есть витамин K2, а на этикетке Dr.Frei Gold Vitamins указано 30 мкг витамина K1. Следуйте инструкции на упаковке и помните, что добавка не заменяет рацион.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin K qaysi sabzavotda eng koʻp? Yashil bargli sabzavotlarda: karam bargi, sholgʻom bargi, ismaloq, jingalak karam va brokkoli; ular bir porsiyada kunlik yetarli miqdorni yopishi mumkin.",
            "Pishirish vitamin K ni yoʻq qiladimi? Vitamin K issiqlikka nisbatan barqaror, ammo bir qismi qaynatish suviga oʻtadi. Dimlash yoki bugʻda pishirish yaxshiroq.",
            "Natto yemasam K2 yetishmaydimi? Ratsionda K2 manbalari oz, lekin K1 asosiy ulush; ratsion yetarliligini shifokor yoki dietolog baholaydi. Qoʻshimcha kerakmi — alohida qaror.",
            "Vitamin K ni qachon ichgan yaxshi? Yogʻda eruvchi boʻlgani uchun yogʻli ovqat bilan; aniq tartib uchun mahsulot yorligʻiga qarang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "В каком овоще больше всего витамина K? В зелёных листовых: листьях капусты, репной ботве, шпинате, кудрявой капусте и брокколи; одна порция может закрыть суточный адекватный уровень.",
            "Разрушает ли готовка витамин K? Витамин K устойчив к нагреву, но часть переходит в воду при варке. Лучше тушить или готовить на пару.",
            "Если не ем натто, не будет ли не хватать K2? Источников K2 в рационе немного, но основная доля — K1; достаточность рациона оценивает врач или диетолог. Нужна ли добавка — отдельное решение.",
            "Когда лучше принимать витамин K? Он жирорастворим, поэтому с жирной едой; точный порядок смотрите в инструкции на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-calcivit-30", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["vitamin-k2-nima-uchun-kerak", "kalsiy-va-vitamin-d3-birga", "vitaminlar-yogda-va-suvda-eriydigan-farqi"],
  },
  {
    slug: "selen-qaysi-mahsulotlarda-bor",
    date: "2026-12-10",
    imageSeed: "bank-seeds-jars",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Selen qaysi mahsulotlarda koʻp: roʻyxat va meʼyor",
      ru: "В каких продуктах много селена: список и норма",
    },
    excerpt: {
      uz: "Selen eng koʻp braziliya yongʻogʻida, tunets, sardina, qisqichbaqa, goʻsht va tuxumda. Kattalar uchun meʼyor 55 mkg, yuqori chegara 400 mkg: nima uchun ortiqcha qabul qilish xavfli va ratsion qancha beradi. NIH va EFSA.",
      ru: "Больше всего селена в бразильском орехе, тунце, сардинах, креветках, мясе и яйцах. Норма для взрослых — 55 мкг, верхняя граница — 400 мкг: чем опасен избыток и сколько даёт рацион. NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: selen eng koʻp qayerda", ru: "Коротко: где больше всего селена" },
        paragraphs: {
          uz: [
            "Selen eng koʻp braziliya yongʻogʻida uchraydi: bir untsiyada (6–8 dona) taxminan 540 mkg, bu kunlik meʼyordan taxminan oʻn baravar koʻp. Undan keyin dengiz mahsulotlari (tunets, halibut, sardina, qisqichbaqa), goʻsht va jigar, tuxum hamda don mahsulotlari keladi. Oʻsimlik mahsulotlaridagi miqdor tuproqdagi selen miqdoriga bogʻliq, shuning uchun bir xil mahsulotda ham keskin farq qilishi mumkin.",
            "NIH Dietary Supplements ofisi (NIH ODS) kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) sifatida 55 mkg koʻrsatadi. Odatdagi aralash ratsion bu miqdorni koʻpincha qoplaydi: bir kunlik tuxum, non, guruch va bir porsiya goʻsht yoki baliq bu meʼyorga yaqinlashtiradi.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, yuqori chegara va qoʻshimchani tanlashda nimaga qarash kerakligi keltirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan.",
          ],
          ru: [
            "Больше всего селена в бразильском орехе: в одной унции (6–8 штук) около 540 мкг, то есть примерно в десять раз больше суточной нормы. Далее идут морепродукты (тунец, палтус, сардины, креветки), мясо и печень, яйца и зерновые продукты. Содержание в растительных продуктах зависит от селена в почве, поэтому в одном и том же продукте оно может сильно различаться.",
            "Управление пищевых добавок NIH (NIH ODS) указывает рекомендуемую суточную норму (RDA) для взрослых — 55 мкг. Обычный смешанный рацион чаще всего покрывает это количество: яйцо, хлеб, рис и порция мяса или рыбы приближают к норме.",
            "Ниже — примерное содержание по продуктам, верхняя граница и то, на что смотреть при выборе добавки. Цифры взяты из таблиц NIH ODS и округлены.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va yuqori chegara", ru: "Суточная норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA (mkg): 1–3 yosh 20, 4–8 yosh 30, 9–13 yosh 40, 14 yoshdan kattalar 55. Homiladorlikda 60, emizish davrida 70. Yuqori chegara (UL) kattalar uchun 400 mkg, bu barcha manbalardan, ovqat va qoʻshimchadan yigʻindi: 1–3 yosh 90, 4–8 yosh 150, 9–13 yosh 280 mkg.",
            "EFSA selen uchun quyidagi umumiy bayonotlarni tan oladi: u immun tizimning normal ishlashiga, qalqonsimon bez funksiyasining normal holatiga, sochlar va tirnoqlarning normal holatini saqlashga hamda erkaklarda normal spermatogenezga hissa qoʻshadi. Bu moddaning normal funksiyalari haqida, kasallik haqida emas.",
          ],
          ru: [
            "RDA по NIH ODS (мкг): 1–3 года — 20, 4–8 лет — 30, 9–13 лет — 40, с 14 лет — 55. При беременности — 60, при кормлении грудью — 70. Верхний допустимый уровень (UL) для взрослых — 400 мкг в сумме из всех источников, пищи и добавок; для детей 1–3 лет — 90, 4–8 лет — 150, 9–13 лет — 280 мкг.",
            "EFSA признаёт для селена следующие общие формулировки: он способствует нормальной работе иммунной системы, нормальной функции щитовидной железы, поддержанию нормального состояния волос и ногтей, а также нормальному сперматогенезу у мужчин. Это нормальные функции вещества, а не заболевания.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "Dengiz mahsulotlari (85 gramm, pishirilgan): sariq qanotli tunets taxminan 90 mkg, halibut taxminan 47, konservalangan sardina taxminan 45, qisqichbaqa taxminan 40 mkg. Bu porsiyalarning har biri RDA ning katta qismini yoki uning hammasini beradi.",
            "Goʻsht va tuxum (85 gramm yoki bitta): dudlangan jambon taxminan 42, mol goʻshti stegi taxminan 33, kurka goʻshti taxminan 31, mol jigari taxminan 28, tovuq goʻshti taxminan 22, bitta katta tuxum taxminan 15 mkg.",
            "Don va sut mahsulotlari: bir piyola pishirilgan jigarrang guruchda taxminan 19, yarim piyola tvorogda taxminan 20, bir piyola jaydari yoki boyitilgan makaronda taxminan 35–37, bir dona butun donli nonda taxminan 13, bir piyola yulaf bugʻdoyidan boʻtqada taxminan 13, bir stakan sutda yoki yogʻurtda taxminan 8 mkg. Demak, toʻyimli aralash ovqatlanish bu meʼyorni oʻzi qoplaydi.",
          ],
          ru: [
            "Морепродукты (85 граммов, готовые): жёлтопёрый тунец — около 90 мкг, палтус — около 47, консервированные сардины — около 45, креветки — около 40 мкг. Каждая такая порция даёт значительную часть RDA или всю норму.",
            "Мясо и яйца (85 граммов или одно): копчёный окорок — около 42, говяжий стейк — около 33, индейка — около 31, говяжья печень — около 28, курица — около 22, одно крупное яйцо — около 15 мкг.",
            "Зерновые и молочные продукты: стакан варёного бурого риса — около 19, полстакана творога — около 20, стакан варёных обогащённых макарон — около 35–37, ломтик цельнозернового хлеба — около 13, стакан овсяной каши — около 13, стакан молока или йогурта — около 8 мкг. То есть полноценное смешанное питание само покрывает эту норму.",
          ],
        },
      },
      {
        heading: { uz: "Braziliya yongʻogʻi: nega kuniga bir-ikki dona yetarli", ru: "Бразильский орех: почему хватает одного-двух в день" },
        paragraphs: {
          uz: [
            "Bitta braziliya yongʻogʻida taxminan 70–90 mkg selen boʻlishi mumkin, lekin tarqalish juda katta: tuproqqa qarab bir donada 10 dan 400 mkg gacha topilgan. Shu sababli kuniga bir-ikki dona kattalar RDA sini ancha oshirib yuborishi mumkin, 6–8 dona esa bitta untsiyada yuqori chegara 400 mkg ga yaqinlashadi.",
            "Amaliy qoida: braziliya yongʻogʻini har kuni emas, haftada bir necha marta bir-ikki dona yeng yoki umuman ishlatmang. Boshqa yongʻoqlar (yongʻoq, bodom, kungaboqar uruqlari) esa selenning boy manbai emas, ular boshqa moddalar uchun yaxshi.",
          ],
          ru: [
            "В одном бразильском орехе может быть около 70–90 мкг селена, но разброс очень велик: в зависимости от почвы в одном орехе находили от 10 до 400 мкг. Поэтому один-два ореха в день могут заметно превысить RDA для взрослых, а 6–8 штук в одной унции приближаются к верхней границе 400 мкг.",
            "Практическое правило: ешьте бразильские орехи не каждый день, а несколько раз в неделю по одному-два, либо вообще не используйте их. Другие орехи (грецкие, миндаль, семена подсолнечника) не являются богатым источником селена, но хороши по другим веществам.",
          ],
        },
      },
      {
        heading: { uz: "Ortiqcha selen: nima uchun ehtiyot boʻlish kerak", ru: "Избыток селена: почему нужна осторожность" },
        paragraphs: {
          uz: [
            "Selen — yuqori chegarasi meʼyoridan unchalik uzoq boʻlmagan mikroelement. Uzoq vaqt yuqori chegaradan oshiq qabul qilish selenoz deb ataluvchi holatga olib kelishi mumkin: NIH ODS belgilar sifatida nafasdagi sarimsoq hidi, metall taʼm, soch va tirnoqlarning moʻrtlashishi, ich ketishi, terida toshma va asab tizimi belgilarini sanaydi.",
            "Shuning uchun bir nechta qoʻshimchadan selen yigʻilib qolmasligini nazorat qiling: multivitamin, alohida selen preparati, soch-tirnoq majmuasi yorligʻida selen bor-yoʻqligini tekshiring. Yigʻindi ovqat va qoʻshimchadan 400 mkg dan oshmasligi kerak, bolalar uchun chegara ancha past.",
          ],
          ru: [
            "Селен — микроэлемент, у которого верхняя граница не так далека от нормы. Длительный приём выше верхней границы может привести к состоянию, называемому селенозом: NIH ODS перечисляет чесночный запах изо рта, металлический привкус, ломкость волос и ногтей, расстройство желудка, кожную сыпь и неврологические симптомы.",
            "Поэтому следите, чтобы селен не набирался из нескольких добавок: проверьте этикетки мультивитамина, отдельного препарата селена и комплекса для волос и ногтей. Сумма из пищи и добавок не должна превышать 400 мкг, для детей граница значительно ниже.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha kerakmi va qanday tanlash", ru: "Нужна ли добавка и как выбирать" },
        paragraphs: {
          uz: [
            "Baliq, goʻsht, tuxum va don mahsulotlarini muntazam yeydigan odam odatda ratsion bilan yetarli selen oladi. Selen ayniqsa tuproqda kam boʻlgan hududlarda va butunlay oʻsimlik asosidagi ovqatlanishda kamroq boʻlishi mumkin; bu holatni baholash shifokor ishi, qoʻshimchani oʻzboshimchalik bilan boshlamang.",
            "Qoʻshimchani tanlasangiz, yorliqdagi miqdorni mkg da va shaklini (selenometionin yoki natriy selenit) tekshiring. Masalan, Dr.Frei Gold Vitamins yorligʻida 30 mkg, Swiss Energy Prenatal Forte yorligʻida ham 30 mkg selen koʻrsatilgan. Qaysi biri kerakligini ratsioningizga qarab shifokor bilan hal qiling va umumiy yigʻindini hisoblang.",
          ],
          ru: [
            "Тот, кто регулярно ест рыбу, мясо, яйца и зерновые, обычно получает достаточно селена с рационом. Его может быть меньше в регионах с бедной селеном почвой и при полностью растительном питании; оценить это — задача врача, начинать добавку самостоятельно не стоит.",
            "Если вы выбираете добавку, проверьте количество в мкг и форму (селенометионин или селенит натрия) на этикетке. Например, на этикетке Dr.Frei Gold Vitamins указано 30 мкг, на этикетке Swiss Energy Prenatal Forte также 30 мкг селена. Какая добавка нужна — решайте с врачом по своему рациону и считайте общую сумму.",
          ],
        },
      },
      {
        heading: { uz: "Bir kunlik namuna: ratsion qancha beradi", ru: "Пример дня: сколько даёт рацион" },
        paragraphs: {
          uz: [
            "Misol uchun, nonushtada bitta tuxum va bir dona butun donli non taxminan 28 mkg, tushlikda bir piyola guruch va 85 gramm tovuq goʻshti taxminan 41 mkg, kechki ovqatda 85 gramm baliq (masalan, halibut) taxminan 47 mkg selen beradi. Yigʻindi taxminan 115 mkg boʻladi, bu RDA 55 mkg dan ancha yuqori, ammo yuqori chegara 400 mkg dan hali uzoq.",
            "Bu hisob shuni koʻrsatadiki, aralash ovqatlanishda selen kamdan-kam yetishmaydi, qoʻshimcha esa yigʻindiga tez qoʻshilib ketadi. Shuning uchun qoʻshimcha qoʻshishdan oldin ratsionni taxminan sanab chiqing, yorliqdagi miqdorni ovqatdan olinadigan miqdorga qoʻshing va yigʻindi 400 mkg dan oshmasligini nazorat qiling. Gʻalla va baliq bor menyuda bu nisbatan oson.",
            "Hamma kunlar bir xil emas: baliq yoki goʻsht kam yeyiladigan kunlarda miqdor pasayadi, braziliya yongʻogʻi yoki dengiz mahsuloti bor kunlarda esa keskin oshadi. Shuning uchun bir kunga emas, haftalik oʻrtachaga qarang: bir necha kun ichidagi taxminiy yigʻindi 55 mkg atrofida boʻlsa, ratsion yetarli hisoblanadi. Aniq natijani laboratoriya tekshiruvi va shifokor koʻrsatadi, mahsulot jadvali esa faqat taxminiy yoʻnalish beradi.",
          ],
          ru: [
            "Например, на завтрак одно яйцо и ломтик цельнозернового хлеба дают около 28 мкг, на обед стакан риса и 85 граммов курицы — около 41 мкг, на ужин 85 граммов рыбы (например, палтуса) — около 47 мкг селена. В сумме получается около 115 мкг: это заметно выше RDA в 55 мкг, но ещё далеко от верхней границы 400 мкг.",
            "Этот расчёт показывает, что при смешанном питании селена редко не хватает, а добавка быстро прибавляется к общей сумме. Поэтому перед добавкой примерно прикиньте рацион, прибавьте количество с этикетки к тому, что приходит с едой, и следите, чтобы сумма не превышала 400 мкг. В меню с крупами и рыбой это сделать относительно просто.",
            "Все дни разные: в дни, когда рыбы или мяса мало, количество падает, а в дни с бразильским орехом или морепродуктами резко растёт. Поэтому смотрите не на один день, а на среднее за неделю: если приблизительная сумма за несколько дней держится около 55 мкг, рацион можно считать достаточным. Точный результат покажут анализ и врач, а таблица продуктов даёт лишь примерный ориентир.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Selen qaysi mahsulotda eng koʻp? Braziliya yongʻogʻida, undan keyin tunets, halibut, sardina va qisqichbaqada; goʻsht, jigar va tuxum ham yaxshi manba.",
            "Kuniga qancha selen kerak? Kattalar uchun RDA 55 mkg, homiladorlikda 60, emizish davrida 70 mkg; yuqori chegara 400 mkg.",
            "Selenni boshqa moddalar bilan birga ichish mumkinmi? Koʻpchilik multivitaminlarda selen boshqa mikroelementlar bilan birga keladi; muhimi, yigʻindi miqdorni nazorat qilish.",
            "Selen yetishmasligini qanday bilaman? Faqat shifokor baholaydi; belgilar boshqa sabablarga ham oʻxshash boʻlgani uchun oʻzingiz taxmin qilmang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "В каком продукте больше всего селена? В бразильском орехе, далее в тунце, палтусе, сардинах и креветках; мясо, печень и яйца тоже хорошие источники.",
            "Сколько селена нужно в день? RDA для взрослых — 55 мкг, при беременности 60, при кормлении 70 мкг; верхняя граница — 400 мкг.",
            "Можно ли принимать селен вместе с другими веществами? В большинстве мультивитаминов селен идёт вместе с другими микроэлементами; важно контролировать суммарное количество.",
            "Как понять, что селена не хватает? Это оценивает только врач; симптомы похожи на проявления других причин, поэтому не стоит гадать самостоятельно.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-gold-vitamins-20", "swiss-energy-prenatal-forte-60"],
    relatedArticleSlugs: ["selen-nima-uchun-kerak", "sink-qaysi-mahsulotlarda-kop", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
  {
    slug: "vitamin-b6-qaysi-mahsulotlarda-bor",
    date: "2026-12-10",
    imageSeed: "bank-protein-foods-b12",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin B6 qaysi mahsulotlarda bor: roʻyxat va meʼyor",
      ru: "В каких продуктах есть витамин B6: список и норма",
    },
    excerpt: {
      uz: "Vitamin B6 (piridoksin) nohat, jigar, tunets, losos, tovuq goʻshti, kartoshka va bananda koʻp. Kattalar uchun meʼyor 1,3–1,7 mg; qoʻshimchada yuqori chegara nega muhim. NIH va EFSA maʼlumoti.",
      ru: "Витамина B6 (пиридоксина) много в нуте, печени, тунце, лососе, курице, картофеле и бананах. Норма для взрослых — 1,3–1,7 мг; почему важна верхняя граница в добавках. По данным NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: B6 eng koʻp qayerda", ru: "Коротко: где больше всего B6" },
        paragraphs: {
          uz: [
            "Vitamin B6 (piridoksin) eng koʻp nohatda, jigarda, baliqda (tunets, losos), parranda goʻshtida, kartoshkada va bananda uchraydi. Ayrim boyitilgan nonushta donlarida ham bir porsiyada kundalik meʼyorning chorak qismigacha boʻladi. Bu vitamin suvda eriydi va organizmda deyarli zaxira boʻlmaydi, shuning uchun ratsionda muntazam kelib turishi kerak.",
            "NIH Dietary Supplements ofisi (NIH ODS) kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) sifatida 19–50 yoshda 1,3 mg koʻrsatadi. 51 yoshdan keyin ayollarda 1,5, erkaklarda 1,7 mg; homiladorlikda 1,9, emizish davrida 2,0 mg. Bu miqdorni odatdagi ratsion bilan olish qiyin emas: bir piyola nohat bu meʼyorning deyarli hammasini beradi.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, EFSA tan olgan umumiy bayonotlar va qoʻshimchada yuqori chegara nima uchun muhimligi yoritilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan.",
          ],
          ru: [
            "Витамина B6 (пиридоксина) больше всего в нуте, печени, рыбе (тунец, лосось), птице, картофеле и бананах. В некоторых обогащённых готовых завтраках одна порция содержит до четверти суточной нормы. Этот витамин водорастворим и почти не запасается в организме, поэтому должен регулярно поступать с рационом.",
            "Управление пищевых добавок NIH (NIH ODS) указывает рекомендуемую суточную норму (RDA) для взрослых в 19–50 лет — 1,3 мг. После 51 года у женщин 1,5, у мужчин 1,7 мг; при беременности 1,9, при кормлении грудью 2,0 мг. Набрать это количество с обычным рационом нетрудно: стакан нута даёт почти всю норму.",
            "Ниже — примерное содержание по продуктам, общие формулировки, признанные EFSA, и почему в добавках важна верхняя граница. Цифры взяты из таблиц NIH ODS и округлены.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA (mg): 1–3 yosh 0,5, 4–8 yosh 0,6, 9–13 yosh 1,0; 14–18 yosh oʻgʻil bolalarda 1,3, qizlarda 1,2. Kattalarda 19–50 yosh 1,3, 51 yoshdan keyin ayollarda 1,5 va erkaklarda 1,7. Homiladorlikda 1,9, emizish davrida 2,0 mg.",
            "EFSA vitamin B6 uchun quyidagi umumiy bayonotlarni tan oladi: u oqsil va glikogenning normal almashinuviga, normal qizil qon tanachalari hosil boʻlishiga, asab tizimining normal ishlashiga, normal psixologik funksiyaga, immun tizimning normal ishlashiga hamda gormonal faollikning normal tartibiga hissa qoʻshadi. Bu bayonotlar moddaning normal funksiyalari haqida.",
          ],
          ru: [
            "RDA по NIH ODS (мг): 1–3 года — 0,5, 4–8 лет — 0,6, 9–13 лет — 1,0; в 14–18 лет у юношей 1,3, у девушек 1,2. У взрослых в 19–50 лет — 1,3, после 51 года у женщин 1,5 и у мужчин 1,7. При беременности — 1,9, при кормлении грудью — 2,0 мг.",
            "EFSA признаёт для витамина B6 следующие общие формулировки: он способствует нормальному обмену белков и гликогена, нормальному образованию эритроцитов, нормальной работе нервной системы, нормальной психологической функции, нормальной работе иммунной системы и нормальной регуляции гормональной активности. Это формулировки о нормальных функциях вещества.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, bir piyola konservalangan nohatda taxminan 1,1 mg vitamin B6 bor. 85 gramm pishirilgan jigarda taxminan 0,9, shuncha tunetsda taxminan 0,9, losos baligʻida taxminan 0,6, tovuq koʻkragida taxminan 0,5, kurka goʻshtida taxminan 0,4 mg.",
            "Sabzavot va mevalar: bir piyola qaynatilgan kartoshkada taxminan 0,4, bitta oʻrtacha bananda taxminan 0,4, bir piyola tomat sousida taxminan 0,4, yarim piyola pishirilgan qovoqda taxminan 0,2 mg. Boyitilgan nonushta donlarining bir porsiyasida taxminan 0,5 mg boʻlishi mumkin; yorliqni tekshiring.",
            "Donlar va sut mahsulotlari: bir piyola pishirilgan bulgurda taxminan 0,2, bir piyola tvorogda taxminan 0,2, bir untsiya qovurilgan yongʻoqda taxminan 0,1 mg. Demak, nohat, baliq, goʻsht va kartoshka bor kunlik menyu bitta kunda 1,3–1,7 mg ga oson yetadi.",
          ],
          ru: [
            "По таблицам NIH ODS, в стакане консервированного нута около 1,1 мг витамина B6. В 85 граммах готовой печени около 0,9, столько же в тунце, в лососе около 0,6, в куриной грудке около 0,5, в индейке около 0,4 мг.",
            "Овощи и фрукты: стакан варёного картофеля — около 0,4, один средний банан — около 0,4, стакан томатного соуса — около 0,4, полстакана печёной тыквы — около 0,2 мг. В порции обогащённых готовых завтраков может быть около 0,5 мг; проверяйте этикетку.",
            "Крупы и молочные продукты: стакан варёного булгура — около 0,2, стакан творога — около 0,2, унция жареных орехов — около 0,1 мг. То есть дневное меню с нутом, рыбой, мясом и картофелем легко набирает 1,3–1,7 мг.",
          ],
        },
      },
      {
        heading: { uz: "Oʻzlashishi va ovqatni tayyorlash", ru: "Усвоение и приготовление" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, aralash ovqatlanishda vitamin B6 ning taxminan 75 foizi oʻzlashadi. Hayvon mahsulotlaridagi B6 oʻsimlik mahsulotlaridagiga qaraganda yaxshiroq oʻzlashadi: oʻsimliklarda bir qismi glyukozid shaklida bogʻlangan.",
            "B6 suvda eriydi va issiqlik hamda yorugʻlikka nisbatan sezgir, shuning uchun sabzavotni uzoq qaynatish va qaynatish suvini toʻkib tashlash miqdorni kamaytiradi. Kartoshkani poʻsti bilan pishirish, bugʻda yoki oz suvda tayyorlash vitaminni yaxshiroq saqlaydi. Shoʻrva va qaynatma tayyorlanganda suv ovqatning oʻzi bilan isteʼmol qilinadi.",
          ],
          ru: [
            "По данным NIH ODS, при смешанном питании усваивается около 75 процентов витамина B6. B6 из продуктов животного происхождения усваивается лучше, чем из растительных: в растениях часть связана в виде глюкозида.",
            "B6 водорастворим и чувствителен к нагреву и свету, поэтому долгая варка овощей и слив воды после варки снижают его количество. Запекание картофеля в кожуре, приготовление на пару или в небольшом количестве воды лучше сохраняет витамин. В супах и бульонах вода съедается вместе с блюдом.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchada yuqori chegara nima uchun muhim", ru: "Почему в добавках важна верхняя граница" },
        paragraphs: {
          uz: [
            "Ovqatdan ortiqcha B6 olish deyarli mumkin emas, lekin qoʻshimchadan olish mumkin. NIH ODS kattalar uchun yuqori chegarani (UL) kuniga 100 mg deb belgilagan: oʻnlab va yuzlab milligrammni uzoq qabul qilish asab tizimiga taʼsir qilishi, qoʻl-oyoqda uvishish va sezuvchanlik buzilishi bilan namoyon boʻlishi mumkin. Bolalar uchun chegara ancha past: 1–3 yosh 30, 4–8 yosh 40, 9–13 yosh 60 mg.",
            "EFSA 2023-yilda qayta koʻrib chiqib, kattalar uchun yuqori chegarani ancha past qiymatga, kuniga taxminan 12 mg ga tushirgan. Shu sababli bir nechta manbadan B6 yigʻilib qolishiga eʼtibor bering: B-kompleks, multivitamin, magniy B6 majmuasi, soch-tirnoq majmuasi va energetik ichimliklar yorligʻini tekshiring.",
          ],
          ru: [
            "Получить избыток B6 из пищи почти невозможно, а из добавок — можно. NIH ODS устанавливает для взрослых верхний допустимый уровень (UL) 100 мг в сутки: длительный приём десятков и сотен миллиграммов может влиять на нервную систему и проявляться онемением и нарушением чувствительности в конечностях. Для детей граница значительно ниже: 1–3 года — 30, 4–8 лет — 40, 9–13 лет — 60 мг.",
            "EFSA в 2023 году пересмотрела верхнюю границу для взрослых и понизила её до значительно меньшего значения, примерно 12 мг в сутки. Поэтому обращайте внимание на то, что B6 может набираться из нескольких источников: проверьте этикетки B-комплекса, мультивитамина, комплекса магний B6, комплекса для волос и ногтей и энергетических напитков.",
          ],
        },
      },
      {
        heading: { uz: "Ratsion yetarlimi, qoʻshimcha kerakmi", ru: "Хватает ли рациона, нужна ли добавка" },
        paragraphs: {
          uz: [
            "Koʻpchilik sogʻlom kattalar B6 ni ratsion bilan yetarli oladi. Ratsion juda cheklangan, ovqat oʻzlashishi buzilgan yoki ayrim dori ichadigan odamlarda miqdor kam boʻlishi mumkin; buni shifokor baholaydi. Alohida B6 qoʻshimchasini oʻzboshimchalik bilan yuqori dozada ichmang.",
            "Qoʻshimcha tanlasangiz, yorliqdagi miqdorni mg da oʻqing. Masalan, Dr.Frei Multivitamins + Biotin yorligʻida 1,7 mg, Swiss Energy Hair, Nail & Skin yorligʻida 3,5 mg vitamin B6 koʻrsatilgan; Dr.Frei Antistress Magniy tarkibida ham B6 bor. Umumiy yigʻindini bir kunda hisoblang va yoʻriqnomadagi miqdordan oshirmang.",
          ],
          ru: [
            "Большинство здоровых взрослых получает достаточно B6 с рационом. При очень ограниченном рационе, нарушенном усвоении или приёме некоторых лекарств количество может быть недостаточным; это оценивает врач. Не принимайте отдельную добавку B6 в высокой дозе по собственному решению.",
            "Если вы выбираете добавку, читайте количество в мг на этикетке. Например, на этикетке Dr.Frei Multivitamins + Biotin указано 1,7 мг, на этикетке Swiss Energy Hair, Nail & Skin — 3,5 мг витамина B6; B6 есть и в составе Dr.Frei Antistress Magniy. Считайте общую сумму за сутки и не превышайте количество из инструкции.",
          ],
        },
      },
      {
        heading: { uz: "Bir kunlik menyu namunasi", ru: "Пример дневного меню" },
        paragraphs: {
          uz: [
            "Misol uchun, nonushtada bitta banan taxminan 0,4 mg, tushlikda yarim piyola nohat (taxminan 0,55 mg) va bir piyola kartoshka (taxminan 0,4 mg), kechki ovqatda 85 gramm tovuq koʻkragi taxminan 0,5 mg vitamin B6 beradi. Yigʻindi taxminan 1,85 mg boʻladi, bu kattalar uchun RDA 1,3 mg dan yuqori va homiladorlik meʼyori 1,9 mg ga yaqin.",
            "Bu hisob shuni koʻrsatadiki, oddiy kunlik menyu B6 meʼyoridan oshishi mumkin, qoʻshimchadagi 1,7 yoki 3,5 mg esa ratsiondagi miqdorga qoʻshiladi. Bu xavfli emas: yuqori chegaralar ancha yuqorida. Muhimi, qoʻshimchalarni ketma-ket qoʻshib, bir necha manbadan oʻnlab milligramm yigʻmaslik. Savol tugʻilsa, shifokor yoki farmatsevtdan yorliqni birga koʻrib chiqishni soʻrang.",
            "Hamma kunlar bir xil emas: goʻsht, baliq yoki nohat kam yeyiladigan kunlarda B6 miqdori pasayadi, kartoshka va banan bor kunlarda esa oshadi. Shuning uchun bir kunga emas, bir necha kunlik oʻrtachaga qarang. Vegetarianlar nohat, kartoshka, banan va boyitilgan donlarga tayanishi mumkin; muhimi, ratsion turli-tuman boʻlsin. Aniq baholashni shifokor yoki dietolog amalga oshiradi, jadval esa faqat taxminiy yoʻnalish beradi.",
          ],
          ru: [
            "Например, на завтрак один банан даёт около 0,4 мг, на обед полстакана нута (около 0,55 мг) и стакан картофеля (около 0,4 мг), на ужин 85 граммов куриной грудки — около 0,5 мг витамина B6. В сумме получается около 1,85 мг: это выше RDA для взрослых в 1,3 мг и близко к норме при беременности в 1,9 мг.",
            "Этот расчёт показывает, что обычное дневное меню может превысить норму B6, а 1,7 или 3,5 мг из добавки прибавляются к количеству из рациона. Это не опасно: верхние границы значительно выше. Важно не накапливать десятки миллиграммов из нескольких источников, добавляя препараты один за другим. Если возникают вопросы, попросите врача или фармацевта вместе посмотреть этикетку.",
            "Все дни разные: в дни, когда мяса, рыбы или нута мало, количество B6 падает, а в дни с картофелем и бананом растёт. Поэтому смотрите не на один день, а на среднее за несколько дней. Вегетарианцы могут опираться на нут, картофель, бананы и обогащённые злаки; главное — разнообразие рациона. Точную оценку делает врач или диетолог, а таблица даёт лишь примерный ориентир.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "B6 qaysi mahsulotda eng koʻp? Nohatda, jigarda, tunets va losos baligʻida, tovuq goʻshtida; sabzavotlardan kartoshkada, mevalardan bananda.",
            "Kuniga qancha B6 kerak? Kattalarga 19–50 yoshda 1,3 mg, 51 yoshdan keyin 1,5–1,7 mg; homiladorlikda 1,9, emizish davrida 2,0 mg.",
            "B6 ni ortiqcha qabul qilish mumkinmi? Ovqatdan deyarli yoʻq, qoʻshimchadan mumkin; yuqori chegara NIH boʻyicha 100 mg, EFSA kattalar uchun ancha past qiymat belgilagan.",
            "B6 ni qachon ichgan yaxshi? Suvda eruvchi boʻlgani uchun ovqat bilan yoki ovqatdan keyin; aniq tartib uchun yorliqdagi yoʻriqnomaga qarang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "В каком продукте больше всего B6? В нуте, печени, тунце и лососе, курице; из овощей — в картофеле, из фруктов — в бананах.",
            "Сколько B6 нужно в день? Взрослым в 19–50 лет 1,3 мг, после 51 года 1,5–1,7 мг; при беременности 1,9, при кормлении грудью 2,0 мг.",
            "Можно ли получить избыток B6? Из пищи практически нет, из добавок можно; верхняя граница по NIH — 100 мг, EFSA установила для взрослых значительно меньшее значение.",
            "Когда лучше принимать B6? Он водорастворим, поэтому во время еды или после; точный порядок смотрите в инструкции на этикетке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-multivitamins-biotin-20", "dr-frei-antistress-magniy-20"],
    relatedArticleSlugs: ["vitamin-b6-nima-uchun-kerak-yuqori-chegara", "b-vitaminlari-nima-uchun-kerak", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
];
