import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-30. General guidance only, no promise of effect (blog.test.ts runs the claim
  checks). Sources: NIH ODS fact sheets for riboflavin, niacin and pantothenic acid (RDA/AI values,
  UL 35 mg for niacin from supplements, no UL for riboflavin and pantothenic acid); EFSA authorised
  health claims (Reg. EU 432/2012) for riboflavin, niacin and pantothenic acid. Label amounts and
  percentages are the ones in shopflow/mock.ts.
  Topics chosen because they have no article of their own yet and the catalogue has products with
  them: vitamin B2, niacin (PP), pantothenic acid (B5). Folic acid, iron and vitamin A were skipped:
  they already have 2+ articles that cover the same intents.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026o: RawArticle[] = [
  {
    slug: "vitamin-b2-riboflavin-nima-uchun-kerak-manbalar",
    date: "2026-12-30",
    imageSeed: "bank5-calcium-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "vitamins",
    title: {
      uz: "Vitamin B2 (riboflavin): nima uchun kerak, manbalar",
      ru: "Витамин B2 (рибофлавин): зачем нужен и где найти",
    },
    excerpt: {
      uz: "Riboflavin nima, kuniga qancha kerak, qaysi mahsulotlarda koʻp, nega yorugʻlikda yoʻqoladi va qoʻshimcha yorligʻida B2 miqdorini qanday oʻqish kerak.",
      ru: "Что такое рибофлавин, сколько его нужно в день, в каких продуктах его много, почему он разрушается на свету и как читать количество B2 на этикетке добавки.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: riboflavin nima", ru: "Коротко: что такое рибофлавин" },
        paragraphs: {
          uz: [
            "Vitamin B2, yaʼni riboflavin — suvda eriydigan B guruhi vitamini. Organizm uni zaxira qilib saqlamaydi, ortiqchasi siydik bilan chiqib ketadi, shuning uchun ovqat bilan muntazam kelib turishi kerak. Riboflavin ovqatdan energiya olish jarayonida ishtirok etadigan fermentlarning tarkibiy qismi.",
            "AQSh Milliy sogʻliqni saqlash institutlarining Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun tavsiya etilgan kunlik miqdor (RDA): erkaklarga 1,3 mg, ayollarga 1,1 mg; homiladorlikda 1,4 mg, emizish davrida 1,6 mg. Riboflavin uchun yuqori xavfsiz chegara (UL) belgilanmagan, chunki ortiqcha miqdor odatda siydik bilan chiqariladi.",
            "Oddiy aralash ovqatlanishda koʻpchilik kattalar riboflavinni yetarli oladi: asosiy manbalar sut mahsulotlari, tuxum va goʻsht. Qoʻshimcha asosan ratsioni cheklangan odamlar uchun mantiqiy, va uni tanlashdan oldin yorliqdagi miqdorni kunlik meʼyor bilan solishtirish kifoya.",
          ],
          ru: [
            "Витамин B2, или рибофлавин, — водорастворимый витамин группы B. Организм не накапливает его впрок, излишки выводятся с мочой, поэтому он должен регулярно поступать с едой. Рибофлавин входит в состав ферментов, которые участвуют в получении энергии из пищи.",
            "По данным Управления по пищевым добавкам Национальных институтов здоровья США (NIH ODS), рекомендуемая суточная норма (RDA) для взрослых: мужчинам 1,3 мг, женщинам 1,1 мг; при беременности 1,4 мг, при грудном вскармливании 1,6 мг. Верхний безопасный предел (UL) для рибофлавина не установлен, так как избыток обычно выводится с мочой.",
            "При обычном смешанном питании большинство взрослых получает рибофлавин в достаточном количестве: главные источники — молочные продукты, яйца и мясо. Добавка в основном имеет смысл при ограниченном рационе, а выбирая её, достаточно сравнить количество на этикетке с суточной нормой.",
          ],
        },
      },
      {
        heading: { uz: "Organizmda nima qiladi", ru: "Что делает в организме" },
        paragraphs: {
          uz: [
            "Riboflavin FAD va FMN koferment shakllariga aylanadi; ular uglevod, yogʻ va oqsil almashinuvida qatnashadi. Shu sababli EFSA (Yevropa oziq-ovqat xavfsizligi boshqarmasi) tasdiqlagan formulalar riboflavin energiya almashinuvining normal kechishiga hissa qoʻshishini aytadi.",
            "EFSA formulalariga koʻra, riboflavin yana quyidagilarga hissa qoʻshadi: asab tizimining normal ishlashi, terining va shilliq qavatlarning normal holati, koʻrishning normal holati, qizil qon hujayralarining normal holati, temir almashinuvi hamda hujayralarni oksidlovchi stressdan saqlashga koʻmak. Shuningdek charchoq va holsizlikning kamayishiga hissa qoʻshishi tan olingan.",
            "Bu «hissa qoʻshadi» degani: yetarli miqdor organizmning odatiy ishlashi uchun kerak. Riboflavinni koʻp ichish «kuch beradi» yoki «koʻzni yaxshilaydi» degani emas. Agar charchoq, koʻrish yoki teri bilan bogʻliq shikoyat boʻlsa, sababi koʻp va uni shifokor aniqlaydi.",
          ],
          ru: [
            "Рибофлавин превращается в коферментные формы FAD и FMN; они участвуют в обмене углеводов, жиров и белков. Поэтому формулы, одобренные EFSA (Европейским управлением по безопасности продуктов питания), говорят, что рибофлавин способствует нормальному энергетическому обмену.",
            "По формулам EFSA рибофлавин также способствует: нормальной работе нервной системы, нормальному состоянию кожи и слизистых оболочек, нормальному зрению, нормальному состоянию эритроцитов, обмену железа и защите клеток от окислительного стресса. Признано и его вклад в снижение усталости и утомляемости.",
            "«Способствует» означает, что достаточное количество нужно для обычной работы организма. Это не значит, что большие дозы «придают сил» или «улучшают зрение». Если беспокоят усталость, зрение или кожа, причин может быть много, и разобраться в них поможет врач.",
          ],
        },
      },
      {
        heading: { uz: "Qaysi mahsulotlarda koʻp", ru: "В каких продуктах много" },
        paragraphs: {
          uz: [
            "Asosiy manbalar: sut, qatiq, qatiq-pishloq va boshqa sut mahsulotlari; tuxum; goʻsht va ayniqsa jigar; baliq; bodom; qoʻziqorin; yashil bargli sabzavotlar (ismaloq, brokkoli); boyitilgan donli mahsulotlar. NIH ODS maʼlumotiga koʻra, bir stakan (taxminan 240 ml) sut taxminan 0,45 mg riboflavin beradi — kattalar kunlik meʼyorining uchdan bir qismidan koʻprogʻi.",
            "Riboflavin yorugʻlikka sezgir: shaffof shisha yoki idishdagi sut quyoshda tez vaqt ichida bu vitaminni yoʻqotadi. Shuning uchun sut mahsulotlarini yorugʻdan uzoq, yopiq idishda saqlash maʼqul. Issiqlikka u nisbatan chidamli, lekin suvda eriydi: sabzavotni koʻp suvda uzoq qaynatsangiz, vitaminning bir qismi suvga oʻtadi.",
            "Oʻsimlik asosli ratsionda (sut va tuxumsiz) riboflavin manbalari torroq: bodom, qoʻziqorin, bargli sabzavotlar, dukkaklilar va boyitilgan mahsulotlar. Bunday ratsionda yorliqlarni oʻqish va xilma-xillikka eʼtibor berish muhim.",
          ],
          ru: [
            "Основные источники: молоко, кефир, творог и другие молочные продукты; яйца; мясо и особенно печень; рыба; миндаль; грибы; зелёные листовые овощи (шпинат, брокколи); обогащённые зерновые продукты. По данным NIH ODS, стакан молока (около 240 мл) даёт примерно 0,45 мг рибофлавина — больше трети суточной нормы взрослого.",
            "Рибофлавин чувствителен к свету: молоко в прозрачной бутылке на солнце довольно быстро теряет этот витамин. Поэтому молочные продукты лучше хранить в закрытой таре подальше от света. К нагреванию он относительно устойчив, но растворяется в воде: если долго варить овощи в большом количестве воды, часть витамина уходит в отвар.",
            "При растительном рационе (без молока и яиц) источников рибофлавина меньше: миндаль, грибы, листовые овощи, бобовые и обогащённые продукты. В таком случае важно читать этикетки и следить за разнообразием питания.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchada B2: yorliqdagi miqdorni qanday oʻqish", ru: "B2 в добавках: как читать количество на этикетке" },
        paragraphs: {
          uz: [
            "Yorliqdagi foiz — Yevropada qabul qilingan referens qiymatga nisbat (riboflavin uchun 1,4 mg). Dr. Frei Gold shipuchi tabletkasida 2,97 mg (212%), Dr. Frei Kids da 2 mg (143%), Dr. Frei Multi Vitamins + Biotin da 1,73 mg (124%) koʻrsatilgan. 100% dan yuqori boʻlishi xavfni bildirmaydi: riboflavin uchun UL belgilanmagan.",
            "Bir kunda bir nechta vitamin mahsulotini ichsangiz, B2 miqdorlari qoʻshiladi. Ratsion va qoʻshimchalar yigʻindisini hisoblash uchun yorliqdagi mg ga qarang, foizga emas: foiz mahsulotdan mahsulotga referens qiymatga qarab farq qilishi mumkin.",
            "Riboflavin qabul qilgandan keyin siydik yorqin sariq tusga kirishi mumkin. Bu zararsiz va vitaminning oʻz rangi bilan bogʻliq; uning oʻzi yomon belgi emas. Lekin siydik rangi yoki boshqa shikoyatlar boshqa sabab bilan oʻzgargan boʻlsa, shifokorga murojaat qiling.",
          ],
          ru: [
            "Процент на этикетке — отношение к референсному значению, принятому в Европе (для рибофлавина 1,4 мг). В шипучей таблетке Dr. Frei Gold указано 2,97 мг (212%), в Dr. Frei Kids — 2 мг (143%), в Dr. Frei Multi Vitamins + Biotin — 1,73 мг (124%). Значение выше 100% не означает опасности: для рибофлавина UL не установлен.",
            "Если в течение дня принимать несколько витаминных продуктов, количества B2 суммируются. Чтобы сложить рацион и добавки, ориентируйтесь на мг на этикетке, а не на проценты: проценты зависят от референсного значения, выбранного производителем.",
            "После приёма рибофлавина моча может стать ярко-жёлтой. Это безвредно и связано с собственным цветом витамина. Но если цвет мочи или самочувствие изменились по другой причине, обратитесь к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar eʼtibor berishi kerak", ru: "Кому стоит обратить внимание" },
        paragraphs: {
          uz: [
            "Riboflavin yetishmovchiligi rivojlangan mamlakatlarda kam uchraydi, lekin ratsioni cheklangan guruhlar bor: sut va tuxumni umuman isteʼmol qilmaydiganlar, vegan ratsionidagilar, spirtli ichimlikni koʻp ichadiganlar va ayrim surunkali kasalliklari borlar. Bu guruhlarda ratsionni koʻrib chiqish va kerak boʻlsa shifokor bilan gaplashish mantiqiy.",
            "Homiladorlik va emizish davrida riboflavin ehtiyoji biroz oshadi (1,4 va 1,6 mg). Bu davrda vitamin-mineral qoʻshimchani akusher-ginekolog bilan kelishib tanlang, oʻzingiz bir nechta mahsulotni aralashtirmang.",
            "Lab burchaklari yorilishi, til yoki koʻzdagi noqulaylik kabi belgilar koʻp sabablarga ega boʻlishi mumkin; ularni «B2 yetishmaydi» deb oʻzingiz tashxis qoʻymang. Shifokor kerak boʻlsa tahlil buyuradi. Doimiy dori ichsangiz yoki kasalligingiz boʻlsa, qoʻshimchani ham shifokor bilan kelishing.",
          ],
          ru: [
            "Дефицит рибофлавина в развитых странах встречается нечасто, но есть группы с ограниченным рационом: те, кто совсем не ест молочные продукты и яйца, придерживается веганского питания, много употребляет алкоголь, а также люди с некоторыми хроническими заболеваниями. В этих случаях разумно пересмотреть рацион и при необходимости поговорить с врачом.",
            "При беременности и грудном вскармливании потребность в рибофлавине немного выше (1,4 и 1,6 мг). В этот период выбирайте витаминно-минеральную добавку вместе с акушером-гинекологом и не сочетайте несколько продуктов самостоятельно.",
            "Трещины в уголках губ, неприятные ощущения в языке или глазах могут иметь много причин; не ставьте себе диагноз «не хватает B2». При необходимости врач назначит обследование. Если вы постоянно принимаете лекарства или у вас есть заболевание, добавку тоже согласуйте с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Amaliy maslahatlar: B2 ni ovqatdan qanday olish", ru: "Практические советы: как получать B2 из еды" },
        paragraphs: {
          uz: [
            "Kundalik ratsionda riboflavin olish oson: nonushtada bir stakan sut yoki qatiq, tuxum, tushlikda goʻsht yoki baliq, kechqurun bargli sabzavot salati va bir hovuch bodom kunlik meʼyorning katta qismini yopishi mumkin. Aniq hisob uchun mahsulot yorligʻidagi yoki NIH ODS jadvalidagi miqdorlarga qarang.",
            "Sut mahsulotlarini shaffof idishda yorugʻda qoldirmang, sabzavotni koʻp suvda uzoq qaynatmang, imkon qadar bugʻda yoki kam suvda pishiring. Bunday oddiy odatlar vitamin yoʻqotilishini kamaytiradi.",
            "Agar vegan yoki sut va tuxumsiz ratsionda boʻlsangiz, haftalik menyuda bodom, qoʻziqorin, ismaloq va boyitilgan mahsulotlarni muntazam kiriting. Qoʻshimcha ichishga qaror qilsangiz, yorliqdagi miqdorni kunlik meʼyor bilan solishtiring va shifokor yoki farmatsevt bilan maslahatlashing.",
          ],
          ru: [
            "Получить рибофлавин из рациона несложно: стакан молока или кефира на завтрак, яйцо, мясо или рыба на обед, салат из листовых овощей вечером и горсть миндаля могут покрыть значительную часть суточной нормы. Для точного подсчёта смотрите количества на упаковке продуктов или в таблицах NIH ODS.",
            "Не оставляйте молочные продукты на свету в прозрачной таре, не варите овощи долго в большом количестве воды, по возможности готовьте их на пару или в небольшом количестве воды. Такие простые привычки снижают потери витамина.",
            "Если вы веган или не едите молочные продукты и яйца, регулярно включайте в недельное меню миндаль, грибы, шпинат и обогащённые продукты. Если решите принимать добавку, сравните количество на этикетке с суточной нормой и посоветуйтесь с врачом или фармацевтом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Riboflavin kuniga qancha kerak? NIH ODS boʻyicha kattalar erkaklarga 1,3 mg, ayollarga 1,1 mg; homiladorlikda 1,4 mg, emizishda 1,6 mg.",
            "B2 ni ortiqcha ichib yuborish mumkinmi? Riboflavin uchun UL belgilanmagan va ortigʻi siydik bilan chiqadi, lekin bu mahsulotni cheksiz ichish kerak degani emas: yorliqdagi miqdorga amal qiling.",
            "Nega siydik sariq boʻlib qoldi? Riboflavinning oʻz rangi sabab boʻlishi mumkin; bu zararsiz. Boshqa shikoyat qoʻshilsa, shifokorga murojaat qiling.",
            "Qachon ichish kerak? Riboflavin suvda eriydi; odatda ovqat bilan ichish qulay, aniq vaqt boʻyicha yorliqdagi yoʻriqnomaga qarang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Сколько рибофлавина нужно в день? По NIH ODS взрослым мужчинам 1,3 мг, женщинам 1,1 мг; при беременности 1,4 мг, при грудном вскармливании 1,6 мг.",
            "Можно ли принять B2 слишком много? Для рибофлавина UL не установлен, и избыток выводится с мочой, но это не повод принимать продукт без меры: следуйте количеству на этикетке.",
            "Почему моча стала жёлтой? Причиной может быть собственный цвет рибофлавина; это безвредно. Если появились другие жалобы, обратитесь к врачу.",
            "Когда принимать? Рибофлавин растворим в воде; обычно удобно принимать его с едой, точное время смотрите в инструкции на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-gold-vitamins-20", "dr-frei-multivitamins-biotin-20", "dr-frei-kids-multivitamins-20"],
    relatedArticleSlugs: ["b-vitaminlari-nima-uchun-kerak", "vitamin-b6-nima-uchun-kerak-yuqori-chegara", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
  {
    slug: "niatsin-vitamin-pp-nima-uchun-kerak-yuqori-chegara",
    date: "2026-12-30",
    imageSeed: "bank-protein-foods-b12",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "vitamins",
    title: {
      uz: "Niatsin (vitamin PP): nima uchun kerak va chegara",
      ru: "Ниацин (витамин PP): зачем нужен и предел дозы",
    },
    excerpt: {
      uz: "Niatsin, niatsinamid va vitamin PP — bir narsami? Kunlik meʼyor, 35 mg yuqori chegara, qizarish (flush) nima uchun boʻladi va qaysi mahsulotlarda koʻp.",
      ru: "Ниацин, ниацинамид и витамин PP — одно и то же? Суточная норма, верхний предел 35 мг, почему возникает покраснение (приливы) и в каких продуктах ниацина много.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: niatsin, B3 va PP", ru: "Коротко: ниацин, B3 и PP" },
        paragraphs: {
          uz: [
            "Niatsin, vitamin B3 va vitamin PP — bir vitaminning turli nomlari. Uning ikki asosiy shakli bor: nikotin kislotasi (niatsin) va nikotinamid (niatsinamid). Qoʻshimcha yorligʻida «niatsin», «B3», «PP» yoki «niatsinamid» deb yozilishi mumkin; mohiyati bitta vitamin, lekin shakli farq qiladi.",
            "NIH ODS maʼlumotiga koʻra, kattalar uchun RDA: erkaklarga 16 mg, ayollarga 14 mg (niatsin ekvivalenti, NE); homiladorlikda 18 mg, emizishda 17 mg. Qoʻshimcha va boyitilgan mahsulotlardan kelgan niatsin uchun kattalar yuqori chegarasi (UL) — kuniga 35 mg.",
            "Oddiy ovqatlanishda koʻpchilik niatsinni yetarli oladi: u goʻsht, baliq, yongʻoq va donlarda bor, bundan tashqari organizm uni triptofan aminokislotasidan ham qisman hosil qiladi. Demak, qoʻshimchani tanlashda asosiy savol «yetishmayaptimi» emas, «yorliqdagi miqdor chegaradan oshmaydimi» boʻlishi kerak.",
          ],
          ru: [
            "Ниацин, витамин B3 и витамин PP — разные названия одного витамина. У него две основные формы: никотиновая кислота (ниацин) и никотинамид (ниацинамид). На этикетке добавки может быть написано «ниацин», «B3», «PP» или «ниацинамид»; это один витамин, но формы различаются.",
            "По данным NIH ODS, RDA для взрослых: мужчинам 16 мг, женщинам 14 мг (ниациновый эквивалент, НЭ); при беременности 18 мг, при грудном вскармливании 17 мг. Верхний предел (UL) для ниацина из добавок и обогащённых продуктов у взрослых — 35 мг в день.",
            "При обычном питании большинство людей получает ниацин в достаточном количестве: он есть в мясе, рыбе, орехах и крупах, кроме того, организм частично синтезирует его из аминокислоты триптофана. Поэтому при выборе добавки главный вопрос не «не хватает ли», а «не превышает ли количество на этикетке предел».",
          ],
        },
      },
      {
        heading: { uz: "Organizmda nima qiladi", ru: "Что делает в организме" },
        paragraphs: {
          uz: [
            "Niatsin NAD va NADP kofermentlarining tarkibiga kiradi; ular hujayradagi yuzlab reaksiyalarda ishtirok etadi, jumladan ovqatdan energiya olishda. EFSA tasdiqlagan formulalarga koʻra, niatsin energiya almashinuvining normal kechishiga hissa qoʻshadi.",
            "EFSA formulalari niatsin uchun yana: asab tizimining normal ishlashi, normal psixologik faoliyat, terining va shilliq qavatlarning normal holati, charchoq va holsizlikning kamayishiga hissa qoʻshishini nomlaydi. Hair, Nail & Skin kabi mahsulotlarda niatsin terining normal holatini saqlashga hissa qoʻshuvchi komponent sifatida yoziladi.",
            "Bularning hammasi «yetarli miqdor kerak» degani. Niatsinni koʻp ichish terini «tozalamaydi», energiyani «oshirmaydi». Teri yoki charchoq shikoyati boʻlsa, sababini shifokor aniqlaydi.",
            "Shuni ham unutmangki, niatsin yorligʻida koʻrsatilgan foiz xavfsizlikni emas, faqat referens qiymatga nisbatni bildiradi. Qaysi miqdor sizga mos ekanini yosh, ratsion, kasalliklar va ichayotgan dorilar belgilaydi.",
          ],
          ru: [
            "Ниацин входит в состав коферментов NAD и NADP; они участвуют в сотнях реакций в клетке, в том числе в получении энергии из пищи. По формулам EFSA ниацин способствует нормальному энергетическому обмену.",
            "Формулы EFSA для ниацина также называют вклад в нормальную работу нервной системы, нормальную психологическую функцию, нормальное состояние кожи и слизистых оболочек и снижение усталости и утомляемости. В продуктах вроде Hair, Nail & Skin ниацин указан как компонент, способствующий поддержанию нормального состояния кожи.",
            "Всё это означает «нужно достаточное количество». Большие дозы ниацина не «очищают» кожу и не «добавляют» энергии. Если беспокоят кожа или усталость, причину определит врач.",
            "Помните и о том, что процент на этикетке показывает не безопасность, а лишь отношение к референсному значению. Какое количество подходит именно вам, зависит от возраста, рациона, заболеваний и принимаемых лекарств.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara va qizarish (flush)", ru: "Верхний предел и покраснение (приливы)" },
        paragraphs: {
          uz: [
            "Niatsinning yuqori dozalari odatiy vitamin uchun xos boʻlmagan taʼsir koʻrsatadi. Nikotin kislotasi shaklida 30–50 mg va undan koʻp miqdor yuz, boʻyin va koʻkrakda qizarish, issiqlik hissi, qichishish va achishishga olib kelishi mumkin. Bu «flush» deb ataladi, odatda xavfli emas, lekin bezovta qiladi; shu sababli UL aynan 35 mg etib belgilangan.",
            "Nikotinamid shaklida bu qizarish odatda boʻlmaydi, lekin NIH ODS UL ni umumiy niatsin uchun beradi va katta dozalar jigarga va qand almashinuviga taʼsir qilishi mumkinligini eslatadi. Yuzlab mg lik dozalar shifokor nazoratisiz ichilmaydi. Bolalar uchun chegaralar kattalarnikidan past: bolalar mahsulotida yoshga mos yorliq amal qiladi.",
            "Statinlar, qandli diabet va qon bosimi dorilarini ichsangiz, jigar kasalligingiz yoki podagra boʻlsa, niatsinli qoʻshimchani oldin shifokor bilan kelishing. Homiladorlikda ham oʻzingiz doza tanlamang.",
          ],
          ru: [
            "Высокие дозы ниацина дают эффекты, нехарактерные для обычного витамина. В форме никотиновой кислоты 30–50 мг и больше могут вызвать покраснение лица, шеи и груди, ощущение жара, зуд и покалывание. Это называют «флаш»; обычно он не опасен, но неприятен; именно поэтому UL установлен на уровне 35 мг.",
            "В форме никотинамида такого покраснения обычно нет, но NIH ODS даёт UL для общего ниацина и напоминает, что большие дозы могут влиять на печень и обмен глюкозы. Дозы в сотни мг без контроля врача не принимают. Пределы для детей ниже, чем для взрослых: для детских продуктов действует возрастная маркировка.",
            "Если вы принимаете статины, лекарства от диабета или давления, у вас болезнь печени или подагра, добавку с ниацином сначала согласуйте с врачом. При беременности тоже не подбирайте дозу самостоятельно.",
          ],
        },
      },
      {
        heading: { uz: "Qaysi mahsulotlarda koʻp", ru: "В каких продуктах много" },
        paragraphs: {
          uz: [
            "Niatsin manbalari: tovuq va kurka goʻshti, mol goʻshti va jigar, baliq (tunets, losos), yeryongʻoq, qoʻziqorin, butun donli non va yormalar, dukkaklilar, boyitilgan nonushta donlari. NIH ODS maʼlumotiga koʻra, ovqat bilan kelgan niatsinning yuqori chegarasi yoʻq: UL faqat qoʻshimcha va boyitilgan mahsulotlarga tegishli.",
            "Triptofan ham hisobga olinadi: taxminan 60 mg triptofan 1 mg niatsinga aylanadi. Shuning uchun oqsilga boy ratsionda niatsin kamdan-kam yetishmaydi.",
            "Yorliq oʻqiganda niatsinning shaklini (nikotin kislotasi yoki nikotinamid) va bir porsiyadagi mg miqdorini qidiring. Agar shakl yozilmagan boʻlsa, ishlab chiqaruvchining yoʻriqnomasini oʻqing yoki farmatsevtdan soʻrang.",
          ],
          ru: [
            "Источники ниацина: курица и индейка, говядина и печень, рыба (тунец, лосось), арахис, грибы, цельнозерновой хлеб и крупы, бобовые, обогащённые зерновые завтраки. По данным NIH ODS, у ниацина из обычной еды верхнего предела нет: UL относится только к добавкам и обогащённым продуктам.",
            "Учитывается и триптофан: примерно 60 мг триптофана превращаются в 1 мг ниацина. Поэтому при рационе, богатом белком, ниацина редко не хватает.",
            "Читая этикетку, ищите форму ниацина (никотиновая кислота или никотинамид) и количество в мг на порцию. Если форма не указана, прочитайте инструкцию производителя или спросите у фармацевта.",
          ],
        },
      },
      {
        heading: { uz: "Katalogdagi mahsulotlarda niatsin miqdori", ru: "Количество ниацина в продуктах каталога" },
        paragraphs: {
          uz: [
            "Yorliqdagi foizlar 16 mg referens qiymatga nisbatan. Swiss Energy Hair, Nail & Skin kapsulasida niatsin (B3) 25 mg (156%), Dr. Frei Multi Vitamins + Biotin da vitamin PP (niatsinamid) 20 mg (125%), Dr. Frei Gold da vitamin PP 18 mg (112%), Dr. Frei Kids da B3 (niatsinamid) 14,5 mg (91%).",
            "Bu miqdorlarning har biri bitta mahsulot uchun kattalar UL (35 mg) dan past. Lekin bir kunda bir nechta mahsulot ichsangiz, niatsin qoʻshiladi: masalan, ikki xil kompleksni birga ichish yigʻindini chegaraga yaqinlashtirishi mumkin. Ichishdan oldin yorliqlardagi niatsinni qoʻshib chiqing.",
            "Bolalar mahsulotini (Dr. Frei Kids, 7 yoshdan) yoshga mos yoʻriqnomaga qarab bering: bolalar chegarasi kattalarnikidan past, shuning uchun kattalar vitaminini bolaga bermang.",
          ],
          ru: [
            "Проценты на этикетке даны относительно референсного значения 16 мг. В капсуле Swiss Energy Hair, Nail & Skin ниацин (B3) 25 мг (156%), в Dr. Frei Multi Vitamins + Biotin витамин PP (ниацинамид) 20 мг (125%), в Dr. Frei Gold витамин PP 18 мг (112%), в Dr. Frei Kids B3 (ниацинамид) 14,5 мг (91%).",
            "Каждое из этих количеств для одного продукта ниже UL для взрослых (35 мг). Но если принимать в день несколько продуктов, ниацин суммируется: например, два разных комплекса вместе могут приблизить сумму к пределу. Перед приёмом сложите ниацин с этикеток.",
            "Детский продукт (Dr. Frei Kids, с 7 лет) давайте по возрастной инструкции: детские пределы ниже взрослых, поэтому витамины для взрослых ребёнку не давайте.",
          ],
        },
      },
      {
        heading: { uz: "Amaliy maslahatlar: niatsinni xavfsiz qabul qilish", ru: "Практические советы: как принимать ниацин безопасно" },
        paragraphs: {
          uz: [
            "Birinchi qadam — barcha ichayotgan mahsulotlardagi niatsinni qoʻshib chiqish: multivitamin, soch-tirnoq kompleksi, energetik ichimlik yoki boyitilgan nonushta donlari yorligʻida ham niatsin boʻlishi mumkin. Yigʻindi 35 mg dan oshmasligi kerak, agar shifokor boshqacha tayinlamagan boʻlsa.",
            "Ikkinchi qadam — shaklni tekshirish: agar yorliqda nikotin kislotasi yozilgan boʻlsa va qabul qilgandan soʻng yuz qizarsa, bu odatda vaqtinchalik boʻladi; takrorlansa, miqdorni kamaytirish yoki shifokorga murojaat qilish haqida oʻylang.",
            "Uchinchi qadam — ovqat bilan ichish: bu bezovtalikni kamaytirishi mumkin, chunki ovqat bilan vitamin sekinroq oʻzlashadi. Gʻalati belgilar paydo boʻlsa — kuchli qizarish, bosh aylanishi, qorin ogʻrigʻi, teri yoki koʻz sarigʻayishi — qoʻshimchani toʻxtating va shifokorga murojaat qiling.",
            "Bolalar, homilador va emizikli ayollar, jigar kasalligi yoki podagrasi borlar uchun oʻz-oʻzidan tanlash tavsiya etilmaydi.",
          ],
          ru: [
            "Первый шаг — сложить ниацин из всех принимаемых продуктов: он может быть и в мультивитаминах, комплексе для волос и ногтей, энергетических напитках и обогащённых завтраках. Сумма не должна превышать 35 мг, если врач не назначил иначе.",
            "Второй шаг — проверить форму: если на этикетке указана никотиновая кислота и после приёма краснеет лицо, это обычно временно; если повторяется, подумайте о снижении количества или обратитесь к врачу.",
            "Третий шаг — принимать с едой: это может уменьшить дискомфорт, так как с пищей витамин усваивается медленнее. При тревожных признаках — сильное покраснение, головокружение, боль в животе, желтизна кожи или глаз — прекратите приём добавки и обратитесь к врачу.",
            "Детям, беременным и кормящим женщинам, а также людям с болезнями печени или подагрой самостоятельный выбор не рекомендуется.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin PP va niatsin bir narsami? Ha, bu bir vitaminning ikki nomi (B3 ham shu); shakli nikotin kislotasi yoki nikotinamid boʻlishi mumkin.",
            "Niatsinning yuqori chegarasi qancha? NIH ODS boʻyicha kattalar uchun qoʻshimcha va boyitilgan mahsulotlardan 35 mg/kun.",
            "Nega qoʻshimchadan keyin yuz qizaradi? Nikotin kislotasi shaklidagi niatsin qon tomirlarini kengaytirishi mumkin; bu «flush» deyiladi. Kuchli yoki tez-tez boʻlsa, shifokorga murojaat qiling.",
            "Kunning qaysi vaqtida ichiladi? Odatda ovqat bilan qulay; aniq vaqt uchun yorliqdagi yoʻriqnomaga qarang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Витамин PP и ниацин — одно и то же? Да, это два названия одного витамина (B3 тоже); форма может быть никотиновой кислотой или никотинамидом.",
            "Каков верхний предел ниацина? По NIH ODS для взрослых 35 мг в день из добавок и обогащённых продуктов.",
            "Почему после добавки краснеет лицо? Ниацин в форме никотиновой кислоты может расширять сосуды; это называют «флаш». Если он сильный или частый, обратитесь к врачу.",
            "В какое время принимать? Обычно удобно с едой; точное время смотрите в инструкции на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-hair-nail-skin-30", "dr-frei-multivitamins-biotin-20", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["b-vitaminlari-nima-uchun-kerak", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar", "soch-va-tirnoq-uchun-biotin"],
  },
  {
    slug: "pantoten-kislota-vitamin-b5-nima-uchun-kerak",
    date: "2026-12-30",
    imageSeed: "bank-seeds-jars",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "vitamins",
    title: {
      uz: "Pantoten kislota (B5): nima uchun kerak, manbalar",
      ru: "Пантотеновая кислота (B5): зачем нужна, где найти",
    },
    excerpt: {
      uz: "Vitamin B5 nima, kuniga qancha kerak, nega nomi «hamma joyda» degan maʼnoni anglatadi, qaysi mahsulotlarda bor va qoʻshimchada 6–15 mg ni qanday tushunish kerak.",
      ru: "Что такое витамин B5, сколько нужно в день, почему его название означает «везде», в каких продуктах он есть и как понимать 6–15 мг в добавках.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: pantoten kislota nima", ru: "Коротко: что такое пантотеновая кислота" },
        paragraphs: {
          uz: [
            "Pantoten kislota, yaʼni vitamin B5 — suvda eriydigan B guruhi vitamini. Nomi yunoncha «pantos» — «hamma joyda» soʻzidan olingan: u deyarli barcha oziq-ovqatda oz-moz uchraydi. Organizm uni koferment A tarkibiga kiritadi, bu modda yogʻ, uglevod va oqsillardan energiya olish jarayonida kerak.",
            "NIH ODS maʼlumotiga koʻra, kattalar uchun yetarli miqdor (AI) — kuniga 5 mg; homiladorlikda 6 mg, emizish davrida 7 mg. Bu RDA emas, AI: yetarli maʼlumot yoʻqligi sababli kuzatilgan oʻrtacha qabul asosida belgilangan. Yuqori chegara (UL) belgilanmagan.",
            "Aralash ratsionda pantoten kislota yetishmovchiligi kam uchraydi: u koʻp mahsulotda bor. Qoʻshimchadagi B5 asosan murakkab vitamin majmuasining bir qismi sifatida uchraydi, shuning uchun uni alohida «kerak» deb emas, majmua tarkibida oʻqish yetarli.",
          ],
          ru: [
            "Пантотеновая кислота, или витамин B5, — водорастворимый витамин группы B. Название происходит от греческого «pantos» — «повсюду»: он в небольших количествах есть почти во всех продуктах. Организм включает его в состав кофермента A, который нужен для получения энергии из жиров, углеводов и белков.",
            "По данным NIH ODS, адекватное потребление (AI) для взрослых — 5 мг в день; при беременности 6 мг, при грудном вскармливании 7 мг. Это не RDA, а AI: оно основано на наблюдаемом среднем потреблении из-за нехватки данных. Верхний предел (UL) не установлен.",
            "При смешанном питании дефицит пантотеновой кислоты встречается редко: она есть во многих продуктах. B5 в добавках в основном входит в состав сложных витаминных комплексов, поэтому достаточно читать его в составе комплекса, а не искать отдельно.",
          ],
        },
      },
      {
        heading: { uz: "Organizmda nima qiladi", ru: "Что делает в организме" },
        paragraphs: {
          uz: [
            "EFSA tasdiqlagan formulalarga koʻra, pantoten kislota quyidagilarga hissa qoʻshadi: energiya almashinuvining normal kechishi, normal aqliy faoliyat, steroid gormonlar, vitamin D va ayrim neyromediatorlarning normal sinteziga va almashinuviga, hamda charchoq va holsizlikning kamayishi.",
            "Boshqacha aytganda, B5 organizmning «umumiy» jarayonlarida ishtirok etadi va bitta aniq organga yoʻnaltirilgan vosita emas. Shu sababli unga «soch uchun», «asab uchun» yoki «energiya uchun» degan aniq vaʼda berib boʻlmaydi.",
            "Agar charchoq, konsentratsiya yoki teri bilan bogʻliq shikoyat uzoq davom etsa, sababi koʻp boʻlishi mumkin: uyqu, ovqatlanish, temir va boshqa moddalar, qalqonsimon bez. Buni shifokor tahlil bilan aniqlaydi, oʻzingiz B5 ichib koʻrish bilan hal boʻlmaydi.",
          ],
          ru: [
            "По формулам EFSA пантотеновая кислота способствует: нормальному энергетическому обмену, нормальной умственной деятельности, нормальному синтезу и обмену стероидных гормонов, витамина D и некоторых нейромедиаторов, а также снижению усталости и утомляемости.",
            "Иными словами, B5 участвует в «общих» процессах организма и не является средством, направленным на один орган. Поэтому нельзя давать ему конкретные обещания вроде «для волос», «для нервов» или «для энергии».",
            "Если усталость, трудности с концентрацией или проблемы с кожей держатся долго, причин может быть много: сон, питание, железо и другие вещества, щитовидная железа. Это определяет врач по обследованию, и просто принять B5 для решения недостаточно.",
          ],
        },
      },
      {
        heading: { uz: "Qaysi mahsulotlarda bor", ru: "В каких продуктах есть" },
        paragraphs: {
          uz: [
            "Boy manbalar: jigar va boshqa subproduktlar, mol va tovuq goʻshti, tuxum sarigʻi, qoʻziqorin (ayniqsa shiitake), avokado, kartoshka va shirin kartoshka, brokkoli, dukkaklilar, butun donli mahsulotlar, qatiq va quyoshgul urugʻi.",
            "Pantoten kislota ovqatni qayta ishlashda yoʻqolishi mumkin: NIH ODS maʼlumotiga koʻra, muzlatish, konservalash va don tozalash vitaminning sezilarli qismini kamaytiradi. Shuning uchun toza, kam qayta ishlangan mahsulotlar yaxshiroq manba.",
            "Sut mahsulotlari, tuxum, goʻsht, sabzavot va don mahsulotlarini kundalik ratsionda aralashtirsangiz, B5 uchun alohida reja tuzish shart emas. Qoʻshimcha ichish haqida oʻylashdan oldin ratsion xilma-xilligini koʻrib chiqing.",
            "Amaliy qoida oddiy: har kuni kamida ikki-uch xil oqsil yoki don manbasini va bir necha xil sabzavotni tanlang. Bir xil mahsulotni kundan kunga takrorlash oʻrniga ratsionni almashtirib turish B5 va boshqa B vitaminlarini yetarli olishning eng ishonchli yoʻli. Pishirishda ham ehtiyot boʻling: uzoq qaynatish va koʻp suv vitaminning bir qismini yoʻqotadi, shuning uchun bugʻda yoki kam suvda tayyorlash yaxshiroq. Qaynatma suvini shoʻrva yoki souslarda ishlatsangiz, suvga oʻtgan vitaminning bir qismini ham qaytarib olasiz.",
          ],
          ru: [
            "Богатые источники: печень и другие субпродукты, говядина и курица, яичный желток, грибы (особенно шиитаке), авокадо, картофель и батат, брокколи, бобовые, цельнозерновые продукты, йогурт и семена подсолнечника.",
            "Пантотеновая кислота может теряться при переработке пищи: по данным NIH ODS, заморозка, консервирование и очистка зерна заметно снижают её содержание. Поэтому лучше свежие, малообработанные продукты.",
            "Если в ежедневном рационе есть молочные продукты, яйца, мясо, овощи и зерновые, отдельный план для B5 не нужен. Прежде чем думать о добавке, оцените разнообразие питания.",
            "Практическое правило простое: ежедневно выбирайте как минимум два-три разных источника белка или зерновых и несколько видов овощей. Чередование продуктов вместо ежедневного повтора одного и того же — самый надёжный способ получать достаточно B5 и других витаминов группы B. Будьте внимательны и при готовке: долгая варка в большом количестве воды уносит часть витамина, поэтому лучше готовить на пару или в небольшом количестве воды. Если использовать отвар для супов или соусов, часть перешедшего в воду витамина можно вернуть в блюдо.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchada B5: 6–15 mg ni qanday tushunish", ru: "B5 в добавках: как понимать 6–15 мг" },
        paragraphs: {
          uz: [
            "Yorliqdagi foiz 6 mg referens qiymatga nisbatan. Swiss Energy Hair, Nail & Skin da pantoten kislota (B5) 15 mg (250%), Dr. Frei Multi Vitamins + Biotin da 10 mg (167%), Dr. Frei Kids da 9 mg (150%), Dr. Frei Gold da 6 mg (100%).",
            "Bu miqdorlar AI (5 mg) dan yuqori, lekin B5 uchun UL belgilanmagan. NIH ODS juda yuqori dozalarda (kuniga grammlab) ich ketishi mumkinligini aytadi; yorliqdagi miqdorlar bundan ancha past. Baribir yorliqdagi yoʻriqnomadan oshmang, va bir necha vitamin mahsulotini birga ichsangiz, B5 miqdorini qoʻshib chiqing.",
            "Bolalar mahsuloti (Dr. Frei Kids, 7 yoshdan) va homiladorlikdagi qoʻshimchalar yoshga va holatga mos tanlanadi; bu holatlarda shifokor yoki farmatsevt bilan kelishing.",
          ],
          ru: [
            "Процент на этикетке дан относительно референсного значения 6 мг. В Swiss Energy Hair, Nail & Skin пантотеновая кислота (B5) 15 мг (250%), в Dr. Frei Multi Vitamins + Biotin 10 мг (167%), в Dr. Frei Kids 9 мг (150%), в Dr. Frei Gold 6 мг (100%).",
            "Эти количества выше AI (5 мг), но для B5 UL не установлен. NIH ODS отмечает, что очень высокие дозы (граммы в день) могут вызвать расстройство стула; количества на этикетках намного ниже. Тем не менее не превышайте указанное в инструкции, а при приёме нескольких витаминных продуктов суммируйте B5.",
            "Детский продукт (Dr. Frei Kids, с 7 лет) и добавки при беременности подбирают по возрасту и состоянию; в этих случаях согласуйте выбор с врачом или фармацевтом.",
          ],
        },
      },
      {
        heading: { uz: "Kundalik ratsionda B5: oddiy misol", ru: "B5 в ежедневном рационе: простой пример" },
        paragraphs: {
          uz: [
            "Aralash kundalik menyu B5 uchun yetarli boʻlishi mumkin: nonushtada tuxum va butun donli non, tushlikda tovuq goʻshti va kartoshka yoki dukkaklilar, kechqurun qatiq va sabzavot. Bunday kun odatda 5 mg AI ga yaqinlashadi yoki undan oshadi, lekin aniq miqdor mahsulotlar va pishirish usuliga bogʻliq.",
            "Qayta ishlangan va zavodda tozalangan mahsulotlarga koʻproq tayansangiz, B5 olish kamayadi: oq un, tozalangan don va konserva mahsulotlarida bu vitamin kam qoladi. Tarkibida butun don, dukkaklilar va yangi sabzavotlar koʻp ratsion bunday xavfni kamaytiradi.",
            "Ratsioningiz juda cheklangan boʻlsa — masalan, uzoq vaqt parhezda yoki kam ovqatlanayotgan boʻlsangiz — yetishmayotgan narsani shifokor bilan koʻrib chiqing. Faqat B5 qoʻshimchasi bilan ratsion muammosini hal qilib boʻlmaydi.",
          ],
          ru: [
            "Смешанное дневное меню может обеспечить B5 в достаточном количестве: на завтрак яйцо и цельнозерновой хлеб, на обед курица и картофель или бобовые, вечером йогурт и овощи. Такой день обычно приближается к AI в 5 мг или превышает его, но точное количество зависит от продуктов и способа приготовления.",
            "Если питание основано на переработанных продуктах, поступление B5 снижается: в белой муке, очищенной крупе и консервах этого витамина остаётся мало. Рацион с цельным зерном, бобовыми и свежими овощами уменьшает такой риск.",
            "Если рацион сильно ограничен — например, вы долго соблюдаете диету или мало едите — обсудите нехватку питания с врачом. Одной добавкой B5 проблему рациона не решить.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha tanlashdan oldin nimalarni tekshirish kerak", ru: "Что проверить перед выбором добавки" },
        paragraphs: {
          uz: [
            "Birinchidan, B5 koʻpincha yolgʻiz emas, majmuada uchraydi: Hair, Nail & Skin, Multi Vitamins + Biotin, Gold va Kids kabi mahsulotlarda boshqa B vitaminlari bilan birga. Shuning uchun yorliqdagi hamma moddalarni oʻqing, faqat «B5» soʻziga qaramang.",
            "Ikkinchidan, kimga moʻljallanganiga eʼtibor bering: Dr. Frei Kids — 7 yoshdan, Dr. Frei Multi Vitamins + Biotin — 14 yoshdan. Yosh chegarasidan past boʻlgan bolaga berilmaydi.",
            "Uchinchidan, tarkibdagi boshqa moddalarni baholang: biotin laboratoriya tahlillariga taʼsir qilishi mumkin, shuning uchun tahlil topshirishdan oldin shifokorga qoʻshimcha ichayotganingizni ayting. Allergiya, homiladorlik yoki doimiy dorilar boʻlsa, tanlovni shifokor bilan kelishing.",
          ],
          ru: [
            "Во-первых, B5 чаще встречается не отдельно, а в комплексе: в Hair, Nail & Skin, Multi Vitamins + Biotin, Gold и Kids вместе с другими витаминами группы B. Поэтому читайте все вещества на этикетке, а не только слово «B5».",
            "Во-вторых, обратите внимание, для кого предназначен продукт: Dr. Frei Kids — с 7 лет, Dr. Frei Multi Vitamins + Biotin — с 14 лет. Ребёнку младше возрастной границы продукт не дают.",
            "В-третьих, оцените другие вещества в составе: биотин может влиять на результаты лабораторных анализов, поэтому перед сдачей анализов сообщите врачу, что принимаете добавку. При аллергии, беременности или постоянном приёме лекарств согласуйте выбор с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Pantoten kislota kuniga qancha kerak? NIH ODS boʻyicha kattalarga AI — 5 mg; homiladorlikda 6 mg, emizishda 7 mg.",
            "Vitamin B5 va pantenol bir narsami? Yoʻq: pantenol (dekspantenol) — pantoten kislotaning tashqi vositalarda ishlatiladigan hosilasi; qoʻshimchadagi B5 bilan adashtirmang.",
            "B5 ni ortiqcha ichish mumkinmi? UL belgilanmagan, juda yuqori dozalarda ich ketishi mumkin; yorliqdagi miqdorga amal qiling.",
            "Qachon ichiladi? Odatda ovqat bilan; aniq vaqt uchun yorliqdagi yoʻriqnomaga qarang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Сколько пантотеновой кислоты нужно в день? По NIH ODS AI для взрослых — 5 мг; при беременности 6 мг, при грудном вскармливании 7 мг.",
            "Витамин B5 и пантенол — одно и то же? Нет: пантенол (декспантенол) — производное пантотеновой кислоты, применяемое в средствах для наружного использования; не путайте его с B5 в добавках.",
            "Можно ли принять B5 слишком много? UL не установлен, очень высокие дозы могут вызвать расстройство стула; придерживайтесь количества на этикетке.",
            "Когда принимать? Обычно с едой; точное время смотрите в инструкции на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-hair-nail-skin-30", "dr-frei-multivitamins-biotin-20", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["b-vitaminlari-nima-uchun-kerak", "soch-va-tirnoq-uchun-biotin", "biotin-qachon-ichiladi-va-qon-tahliliga-taasiri"],
  },
];
