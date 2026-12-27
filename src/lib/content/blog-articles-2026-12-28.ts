import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-28. General guidance only, no promise of effect (blog.test.ts runs the claim
  checks). Sources: EFSA dietary reference values for protein (2012, PRI 0.83 g/kg/day for adults),
  EFSA scientific opinion on the safety of caffeine (2015: 400 mg/day, 200 mg single dose, 200 mg
  in pregnancy), WHO healthy diet fact sheet. Label amounts are the ones in shopflow/mock.ts.
  Topics with no article yet: specialised nutrition drink (Delical), protein, coffee blends.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026m: RawArticle[] = [
  {
    slug: "delical-yuqori-kaloriyali-ichimlik-kimga-va-qanday",
    date: "2026-12-28",
    imageSeed: "bank4-healthy-food",
    category: { uz: "Ovqatlanish", ru: "Питание" },
    categoryKey: "nutrition",
    title: {
      uz: "Delical: yuqori kaloriyali ichimlik kimga va qanday",
      ru: "Delical: высококалорийный напиток — кому и как",
    },
    excerpt: {
      uz: "Delical — ishtaha kam boʻlganda yoki kasallik va operatsiyadan keyin ovqatlanishni toʻldirish uchun moʻljallangan ixtisoslashgan ichimlik. Tarkibi (452 kcal, 29 g oqsil), qanday va qachon ichiladi, kimlar shifokor bilan maslahatlashishi kerak va u oddiy ovqat oʻrnini bosmasligi haqida.",
      ru: "Delical — специализированный напиток для дополнения питания при плохом аппетите, после болезни и операции. Состав (452 ккал, 29 г белка), как и когда его пить, кому нужна консультация врача и почему он не заменяет обычную еду.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: Delical nima", ru: "Коротко: что такое Delical" },
        paragraphs: {
          uz: [
            "Delical — Fransiyada ishlab chiqarilgan yuqori kaloriyali, laktozasiz ichimlik: 200 ml li bitta shishada 452 kcal energiya, 29 g oqsil, 19,6 g yogʻ va taxminan 40 g uglevod bor. U vitamin yoki BAD emas, balki ixtisoslashgan ovqatlanish mahsuloti: moʻljali — oddiy ovqat bilan yetarli energiya va oqsil olish qiyin boʻlgan paytda ratsionni toʻldirish.",
            "Mahsulot yorligʻiga koʻra, u kasallik, operatsiya yoki ishtahasizlik tufayli kerakli kaloriyani ololmayotgan odamlar uchun moʻljallangan. Bu — «dori» emas va kasallik uchun muolaja sifatida ishlatilmaydi: u faqat ovqatlanishni qoʻllab-quvvatlaydi. Agar ishtaha yoʻqligi yoki vazn tushishi bir necha kundan koʻproq davom etayotgan boʻlsa, avval sababini shifokor bilan aniqlash kerak.",
            "Quyida — tarkib, ichish tartibi, kimlar ehtiyot boʻlishi kerakligi, taʼmlar farqi va ishtahani oddiy ovqat bilan qoʻllab-quvvatlashning amaliy yoʻllari. Bu umumiy maʼlumot, shaxsiy tayinlov emas.",
          ],
          ru: [
            "Delical — высококалорийный напиток без лактозы французского производства: в одной бутылке 200 мл — 452 ккал, 29 г белка, 19,6 г жира и около 40 г углеводов. Это не витамин и не БАД, а специализированный продукт питания: он предназначен для дополнения рациона, когда обычной едой трудно получить достаточно энергии и белка.",
            "По данным этикетки, он рассчитан на людей, которые не могут получить нужное количество калорий из-за болезни, операции или плохого аппетита. Это не лекарство, и он не применяется как средство терапии: он лишь поддерживает питание. Если плохой аппетит или потеря веса длятся больше нескольких дней, сначала нужно выяснить причину вместе с врачом.",
            "Ниже — состав, схема приёма, кому нужна осторожность, чем отличаются вкусы и какие практические способы поддержать аппетит обычной едой существуют. Это общая информация, а не индивидуальное назначение.",
          ],
        },
      },
      {
        heading: { uz: "Tarkibi: bir shishada nima bor", ru: "Состав: что в одной бутылке" },
        paragraphs: {
          uz: [
            "Yorliq maʼlumotlari (200 ml shisha): energiya 452 kcal, oqsil 29 g, yogʻ 19,6 g, uglevodlar 39–40 g (taʼmga qarab). Agar hisoblab chiqsak: oqsildan taxminan 116 kcal, yogʻdan 176 kcal, uglevoddan 160 kcal — yaʼni energiyaning katta qismi yogʻ va uglevoddan, ancha qismi oqsildan keladi. Kichik hajmda (bir stakandan kam) koʻp energiya berishi shu bilan bogʻliq.",
            "Taqqoslash uchun: kattalar uchun EFSA oqsil boʻyicha tavsiya etgan meʼyor tana vazniga 0,83 g/kg, yaʼni 70 kg li odamga kuniga taxminan 58 g. Bitta shishadagi 29 g bu meʼyorning taxminan yarmiga yaqin. Lekin kasallik yoki tiklanish davrida ehtiyoj boshqacha boʻlishi mumkin va uni shifokor yoki dietolog aytadi.",
            "Mahsulot laktozasiz: sut shakariga sezgir odamlar uchun qulay, lekin bu «sut oqsiliga allergiya yoʻq» degani emas. Allergiyangiz boʻlsa, tarkibni yorliqdan oʻqing va avval shifokor bilan maslahatlashing. Vitamin va mineral tarkibi qadoqdagi jadvalda — maqolada uni takrorlamaymiz, chunki partiyaga qarab oʻzgarishi mumkin.",
          ],
          ru: [
            "Данные этикетки (бутылка 200 мл): энергия 452 ккал, белок 29 г, жир 19,6 г, углеводы 39–40 г (в зависимости от вкуса). Если пересчитать: из белка около 116 ккал, из жира 176 ккал, из углеводов 160 ккал — то есть основная часть энергии приходится на жиры и углеводы, а значительная доля — на белок. Именно поэтому в небольшом объёме (меньше стакана) так много энергии.",
            "Для сравнения: рекомендованная EFSA норма белка для взрослых — 0,83 г на кг массы тела, то есть около 58 г в сутки для человека весом 70 кг. 29 г в одной бутылке — примерно половина этой нормы. Но при болезни или восстановлении потребность может быть другой, и её определяет врач или диетолог.",
            "Продукт без лактозы: он удобен тем, кто плохо переносит молочный сахар, но это не означает «нет аллергии на молочный белок». При аллергии прочитайте состав на этикетке и сначала посоветуйтесь с врачом. Витаминно-минеральный состав — в таблице на упаковке; здесь мы его не повторяем, так как он может меняться от партии к партии.",
          ],
        },
      },
      {
        heading: { uz: "Qanday va qachon ichiladi", ru: "Как и когда принимать" },
        paragraphs: {
          uz: [
            "Yoʻriqnomaga koʻra: sovutilgan holda iching, kuniga 1–2 shisha ovqatga qoʻshimcha sifatida yoki shifokor tavsiyasiga koʻra. Asosiy ovqatdan taxminan 1,5 soat oldin yoki keyin ichish tavsiya etiladi — shunda ichimlik ishtahani oʻldirib qoʻymaydi va oddiy ovqatga joy qoladi.",
            "Muhim qoida: Delical ovqat oʻrnini bosmaydi, uni toʻldiradi. Agar odam butunlay ichimlikka oʻtib, oddiy ovqatni toʻxtatsa, ratsion xilma-xilligi kamayadi. Maqsad — oddiy ovqatni saqlab qolgan holda yetishmayotgan energiya va oqsilni qoʻshish.",
            "Sekin, kichik qultumlar bilan ichish osonroq: bir shishani 1–2 soat davomida ichish mumkin. Mazasi qiyin boʻlsa, sovuqroq holda yoki muzdek idishda tutib koʻring. Ochilgan shishani yorliqdagi saqlash qoidalariga muvofiq saqlang va muddatni tekshiring.",
          ],
          ru: [
            "Согласно инструкции: употреблять в охлаждённом виде, 1–2 бутылки в день в дополнение к питанию или по рекомендации врача. Рекомендуется пить примерно за 1,5 часа до или после основного приёма пищи — так напиток не отбивает аппетит и остаётся место для обычной еды.",
            "Важное правило: Delical не заменяет еду, а дополняет её. Если человек полностью переходит на напиток и отказывается от обычной пищи, рацион становится однообразным. Цель — сохранить обычное питание и добавить недостающую энергию и белок.",
            "Пить легче медленно, небольшими глотками: одну бутылку можно растянуть на 1–2 часа. Если вкус тяжело даётся, попробуйте пить его более холодным. Открытую бутылку храните по правилам на этикетке и проверяйте срок годности.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar shifokor bilan maslahatlashishi kerak", ru: "Кому нужна консультация врача" },
        paragraphs: {
          uz: [
            "Mahsulotning oʻzi yorligʻida «shifokor tavsiyasiga koʻra» deyilgan, shu bois quyidagi hollarda avval mutaxassisga murojaat qiling: ishtahasizlik yoki vazn tushishi sababi maʼlum boʻlmasa; operatsiyadan keyingi davrda yoki surunkali kasallikda (qandli diabet, buyrak, jigar, oshqozon-ichak kasalliklari) — chunki bu holatlarda oqsil, yogʻ va uglevodga boʻlgan ehtiyoj va cheklovlar alohida boʻladi.",
            "Qandli diabeti bor odamlar uchun uglevod miqdori muhim: bir shishada taxminan 40 g uglevod bor, buni kunlik rejaga kiritish kerak. Buyrak kasalligida oqsil miqdori shifokor tomonidan cheklanishi mumkin. Bu oʻrinda umumiy maslahat bermaymiz — shaxsiy reja shifokorda.",
            "Bolalar: yorliq maʼlumotlariga koʻra, mahsulot 3 yoshdan katta bolalar uchun, ammo faqat shifokor tavsiyasi bilan. 3 yoshgacha boʻlgan bolalar uchun ishlatilmaydi; chaqaloqlar uchun maxsus sut aralashmalari bor (alohida maqolada).",
            "Keksa odamlarda ishtahaning pasayishi tez-tez uchraydi, lekin u «yoshga xos» deb qabul qilinmasligi kerak: sabab dorilar, tish va yutish muammolari, depressiya yoki kasallik boʻlishi mumkin. Buni tekshirish shifokor ishi.",
          ],
          ru: [
            "На самой этикетке сказано «по рекомендации врача», поэтому в следующих случаях сначала обратитесь к специалисту: если причина плохого аппетита или потери веса неизвестна; после операции или при хроническом заболевании (диабет, болезни почек, печени, желудочно-кишечного тракта) — в этих ситуациях потребность в белке, жирах и углеводах и ограничения особые.",
            "Людям с диабетом важно количество углеводов: в одной бутылке около 40 г углеводов, их нужно учесть в дневном плане. При болезнях почек количество белка может ограничиваться врачом. Общих советов здесь мы не даём — индивидуальный план у врача.",
            "Дети: по данным этикетки, продукт предназначен для детей старше 3 лет, но только по рекомендации врача. Детям до 3 лет он не подходит; для младенцев есть специальные молочные смеси (отдельная статья).",
            "У пожилых людей снижение аппетита встречается часто, но его не стоит считать «возрастной нормой»: причиной могут быть лекарства, проблемы с зубами и глотанием, подавленное настроение или болезнь. Это нужно проверить у врача.",
          ],
        },
      },
      {
        heading: { uz: "Vanil, shokolad, abrikos: taʼmlar farqi", ru: "Ваниль, шоколад, абрикос: чем отличаются вкусы" },
        paragraphs: {
          uz: [
            "Katalogda Delical uch taʼmda: vanil, shokolad va abrikos. Yorliq maʼlumotiga koʻra, energiya (452 kcal), oqsil (29 g) va yogʻ (19,6 g) hammasida bir xil; uglevod vanil va abrikosda 40 g, shokoladda 39 g. Yaʼni farq asosan taʼmda.",
            "Taʼm tanlashda ishtaha qanday boʻlishi muhim: koʻpchilik uchun uzoq vaqt bir xil shirin taʼm tez zerikadi, shuning uchun ikki taʼmni almashtirib ichish mumkin. Baʼzilarga sovuq abrikos yengilroq, boshqalarga vanil yoki shokolad yoqadi — bu shaxsiy ehtiyoj, oldindan aytib boʻlmaydi.",
            "Agar kichik hajmda sinab koʻrmoqchi boʻlsangiz, avval bitta shishani olib, qanday oʻtishini kuzating. Ichimlik koʻngil aynishi, qorin ogʻrigʻi yoki boshqa noqulaylik keltirsa, ichishni toʻxtatib, shifokorga murojaat qiling.",
          ],
          ru: [
            "В каталоге Delical представлен в трёх вкусах: ваниль, шоколад и абрикос. По данным этикетки, энергия (452 ккал), белок (29 г) и жир (19,6 г) у всех одинаковы; углеводов в ванили и абрикосе по 40 г, в шоколаде 39 г. То есть отличие в основном во вкусе.",
            "При выборе вкуса многое зависит от аппетита: многим быстро надоедает один и тот же сладкий вкус, поэтому можно чередовать два вкуса. Кому-то легче идёт холодный абрикос, кому-то ваниль или шоколад — это индивидуально, заранее не угадаешь.",
            "Если хотите попробовать, начните с одной бутылки и посмотрите, как организм её переносит. Если появились тошнота, боль в животе или другой дискомфорт, прекратите приём и обратитесь к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Ishtahani oddiy ovqat bilan qoʻllab-quvvatlash", ru: "Как поддержать аппетит обычной едой" },
        paragraphs: {
          uz: [
            "Ichimlikdan tashqari, kam ishtaha vaqtida ovqatlanishni yaxshilaydigan oddiy yoʻllar bor. WHO sogʻlom ovqatlanish tamoyillariga muvofiq, ratsion xilma-xil boʻlishi kerak: sabzavot, meva, dukkaklilar, yongʻoq, butun don va oqsil manbalari. Kam ishtaha vaqtida kam hajmli, lekin energiyaga boy variantlar qulay: yogʻli yogurt, yongʻoq pastasi, boʻtqaga qoʻshilgan yogʻ yoki quruq mevalar.",
            "Kuniga 3 ta katta ovqat oʻrniga 5–6 ta kichik ovqat koʻpincha osonroq. Ovqatni chiroyli tayyorlash, yoqimli hid va oila bilan birga oʻtirish ham ishtahaga taʼsir qiladi. Ovqatdan oldin koʻp suyuqlik ichmaslik ham foydali: u qornini toʻldirib qoʻyadi.",
            "Agar bu choralar yordam bermasa yoki vazn tushishi davom etsa, kechiktirmasdan shifokorga boring. Ixtisoslashgan ichimlik — vaqtinchalik koʻmakchi vosita, sababni aniqlash va ratsionni qayta qurish uning oʻrnini bosmaydi.",
          ],
          ru: [
            "Помимо напитка, есть простые способы улучшить питание при плохом аппетите. По принципам здорового питания ВОЗ рацион должен быть разнообразным: овощи, фрукты, бобовые, орехи, цельные злаки и источники белка. При слабом аппетите удобны небольшие по объёму, но энергетически плотные варианты: жирный йогурт, ореховая паста, масло или сухофрукты в каше.",
            "Вместо трёх больших приёмов пищи часто проще 5–6 небольших. На аппетит влияют и красивая подача, приятный запах, совместная трапеза с семьёй. Полезно не пить много жидкости перед едой: она заполняет желудок.",
            "Если эти меры не помогают или вес продолжает снижаться, не откладывайте визит к врачу. Специализированный напиток — вспомогательное средство на время; он не заменяет выяснения причины и перестройки рациона.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Delical nima uchun moʻljallangan? Kasallik, operatsiya yoki ishtahasizlik tufayli kerakli kaloriyani ololmayotgan odamlar uchun ovqatlanishni toʻldirish maqsadida.",
            "Kuniga nechta shisha ichiladi? Yoʻriqnomaga koʻra kuniga 1–2 shisha ovqatga qoʻshimcha sifatida yoki shifokor tavsiyasiga koʻra; asosiy ovqatdan taxminan 1,5 soat oldin yoki keyin.",
            "Bolalar ichsa boʻladimi? Yorliqda 3 yoshdan katta bolalar uchun deyilgan, lekin shifokor tavsiyasi bilan.",
            "Taʼmlar tarkibi bir xilmi? Energiya, oqsil va yogʻ bir xil; uglevod shokoladda 39 g, vanil va abrikosda 40 g.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Для чего предназначен Delical? Для дополнения питания у людей, которые не могут получить нужное количество калорий из-за болезни, операции или плохого аппетита.",
            "Сколько бутылок в день? По инструкции 1–2 бутылки в день в дополнение к питанию или по рекомендации врача; примерно за 1,5 часа до или после основного приёма пищи.",
            "Можно ли детям? На этикетке указано: для детей старше 3 лет, но по рекомендации врача.",
            "Одинаков ли состав у разных вкусов? Энергия, белок и жир одинаковы; углеводов в шоколаде 39 г, в ванили и абрикосе 40 г.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["delical-vanil-200ml", "delical-shokolad-200ml", "delical-abrikos-200ml"],
    relatedArticleSlugs: ["bolalar-sut-aralashmasini-qanday-tanlash", "60-yoshdan-keyin-qaysi-vitaminlar-kerak"],
  },
  {
    slug: "kuniga-qancha-oqsil-kerak-va-aminokislotalar",
    date: "2026-12-28",
    imageSeed: "bank-protein-foods-b12",
    category: { uz: "Ovqatlanish", ru: "Питание" },
    categoryKey: "nutrition",
    title: {
      uz: "Kuniga qancha oqsil kerak va aminokislotalar nima",
      ru: "Сколько белка нужно в день и что такое аминокислоты",
    },
    excerpt: {
      uz: "Kattalar uchun EFSA meʼyori — tana vazniga 0,83 g/kg oqsil. Maqolada oqsilni hisoblash, aminokislotalar (zarur va almashinadigan), oziq-ovqat manbalari, kollagen peptidlari oqsil hisoblanishi va aminokislotali qoʻshimchani yorliqdan qanday oʻqish tushuntiriladi.",
      ru: "Норма EFSA для взрослых — 0,83 г белка на кг массы тела. В статье: как посчитать белок, что такое аминокислоты (незаменимые и заменимые), источники в еде, как учитывать пептиды коллагена и как читать этикетку аминокислотной добавки.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: kuniga qancha oqsil kerak", ru: "Коротко: сколько белка нужно в сутки" },
        paragraphs: {
          uz: [
            "Sogʻlom kattalar uchun EFSA (2012) tavsiya etgan oqsil meʼyori — tana vazniga kuniga 0,83 g. Amalda: 60 kg li odamga taxminan 50 g, 70 kg ga taxminan 58 g, 80 kg ga taxminan 66 g. WHO va FAO ham xuddi shu tartibdagi xavfsiz isteʼmol darajasini koʻrsatadi. Bu «kamida shuncha kerak» degan oʻrtacha ehtiyoj, sportchilar, keksalar, homilador ayollar va kasallik davridagi odamlar uchun u boshqacha boʻlishi mumkin.",
            "Koʻpchilik odam oddiy xilma-xil ovqat bilan bu miqdorni oladi: goʻsht, baliq, tuxum, sut mahsulotlari, dukkaklilar va yongʻoqlar oqsilning asosiy manbalari. Alohida oqsil kukunlari yoki aminokislotali qoʻshimchalarga ehtiyoj koʻp hollarda yoʻq.",
            "Maqolada oqsil nima, aminokislotalar qanday tasniflanadi, qaysi guruhlar koʻproq eʼtibor berishi kerak va yorliqda nimani oʻqish kerakligi tushuntirilgan. Bu umumiy maʼlumot; ratsionni shaxsiy oʻzgartirish uchun shifokor yoki dietologga murojaat qiling.",
          ],
          ru: [
            "Рекомендованная EFSA (2012) норма белка для здоровых взрослых — 0,83 г на кг массы тела в сутки. На практике: для человека весом 60 кг около 50 г, 70 кг — около 58 г, 80 кг — около 66 г. ВОЗ и ФАО приводят безопасный уровень того же порядка. Это средняя потребность «не меньше этого»; у спортсменов, пожилых, беременных и людей во время болезни она может быть другой.",
            "Большинство людей получает это количество при обычном разнообразном питании: мясо, рыба, яйца, молочные продукты, бобовые и орехи — основные источники белка. Отдельные белковые порошки или аминокислотные добавки в большинстве случаев не нужны.",
            "В статье объясняется, что такое белок, как классифицируют аминокислоты, каким группам стоит быть внимательнее и что читать на этикетке. Это общая информация; для индивидуальной корректировки рациона обратитесь к врачу или диетологу.",
          ],
        },
      },
      {
        heading: { uz: "Oqsil va aminokislotalar: farqi nimada", ru: "Белок и аминокислоты: в чём разница" },
        paragraphs: {
          uz: [
            "Oqsil — aminokislotalardan tuzilgan uzun zanjir. Ovqat bilan kirgan oqsil ichakda aminokislotalarga parchalanadi va organizm ulardan oʻzining oqsillarini quradi: mushak, teri, fermentlar va boshqalar. Shuning uchun «oqsil» va «aminokislota» — bir narsaning ikki darajasi: birinchisi qurilish materialining toʻliq shakli, ikkinchisi — alohida «gʻishtlar».",
            "Aminokislotalar ikki guruhga boʻlinadi. Zarur (almashmaydigan) aminokislotalarni organizm oʻzi hosil qila olmaydi, ularni faqat ovqatdan olish kerak — ularning soni toʻqqizta (masalan, leysin, lizin, triptofan). Almashinadiganlarini organizm oʻzi sintez qila oladi. Bu «almashinadigan — ahamiyatsiz» degani emas: ular ham zarur, faqat ovqatda boʻlishi shart emas.",
            "Oqsil sifati uning tarkibidagi zarur aminokislotalar nisbatiga bogʻliq. Tuxum, sut, goʻsht va baliq oqsili odatda barcha zarur aminokislotalarni yetarli miqdorda beradi. Oʻsimlik manbalarida baʼzilari kamroq boʻlishi mumkin, lekin turli manbalarni birga yeyish (masalan, dukkakli + don) buni toʻldiradi — alohida «moslash» har ovqatda shart emas.",
            
          ],
          ru: [
            "Белок — длинная цепь из аминокислот. Белок из еды в кишечнике расщепляется до аминокислот, и из них организм строит собственные белки: мышечные, кожные, ферменты и другие. Поэтому «белок» и «аминокислоты» — два уровня одного и того же: первое — готовая форма строительного материала, второе — отдельные «кирпичики».",
            "Аминокислоты делят на две группы. Незаменимые организм сам синтезировать не может, их нужно получать только с едой — их девять (например, лейцин, лизин, триптофан). Заменимые организм может синтезировать сам. Это не значит «заменимые — неважные»: они тоже нужны, просто не обязательно должны быть в пище.",
            "Качество белка зависит от соотношения незаменимых аминокислот. Белок яиц, молока, мяса и рыбы обычно даёт все незаменимые аминокислоты в достаточном количестве. В растительных источниках каких-то может быть меньше, но сочетание разных источников (например, бобовые + крупа) это компенсирует — подгонять сочетание в каждом приёме пищи не обязательно.",
          ],
        },
      },
      {
        heading: { uz: "Oqsilni qanday hisoblash va qaysi mahsulotlarda koʻp", ru: "Как посчитать белок и где его много" },
        paragraphs: {
          uz: [
            "Oddiy hisob: tana vazningizni 0,83 ga koʻpaytiring. Masalan, 65 kg × 0,83 ≈ 54 g. Bu — kunlik jami, hamma ovqatdan. Uni 3 asosiy ovqat va gazaklarga teng taqsimlash ham, birdaniga olish ham mumkin: eng muhimi — kun davomida yetarli boʻlsin.",
            "Oqsilga boy mahsulotlar: goʻsht va parranda, baliq, tuxum, sut, qatiq, suzma va pishloq, dukkaklilar (moshxoʻrda, nohot, loviya, yasmiq), yongʻoq va urugʻlar. Oʻzbekiston ratsionida qatiq, suzma, tuxum, mosh, nohot va goʻsht kundalik manbalar. Aniq gramm miqdori mahsulot va tayyorlanishga qarab farq qiladi, shuning uchun yorliqdagi «100 g da» ustuniga qarang.",
            "Amaliy yoʻl: har ovqatda bitta oqsil manbasi qoʻshing — nonushtada tuxum yoki suzma, tushlikda goʻsht, baliq yoki dukkakli, kechqurun qatiq yoki yongʻoq. Ovqat kundaligini 3–5 kun yuritib, taxminiy jamini koʻrish koʻpincha yetarli.",
            "Yorliqdagi «oqsil» qatoriga eʼtibor bering: u mahsulotning 100 g yoki bir porsiyasidagi gramm miqdorini koʻrsatadi. Misol: kuniga 54 g kerak boʻlsa va nonushta, tushlik, kechki ovqatda 15–20 g dan oqsil olinsa, jami maqsadga yaqin boʻladi. Bu taxminiy hisob, aniq tibbiy tavsiya emas.",
          ],
          ru: [
            "Простой расчёт: умножьте массу тела на 0,83. Например, 65 кг × 0,83 ≈ 54 г. Это итог за сутки из всей еды. Его можно распределить на три основных приёма и перекусы или получить как угодно — главное, чтобы за день набралось достаточно.",
            "Продукты, богатые белком: мясо и птица, рыба, яйца, молоко, кефир, творог и сыр, бобовые (маш, нут, фасоль, чечевица), орехи и семена. В нашем рационе повседневные источники — кефир и катык, творог, яйца, маш, нут и мясо. Точное количество граммов зависит от продукта и способа приготовления, поэтому смотрите колонку «в 100 г» на этикетке.",
            "Практичный путь: добавлять по одному источнику белка в каждый приём пищи — на завтрак яйцо или творог, на обед мясо, рыбу или бобовые, вечером кефир или орехи. Часто достаточно 3–5 дней вести дневник питания, чтобы увидеть примерный итог.",
            "Смотрите на строку «белок» на этикетке: она показывает граммы в 100 г продукта или в одной порции. Пример: если в сутки нужно 54 г, а на завтрак, обед и ужин приходится по 15–20 г белка, итог будет близок к цели. Это примерный расчёт, а не точная медицинская рекомендация.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar oqsilga koʻproq eʼtibor berishi kerak", ru: "Кому стоит уделять белку больше внимания" },
        paragraphs: {
          uz: [
            "Koʻproq eʼtibor talab etadigan guruhlar: keksa odamlar (ishtaha pasayishi va mushak massasini saqlash masalasi), homilador va emizikli ayollar (ehtiyoj oshadi), muntazam kuchli mashq qiladiganlar, vegetarian va vegan ratsiondagilar, hamda kasallik yoki operatsiyadan keyin tiklanayotganlar. Ularning aniq ehtiyoji individual, uni shifokor yoki dietolog belgilaydi.",
            "Kasallik yoki kam ishtaha tufayli oddiy ovqat yetmaganda ixtisoslashgan yuqori kaloriyali ichimliklar ishlatiladi: masalan, katalogdagi Delical shishasida 29 g oqsil bor (batafsil — alohida maqolada). Bu faqat shifokor tavsiyasi bilan qoʻllanadigan holat.",
            "Buyrak kasalligi bor odamlar oqsilni oʻzboshimchalik bilan koʻpaytirmasligi kerak: ularda oqsil miqdori shifokor tomonidan cheklanishi mumkin. Yuqori oqsilli parhezni boshlashdan oldin shifokor bilan maslahatlashing.",
          ],
          ru: [
            "Группы, которым нужно уделять больше внимания: пожилые люди (снижение аппетита и сохранение мышечной массы), беременные и кормящие (потребность растёт), те, кто регулярно тренируется с большой нагрузкой, люди на вегетарианском и веганском рационе, а также те, кто приходит в себя после болезни или операции. Их точная потребность индивидуальна, её определяет врач или диетолог.",
            "Когда обычной еды недостаточно из-за болезни или плохого аппетита, применяют специализированные высококалорийные напитки: например, в бутылке Delical из каталога 29 г белка (подробнее — в отдельной статье). Это применяется только по рекомендации врача.",
            "Людям с заболеванием почек не стоит самостоятельно увеличивать количество белка: у них его количество может ограничиваться врачом. Перед началом высокобелковой диеты посоветуйтесь с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Kollagen peptidlari va aminokislotali qoʻshimchalar", ru: "Пептиды коллагена и аминокислотные добавки" },
        paragraphs: {
          uz: [
            "Gidrolizlangan kollagen — kollagen oqsilining mayda peptidlarga boʻlingan shakli. Swiss Energy Nature Collagen yorligʻiga koʻra, bir porsiyada (10 g) gidrolizlangan kollagen peptidlari bor; mahsulot shakarsiz, laktoza va glyutensiz, neytral taʼmli. Tarkibiga koʻra u oqsil hisoblanadi, lekin kollagenda ayrim zarur aminokislotalar kam boʻlgani sababli u odatda toʻliq oqsil manbasi sifatida qaralmaydi — shuning uchun u kunlik oqsil meʼyorini yopish uchun asosiy manba emas.",
            "Aminokislotali qoʻshimchalar haqida: katalogdagi Aminomorin Forte — aminokislotalar va vitaminlar kompleksi, 30 kapsula, qadoqda «retseptsiz» deb koʻrsatilgan. Aniq tarkib va doza qadoq ichidagi yoʻriqnomada; biz mahsulotga oʻzimizdan taʼsir vaʼda qilmaymiz. Homilador va emizikli ayollar, bolalar hamda boshqa vitamin yoki dori ichayotganlar avval shifokor bilan maslahatlashsin.",
            "Umumiy qoida: qoʻshimcha oqsilli ovqatning oʻrnini bosmaydi. Ratsion xilma-xil boʻlsa, ehtiyoj odatda ovqatdan qoplanadi; qoʻshimcha esa ratsionda aniq boʻshliq boʻlganda va mutaxassis bilan kelishilgan holda mantiqli.",
          ],
          ru: [
            "Гидролизованный коллаген — форма белка коллагена, расщеплённая на мелкие пептиды. По этикетке Swiss Energy Nature Collagen в одной порции (10 г) — гидролизованные пептиды коллагена; продукт без сахара, лактозы и глютена, с нейтральным вкусом. По составу это белок, но в коллагене мало некоторых незаменимых аминокислот, поэтому его обычно не считают полноценным источником белка — он не основной способ закрыть суточную норму.",
            "Об аминокислотных добавках: Аминоморин Форте из каталога — аминокислотный комплекс с витаминами, 30 капсул, на упаковке указано «без рецепта». Точный состав и дозировка — в инструкции внутри упаковки; мы не обещаем от себя никакого действия. Беременным и кормящим, детям и тем, кто принимает другие витамины или лекарства, сначала нужна консультация врача.",
            "Общее правило: добавка не заменяет белковую еду. При разнообразном рационе потребность обычно покрывается едой; добавка имеет смысл при явном пробеле в рационе и по согласованию со специалистом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Kuniga qancha oqsil kerak? EFSA boʻyicha sogʻlom kattalar uchun tana vazniga 0,83 g/kg, yaʼni 70 kg ga taxminan 58 g.",
            "Zarur aminokislotalar nechta? Toʻqqizta; ularni organizm oʻzi hosil qila olmaydi, shuning uchun ovqatdan olinadi.",
            "Oqsil kukuni shartmi? Yoʻq, koʻpchilik odam ehtiyojini oddiy ovqat bilan qoplaydi; kukun yoki ichimlik faqat aniq sabab va mutaxassis maslahati bilan.",
            "Kollagen oqsil hisoblanadimi? Tarkibiga koʻra ha, lekin odatda toʻliq oqsil manbasi emas, chunki ayrim zarur aminokislotalar kam.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Сколько белка нужно в день? По EFSA для здоровых взрослых 0,83 г на кг массы тела, то есть около 58 г при весе 70 кг.",
            "Сколько незаменимых аминокислот? Девять; организм не синтезирует их сам, поэтому их получают из еды.",
            "Обязателен ли протеиновый порошок? Нет, большинство людей покрывает потребность обычной едой; порошок или напиток — только при ясной причине и по совету специалиста.",
            "Считается ли коллаген белком? По составу да, но обычно не как полноценный источник белка, так как в нём мало некоторых незаменимых аминокислот.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-nature-collagen", "aminomorin-forte-30", "delical-vanil-200ml"],
    relatedArticleSlugs: ["kollagen-qanday-ichiladi", "sportchilar-uchun-vitaminlar-va-minerallar-nimani-tanlash", "vegetarianlar-uchun-vitaminlar-b12-temir-sink"],
  },
  {
    slug: "arabika-va-robusta-qahva-farqi-qanday-tanlash",
    date: "2026-12-28",
    imageSeed: "bank-coffee",
    category: { uz: "Ovqatlanish", ru: "Питание" },
    categoryKey: "nutrition",
    title: {
      uz: "Arabika va robusta: qahva farqi va qanday tanlash",
      ru: "Арабика и робуста: чем отличаются и как выбрать кофе",
    },
    excerpt: {
      uz: "Arabika va robusta — qahvaning ikki asosiy turi. Maqolada ularning taʼm va kofein farqi, aralashma foizi yorliqda nimani anglatishi, Edel, Crema va Mokka aralashmalari farqi, damlash va EFSA boʻyicha kofein chegaralari tushuntiriladi.",
      ru: "Арабика и робуста — два основных вида кофе. В статье: различия во вкусе и кофеине, что означает процент смеси на упаковке, чем отличаются Edel, Crema и Mokka, как заваривать и какие пределы кофеина называет EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: arabika va robusta farqi", ru: "Коротко: чем отличаются арабика и робуста" },
        paragraphs: {
          uz: [
            "Arabika va robusta — qahva daraxtining ikki asosiy turi. Umuman olganda, arabika yumshoqroq, aromatli va nozik taʼmli hisoblanadi; robusta esa kuchliroq, achchiqroq taʼmli va odatda kofeini koʻproq boʻladi. Kofein miqdori har bir navga, qovurishga va damlash usuliga bogʻliq, shuning uchun aniq raqamlarni yorliqdan emas, ichimlikning oʻzidan baholash kerak.",
            "Qadoqdagi foiz (masalan, «90% arabika + 10% robusta») aralashma tarkibini koʻrsatadi: foiz qancha katta boʻlsa, taʼmda shu tur shuncha koʻproq sezilishi kutiladi. 100% arabika — yumshoq va aromatli yoʻnalish, robusta qoʻshilgan aralashma — kuchliroq va zichroq taʼm.",
            "Maqolada katalogdagi Swiss Energy Coffee mahsulotlari (Edel, Crema, Mokka) farqi, damlash va kofein boʻyicha EFSA chegaralari bayon etilgan. Taʼm — shaxsiy tanlov; salomatlik savollari uchun shifokorga murojaat qiling.",
          ],
          ru: [
            "Арабика и робуста — два основных вида кофейного дерева. В целом арабику считают более мягкой, ароматной и тонкой по вкусу; робуста крепче, горче и обычно содержит больше кофеина. Количество кофеина зависит от сорта, обжарки и способа заваривания, поэтому точные цифры лучше оценивать не по упаковке, а по самому напитку.",
            "Процент на упаковке (например, «90% арабика + 10% робуста») показывает состав смеси: чем больше доля, тем сильнее этот вид ощущается во вкусе. 100% арабика — мягкое, ароматное направление, смесь с робустой — более крепкий и плотный вкус.",
            "В статье — различия между продуктами Swiss Energy Coffee из каталога (Edel, Crema, Mokka), заваривание и пределы кофеина по EFSA. Вкус — дело личного выбора; по вопросам здоровья обратитесь к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Taʼm farqi: nimani kutish kerak", ru: "Разница во вкусе: чего ожидать" },
        paragraphs: {
          uz: [
            "Arabika odatda mevali, gulli va yumshoq kislotali notalar bilan tasvirlanadi, achchiqligi kam. Robusta — yongʻoq va shokolad, baʼzan yer hidiga yaqin, ancha achchiq va «tanali» taʼm beradi; shuningdek, koʻpikli qatlam (krema) hosil boʻlishini kuchaytiradi, shu bois u espresso aralashmalarida uchraydi.",
            "Hech bir tur «yaxshi» yoki «yomon» emas: ular boshqa-boshqa maqsadga mos. Sutli ichimlik (kapuchino, latte) uchun kuchliroq aralashma sut orasida yoʻqolib ketmaydi; qora qahvada esa yumshoq arabika nozik tomonlarini koʻproq namoyon qiladi. Taʼm didga bogʻliq, shu sababli eng yaxshi usul — ikki xil aralashmani oʻzingiz sinab koʻrish.",
            
            "Qovurish darajasi va qahvaning yangiligi ham navdan kam taʼsir qilmaydi: yangi qovurilgan va maydalangan qahva aromatini tez yoʻqotadi, shuning uchun uni zich yopiladigan idishda, quruq va qorongʻi joyda saqlang.",
            "Yorliqni oʻqiganda uchta narsaga eʼtibor bering: aralashma tarkibi (foizlar), qadoq hajmi va shakli (donli yoki maydalangan) hamda ishlab chiqarilgan joy. «Kuchli» yoki «yumshoq» kabi taʼriflar subyektiv, foiz esa aniq maʼlumot. Kofeinsiz yoki maxsus qovurilgan variantlar boshqa toifa va bu maqolada koʻrib chiqilmaydi. Yangi mahsulotni birinchi marta kichik qadoqda sinash — ortiqcha xarajatdan saqlaydi.",
          ],
          ru: [
            "Арабику обычно описывают фруктовыми, цветочными нотами и мягкой кислинкой, горечи в ней меньше. Робуста даёт ореховые и шоколадные, иногда землистые ноты, заметную горечь и «плотное» тело; кроме того, она усиливает образование пенки (крема), поэтому встречается в эспрессо-смесях.",
            "Ни один вид не «хороший» или «плохой»: они подходят для разных целей. Для напитков с молоком (капучино, латте) более крепкая смесь не теряется в молоке; в чёрном кофе мягкая арабика лучше раскрывает тонкие оттенки. Вкус — дело личных предпочтений, поэтому лучший способ — попробовать две смеси самостоятельно.",
            
            "Степень обжарки и свежесть кофе влияют не меньше, чем вид: свежеобжаренный и молотый кофе быстро теряет аромат, поэтому храните его в плотно закрытой таре в сухом тёмном месте.",
            "На этикетке обращайте внимание на три вещи: состав смеси (проценты), объём и форму (зёрна или молотый), а также место производства. Слова «крепкий» или «мягкий» субъективны, а процент — точная информация. Кофе без кофеина и особые виды обжарки — отдельная категория, в этой статье она не рассматривается. Первую пробу лучше делать на небольшой упаковке.",
          ],
        },
      },
      {
        heading: { uz: "Edel, Crema va Mokka: aralashmalar farqi", ru: "Edel, Crema и Mokka: чем отличаются смеси" },
        paragraphs: {
          uz: [
            "Katalogdagi Swiss Energy Coffee mahsulotlari tarkib boʻyicha uchta yoʻnalishda. Edel — 100% arabika (250 g va 500 g qadoqda). Crema — 90% arabika + 10% robusta (250 g va 500 g). Mokka — 80% arabika + 20% robusta (500 g); qopdagi yozuvga koʻra, u TURM tomonidan, St. Gallen, Shveytsariya, 1761-yildan. Shunday qilib, robusta ulushi Edel → Crema → Mokka tartibida oshadi: 0%, 10%, 20%.",
            "Mahsulot taʼriflariga koʻra, Crema «kuchli va kremal aroma»ga ega, Edel esa yangi qovurilgan va boy aromatli. Qadoq shakli (donli yoki maydalangan) mahsulot kartochkasida va qopdagi yozuvda koʻrsatilgan — buyurtma berishdan oldin uni tekshiring, chunki donli qahva uchun tegirmon kerak boʻladi.",
            "Qaysi birini tanlash: yumshoq, aromatli qora qahva yoqsa — Edel; sut bilan ichiladigan yoki kuchliroq taʼmni istasangiz — Crema yoki Mokka. Birinchi marta sinash uchun 250 g qadoq qulay; 500 g — kundalik isteʼmolchi uchun tejamkor, chunki mahsulotlar faqat hajmi bilan farq qiladi.",
          ],
          ru: [
            "Продукты Swiss Energy Coffee из каталога по составу делятся на три направления. Edel — 100% арабика (упаковки 250 г и 500 г). Crema — 90% арабика + 10% робуста (250 г и 500 г). Mokka — 80% арабика + 20% робуста (500 г); по надписи на пакете, от TURM, St. Gallen, Switzerland, с 1761 года. Таким образом, доля робусты растёт в порядке Edel → Crema → Mokka: 0%, 10%, 20%.",
            "По описаниям продуктов, у Crema «крепкий и кремовый аромат», а Edel — свежеобжаренный, с богатым ароматом. Форма (зёрна или молотый) указана в карточке товара и на пакете — проверьте её перед заказом, так как для зёрен нужна кофемолка.",
            "Как выбрать: если нравится мягкий ароматный чёрный кофе — Edel; если вы пьёте кофе с молоком или хотите более крепкий вкус — Crema или Mokka. Для первой пробы удобна упаковка 250 г; 500 г экономичнее для ежедневного употребления, ведь продукты отличаются только объёмом.",
          ],
        },
      },
      {
        heading: { uz: "Qanday damlanadi", ru: "Как заваривать" },
        paragraphs: {
          uz: [
            "Mahsulot yoʻriqnomasi oddiy: 1 choy qoshiq qahvani 200 ml qaynoq suvda damlab iching, miqdorni taʼmingizga qarab sozlang. Suv harorati juda yuqori boʻlsa, taʼm achchiqlashishi mumkin: ichimlikni qaynab turgan suvga emas, bir oz sovigan suvga damlash yumshoqroq natija beradi.",
            "Damlash vaqti ham taʼmga taʼsir qiladi: juda uzoq turgan qahva achchiq boʻladi. Toza suv, toza idish va oʻlchangan miqdor — barqaror taʼm sirlari. Maydalash darajasi uslubga mos boʻlishi kerak: fincon va qaynatma uchun mayda, filtr uchun oʻrtacha.",
            "Qahva yangiligini saqlash uchun paketni ishlatgandan keyin mahkam yoping, namlik va issiqdan uzoqroq tuting. Muzlatgichda saqlash namlik va hid tushishi sababli har doim qulay emas.",
            "Kundalik odat sifatida bitta oʻlchov qoshigʻidan foydalanish va har safar bir xil miqdorda suv olish tavsiya etiladi: shunda taʼm barqaror boʻladi va kofein miqdorini nazorat qilish osonlashadi. Shakar yoki sut qoʻshsangiz, jami energiya ham oshishini unutmang.",
          ],
          ru: [
            "Инструкция продукта проста: заварите 1 чайную ложку кофе в 200 мл горячей воды, количество регулируйте по вкусу. Если вода слишком горячая, вкус может стать горьким: заваривание не в кипящей, а в немного остывшей воде даёт более мягкий результат.",
            "Время заваривания тоже влияет на вкус: слишком долго стоявший кофе горчит. Чистая вода, чистая посуда и отмеренное количество — секреты стабильного вкуса. Помол должен соответствовать способу: мелкий для турки, средний для фильтра.",
            "Чтобы сохранить свежесть, плотно закрывайте пакет после использования и держите его вдали от влаги и тепла. Хранение в холодильнике не всегда удобно из-за влаги и посторонних запахов.",
            "Как привычку удобно использовать одну мерную ложку и каждый раз брать одинаковое количество воды: так вкус получается стабильным, а кофеин легче контролировать. Если добавляете сахар или молоко, помните, что общая энергетическая ценность напитка растёт.",
          ],
        },
      },
      {
        heading: { uz: "Kofein: EFSA chegaralari va kimlar ehtiyot boʻlishi kerak", ru: "Кофеин: пределы EFSA и кому быть осторожнее" },
        paragraphs: {
          uz: [
            "EFSA (2015) kofein xavfsizligi boʻyicha xulosasiga koʻra, sogʻlom kattalar uchun kuniga 400 mg gacha kofein (barcha manbalardan: qahva, choy, energetik ichimliklar, shokolad) xavfsiz hisoblanadi, bir martalik doza esa 200 mg dan oshmasligi kerak. Homilador ayollar uchun kunlik chegara 200 mg. Yotishdan kamida 6 soat oldin 200 mg gacha boʻlgan doza ham uyquga taʼsir qilishi mumkin.",
            "Bu chegaralar qahva turiga emas, jami kofeinga tegishli. Robusta ulushi koʻproq aralashmada bir finjon koʻproq kofein tutishi mumkin, shuning uchun kuchli aralashma tanlaganda finjonlar sonini kuzating. Kuniga qancha qahva ichish haqida batafsil — «Kuniga qancha qahva ichsa boʻladi» maqolasida.",
            "Quyidagi holatlarda shifokor bilan maslahatlashing: homiladorlik va emizish, yurak urishi tezlashishi yoki qon bosimi bilan bogʻliq muammolar, uyqusizlik, xavotir. Bolalar va oʻsmirlar uchun kofeinli ichimliklar tavsiya etilmaydi — chegaralarni shifokor belgilaydi.",
          ],
          ru: [
            "По заключению EFSA (2015) о безопасности кофеина, для здоровых взрослых безопасно до 400 мг кофеина в сутки из всех источников (кофе, чай, энергетические напитки, шоколад), а разовая доза не должна превышать 200 мг. Для беременных суточный предел — 200 мг. Доза до 200 мг, принятая менее чем за 6 часов до сна, тоже может влиять на сон.",
            "Эти пределы относятся не к виду кофе, а к суммарному кофеину. В смеси с большей долей робусты чашка может содержать больше кофеина, поэтому при выборе крепкой смеси следите за числом чашек. Подробнее о том, сколько кофе можно пить в день, — в статье «Сколько кофе можно пить в день: норма кофеина».",
            
            "В следующих случаях посоветуйтесь с врачом: беременность и лактация, учащённое сердцебиение или проблемы с давлением, бессонница, тревожность. Детям и подросткам кофеинсодержащие напитки не рекомендуются — пределы определяет врач.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Arabika va robusta farqi nima? Arabika yumshoqroq va aromatli, robusta kuchliroq va achchiqroq, odatda kofeini koʻproq.",
            "Edel va Crema farqi nima? Edel — 100% arabika, Crema — 90% arabika + 10% robusta, yaʼni kuchliroq taʼmli.",
            "Mokka tarkibi qanday? 80% arabika va 20% robusta, 500 g qadoqda.",
            "Kuniga kofein chegarasi qancha? EFSA: sogʻlom kattalar uchun 400 mg gacha, bir martalik 200 mg gacha; homiladorlikda 200 mg.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Чем отличаются арабика и робуста? Арабика мягче и ароматнее, робуста крепче и горче, обычно с большим содержанием кофеина.",
            "Чем отличаются Edel и Crema? Edel — 100% арабика, Crema — 90% арабика + 10% робуста, то есть более крепкий вкус.",
            "Каков состав Mokka? 80% арабика и 20% робуста, упаковка 500 г.",
            "Каков суточный предел кофеина? По EFSA: для здоровых взрослых до 400 мг, разово до 200 мг; при беременности 200 мг.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-coffee-edel-250g", "swiss-energy-coffee-crema-250g", "swiss-energy-coffee-mokka-500g"],
    relatedArticleSlugs: ["kuniga-qancha-qahva-ichsa-boladi"],
  },
];
