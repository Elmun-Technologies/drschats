import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-01. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (magnesium, calcium),
  NIH NCCIH melatonin overview, EFSA authorised health claims and tolerable upper intake levels.
  Demand: docs/KEYWORDS-2026-11-19.md (magniy, kalsiy, melatonin). Photos: Adobe Stock bank, docs/IMAGE-BANK.md.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначений врача.";

export const articlesDec2026a: RawArticle[] = [
  {
    slug: "magniy-qaysi-mahsulotlarda-kop",
    date: "2026-12-01",
    imageSeed: "bank5-magnesium-food",
    category: { uz: "Mineral moddalar", ru: "Минералы" },
    categoryKey: "nutrition",
    title: {
      uz: "Magniy qaysi mahsulotlarda koʻp: roʻyxat va meʼyor",
      ru: "В каких продуктах много магния: список и норма",
    },
    excerpt: {
      uz: "Magniyga boy ovqatlar: qovoq urugʻi, bodom, ismaloq, loviya, yormalar. Kunlik meʼyor yosh va jinsga qarab, qoʻshimchaning yuqori chegarasi va yorliqda nimaga qarash kerak: NIH va EFSA maʼlumotlari.",
      ru: "Продукты, богатые магнием: семена тыквы, миндаль, шпинат, фасоль, крупы. Суточная норма по возрасту и полу, верхняя граница для добавок и что смотреть на этикетке: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: magniy eng koʻp qayerda", ru: "Коротко: где больше всего магния" },
        paragraphs: {
          uz: [
            "Magniy eng koʻp urugʻ va yongʻoqlarda (qovoq urugʻi, chia, bodom, kajutu), dukkaklilarda (loviya, nuxat, soya), toʻliq donli mahsulotlarda, toʻq yashil bargli sabzavotlarda (ismaloq) va avokadoda bor. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) erkaklarda 400–420 mg, ayollarda 310–320 mg.",
            "Koʻpchilik odam magniyni kundalik ovqatdan oladi, lekin rafinadlangan non, oq guruch, shirinliklar va qayta ishlangan mahsulotlarga tayanadigan ratsionda uning miqdori past boʻlishi mumkin. Shu sababli birinchi qadam qoʻshimcha emas, balki ratsionni tekshirish: haftada necha marta urugʻ, dukkakli va toʻliq donli mahsulot yeysiz?",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, meʼyorlar, yuqori chegara va qoʻshimchani qachon oʻylab koʻrish mumkinligi tushuntirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; aniq miqdor mahsulot turiga, yetishtirish joyiga va tayyorlash usuliga qarab farq qiladi.",
          ],
          ru: [
            "Больше всего магния в семенах и орехах (семена тыквы, чиа, миндаль, кешью), бобовых (фасоль, нут, соя), цельнозерновых продуктах, тёмных листовых овощах (шпинат) и авокадо. По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма (RDA) для взрослых — 400–420 мг у мужчин и 310–320 мг у женщин.",
            "Большинство людей получает магний из обычной еды, но в рационе, где преобладают рафинированный хлеб, белый рис, сладости и переработанные продукты, его может быть мало. Поэтому первый шаг — не добавка, а проверка рациона: сколько раз в неделю вы едите семена, бобовые и цельнозерновые продукты?",
            "Ниже — примерные количества по продуктам, нормы, верхняя граница и случаи, когда можно рассмотреть добавку. Цифры взяты из таблиц NIH ODS и округлены; точное содержание зависит от вида продукта, места выращивания и способа приготовления.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: yosh va jinsga qarab", ru: "Суточная норма: по возрасту и полу" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha magniyning RDA qiymatlari: 19–30 yoshdagi erkaklar uchun 400 mg, 31 yoshdan keyin 420 mg; 19–30 yoshdagi ayollar uchun 310 mg, 31 yoshdan keyin 320 mg. Homiladorlikda meʼyor 350–360 mg, emizish davrida 310–320 mg. Bolalar uchun: 4–8 yoshda 130 mg, 9–13 yoshda 240 mg.",
            "EFSA magniy boʻyicha quyidagi umumiy tasdiqlangan bayonotlarni tan oladi: magniy normal mushak faoliyatiga, asab tizimining normal ishlashiga, normal energiya almashinuviga, elektrolitlar balansiga, suyaklarning normal holatiga va charchoq hissini kamaytirishga hissa qoʻshadi. Bu bayonotlar magniy yetarli boʻlgan sogʻlom odamning normal faoliyatiga tegishli; ular kasallik haqida emas va biror natijani kafolatlamaydi.",
            "Meʼyor bir kunlik ideal koʻrsatkich emas, balki oʻrtacha: bir kuni kam, boshqa kuni koʻp boʻlishi muammo emas. Muhimi — haftalar davomida ratsionning umumiy manzarasi. Siz uchun aniq raqamni shifokor yoki dietolog sizning yoshingiz, ovqatlanishingiz va sogʻligʻingizga qarab aytadi.",
          ],
          ru: [
            "Значения RDA по магнию по данным NIH ODS: для мужчин 19–30 лет — 400 мг, после 31 года — 420 мг; для женщин 19–30 лет — 310 мг, после 31 года — 320 мг. При беременности норма 350–360 мг, при кормлении грудью 310–320 мг. Для детей: 4–8 лет — 130 мг, 9–13 лет — 240 мг.",
            "EFSA признаёт для магния следующие общие формулировки: магний способствует нормальной работе мышц, нормальному функционированию нервной системы, нормальному энергетическому обмену, электролитному балансу, нормальному состоянию костей и снижению ощущения усталости. Эти формулировки относятся к нормальным функциям организма здорового человека при достаточном поступлении и не относятся к болезням и не гарантируют результата.",
            "Норма — не идеальный показатель на каждый день, а среднее значение: день с меньшим количеством и день с большим — не проблема. Важна общая картина рациона за недели. Точную цифру для вас назовёт врач или диетолог с учётом возраста, питания и состояния здоровья.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, 28 g (bir hovuch) qovoq urugʻida taxminan 150 mg magniy bor — bu bir kunlik meʼyorning uchdan biridan koʻprogʻi. 28 g chia urugʻida taxminan 110 mg, 28 g bodomda taxminan 80 mg, 28 g kajutuda taxminan 75 mg.",
            "Pishirilgan ismaloqning yarim piyolasida taxminan 78 mg, pishirilgan qora loviyaning yarim piyolasida taxminan 60 mg, edamame (soya) yarim piyolasida taxminan 50 mg bor. Yongʻoq pastasining ikki osh qoshigʻida taxminan 49 mg, avokadoning bir piyolasida (kubiklarga kesilgan) taxminan 44 mg, bitta oʻrtacha bananda taxminan 32 mg.",
            "Toʻliq donli mahsulotlar ham yordam beradi: toʻliq don nonining ikki boʻlagida taxminan 46 mg, pishirilgan jigarrang guruchning yarim piyolasida taxminan 42 mg, past yogʻli oddiy yogurtning bir stakanida taxminan 42 mg. Oq non va oq guruchda esa donning magniyga boy qismi (kepak va murtak) olib tashlanganligi uchun miqdor sezilarli kam.",
            "Bu raqamlar taxminiy va «bir portsiyaga» tegishli. Amaliy xulosa: kuniga bir hovuch urugʻ yoki yongʻoq, bir porsiya dukkakli yoki yashil bargli sabzavot va bir-ikki boʻlak toʻliq donli non qoʻshsangiz, ratsionning magniy miqdori sezilarli oshishi mumkin. Oʻzbek oshxonasida mosh, noʻxat va loviyali taomlar, yongʻoq va quritilgan mevalar shunday manbalar boʻla oladi.",
          ],
          ru: [
            "По таблице NIH ODS, в 28 г (горсти) семян тыквы около 150 мг магния — это больше трети суточной нормы. В 28 г семян чиа около 110 мг, в 28 г миндаля около 80 мг, в 28 г кешью около 75 мг.",
            "В половине стакана варёного шпината около 78 мг, в половине стакана варёной чёрной фасоли около 60 мг, в половине стакана эдамаме (соя) около 50 мг. В двух столовых ложках арахисовой пасты около 49 мг, в стакане авокадо (кубиками) около 44 мг, в одном среднем банане около 32 мг.",
            "Помогают и цельнозерновые продукты: в двух ломтиках цельнозернового хлеба около 46 мг, в половине стакана варёного бурого риса около 42 мг, в стакане обычного йогурта с низким содержанием жира около 42 мг. В белом хлебе и белом рисе магния заметно меньше, потому что богатая им часть зерна (отруби и зародыш) удалена.",
            "Эти цифры примерные и относятся к одной порции. Практический вывод: если добавить в день горсть семян или орехов, порцию бобовых или зелёных листовых овощей и пару ломтиков цельнозернового хлеба, содержание магния в рационе может заметно вырасти. В узбекской кухне такими источниками могут быть блюда из маша, нута и фасоли, орехи и сухофрукты.",
          ],
        },
      },
      {
        heading: { uz: "Ovqatdan olish yoki qoʻshimcha: qachon oʻylab koʻrish mumkin", ru: "Еда или добавка: когда можно подумать о добавке" },
        paragraphs: {
          uz: [
            "NIH ODS magniy yetishmasligi sogʻlom odamda odatda kam uchrashini, chunki buyraklar magniyni tejashini yozadi. Xavf guruhlariga ichak kasalliklari bor odamlar, qandli diabet, uzoq muddat alkogol ichish, baʼzi dorilarni uzoq qabul qilish va keksa yosh kiradi. Bunday holatlarda yetishmovchilikni shifokor tekshiruv orqali aniqlaydi, oʻzboshimchalik bilan qoʻshimcha tanlash notoʻgʻri.",
            "Agar ratsionda magniy kam boʻlsa va shifokor qoʻshimcha ichishga qarshi boʻlmasa, qoʻshimcha ratsionni toʻldiruvchi sifatida qaraladi, ovqat oʻrnini bosmaydi. Uzoq muddat va yuqori dozada oʻzboshimchalik bilan ichish tavsiya etilmaydi. Qoʻshimcha tanlashda uning magniy shakli (sitrat, bisglitsinat, oksid, B6 bilan kombinatsiya) boʻyicha farqlar uchun «Magniy B6 va magniy sitrat farqi» maqolasiga qarang.",
            "Katalogimizda Dr. Frei Antistress Magniy B6 shipuchi tabletkalari bor: tarkibida magniy va vitamin B6. Yorliqdagi miqdorni sizning ovqatdan olayotgan miqdoringizga qoʻshib hisoblang va qadoqdagi yoʻriqnomaga amal qiling. Qoʻshimcha ichish-ichmaslik masalasini oilaviy shifokor yoki terapevt bilan hal qiling.",
          ],
          ru: [
            "NIH ODS отмечает, что у здоровых людей дефицит магния встречается редко, поскольку почки экономят магний. К группам риска относятся люди с заболеваниями кишечника, сахарным диабетом, длительным употреблением алкоголя, длительным приёмом некоторых лекарств и пожилой возраст. В таких случаях недостаток определяет врач по обследованию, а самостоятельный выбор добавки неправилен.",
            "Если магния в рационе мало и врач разрешает добавку, она рассматривается как дополнение к рациону, а не замена еды. Длительный приём в высокой дозе по собственной инициативе не рекомендуется. О различиях форм магния (цитрат, бисглицинат, оксид, сочетание с B6) читайте в статье «Магний B6 и магний цитрат: в чём разница».",
            "В нашем каталоге есть шипучие таблетки Dr. Frei Антистресс Магний B6: в составе магний и витамин B6. Количество на этикетке добавляйте к тому, что вы получаете из еды, и следуйте инструкции на упаковке. Вопрос о том, нужна ли добавка, решите с семейным врачом или терапевтом.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara va ehtiyot choralari", ru: "Верхняя граница и меры предосторожности" },
        paragraphs: {
          uz: [
            "NIH ODS magniy uchun yuqori chegarani (UL) faqat qoʻshimcha va dori manbalari uchun belgilaydi: kattalarda kuniga 350 mg. Ovqatdagi magniy uchun chegara qoʻyilmagan, chunki sogʻlom buyraklar ortiqchasini chiqaradi. Qoʻshimchadan ortiqcha magniy olinganda eng koʻp uchraydigan holat — ich ketishi, qorin ogʻrigʻi va koʻngil aynishi.",
            "Buyrak faoliyati susaygan odamlarda magniy ortiqcha toʻplanishi mumkin, shu sababli ular qoʻshimchani faqat shifokor ruxsati bilan ichishi kerak. Magniy baʼzi dorilar bilan oʻzaro taʼsir qiladi: baʼzi antibiotiklar (xinolonlar, tetratsiklinlar), suyak zichligi uchun bisfosfonatlar, diuretiklar va oshqozon kislotasini kamaytiruvchi vositalar. Dori ichayotgan boʻlsangiz, qoʻshimchani shifokor yoki farmatsevt bilan kelishing.",
            "Magniyni ichish vaqti masalasi boʻyicha alohida maqola bor: «Magniy qachon ichiladi: ertalab yoki kechqurun». Uyquga bogʻliq savollar uchun esa «Magniy va uyqu» maqolasiga qarang.",
          ],
          ru: [
            "NIH ODS устанавливает верхнюю границу (UL) для магния только для добавок и лекарств: для взрослых 350 мг в день. Для магния из еды границы нет, потому что здоровые почки выводят излишки. Самое частое последствие избытка магния из добавок — понос, боль в животе и тошнота.",
            "У людей со сниженной функцией почек магний может накапливаться, поэтому им добавку можно принимать только с разрешения врача. Магний взаимодействует с некоторыми лекарствами: отдельными антибиотиками (хинолоны, тетрациклины), бисфосфонатами для костей, диуретиками и средствами, снижающими кислотность желудка. Если вы принимаете лекарства, согласуйте добавку с врачом или фармацевтом.",
            "О времени приёма магния есть отдельная статья: «Когда принимать магний: утром или вечером». По вопросам, связанным со сном, смотрите статью «Магний и сон».",
          ],
        },
      },
      {
        heading: { uz: "Ratsionni magniyga boyitishning oddiy usullari", ru: "Простые способы добавить магний в рацион" },
        paragraphs: {
          uz: [
            "Kundalik odatlar kichik oʻzgarishlar bilan boshlanadi: nonushtada oq non oʻrniga toʻliq donli non yoki suli boʻtqasi, tushlikda garnir sifatida oq guruch oʻrniga jigarrang guruch yoki grechka, kechki ovqatda bir porsiya dukkakli yoki yashil bargli sabzavot. Atala yoki salatga bir osh qoshiq qovoq urugʻi yoki maydalangan bodom qoʻshish ham oson.",
            "Pishirish usuli ham ahamiyatli: dukkaklilarni uzoq vaqt qaynatib, suvini toʻkib tashlash baʼzi suvda eriydigan minerallarning bir qismini yoʻqotishi mumkin; bugʻda yoki kam suvda pishirish qulay. Choy va qahva magniy miqdorini oʻzgartirmaydi, lekin ularni koʻp ichish oʻrniga yetarli suv ichish ham muhim.",
            "Agar vegetarian yoki vegan ovqatlansangiz, magniy odatda ratsionda yaxshi boʻladi, chunki dukkaklilar, urugʻlar va donlar oʻsimlik mahsulotlari. Lekin shu ratsionda boshqa moddalar (B12, temir, sink) alohida eʼtibor talab qiladi; bu haqida «Vegetarianlar uchun vitaminlar» maqolasida yozilgan.",
          ],
          ru: [
            "Привычки меняются с небольших шагов: на завтрак вместо белого хлеба — цельнозерновой хлеб или овсянка, на обед в качестве гарнира вместо белого риса — бурый рис или гречка, на ужин порция бобовых или зелёных листовых овощей. Легко добавить и столовую ложку семян тыквы или измельчённого миндаля в кашу или салат.",
            "Важен и способ приготовления: долгое кипячение бобовых с последующим сливом воды может приводить к потере части водорастворимых минералов; удобнее готовить на пару или в небольшом количестве воды. Чай и кофе содержание магния не меняют, но вместо большого количества кофе стоит пить достаточно воды.",
            "Если вы питаетесь вегетарианскими или веганскими продуктами, магния в рационе обычно достаточно, потому что бобовые, семена и злаки — растительные продукты. Но при таком питании другие вещества (B12, железо, цинк) требуют отдельного внимания; об этом написано в статье «Витамины для вегетарианцев».",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Magniy yetishmasligini qanday bilish mumkin? Faqat belgilarga qarab xulosa qilib boʻlmaydi: mushak tortishishi yoki charchoq koʻp sabablarga ega. Shubha boʻlsa, shifokorga murojaat qilib, kerak boʻlsa tekshiruvdan oʻting.",
            "Qaysi mahsulotda eng koʻp magniy bor? NIH ODS jadvallarida qovoq urugʻi birinchi oʻrinlardan birida, undan keyin chia, bodom, kajutu va ismaloq turadi.",
            "Bolalarga magniyli qoʻshimcha berish mumkinmi? Bolalar uchun meʼyor kam va ular odatda ovqatdan oladi. Qoʻshimchani faqat pediatr maslahati bilan bering.",
            "Magniyni ovqatdan olish yetarlimi? Koʻpchilik sogʻlom odam uchun xilma-xil ratsion yetarli boʻlishi mumkin; qoʻshimcha masalasini shifokor bilan hal qiling.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Как понять, что магния не хватает? По признакам одним вывод сделать нельзя: судороги мышц или усталость имеют много причин. При сомнениях обратитесь к врачу и при необходимости пройдите обследование.",
            "В каком продукте больше всего магния? В таблицах NIH ODS семена тыквы — среди лидеров, затем идут чиа, миндаль, кешью и шпинат.",
            "Можно ли давать детям добавки с магнием? Норма для детей небольшая, и обычно они получают её из еды. Добавку давайте только по совету педиатра.",
            "Достаточно ли магния из еды? Для многих здоровых людей достаточно разнообразного рациона; вопрос добавки решайте с врачом.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-antistress-magniy-20"],
    relatedArticleSlugs: ["magniy-b6-va-magniy-sitrat-farqi", "magniy-qachon-ichiladi-ertalab-yoki-kechqurun", "magniy-va-uyqu"],
  },
  {
    slug: "kalsiy-qaysi-mahsulotlarda-bor-kunlik-meyor",
    date: "2026-12-01",
    imageSeed: "bank5-calcium-food",
    category: { uz: "Mineral moddalar", ru: "Минералы" },
    categoryKey: "nutrition",
    title: {
      uz: "Kalsiy: kunlik meʼyor va qaysi ovqatlarda koʻp",
      ru: "Кальций: суточная норма и источники в еде",
    },
    excerpt: {
      uz: "Kalsiy kunlik meʼyori yosh va jinsga qarab: bolalar, kattalar, homiladorlar. Qaysi mahsulotlarda koʻp, qanday soʻriladi, yuqori chegara va qoʻshimchani tanlashda yorliq: NIH va EFSA maʼlumotlari.",
      ru: "Суточная норма кальция по возрасту и полу: дети, взрослые, беременные. В каких продуктах его много, как он усваивается, верхняя граница и выбор добавки по этикетке: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: kalsiy qancha va qayerdan", ru: "Коротко: сколько кальция и откуда" },
        paragraphs: {
          uz: [
            "NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun kalsiyning tavsiya etilgan kunlik meʼyori (RDA) 19–50 yoshda 1000 mg, ayollar uchun 51–70 yoshda 1200 mg, 71 yoshdan keyin hamma uchun 1200 mg. Asosiy manbalar — sut mahsulotlari (sut, qatiq, ayron, pishloq, suzma), suyagi bilan yeyiladigan konserva baliq va baʼzi yashil sabzavotlar.",
            "Kalsiy tanadagi umumiy miqdorning taxminan 99 foizi suyak va tishlarda joylashgan. EFSA tan olgan umumiy bayonotlarga koʻra, kalsiy suyaklar va tishlarning normal holatiga, mushaklarning normal ishiga, qon ivishiga va asab impulslarini uzatishga hissa qoʻshadi. Bu normal faoliyat haqida; bu kasallikka taalluqli iddao emas va muayyan natijani kafolatlamaydi.",
            "Quyida yosh boʻyicha meʼyorlar, mahsulotlardagi miqdorlar, soʻrilishga taʼsir qiluvchi omillar, yuqori chegara va qoʻshimcha tanlash tartibi tushuntirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan.",
          ],
          ru: [
            "По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма кальция (RDA) для взрослых составляет 1000 мг в 19–50 лет, для женщин 51–70 лет — 1200 мг, а после 71 года для всех — 1200 мг. Основные источники — молочные продукты (молоко, йогурт, айран, сыр, творог), консервированная рыба с костями и некоторые зелёные овощи.",
            "Около 99 процентов кальция в организме находится в костях и зубах. По признанным EFSA общим формулировкам, кальций способствует нормальному состоянию костей и зубов, нормальной работе мышц, свёртыванию крови и передаче нервных импульсов. Это о нормальных функциях; это не заявление о болезнях и не гарантия результата.",
            "Ниже — нормы по возрасту, содержание в продуктах, факторы, влияющие на усвоение, верхняя граница и порядок выбора добавки. Цифры взяты из таблиц NIH ODS и округлены.",
          ],
        },
      },
      {
        heading: { uz: "Yosh va holatga qarab meʼyor", ru: "Норма по возрасту и состоянию" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA: 1–3 yosh — 700 mg; 4–8 yosh — 1000 mg; 9–18 yosh — 1300 mg; 19–50 yosh — 1000 mg; erkaklar 51–70 yosh — 1000 mg; ayollar 51–70 yosh — 1200 mg; 71 yoshdan keyin — 1200 mg. Homiladorlik va emizish davrida 19–50 yoshdagi ayollar uchun 1000 mg, 14–18 yosh uchun 1300 mg.",
            "Oʻsmirlik davrida meʼyor eng yuqori, chunki suyak massasi shu yillarda tez toʻplanadi. Katta yoshda ayollarda hayz toʻxtagandan keyin suyak zichligi tabiiy ravishda oʻzgaradi, shuning uchun meʼyor oshadi. Shu sababli sut mahsulotlariga yetarli eʼtibor yoshdan qatʼi nazar foydali.",
            "Yodda tuting: meʼyor ratsiondagi barcha manbalarning yigʻindisi — ovqat, ichimlik, boyitilgan mahsulotlar va qoʻshimcha. Qoʻshimcha faqat ratsion yetarli boʻlmagan qismini toʻldirish uchun moʻljallangan, shuning uchun avval ovqatdan qancha olayotganingizni baholang.",
          ],
          ru: [
            "RDA по данным NIH ODS: 1–3 года — 700 мг; 4–8 лет — 1000 мг; 9–18 лет — 1300 мг; 19–50 лет — 1000 мг; мужчины 51–70 лет — 1000 мг; женщины 51–70 лет — 1200 мг; после 71 года — 1200 мг. При беременности и кормлении для женщин 19–50 лет — 1000 мг, для 14–18 лет — 1300 мг.",
            "В подростковом возрасте норма самая высокая, потому что костная масса в эти годы быстро нарастает. У женщин после менопаузы плотность костей естественно меняется, поэтому норма повышается. Поэтому достаточное внимание молочным продуктам полезно в любом возрасте.",
            "Помните: норма — это сумма всех источников в рационе: еда, напитки, обогащённые продукты и добавка. Добавка предназначена лишь для восполнения недостающей части рациона, поэтому сначала оцените, сколько кальция вы получаете с едой.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlardagi taxminiy miqdorlar", ru: "Примерное содержание в продуктах" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, bir stakan (8 untsiya, ~245 g) past yogʻli oddiy yogurtda taxminan 415 mg kalsiy bor; bir stakan sutda taxminan 300 mg; 45 g mozzarella pishlogʻida taxminan 330 mg; 45 g cheddar pishlogʻida taxminan 305 mg. Yarim piyola kalsiy sulfati bilan tayyorlangan tofuda taxminan 250 mg, boyitilgan soya sutining bir stakanida taxminan 300 mg.",
            "Suyagi bilan yeyiladigan konserva sardinaning 85 grammida taxminan 325 mg, suyagi bilan konserva pushti losos baliqning 85 grammida taxminan 180 mg bor. Yarim piyola pishirilgan kolard (bargli karam) taxminan 130 mg beradi. Oʻzbek ovqatlanishida qatiq, suzma, ayron va pishloq asosiy manbalar boʻla oladi; bir stakan qatiq va bir boʻlak pishloq bilan bir kunlik meʼyorning katta qismini yopish mumkin.",
            "Ismaloq koʻp kalsiyga ega koʻrinadi, lekin unda oksalatlar bor va kalsiy ular bilan bogʻlanib yomon soʻriladi: NIH ODS ga koʻra ismaloqdagi kalsiyning faqat taxminan 5 foizi soʻriladi, sutdagi kalsiyning esa taxminan 30 foizi. Shuning uchun kalsiy manbai sifatida ismaloqqa tayanmang.",
          ],
          ru: [
            "По таблице NIH ODS, в стакане (8 унций, ~245 г) обычного йогурта с низким содержанием жира около 415 мг кальция; в стакане молока около 300 мг; в 45 г сыра моцарелла около 330 мг; в 45 г сыра чеддер около 305 мг. В половине стакана тофу, приготовленного с сульфатом кальция, около 250 мг, в стакане обогащённого соевого молока около 300 мг.",
            "В 85 граммах консервированных сардин с костями около 325 мг, в 85 граммах консервированного розового лосося с костями около 180 мг. Половина стакана варёной коллард (листовая капуста) даёт около 130 мг. В узбекском питании основными источниками могут быть катык, творог, айран и сыр; стаканом катыка и куском сыра можно закрыть значительную часть суточной нормы.",
            "Шпинат кажется богатым кальцием, но в нём есть оксалаты, которые связывают кальций и ухудшают его усвоение: по NIH ODS, из шпината усваивается лишь около 5 процентов кальция, а из молока около 30 процентов. Поэтому не опирайтесь на шпинат как на источник кальция.",
          ],
        },
      },
      {
        heading: { uz: "Soʻrilishga nima taʼsir qiladi", ru: "Что влияет на усвоение" },
        paragraphs: {
          uz: [
            "Vitamin D kalsiyning ichakdan soʻrilishiga yordam beradi: EFSA boʻyicha vitamin D kalsiy va fosforning normal soʻrilishi hamda ishlatilishiga hissa qoʻshadi. Quyosh nuri kam boʻlgan qish oylarida va yopiq kiyimda vitamin D ning ratsiondagi ulushiga eʼtibor berish foydali. Batafsil: «Kalsiy va vitamin D3 birga» va «Qishda vitamin D» maqolalari.",
            "Bir qabulda 500 mg dan oshmagan miqdor yaxshiroq soʻriladi, shuning uchun koʻp miqdorni bir yoʻla ichishdan koʻra kun davomida boʻlib olish maʼqul. Kalsiy karbonat ovqat bilan, kalsiy sitrat esa ovqatdan qatʼi nazar yaxshiroq soʻriladi, deb yozadi NIH ODS.",
            "Kalsiy temir bilan bir vaqtda ichilganda temirning soʻrilishi kamayishi mumkin, shuning uchun temir tutuvchi qoʻshimchani boshqa vaqtda ichish tavsiya etiladi. Bundan tashqari, kalsiy baʼzi dorilar (qalqonsimon bez dorisi levotiroksin, xinolon va tetratsiklin antibiotiklari, suyak uchun bisfosfonatlar) soʻrilishiga xalaqit berishi mumkin; bunday dorilarni ichayotgan boʻlsangiz, vaqtni shifokor yoki farmatsevt bilan kelishing.",
          ],
          ru: [
            "Витамин D помогает усвоению кальция в кишечнике: по EFSA, витамин D способствует нормальному усвоению и использованию кальция и фосфора. В зимние месяцы и при закрытой одежде, когда солнца мало, полезно следить за долей витамина D в рационе. Подробнее — статьи «Кальций и витамин D3 вместе» и «Витамин D зимой».",
            "Лучше усваивается количество не более 500 мг за один приём, поэтому большое количество лучше делить на части в течение дня. NIH ODS пишет, что карбонат кальция лучше усваивается с едой, а цитрат кальция — независимо от приёма пищи.",
            "При одновременном приёме кальция и железа усвоение железа может снижаться, поэтому добавку с железом рекомендуется принимать в другое время. Кроме того, кальций может мешать усвоению некоторых лекарств (левотироксин для щитовидной железы, антибиотики хинолоны и тетрациклины, бисфосфонаты для костей); если вы принимаете такие препараты, согласуйте время приёма с врачом или фармацевтом.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara: ortiqchasi ham maʼqul emas", ru: "Верхняя граница: избыток тоже нежелателен" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha kalsiyning yuqori chegarasi (UL): 19–50 yoshdagi kattalar uchun kuniga 2500 mg, 51 yoshdan keyin 2000 mg; 9–18 yosh uchun 3000 mg. Bu chegara ovqat, ichimlik va qoʻshimchaning yigʻindisiga tegishli. EFSA kattalar uchun umumiy chegara sifatida kuniga 2500 mg ni belgilagan.",
            "Ortiqcha kalsiy qabziyat, koʻngil aynishi va qonda kalsiy miqdorining oshishiga olib kelishi mumkin; baʼzi odamlarda buyrak toshlari xavfi bilan bogʻliq. Shuning uchun «koʻproq yaxshiroq» degan fikr bu modda uchun toʻgʻri emas. Agar buyrak toshi tarixi boʻlsa yoki qalqonsimon bez, buyrak kasalligi bor boʻlsa, qoʻshimchani faqat shifokor bilan kelishib oling.",
          ],
          ru: [
            "По NIH ODS, верхняя граница кальция (UL): для взрослых 19–50 лет — 2500 мг в день, после 51 года — 2000 мг; для 9–18 лет — 3000 мг. Эта граница относится к сумме еды, напитков и добавки. EFSA определила общую границу для взрослых — 2500 мг в день.",
            "Избыток кальция может вызывать запор, тошноту и повышение уровня кальция в крови; у некоторых людей он связан с риском камней в почках. Поэтому принцип «чем больше, тем лучше» для этого вещества неверен. Если в прошлом были камни в почках либо есть заболевания щитовидной железы или почек, добавку можно принимать только после согласования с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchani tanlash: yorliqda nimaga qarash kerak", ru: "Выбор добавки: на что смотреть на этикетке" },
        paragraphs: {
          uz: [
            "Yorliqda «elementar kalsiy» miqdorini qidiring: bu kalsiyning oʻzi, tuzning umumiy ogʻirligi emas. Kalsiy karbonat, sitrat, glyukonat kabi tuzlarda elementar kalsiy ulushi har xil. Shuningdek, vitamin D, K2, magniy yoki boshqa moddalar bilan kombinatsiyalarda har bir modda uchun kunlik qiymat foizini koʻring.",
            "Katalogimizda Swiss Energy Calcivit 30 bor: kalsiy, vitamin D3 va K2 hamda rux, mis, marganets va boshqa moddalar tarkibida, 30 kapsula, sekin chiqariluvchi shakl. Aniq miqdorlar uchun mahsulot yorligʻiga qarang va kundalik ratsioningizdagi sut mahsulotlaridan keladigan kalsiyni hisobga oling. Qoʻshimcha ichish zarurligini shifokor bilan hal qiling.",
            "Agar sut mahsulotlarini koʻtarolmasangiz (laktoza), boyitilgan oʻsimlik ichimliklari, konserva baliq va yashil sabzavotlar muqobil boʻlishi mumkin. Bunday holda kunlik umumiy miqdorni shifokor yoki dietolog bilan birga baholash foydali.",
          ],
          ru: [
            "На этикетке ищите количество «элементарного кальция»: это сам кальций, а не общий вес соли. В солях — карбонате, цитрате, глюконате — доля элементарного кальция разная. В сочетаниях с витамином D, K2, магнием или другими веществами смотрите долю суточного значения по каждому компоненту.",
            "В нашем каталоге есть Swiss Energy Calcivit 30: кальций, витамин D3 и K2, а также цинк, медь, марганец и другие вещества в составе, 30 капсул, форма с замедленным высвобождением. Точные количества смотрите на этикетке продукта и учитывайте кальций, который вы получаете из молочных продуктов в рационе. Вопрос о необходимости добавки решайте с врачом.",
            "Если вы плохо переносите молочные продукты (лактоза), альтернативой могут быть обогащённые растительные напитки, консервированная рыба и зелёные овощи. В таком случае полезно оценить суточное количество вместе с врачом или диетологом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Kuniga qancha kalsiy kerak? NIH ODS boʻyicha koʻpchilik kattalar uchun 1000–1200 mg; bolalar va oʻsmirlar uchun yoshga qarab 700–1300 mg.",
            "Kalsiyni qachon ichish yaxshi? Kalsiy karbonat ovqat bilan, kalsiy sitrat istalgan vaqtda yaxshiroq soʻriladi; bir qabulda 500 mg dan oshirmang.",
            "Faqat sut mahsulotlaridan kalsiy yetarlimi? Koʻpchilik uchun sut mahsulotlari asosiy manba; kunlik ehtiyojni baholash uchun ratsionni shifokor yoki dietolog bilan koʻrib chiqing.",
            "Kalsiy va vitamin D bir vaqtda ichiladimi? Koʻpincha ular birga kelishi mumkin, chunki D kalsiyning soʻrilishiga hissa qoʻshadi; yoʻriqnomadagi tavsiyaga amal qiling.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Сколько кальция нужно в день? По NIH ODS для большинства взрослых 1000–1200 мг; для детей и подростков в зависимости от возраста 700–1300 мг.",
            "Когда лучше принимать кальций? Карбонат кальция лучше усваивается с едой, цитрат кальция — в любое время; не превышайте 500 мг за один приём.",
            "Хватает ли кальция только из молочных продуктов? Для многих молочные продукты — основной источник; чтобы оценить суточную потребность, рассмотрите рацион вместе с врачом или диетологом.",
            "Можно ли принимать кальций и витамин D одновременно? Часто они входят в один продукт, потому что D способствует усвоению кальция; следуйте инструкции на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-calcivit-30"],
    relatedArticleSlugs: ["kalsiy-va-vitamin-d3-birga", "qishda-vitamin-d", "bolalar-uchun-vitaminlar-yoshga-qarab"],
  },
  {
    slug: "melatonin-nima-uyqu-gormoni",
    date: "2026-12-01",
    imageSeed: "bank5-insomnia",
    category: { uz: "Uyqu", ru: "Сон" },
    categoryKey: "lifestyle",
    title: {
      uz: "Melatonin nima: uyqu gormoni va qoʻshimchalar",
      ru: "Мелатонин: что это и что знать о добавках",
    },
    excerpt: {
      uz: "Melatonin tanada qanday hosil boʻladi, qoʻshimcha sifatida nima uchun ishlatiladi, yon taʼsirlari, dori bilan oʻzaro taʼsiri va kimlar shifokorga murojaat qilishi kerak: NIH va EFSA maʼlumotlari.",
      ru: "Как мелатонин образуется в организме, зачем его используют в виде добавок, побочные эффекты, взаимодействие с лекарствами и кому нужно обратиться к врачу: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: melatonin nima", ru: "Коротко: что такое мелатонин" },
        paragraphs: {
          uz: [
            "Melatonin — miyadagi epifiz (pineal) bezi ishlab chiqaradigan gormon. U qorongʻida koʻproq chiqadi, yorugʻlikda kamayadi va shu bilan tananing sutkalik ritmiga (uyqu va uygʻoqlik tartibiga) ishora beradi. Shuning uchun uni koʻpincha «uyqu gormoni» deyishadi, lekin u «uyquga yuboruvchi tabletka» emas, balki vaqt haqida signal beruvchi modda.",
            "Melatonin qoʻshimcha shaklida ham sotiladi: baʼzi mamlakatlarda u oziq-ovqat qoʻshimchasi, boshqalarida retsept bilan beriladigan dori sifatida roʻyxatdan oʻtgan. Maqomi mamlakatga qarab farq qiladi, shuning uchun muayyan mahsulotning huquqiy holatini qadoqdan va shifokor yoki farmatsevtdan aniqlang. Muhim: bizning katalogimizda melatoninli mahsulot yoʻq, bu maqola faqat umumiy maʼlumot beradi.",
            "NIH (AQSh Milliy sogʻliqni saqlash institutlari) va EFSA maʼlumotlariga tayanib, quyida melatoninning tanadagi roli, qoʻshimcha sifatida nimalar maʼlum, yon taʼsirlar, ehtiyot choralari va uyquga taʼsir qiluvchi oddiy odatlar tushuntirilgan. Maqola tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.",
          ],
          ru: [
            "Мелатонин — гормон, который вырабатывает эпифиз (шишковидная железа) в головном мозге. В темноте его выделяется больше, на свету меньше, и так он подаёт организму сигнал о суточном ритме (режиме сна и бодрствования). Поэтому его часто называют «гормоном сна», но это не «снотворная таблетка», а вещество, дающее сигнал о времени.",
            "Мелатонин продаётся и в виде добавок: в одних странах он зарегистрирован как пищевая добавка, в других — как рецептурное лекарство. Статус зависит от страны, поэтому правовое положение конкретного продукта уточняйте по упаковке и у врача или фармацевта. Важно: в нашем каталоге продуктов с мелатонином нет, эта статья даёт только общую информацию.",
            "На основе данных NIH (Национальных институтов здравоохранения США) и EFSA ниже объясняется роль мелатонина в организме, что известно о нём как о добавке, побочные эффекты, меры предосторожности и простые привычки, влияющие на сон. Статья не ставит диагноз и не заменяет назначений врача.",
          ],
        },
      },
      {
        heading: { uz: "Melatonin tanada qanday ishlaydi", ru: "Как мелатонин работает в организме" },
        paragraphs: {
          uz: [
            "Koʻzga tushgan yorugʻlik miyaning «ichki soati»ga signal yuboradi. Kech tushganda yorugʻlik kamayadi, epifiz melatonin chiqara boshlaydi, ertalab yorugʻlik oshganda uning miqdori kamayadi. Bu jarayon sutkalik (sirkad) ritm deyiladi. Melatoninning oʻzi uyquni «majburan» keltirmaydi: u tanani kechga tayyorlovchi vaqt signalidir.",
            "Shuning uchun yorugʻlik tartibi ritmga taʼsir qiladi. Kechqurun yorqin ekran yorugʻligi (telefon, planshet) tanaga «hali kunduz» degan signal berishi mumkin; bu haqda «Telefon va uyqu: ekran yorugʻligi» maqolasida yozilgan. Ertalab yorugʻlikka chiqish, kechqurun xonani xiraroq yoritish — oddiy, bepul va xavfsiz odatlar.",
            "Melatonin miqdori yoshga qarab oʻzgaradi: bolalarda va yoshlarda yuqori, keksa yoshda kamayishi mumkin. Smena bilan ishlash, uzoq masofaga parvoz (vaqt zonalari farqi) kabi holatlarda ham ritm buziladi. Shuning uchun melatonin qoʻshimchasi bilan koʻpincha ana shu vaqt ritmi bilan bogʻliq holatlar muhokama qilinadi.",
          ],
          ru: [
            "Свет, попадающий в глаза, сигнализирует «внутренним часам» мозга. Вечером света становится меньше, эпифиз начинает выделять мелатонин, а утром при усилении света его количество снижается. Этот процесс называется суточным (циркадным) ритмом. Сам по себе мелатонин сон «принудительно» не вызывает: это сигнал времени, подготавливающий организм к ночи.",
            "Поэтому режим освещения влияет на ритм. Яркий свет экрана вечером (телефон, планшет) может давать организму сигнал «ещё день»; об этом написано в статье «Телефон и сон: свет экрана». Выход на свет утром и более приглушённое освещение вечером — простые, бесплатные и безопасные привычки.",
            "Количество мелатонина меняется с возрастом: у детей и молодых оно выше, в пожилом возрасте может снижаться. Ритм нарушается и при сменной работе, и при дальних перелётах (разница часовых поясов). Поэтому добавки мелатонина чаще всего обсуждают именно в связи с такими состояниями, связанными с ритмом.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha sifatida: nima maʼlum", ru: "Как добавка: что известно" },
        paragraphs: {
          uz: [
            "NIH tarkibidagi Komplementar va integrativ salomatlik markazi (NCCIH) maʼlumotiga koʻra, melatonin qoʻshimchalari qisqa muddatli ishlatilganda koʻpchilik kattalar uchun odatda xavfsiz deb hisoblanadi. Uzoq muddatli ishlatish xavfsizligi boʻyicha maʼlumot cheklangan. Natija odamga, dozaga va holatga qarab farq qiladi.",
            "EFSA tomonidan ruxsat etilgan sogʻliq bayonotlarida melatonin haqida ikki bayonot bor: melatonin vaqt zonalari oʻzgarishi (jet lag) bilan bogʻliq subyektiv noqulaylikni yengillashtirishga hissa qoʻshadi (kamida 0,5 mg) va uxlab qolish uchun ketadigan vaqtni qisqartirishga hissa qoʻshadi (1 mg, uxlashdan oldin). Bu rasmiy tartibga solish matni; u har bir odamda shunday boʻlishini kafolatlamaydi, va bu miqdorlar uchun mahsulotni shifokor bilan kelishish kerak.",
            "Uzoq davom etayotgan uyqusizlik boshqa sabablarga ega boʻlishi mumkin: stress, ogʻriq, nafas toʻxtashi (apnoe), qalqonsimon bez, depressiya yoki dori taʼsiri. Bunday holatda qoʻshimcha oʻrniga sababni shifokor aniqlashi muhim. Uyqu muammosi bir necha haftadan ortiq davom etsa, terapevt yoki nevrologga murojaat qiling.",
          ],
          ru: [
            "По данным Национального центра комплементарного и интегративного здоровья (NCCIH) при NIH, добавки мелатонина при краткосрочном применении обычно считаются безопасными для большинства взрослых. Данных о безопасности длительного применения мало. Результат зависит от человека, дозы и состояния.",
            "Среди разрешённых EFSA заявлений о пользе для здоровья о мелатонине есть два: мелатонин способствует облегчению субъективных ощущений при смене часовых поясов (джетлаг), минимум 0,5 мг, и способствует сокращению времени засыпания, 1 мг перед сном. Это официальный регуляторный текст; он не гарантирует такого результата у каждого человека, а применение этих количеств нужно согласовывать с врачом.",
            "У затяжной бессонницы могут быть другие причины: стресс, боль, остановки дыхания во сне (апноэ), щитовидная железа, депрессия или действие лекарств. В таком случае важно, чтобы причину установил врач, а не заменять это добавкой. Если проблемы со сном длятся больше нескольких недель, обратитесь к терапевту или неврологу.",
          ],
        },
      },
      {
        heading: { uz: "Yon taʼsirlar va dori bilan oʻzaro taʼsir", ru: "Побочные эффекты и взаимодействие с лекарствами" },
        paragraphs: {
          uz: [
            "NCCIH yozishicha, melatoninning eng koʻp uchraydigan yon taʼsirlari: bosh ogʻrigʻi, bosh aylanishi, koʻngil aynishi va kunduzgi uyquchanlik. Qoʻshimchadan keyin uyquchanlik boʻlishi mumkin, shuning uchun uni ichgandan keyin mashina haydash yoki xavfli mexanizmlar bilan ishlash tavsiya etilmaydi.",
            "Melatonin baʼzi dorilar bilan oʻzaro taʼsir qilishi mumkin: qon suyultiruvchilar, tutqanoqqa qarshi dorilar, qon bosimi dorilari, qandli diabet dorilari, immunitetni susaytiruvchi dorilar va kontratseptivlar. Dori ichayotgan boʻlsangiz, melatoninni faqat shifokor yoki farmatsevt bilan kelishib oling.",
            "Homiladorlik va emizish davrida, bolalarda va oʻsmirlarda melatoninni faqat shifokor tavsiyasi bilan ishlatish kerak: bu guruhlar uchun xavfsizlik maʼlumoti cheklangan. Alkogol bilan birga ichish uyquchanlikni kuchaytirishi mumkin va tavsiya etilmaydi.",
          ],
          ru: [
            "По данным NCCIH, наиболее частые побочные эффекты мелатонина: головная боль, головокружение, тошнота и дневная сонливость. После добавки может быть сонливость, поэтому после её приёма не рекомендуется водить автомобиль и работать с опасными механизмами.",
            "Мелатонин может взаимодействовать с некоторыми лекарствами: разжижающими кровь, противосудорожными, препаратами от давления, лекарствами от сахарного диабета, подавляющими иммунитет, а также с контрацептивами. Если вы принимаете лекарства, согласуйте мелатонин только с врачом или фармацевтом.",
            "При беременности и кормлении, а также у детей и подростков мелатонин можно применять только по рекомендации врача: данные о безопасности для этих групп ограничены. Приём вместе с алкоголем может усиливать сонливость и не рекомендуется.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulot sifati: yorliq va haqiqat farq qilishi mumkin", ru: "Качество продукта: этикетка и реальность могут расходиться" },
        paragraphs: {
          uz: [
            "Melatonin qoʻshimchalarining sifati boʻyicha tekshiruvlar koʻrsatganki, baʼzi mahsulotlarda haqiqiy miqdor yorliqdagidan ancha farq qiladi. 2023 yilda JAMA jurnalida chop etilgan tadqiqotda AQShda sotiladigan melatoninli jelatinli konfetlarning baʼzilarida haqiqiy miqdor yorliqdagidan sezilarli kam yoki koʻp boʻlgan. Shuning uchun ishonchli ishlab chiqaruvchi, partiya raqami va aniq tarkibi bor mahsulotni tanlash muhim.",
            "Yorliqda doza (mg), tarkib va ishlatish yoʻriqnomasi aniq koʻrsatilgan boʻlishi kerak. Doza uchun «koʻproq yaxshiroq» qoidasi yoʻq: NCCIH kichik dozalar bilan boshlashni va shifokor bilan kelishishni tavsiya qiladi. Shubhali manbadan, yorligʻi yoʻq yoki tarkibi noaniq mahsulotni olmang.",
          ],
          ru: [
            "Проверки качества добавок с мелатонином показали, что у некоторых продуктов реальное содержание заметно отличается от заявленного. В исследовании, опубликованном в журнале JAMA в 2023 году, у некоторых продаваемых в США жевательных мармеладов с мелатонином фактическое количество было значительно меньше или больше указанного на этикетке. Поэтому важно выбирать продукт надёжного производителя с номером партии и чётким составом.",
            "На этикетке должны быть чётко указаны доза (мг), состав и инструкция по применению. Принцип «чем больше, тем лучше» для дозы не работает: NCCIH советует начинать с небольших доз и согласовывать их с врачом. Не покупайте продукты из сомнительных источников, без этикетки или с неясным составом.",
          ],
        },
      },
      {
        heading: { uz: "Melatoninsiz uyquni qoʻllab-quvvatlovchi odatlar", ru: "Привычки, поддерживающие сон без мелатонина" },
        paragraphs: {
          uz: [
            "Birinchi qadam — barqaror tartib: har kuni bir vaqtda yotish va turish, dam olish kunlarida ham katta farqsiz. Ertalab kunduzgi yorugʻlikka chiqish ichki soatni sozlashga yordam beradi. Kechqurun xonani xiraroq yoritish va uxlashdan oldin kamida bir soat ekran yorugʻligini kamaytirish foydali.",
            "Kechki soatlarda qahva va energetik ichimliklardan saqlaning: kofein tanada bir necha soat qoladi. Bu haqda «Kuniga qancha qahva ichsa boʻladi» maqolasida yozilgan. Ogʻir va yogʻli kechki ovqat, uxlashdan oldin alkogol ham uyqu sifatiga taʼsir qilishi mumkin. Yotoqxona salqin, qorongʻi va sokin boʻlsin.",
            "Magniy haqida koʻp soʻraladi: EFSA magniy uchun uyquga oid bayonotni tasdiqlamagan, u normal asab tizimi va mushaklar faoliyatiga hissa qoʻshadi. Magniy bilan uyqu oʻrtasidagi bogʻliqlik haqida «Magniy va uyqu» maqolasi mavjud. Katalogimizdagi Dr. Frei Antistress Magniy B6 melatonin emas, bu boshqa modda: uni ichish-ichmaslikni shifokor bilan hal qiling.",
          ],
          ru: [
            "Первый шаг — стабильный режим: ложиться и вставать в одно и то же время каждый день, без больших отличий и в выходные. Выход на дневной свет утром помогает настроить внутренние часы. Полезно приглушать освещение вечером и снижать свет экранов как минимум за час до сна.",
            "В вечерние часы избегайте кофе и энергетиков: кофеин остаётся в организме несколько часов. Об этом написано в статье «Сколько кофе можно пить в день». Тяжёлый жирный ужин и алкоголь перед сном тоже могут влиять на качество сна. Спальня должна быть прохладной, тёмной и тихой.",
            "О магнии спрашивают часто: EFSA не подтвердила для магния заявление, связанное со сном, он способствует нормальной работе нервной системы и мышц. О связи магния и сна есть статья «Магний и сон». Dr. Frei Антистресс Магний B6 из нашего каталога — не мелатонин, а другое вещество: вопрос о его приёме решайте с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Melatonin dorimi yoki vitaminmi? Bu gormon; mamlakatga qarab oziq-ovqat qoʻshimchasi yoki retsept dorisi sifatida roʻyxatdan oʻtgan. Muayyan mahsulotning maqomini yorliqdan va shifokordan aniqlang.",
            "Melatonin har kuni ichilsa boʻladimi? Uzoq muddatli xavfsizlik maʼlumotlari cheklangan; muntazam ichishni shifokor bilan kelishing.",
            "Bolalarga melatonin berish mumkinmi? Faqat pediatr tavsiyasi bilan; oʻzboshimchalik qilmang.",
            "Melatonin uyqusizlikning sababini yoʻqotadimi? Yoʻq. Uyqusizlikning sabablari koʻp; uzoq davom etsa shifokorga murojaat qiling.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Мелатонин — лекарство или витамин? Это гормон; в зависимости от страны он зарегистрирован как пищевая добавка или рецептурное лекарство. Статус конкретного продукта уточняйте по этикетке и у врача.",
            "Можно ли принимать мелатонин каждый день? Данных о длительной безопасности мало; регулярный приём согласуйте с врачом.",
            "Можно ли давать мелатонин детям? Только по рекомендации педиатра; не принимайте решение самостоятельно.",
            "Устраняет ли мелатонин причину бессонницы? Нет. У бессонницы много причин; если она затянулась, обратитесь к врачу.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-antistress-magniy-20"],
    relatedArticleSlugs: ["magniy-va-uyqu", "telefon-va-uyqu-ekran-yorugligi", "kuniga-qancha-qahva-ichsa-boladi"],
  },
];
