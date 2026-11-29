import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-11-30. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (iron, calcium, vitamin D,
  folate, vitamin B12, vitamin A, vitamin E, vitamin K, vitamin C, zinc), EFSA authorised health
  claims and tolerable upper intake levels, WHO. Photos: Adobe Stock bank, docs/IMAGE-BANK.md.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначений врача.";

export const articlesNov2026m: RawArticle[] = [
  {
    slug: "ayollar-uchun-vitaminlar-qanday-tanlash",
    date: "2026-11-30",
    imageSeed: "bank-sport-outdoor",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Ayollar uchun vitaminlar: yoshga qarab tanlash",
      ru: "Витамины для женщин: как выбрать по возрасту",
    },
    excerpt: {
      uz: "Ayollar uchun qaysi vitamin va minerallar muhim: temir, foliy kislota, kalsiy, vitamin D va B12. Yosh davrlari boʻyicha meʼyorlar va yorliqni oʻqish: NIH va EFSA maʼlumotlari.",
      ru: "Какие витамины и минералы особенно важны женщинам: железо, фолиевая кислота, кальций, витамины D и B12. Нормы по возрастам и чтение этикетки: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: ayollarga nima kerak", ru: "Коротко: что нужно женщинам" },
        paragraphs: {
          uz: [
            "Ayollar uchun «bitta eng yaxshi vitamin» yoʻq: ehtiyoj yoshga, oʻzgarib turadigan hayot davriga va ovqatlanishga bogʻliq. Koʻpchilik sogʻlom ayol uchun asos — xilma-xil ovqat. Qoʻshimcha esa ratsionda aniq boʻshliq boʻlganda yoki hayot davri ehtiyojni oshirganda mantiqiy: farzand rejalashtirish va homiladorlik, emizish, hayz bilan bogʻliq temir sarfi, menopauzadan keyingi davr, vegetarian ovqatlanish.",
            "NIH Dietary Supplements ofisi (NIH ODS) maʼlumotlariga koʻra ayollar uchun eng koʻp eʼtibor talab qiladigan moddalar — temir, foliy kislota, kalsiy, vitamin D va (oʻsimlik ovqatida) vitamin B12. Quyida har biri boʻyicha kunlik meʼyorlar, ovqat manbalari va yorliqda nimaga qarash kerakligi tushuntirilgan. Bu maqola shifokor maslahatini almashtirmaydi.",
            "Hayot davrlari boʻyicha qisqacha xarita: 14–18 yosh — tez oʻsish davri, temir va kalsiy ehtiyoji yuqori; 19–50 yosh — hayz bilan bogʻliq temir sarfi va farzand rejalashtirish davri; homiladorlik va emizish — foliy, temir va boshqa moddalarga ehtiyoj oshadi; 51 yoshdan keyin — temir ehtiyoji kamayadi, kalsiy va vitamin D ga eʼtibor oshadi. Shu sababli yigirma yoshli va oltmish yoshli ayol uchun mos mahsulot bir xil boʻlmaydi.",
          ],
          ru: [
            "«Одного лучшего витамина» для женщин не существует: потребность зависит от возраста, периода жизни и питания. Для большинства здоровых женщин основа — разнообразная еда. Добавка оправдана, когда в рационе есть явный пробел или период жизни повышает потребность: планирование беременности и сама беременность, кормление грудью, потери железа при менструации, возраст после менопаузы, вегетарианское питание.",
            "По данным Управления пищевых добавок NIH (NIH ODS), больше всего внимания у женщин требуют железо, фолиевая кислота, кальций, витамин D и (при растительном питании) витамин B12. Ниже по каждому — суточные нормы, пищевые источники и то, на что смотреть на этикетке. Статья не заменяет консультацию врача.",
            "Краткая карта по периодам жизни: 14–18 лет — период быстрого роста, потребность в железе и кальции высокая; 19–50 лет — потери железа при менструации и планирование беременности; беременность и кормление — растёт потребность в фолате, железе и других веществах; после 51 года — потребность в железе снижается, больше внимания требуют кальций и витамин D. Поэтому продукт, подходящий двадцатилетней и шестидесятилетней женщине, не будет одним и тем же.",
          ],
        },
      },
      {
        heading: { uz: "Temir: hayz davri va yosh", ru: "Железо: менструальный цикл и возраст" },
        paragraphs: {
          uz: [
            "NIH ODS ga koʻra temirning tavsiya etilgan kunlik meʼyori (RDA) 19–50 yoshdagi ayollar uchun 18 mg, 51 yoshdan keyin 8 mg, homiladorlikda 27 mg, emizish davrida 9 mg. Farq katta, chunki hayz paytida temir yoʻqotiladi, menopauzadan keyin esa bu yoʻqotish toʻxtaydi. Erkaklar uchun meʼyor 8 mg.",
            "Temir ikki shaklda keladi: goʻsht, parranda va baliqdagi geme-temir yaxshiroq soʻriladi; nuxat, loviya, ismaloq va boyitilgan yormalardagi gemsiz temir esa kamroq. Vitamin C bir ovqatda gemsiz temirning soʻrilishini oshiradi, choy va qahvadagi polifenollar esa kamaytiradi. Amaliy qoida: nuxat yoki ismaloqli taomni limon yoki bolgar qalampiri bilan yeng, choy-qahvani esa ovqatdan keyin bir oz kutib ichish mumkin.",
            "Temirni oʻzboshimchalik bilan «har ehtimolga qarshi» ichish yaxshi gʻoya emas: ortiqcha temir ichak xafagarchiligi keltirishi mumkin, tanada esa uni ortiqcha chiqaradigan oddiy yoʻl yoʻq. Holsizlik yoki rangning oqarishi bor boʻlsa, avval shifokorga uchrab qon tahlili (ferritin, gemoglobin) topshirish mantiqliroq. Batafsil: «Temir nima uchun kerak» maqolasi.",
          ],
          ru: [
            "По данным NIH ODS, рекомендуемая суточная норма железа (RDA) составляет 18 мг для женщин 19–50 лет, 8 мг после 51 года, 27 мг при беременности и 9 мг при кормлении грудью. Разница большая: во время менструации железо теряется, а после менопаузы потери прекращаются. Для мужчин норма — 8 мг.",
            "Железо бывает двух видов: гемовое (мясо, птица, рыба) усваивается лучше; негемовое (нут, фасоль, шпинат, обогащённые крупы) — хуже. Витамин C в одном приёме пищи улучшает усвоение негемового железа, а полифенолы чая и кофе снижают. Практическое правило: блюдо с нутом или шпинатом лучше есть с лимоном или болгарским перцем, а чай и кофе пить чуть позже после еды.",
            "Принимать железо «на всякий случай» самостоятельно не стоит: избыток может вызывать расстройство кишечника, а простого способа вывести лишнее организм не имеет. Если есть слабость или бледность, разумнее сначала обратиться к врачу и сдать анализы (ферритин, гемоглобин). Подробнее — в статье «Железо: для чего нужно».",
          ],
        },
      },
      {
        heading: { uz: "Foliy kislota: farzand rejalashtirishdan oldin", ru: "Фолиевая кислота: до беременности" },
        paragraphs: {
          uz: [
            "NIH ODS barcha homilador boʻlishi mumkin ayollarga ovqatdagi foliyga qoʻshimcha ravishda kuniga 400 mkg foliy kislotasini qoʻshimcha yoki boyitilgan mahsulot orqali olishni tavsiya qiladi. Sababi: homiladorlikning dastlabki haftalarida, koʻpincha ayol uni hali bilmaganida, rivojlanayotgan homila uchun foliy kerak. Homiladorlikda umumiy meʼyor 600 mkg DFE, emizishda 500 mkg DFE.",
            "Oddiy ovqatda foliy yashil bargli sabzavotlar, dukkaklilar, sitrus mevalar va jigarda bor. Agar farzand rejalashtirayotgan boʻlsangiz, bu haqda ginekolog bilan oldindan gaplashing — shifokor shaxsiy holatingizga qarab miqdorni belgilaydi. Alohida maqola: «Foliy kislota nima uchun kerak».",
          ],
          ru: [
            "NIH ODS рекомендует всем женщинам, которые могут забеременеть, получать 400 мкг фолиевой кислоты в день из добавок или обогащённых продуктов дополнительно к фолату из обычной еды. Причина: в первые недели беременности, нередко когда женщина о ней ещё не знает, развивающемуся плоду нужен фолат. При беременности общая норма — 600 мкг DFE, при кормлении — 500 мкг DFE.",
            "В обычной еде фолат есть в зелёных листовых овощах, бобовых, цитрусовых и печени. Если вы планируете ребёнка, заранее обсудите это с гинекологом: врач определит количество с учётом вашей ситуации. Отдельная статья — «Фолиевая кислота: для чего нужна».",
          ],
        },
      },
      {
        heading: { uz: "Kalsiy va vitamin D: suyaklar uchun juftlik", ru: "Кальций и витамин D: пара для костей" },
        paragraphs: {
          uz: [
            "Kalsiy uchun NIH ODS meʼyori: 19–50 yoshdagi ayollar uchun 1000 mg, 51 yoshdan keyin 1200 mg. Vitamin D uchun: 19–70 yoshda 15 mkg (600 XB), 71 yoshdan keyin 20 mkg (800 XB). Menopauzadan keyin suyak zichligi tabiiy ravishda oʻzgaradi, shuning uchun bu davrda ratsiondagi kalsiy va D ni tekshirib turish foydali.",
            "Kalsiy asosan sut mahsulotlari, ayron, qatiq, pishloq, baʼzi yashil sabzavotlar va sardinadan keladi. Bir vaqtda koʻp ichish shart emas: bir qabulda 500 mg dan oshmagan miqdor yaxshiroq soʻriladi. Vitamin D esa quyosh va yogʻli baliq, tuxum sarigʻidan olinadi; qishda va yopiq kiyimda quyoshdan olingan miqdor kam boʻladi. Ikkalasining uygʻunligi haqida «Kalsiy va vitamin D3 birga» maqolasida yozilgan.",
            "Yuqori chegara ham bor: NIH ODS ga koʻra kalsiy uchun kattalarda 2000–2500 mg, vitamin D uchun 100 mkg (4000 XB). Yorliqdagi miqdorni ovqatdan va boshqa qoʻshimchalardan kelayotganiga qoʻshib hisoblang.",
          ],
          ru: [
            "Нормы NIH ODS по кальцию: 1000 мг для женщин 19–50 лет и 1200 мг после 51 года. По витамину D: 15 мкг (600 МЕ) в 19–70 лет и 20 мкг (800 МЕ) после 71 года. После менопаузы плотность костной ткани естественным образом меняется, поэтому в этот период полезно следить за кальцием и D в рационе.",
            "Кальций поступает в основном из молочных продуктов, айрана, йогурта, сыра, некоторых зелёных овощей и сардин. Принимать много сразу не нужно: за один приём лучше усваивается не более 500 мг. Витамин D получают от солнца, жирной рыбы и яичного желтка; зимой и в закрытой одежде солнца достаётся мало. О сочетании обоих — в статье «Кальций и витамин D3 вместе».",
            "Верхние границы тоже существуют: по NIH ODS, для кальция у взрослых — 2000–2500 мг, для витамина D — 100 мкг (4000 МЕ). Количество на этикетке складывайте с тем, что приходит из еды и других добавок.",
          ],
        },
      },
      {
        heading: { uz: "Vitamin B12 va boshqa holatlar", ru: "Витамин B12 и особые случаи" },
        paragraphs: {
          uz: [
            "Vitamin B12 deyarli faqat hayvon mahsulotlarida (goʻsht, baliq, tuxum, sut) bor. NIH ODS kattalar uchun 2,4 mkg meʼyorini koʻrsatadi. Vegetarian va vegan ovqatlanadigan ayollar uchun B12 boyitilgan mahsulot yoki qoʻshimcha orqali olinishi kerak boʻlgan asosiy modda; 50 yoshdan keyin esa soʻrilish susayishi mumkin.",
            "Homiladorlik va emizish davrida meʼyorlar oshadi, shuning uchun bu davr uchun maxsus tarkibli mahsulot kerak. Katalogimizda Swiss Energy Prenatal Forte bor, lekin uni tanlash — ginekolog bilan kelishiladigan qaror. Hayz davrida kuchli qon ketish, doimiy charchoq yoki soch toʻkilishi kabi holatlarda esa avval sababni shifokor aniqlaydi, vitamin tanlash keyingi qadam.",
          ],
          ru: [
            "Витамин B12 содержится почти только в продуктах животного происхождения (мясо, рыба, яйца, молоко). NIH ODS указывает норму для взрослых — 2,4 мкг. Для женщин, питающихся вегетарианскими и веганскими продуктами, B12 — главное вещество, которое нужно получать с обогащёнными продуктами или добавкой; после 50 лет усвоение может снижаться.",
            "При беременности и кормлении нормы растут, поэтому для этого периода нужен специальный состав. В нашем каталоге есть Swiss Energy Prenatal Forte, но выбор его — решение, которое согласуют с гинекологом. При обильных менструациях, постоянной усталости или выпадении волос сначала причину устанавливает врач, а выбор витаминов — следующий шаг.",
          ],
        },
      },
      {
        heading: { uz: "Yorliqni qanday oʻqish va nima tanlash", ru: "Как читать этикетку и что выбрать" },
        paragraphs: {
          uz: [
            "Birinchi qadam: yorliqdagi har bir moddaning miqdori va kunlik qiymatga nisbatini (%) koʻring. 100 foiz atrofi — odatdagi meʼyor; bir necha yuz foiz esa yuqori dozani bildiradi va boshqa manbalar bilan yigʻilganda chegaradan oshishi mumkin. Ikkinchi qadam: bitta mahsulotda oʻzingizga kerak boʻlmagan koʻp modda boʻlsa, uni tanlash shart emas.",
            "Katalogimizdan umumiy kunlik yordam uchun Dr. Frei Multivitamins + Biotin shipuchi tabletkasi (A, B guruhi, C, D3, E, PP, biotin; 14+) mos kelishi mumkin. Suyak va tishlar uchun Swiss Energy Calcivit (kalsiy + D3 + K2 va boshqa minerallar; yorliqqa qarang) mavjud. Soch, tirnoq va teri holatiga eʼtibor beradigan ayollar uchun Swiss Energy Hair Nail & Skin (biotin, sink, B vitaminlari, aminokislotalar) bor. Halol eslatma: alohida temir tabletkasi katalogda hozircha yoʻq; temir masalasini shifokor bilan hal qiling.",
            "Yana bir amaliy maslahat: yorliqdagi «tavsiya etilgan kunlik qiymat» (%) odatda Yevropa meʼyoriga nisbatan beriladi, shuning uchun u yuqoridagi NIH ODS raqamlaridan farq qilishi mumkin. Ikkala manbani solishtirish shart emas — muhimi, bir kunda bir nechta qoʻshimchadan kelgan miqdorni qoʻshib hisoblash va uzoq muddat ichishdan oldin shifokor bilan gaplashish.",
          ],
          ru: [
            "Первый шаг: посмотрите количество каждого вещества и его долю от суточного значения (%). Около 100% — обычная норма; несколько сотен процентов означают высокую дозу, которая в сумме с другими источниками может превысить границу. Второй шаг: если в продукте много веществ, которые вам не нужны, брать его необязательно.",
            "Из нашего каталога для общей ежедневной поддержки может подойти шипучий Dr. Frei Multivitamins + Biotin (A, группа B, C, D3, E, PP, биотин; 14+). Для костей и зубов есть Swiss Energy Calcivit (кальций + D3 + K2 и другие минералы; состав смотрите на этикетке). Для тех, кто обращает внимание на состояние волос, ногтей и кожи, есть Swiss Energy Hair Nail & Skin (биотин, цинк, витамины группы B, аминокислоты). Честное уточнение: отдельных таблеток железа в каталоге пока нет; вопрос железа решайте с врачом.",
            "Ещё один практический совет: «рекомендуемое суточное значение» (%) на этикетке обычно рассчитано по европейским нормам, поэтому может отличаться от цифр NIH ODS выше. Сравнивать оба источника не обязательно — важнее сложить количество из нескольких добавок за день и поговорить с врачом перед долгим приёмом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Ayollar kuniga multivitamin ichishi shartmi? Yoʻq. Agar ovqatlanish xilma-xil boʻlsa, koʻpchilik uchun shart emas; multivitamin ratsiondagi kichik boʻshliqlar uchun qulay variant boʻlishi mumkin.",
            "Qaysi yoshdan boshlab kalsiy va D ga koʻproq eʼtibor berish kerak? Meʼyor 51 yoshdan keyin kalsiy uchun oshadi, 71 yoshdan keyin D uchun oshadi; lekin ratsionni bu yoshgacha ham tekshirish foydali.",
            "Vitaminlarni hayz paytida ichish mumkinmi? Odatda qoʻshimcha ichishni toʻxtatish shart emas, lekin hayz kuchli yoki ogʻriqli boʻlsa shifokorga murojaat qiling.",
            "Vitaminni nonushtadan keyin ichgan maʼqulmi? Koʻpchilik multivitamin ovqat bilan qulayroq; yoʻriqnomada boshqa talab boʻlsa, unga amal qiling.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Нужно ли женщинам ежедневно принимать мультивитамин? Нет. При разнообразном питании большинству не обязательно; мультивитамин может быть удобным вариантом для небольших пробелов в рационе.",
            "С какого возраста стоит больше внимания уделять кальцию и D? Норма кальция растёт после 51 года, норма D — после 71 года; но проверять рацион полезно и раньше.",
            "Можно ли принимать витамины во время менструации? Обычно прекращать приём добавки не нужно, но при обильных или болезненных менструациях обратитесь к врачу.",
            "Лучше принимать витамины после завтрака? Большинство мультивитаминов удобнее с едой; если в инструкции указано иное, следуйте ей.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-multivitamins-biotin-20", "swiss-energy-calcivit-30", "swiss-energy-hair-nail-skin-30"],
    relatedArticleSlugs: ["temir-nima-uchun-kerak", "foliy-kislota-nima-uchun-kerak", "kalsiy-va-vitamin-d3-birga"],
  },
  {
    slug: "vitaminlar-yogda-va-suvda-eriydigan-farqi",
    date: "2026-11-30",
    imageSeed: "bank-carrots-vitamin-a",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Yogʻda va suvda eriydigan vitaminlar: farqi",
      ru: "Жирорастворимые и водорастворимые витамины",
    },
    excerpt: {
      uz: "Qaysi vitaminlar yogʻda eriydi (A, D, E, K), qaysilari suvda (B guruhi va C), ular tanada qanday saqlanadi, qachon va nima bilan ichish kerak: NIH va EFSA maʼlumotlari.",
      ru: "Какие витамины жирорастворимые (A, D, E, K), а какие водорастворимые (группа B и C), как они хранятся в организме, когда и с чем их принимать: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: asosiy farq", ru: "Коротко: главное различие" },
        paragraphs: {
          uz: [
            "Yogʻda eriydigan vitaminlar — A, D, E va K. Suvda eriydigan vitaminlar — B guruhi vitaminlari va vitamin C. Asosiy amaliy farq ikkita: yogʻda eriydiganlar yogʻli ovqat bilan yaxshiroq soʻriladi va tanada (jigar, yogʻ toʻqimasi) zaxira boʻlib qoladi; suvda eriydiganlarning koʻpi esa zaxirada kam qoladi va ortigʻi siydik bilan chiqib ketadi.",
            "Bu farq vitaminni qachon ichishga ham, yuqori chegarani hisoblashga ham taʼsir qiladi. Quyida har bir guruh, ularning ovqat manbalari, qoʻshimchani qanday qabul qilish va nimaga eʼtibor berish kerakligi NIH Dietary Supplements ofisi (NIH ODS) va EFSA maʼlumotlari asosida tushuntirilgan.",
          ],
          ru: [
            "Жирорастворимые витамины — A, D, E и K. Водорастворимые — витамины группы B и витамин C. Практических различий два: жирорастворимые лучше усваиваются с жирной пищей и откладываются в организме (печень, жировая ткань); водорастворимые в основном запасаются слабо, а излишки выводятся с мочой.",
            "Эта разница влияет и на то, когда принимать витамин, и на расчёт верхней границы. Ниже по каждой группе — пищевые источники, правила приёма добавок и на что обращать внимание, на основе данных Управления пищевых добавок NIH (NIH ODS) и EFSA.",
          ],
        },
      },
      {
        heading: { uz: "Yogʻda eriydigan vitaminlar: A, D, E, K", ru: "Жирорастворимые витамины: A, D, E, K" },
        paragraphs: {
          uz: [
            "Vitamin A koʻrish, teri va immun tizimning normal ishiga hissa qoʻshadi; manbalari — jigar, tuxum, sut, sabzi va qovoq (karotinoidlar shaklida). Vitamin D kalsiy almashinuvi va suyaklarga, quyosh nuri, yogʻli baliq va tuxum sarigʻi orqali keladi. Vitamin E hujayralarni oksidlovchi stressdan himoya qilishga hissa qoʻshadi; yongʻoq, urugʻ va oʻsimlik yogʻlarida koʻp. Vitamin K qon ivishi va suyaklar uchun kerak; yashil bargli sabzavotlarda bor.",
            "Bu vitaminlar ichakda yogʻ bilan birga soʻriladi, shuning uchun qoʻshimchani yogʻi bor ovqat (tuxum, yogʻli baliq, yongʻoq, qatiq) bilan ichish qulayroq. NIH ODS vitamin D va E uchun bunday tavsiyani alohida taʼkidlaydi. Bunday vitaminlar ovqat bilan juda kam yogʻ olinadigan parhezda yoki yogʻ soʻrilishi buzilgan holatlarda yetishmasligi mumkin.",
          ],
          ru: [
            "Витамин A способствует нормальной работе зрения, кожи и иммунной системы; источники — печень, яйца, молоко, морковь и тыква (в форме каротиноидов). Витамин D связан с обменом кальция и состоянием костей, поступает от солнца, жирной рыбы и яичного желтка. Витамин E способствует защите клеток от окислительного стресса; его много в орехах, семенах и растительных маслах. Витамин K нужен для свёртывания крови и костей; содержится в зелёных листовых овощах.",
            "Эти витамины всасываются в кишечнике вместе с жиром, поэтому добавку удобнее принимать с едой, содержащей жир (яйца, жирная рыба, орехи, йогурт). NIH ODS отдельно указывает это для витаминов D и E. Нехватка таких витаминов возможна при рационе с очень малым количеством жира или при нарушении всасывания жиров.",
          ],
        },
      },
      {
        heading: { uz: "Suvda eriydigan vitaminlar: B guruhi va C", ru: "Водорастворимые витамины: группа B и C" },
        paragraphs: {
          uz: [
            "B guruhiga B1, B2, B3 (niatsin, PP), B5, B6, B7 (biotin), B9 (foliy) va B12 kiradi; ular energiya almashinuvi va asab tizimining normal ishiga hissa qoʻshadi. Vitamin C immun tizimning normal ishiga, kollagen hosil boʻlishiga hissa qoʻshadi va temirning soʻrilishini yaxshilaydi. Manbalar: dukkaklilar, yormalar, goʻsht, tuxum, sut (B guruhi); sitrus, bolgar qalampiri, kivi, qora smorodina (C).",
            "Suvda eriydigan vitaminlar kundalik taʼminotni talab qiladi: tana ularning koʻpini zaxiralamaydi. Istisno — vitamin B12, u jigarda bir necha yilga yetadigan zaxira boʻlib qoladi. Issiqlik va suv bilan ishlov berish ularni kamaytirishi mumkin: sabzavotni uzoq qaynatsangiz, vitamin C va foliyning bir qismi qaynatma suvga oʻtadi.",
          ],
          ru: [
            "К группе B относятся B1, B2, B3 (ниацин, PP), B5, B6, B7 (биотин), B9 (фолат) и B12; они способствуют нормальному энергетическому обмену и работе нервной системы. Витамин C способствует нормальной работе иммунной системы, образованию коллагена и улучшает усвоение железа. Источники: бобовые, крупы, мясо, яйца, молоко (группа B); цитрусовые, болгарский перец, киви, чёрная смородина (C).",
            "Водорастворимым витаминам нужно ежедневное поступление: организм в основном их не запасает. Исключение — витамин B12, он накапливается в печени с запасом на несколько лет. Тепловая и водная обработка может снижать их количество: при долгой варке овощей часть витамина C и фолата переходит в отвар.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara: nega «suvda eriydi — zararsiz» emas", ru: "Верхняя граница: почему «водорастворимый» не значит «безвредный»" },
        paragraphs: {
          uz: [
            "Koʻpchilik «ortigʻi siydik bilan chiqadi» deb oʻylaydi, lekin bu xavfsizlik kafolati emas. NIH ODS vitamin C uchun kattalarda yuqori chegara sifatida 2000 mg ni koʻrsatadi: undan oshsa, ichak xafagarchiligi va yengil xavf bor. Vitamin B6 ning uzoq muddatli yuqori dozalari asab tolalariga taʼsir qilishi mumkinligi qayd etilgan; EFSA bu chegarani yaqinda ancha pasaytirgan («Vitamin B6: nima uchun kerak va yuqori chegara» maqolasi).",
            "Yogʻda eriydigan vitaminlarda xavf boshqacha: ortigʻi zaxirada yigʻiladi. NIH ODS ga koʻra tayyor retinol shaklidagi vitamin A uchun kattalarda chegara 3000 mkg RAE, vitamin D uchun 100 mkg (4000 XB), vitamin E (qoʻshimcha tokoferol) uchun 1000 mg; vitamin K uchun chegara belgilanmagan, lekin u qon suyultiruvchi dori qabul qiladiganlar uchun muhim. Karotinoid shaklidagi A (sabzi, qovoq) ovqatdan olinganda chegara hisobiga kirmaydi.",
            "Xulosa: ikkala guruhda ham yorliqdagi miqdorni ovqat va boshqa qoʻshimchalardan kelayotganiga qoʻshib hisoblang. Umumiy qoidalar: «Vitaminlarni ortiqcha ichish: yuqori chegaralar» maqolasida.",
          ],
          ru: [
            "Многие думают, что «излишек выводится с мочой», но это не гарантия безопасности. NIH ODS указывает верхнюю границу для витамина C у взрослых — 2000 мг: выше возможны расстройства кишечника. Отмечено, что длительные высокие дозы витамина B6 могут влиять на нервные волокна; EFSA недавно заметно снизила эту границу (статья «Витамин B6: для чего нужен и верхняя граница»).",
            "У жирорастворимых витаминов риск иной: излишек накапливается в запасах. По NIH ODS, для готового ретинола (витамин A) граница у взрослых — 3000 мкг RAE, для витамина D — 100 мкг (4000 МЕ), для витамина E (добавочный токоферол) — 1000 мг; для витамина K граница не установлена, но он важен тем, кто принимает препараты, влияющие на свёртывание крови. Витамин A в форме каротиноидов (морковь, тыква) из еды в эту границу не входит.",
            "Вывод: в обеих группах количество на этикетке складывайте с тем, что поступает из еды и других добавок. Общие правила — в статье «Избыток витаминов: верхние границы».",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchani qanday qabul qilish", ru: "Как принимать добавки" },
        paragraphs: {
          uz: [
            "Yogʻda eriydigan vitaminlar (A, D, E, K) — yogʻli ovqat bilan. Suvda eriydiganlar (B va C) — ovqat bilan yoki undan keyin, agar yoʻriqnomada boshqacha koʻrsatilmagan boʻlsa. Shipuchi tabletkalarni bir stakan suvda eritib ichish odatiy; bunda suyuqlik miqdorini ham hisobga oling.",
            "Bir mahsulotda ikkala guruh birga boʻlishi odatiy hol. Masalan, Dr. Frei Gold tabletkasida yorliq boʻyicha vitamin A, E (yogʻda eriydi), vitamin C (suvda eriydi), sink va lyutein bor. Bunday kompleksni ovqat bilan ichish eng qulay. Sof vitamin C 550 mg shipuchi tabletkasi uchun yoʻriqnomada kuniga 1 marta, ovqat paytida yoki darhol keyin ichish koʻrsatilgan.",
            "Vitamin D va K bilan kalsiy kompleksi (masalan, Swiss Energy Calcivit: kalsiy + D3 + K2, sekin chiqarilish) ham yoʻriqnomadagi vaqtga qarab ichiladi. Qon suyultiruvchi dori qabul qilsangiz, vitamin K ni boshlashdan oldin shifokor bilan maslahatlashing.",
          ],
          ru: [
            "Жирорастворимые витамины (A, D, E, K) — с жирной едой. Водорастворимые (B и C) — во время или после еды, если в инструкции не указано иное. Шипучие таблетки принимают растворённой в стакане воды; учитывайте и этот объём жидкости.",
            "Обе группы вместе в одном продукте — обычное дело. Например, в таблетке Dr. Frei Gold по этикетке есть витамины A, E (жирорастворимые), витамин C (водорастворимый), цинк и лютеин. Такой комплекс удобнее всего принимать с едой. Для шипучих таблеток чистого витамина C 550 мг в инструкции указан приём 1 раз в день во время или сразу после еды.",
            "Комплекс кальция с витаминами D и K (например, Swiss Energy Calcivit: кальций + D3 + K2, замедленное высвобождение) принимают по времени, указанному в инструкции. Если вы принимаете препараты, влияющие на свёртывание крови, перед началом приёма витамина K проконсультируйтесь с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Ovqatdan yetarli olish: amaliy misollar", ru: "Как получать достаточно из еды: примеры" },
        paragraphs: {
          uz: [
            "Qoʻshimcha tanlashdan oldin tabaqni koʻrib chiqish foydali. Yogʻda eriydigan vitaminlar uchun: nonushtada tuxum va qatiq, tushlikda sabzi yoki qovoqli salat zaytun yoki paxta yogʻi bilan, kechki ovqatda yashil bargli sabzavot — bu oddiy kombinatsiya A, D, E va K ning ovqatdan soʻrilishiga sharoit yaratadi. Quruq, juda kam yogʻli parhezda esa bu vitaminlar yaxshi soʻrilmaydi.",
            "Suvda eriydigan vitaminlar uchun: har kuni dukkaklilar, yormalar va sut mahsulotlari (B guruhi), hamda xom yoki yengil ishlov berilgan sabzavot va mevalar (C va foliy). Sabzavotni uzoq qaynatish oʻrniga bugʻda pishirish, shoʻrvada esa suyuqlikni ham ichish vitaminning bir qismini saqlashga yordam beradi.",
            "Agar ovqatlanishingiz cheklangan boʻlsa — vegetarian, kam yogʻli yoki kam xilma-xil — qaysi vitamin yetishmasligi mumkinligini shifokor yoki dietolog bilan aniqlang. Oʻzboshimchalik bilan «hamma narsani» ichishdan koʻra bitta-ikkita aniq boʻshliqni yopish mantiqliroq.",
          ],
          ru: [
            "Прежде чем выбирать добавку, полезно посмотреть на тарелку. Для жирорастворимых витаминов: на завтрак яйцо и йогурт, на обед салат из моркови или тыквы с оливковым или хлопковым маслом, на ужин зелёные листовые овощи — такое простое сочетание создаёт условия для усвоения A, D, E и K из еды. При очень сухом, маложирном питании эти витамины усваиваются плохо.",
            "Для водорастворимых витаминов: ежедневно бобовые, крупы и молочные продукты (группа B), а также сырые или слегка обработанные овощи и фрукты (C и фолат). Вместо долгой варки овощей лучше готовить на пару, а суп с овощами пить вместе с бульоном — так часть витаминов сохраняется.",
            "Если питание ограничено — вегетарианское, маложирное или однообразное — вместе с врачом или диетологом определите, каких витаминов может не хватать. Закрыть один-два конкретных пробела разумнее, чем самостоятельно принимать «всё подряд».",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin D va C ni birga ichish mumkinmi? Ha, ular bir-biriga xalaqit bermaydi; faqat umumiy miqdor chegaradan oshmasin.",
            "Suvda eriydigan vitaminni ertalab, yogʻda eriydiganini kechqurun ichish shartmi? Shart emas; muhimi — yogʻ boʻlgan ovqat bilan va yoʻriqnomada koʻrsatilgan tartibda.",
            "Bolalar uchun ham shu qoidalar amalga oshadimi? Umumiy mantiq bir xil, lekin bolalar uchun meʼyor va chegara boshqacha; miqdorni pediatr belgilaydi.",
            "Qaysi vitaminlar tanada eng uzoq saqlanadi? Yogʻda eriydiganlar va vitamin B12; shuning uchun ularni «ehtiyot uchun» yuqori dozada ichish tavsiya etilmaydi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Можно ли принимать витамины D и C вместе? Да, они не мешают друг другу; главное, чтобы общее количество не превышало границу.",
            "Нужно ли пить водорастворимые витамины утром, а жирорастворимые вечером? Не обязательно; важно принимать с едой, содержащей жир, и по схеме из инструкции.",
            "Действуют ли эти правила для детей? Общая логика та же, но нормы и границы для детей другие; количество определяет педиатр.",
            "Какие витамины дольше всего хранятся в организме? Жирорастворимые и витамин B12; поэтому принимать их «про запас» в высоких дозах не рекомендуется.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-gold-vitamins-20", "swiss-energy-vitamin-c-20", "swiss-energy-calcivit-30"],
    relatedArticleSlugs: ["vitaminlarni-ortiqcha-ichish-yuqori-chegaralar", "vitaminlarni-qachon-ichish-kerak", "vitamin-a-nima-uchun-kerak"],
  },
  {
    slug: "vitaminlarni-birga-ichish-mumkinmi-moslik",
    date: "2026-11-30",
    imageSeed: "bank2-pill-organizer",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitaminlarni birga ichish mumkinmi: moslik",
      ru: "Совместимость витаминов: что можно принимать вместе",
    },
    excerpt: {
      uz: "Qaysi vitamin va minerallar birga yaxshi ishlaydi (C va temir, D va kalsiy), qaysilari bir-birining soʻrilishiga xalaqit beradi (kalsiy va temir, sink va mis) va qanday tartibda ichish qulay.",
      ru: "Какие витамины и минералы хорошо работают вместе (C и железо, D и кальций), а какие мешают усвоению друг друга (кальций и железо, цинк и медь) и как удобнее распределить приём.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: koʻpchilik vitaminlar bir-biriga xalaqit bermaydi", ru: "Коротко: большинство витаминов друг другу не мешают" },
        paragraphs: {
          uz: [
            "Savolga qisqa javob: oddiy kundalik miqdordagi koʻpchilik vitamin va minerallarni bir kunda ichish mumkin — multivitamin komplekslari aynan shunday tuzilgan. Bir-birining soʻrilishiga sezilarli taʼsir qiladigan juftliklar kam, va ular asosan yuqori dozalarda yoki bitta moddani alohida koʻp ichganda koʻrinadi.",
            "Quyida NIH Dietary Supplements ofisi (NIH ODS) maʼlumotlari asosida uch guruh keltirilgan: bir-birini qoʻllab-quvvatlaydigan juftliklar, yuqori dozada xalaqit beradigan juftliklar va vaqtni ajratish tavsiya etiladigan holatlar. Dori qabul qilayotgan boʻlsangiz, bu maqola shifokor yoki farmatsevt maslahatini almashtirmaydi.",
          ],
          ru: [
            "Короткий ответ: большинство витаминов и минералов в обычных суточных количествах можно принимать в один день — мультивитаминные комплексы устроены именно так. Пар, заметно влияющих на усвоение друг друга, немного, и проявляются они в основном при высоких дозах или при отдельном приёме большого количества одного вещества.",
            "Ниже по данным Управления пищевых добавок NIH (NIH ODS) приведены три группы: пары, которые поддерживают друг друга, пары, мешающие друг другу при высоких дозах, и случаи, когда рекомендуют разнести приём по времени. Если вы принимаете лекарства, статья не заменяет совет врача или фармацевта.",
          ],
        },
      },
      {
        heading: { uz: "Birgalikda yaxshi ishlaydigan juftliklar", ru: "Пары, которые хорошо работают вместе" },
        paragraphs: {
          uz: [
            "Vitamin C va temir: NIH ODS ga koʻra vitamin C bir ovqatdagi gemsiz (oʻsimlik) temirning soʻrilishini yaxshilaydi. Shuning uchun nuxat yoki ismaloqli taomni limon yoki bolgar qalampiri bilan yeyish qulay.",
            "Vitamin D va kalsiy: vitamin D ichakda kalsiyning soʻrilishiga hissa qoʻshadi, ikkalasi suyaklar uchun birga ishlaydi. Shu sababli kalsiy qoʻshimchalari koʻpincha D3 bilan birga chiqariladi. Kalsiy, D3 va K2 uygʻunligi haqida «Kalsiy va vitamin D3 birga» maqolasida yozilgan.",
            "Yogʻda eriydigan vitaminlar (A, D, E, K) va yogʻ: bu vitaminlar ovqatdagi yogʻ bilan yaxshiroq soʻriladi, shuning uchun ularni yogʻli taom bilan ichish qulay. Magniy va vitamin B6 ham koʻpincha bir mahsulotda uchraydi; EFSA ularning har biri asab tizimining normal ishiga hissa qoʻshadi deb tan oladi.",
          ],
          ru: [
            "Витамин C и железо: по данным NIH ODS, витамин C улучшает усвоение негемового (растительного) железа в одном приёме пищи. Поэтому блюдо с нутом или шпинатом удобно есть с лимоном или болгарским перцем.",
            "Витамин D и кальций: витамин D способствует усвоению кальция в кишечнике, оба работают для костей вместе. Поэтому добавки кальция часто выпускают с D3. О сочетании кальция, D3 и K2 — в статье «Кальций и витамин D3 вместе».",
            "Жирорастворимые витамины (A, D, E, K) и жир: эти витамины лучше усваиваются с жиром из еды, поэтому их удобно принимать с жирным блюдом. Магний и витамин B6 тоже часто встречаются в одном продукте; EFSA признаёт, что каждый из них способствует нормальной работе нервной системы.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori dozada xalaqit beradigan juftliklar", ru: "Пары, которые мешают друг другу при высоких дозах" },
        paragraphs: {
          uz: [
            "Kalsiy va temir: NIH ODS temir haqidagi maʼlumotida kalsiy temirning soʻrilishini kamaytirishi mumkinligini qayd etadi. Oddiy ovqatdagi miqdorlarda bu muhim emas, lekin alohida temir va kalsiy qoʻshimchalarini ichsangiz, ularni turli ovqatlarda ichish qulayroq. Temir qabul qilayotgan boʻlsangiz, bu tartibni shifokor bilan kelishing.",
            "Sink va mis: NIH ODS ga koʻra sinkning yuqori dozalarini uzoq vaqt ichish misning soʻrilishiga xalaqit berib, mis yetishmovchiligiga olib kelishi mumkin. Sink uchun kattalarda yuqori chegara 40 mg. Dr. Frei Gold tarkibida bir tabletkada 10 mg sink bor — bu kunlik qiymat darajasi, chegaradan ancha past; muhimi, bir kunda bir necha sink manbasini qoʻshib yubormaslik.",
            "Choy va qahva: ulardagi polifenollar gemsiz temirning soʻrilishini kamaytiradi. Agar sizga temir kerak boʻlsa, choy-qahvani temirli ovqatdan bir oz oʻtgach ichish mumkin. Qahva va vitaminlar haqida batafsil: «Kuniga qancha qahva ichsa boʻladi» maqolasi.",
          ],
          ru: [
            "Кальций и железо: в материале NIH ODS о железе отмечено, что кальций может снижать усвоение железа. В количествах из обычной еды это не важно, но если вы принимаете отдельные добавки железа и кальция, удобнее разнести их на разные приёмы пищи. Если вы принимаете железо, схему согласуйте с врачом.",
            "Цинк и медь: по данным NIH ODS, длительный приём высоких доз цинка может мешать усвоению меди и приводить к её дефициту. Верхняя граница цинка для взрослых — 40 мг. В одной таблетке Dr. Frei Gold по этикетке 10 мг цинка — это уровень суточного значения, заметно ниже границы; важно не складывать за день несколько источников цинка.",
            "Чай и кофе: содержащиеся в них полифенолы снижают усвоение негемового железа. Если вам нужно железо, чай и кофе можно пить чуть позже после железосодержащей еды. Подробнее о кофе — в статье «Сколько кофе можно пить в день».",
          ],
        },
      },
      {
        heading: { uz: "Dori bilan birga: nimani aniqlash kerak", ru: "Вместе с лекарствами: что уточнить" },
        paragraphs: {
          uz: [
            "Vitaminlar va minerallar baʼzi dorilar bilan oʻzaro taʼsirlashishi mumkin. NIH ODS vitamin K haqida: u qon ivishiga taʼsir qiladi, shuning uchun qon suyultiruvchi dori qabul qiladiganlar uchun miqdor barqaror boʻlishi muhim. Kalsiy, temir va magniy kabi minerallar esa baʼzi dorilarning (masalan, qalqonsimon bez dorilari va baʼzi antibiotiklar) soʻrilishiga xalaqit berishi mumkin.",
            "Shuning uchun doimiy dori qabul qilsangiz, har qanday yangi qoʻshimchani boshlashdan oldin shifokor yoki farmatsevtdan qoʻshimcha va dorini qanday vaqt oraligʻi bilan ichish kerakligini soʻrang. Bu — «ehtiyot shart» emas, balki oddiy amaliy qadam.",
          ],
          ru: [
            "Витамины и минералы могут взаимодействовать с некоторыми лекарствами. По NIH ODS, витамин K влияет на свёртывание крови, поэтому тем, кто принимает препараты, влияющие на свёртывание, важна стабильность его количества. Минералы вроде кальция, железа и магния могут мешать усвоению некоторых лекарств (например, препаратов для щитовидной железы и некоторых антибиотиков).",
            "Поэтому при постоянном приёме лекарств перед началом любой новой добавки спросите врача или фармацевта, с каким интервалом принимать добавку и препарат. Это не «перестраховка», а обычный практический шаг.",
          ],
        },
      },
      {
        heading: { uz: "Amaliy tartib: oddiy sxema", ru: "Практика: простая схема" },
        paragraphs: {
          uz: [
            "Koʻpchilik uchun ishlaydigan oddiy yondashuv: ertalab nonushta bilan multivitamin yoki vitamin C, kechki ovqat bilan kalsiy yoki yogʻda eriydigan vitamin D/K, magniyni esa yoʻriqnomada koʻrsatilgan vaqtda. Uzun roʻyxat tuzmang: har bir qoʻshimcha uchun aniq sabab boʻlishi kerak.",
            "Mahsulot tanlashda yorliq muhim: Dr. Frei Multivitamins + Biotin (A, B guruhi, C, D3, E, PP, biotin) bir tabletkada koʻp moddani beradi, shuning uchun yana alohida vitamin C yoki D ni qoʻshishdan oldin umumiy miqdorni hisoblang. Swiss Energy Vitamin C 550 mg yoʻriqnomaga koʻra kuniga 1 marta ovqat paytida yoki darhol keyin ichiladi. Swiss Energy Calcivit esa kalsiy, D3 va K2 ni bir kapsulada beradi, shuning uchun alohida kalsiy qoʻshishdan oldin ham yigʻindini koʻring.",
            "Yana bir odat: yangi qoʻshimchani boshlaganda uni bir-ikki hafta oʻz holicha kuzating. Agar ichak xafagarchiligi, koʻngil aynishi yoki boshqa noqulaylik sezilsa, miqdorni yoki vaqtini oʻzgartirishdan oldin yoʻriqnomani qayta oʻqing va shifokor yoki farmatsevtdan maslahat soʻrang. Bir vaqtning oʻzida bir nechta yangi mahsulotni boshlamaslik sababni aniqlashni osonlashtiradi.",
            "Va nihoyat, qoʻshimchani saqlash qoidalarini unutmang: qadoqni quruq, salqin va bolalar yetmaydigan joyda saqlang, yaroqlilik muddatini tekshiring va ochilgan shipuchi tabletka naychasini mahkam yoping.",
          ],
          ru: [
            "Простой подход, который подходит многим: утром с завтраком мультивитамин или витамин C, с ужином — кальций или жирорастворимые D/K, а магний — в то время, которое указано в инструкции. Не составляйте длинный список: у каждой добавки должна быть понятная причина.",
            "При выборе продукта важна этикетка: Dr. Frei Multivitamins + Biotin (A, группа B, C, D3, E, PP, биотин) даёт много веществ в одной таблетке, поэтому прежде чем добавлять отдельно витамин C или D, посчитайте общее количество. Swiss Energy Vitamin C 550 мг по инструкции принимают 1 раз в день во время или сразу после еды. Swiss Energy Calcivit содержит кальций, D3 и K2 в одной капсуле, поэтому перед добавлением отдельного кальция тоже посмотрите на сумму.",
            "Ещё одна привычка: начиная новую добавку, понаблюдайте за самочувствием одну-две недели. Если появились расстройство кишечника, тошнота или другой дискомфорт, прежде чем менять количество или время приёма, перечитайте инструкцию и спросите совет врача или фармацевта. Не начинайте несколько новых продуктов одновременно — так проще понять причину.",
            "И не забывайте о хранении: держите упаковку в сухом, прохладном месте, недоступном для детей, проверяйте срок годности и плотно закрывайте тубу с шипучими таблетками после использования.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp uchraydigan fikrlar va xatolar", ru: "Распространённые заблуждения" },
        paragraphs: {
          uz: [
            "Birinchi xato — «qancha koʻp boʻlsa, shuncha yaxshi» deb bir nechta mahsulotni qoʻshib ichish. Multivitamin, alohida vitamin C, B-kompleks va «energetik» ichimlik bir vaqtda ichilsa, yigʻindi sezilmay chegaradan oshishi mumkin. Har yangi mahsulotdan oldin yorliqni tekshirib, miqdorlarni daftarga yozib borish yordam beradi.",
            "Ikkinchi xato — barcha vitaminlarni bir vaqtda, bir stakan suv bilan, bir marta ichib yuborish. Bu koʻpchilik uchun xavfli emas, lekin minerallarning ayrim juftliklari uchun vaqtni ajratish qulayroq. Uchinchi xato — faqat bir marta, juda yuqori dozada ichib «toʻldirib qoʻyish». Vitaminlar odatda kundalik kichik miqdorda ichilganda yaxshi ishlaydi.",
            "Toʻrtinchi xato — vitamin oʻrniga ovqatlanishni oʻzgartirishni unutish. Qoʻshimcha ratsionning oʻrnini bosmaydi: u faqat aniq boʻshliqni toʻldiradi. Shubha boʻlsa, avval shifokor bilan gaplashib, kerak boʻlsa tahlil topshirish yoʻli eng ishonchli.",
          ],
          ru: [
            "Первая ошибка — «чем больше, тем лучше» и приём сразу нескольких продуктов. Если одновременно принимать мультивитамин, отдельный витамин C, B-комплекс и «энергетик», суммарное количество может незаметно превысить границу. Помогает проверять этикетку каждого нового продукта и записывать количества.",
            "Вторая ошибка — принять все витамины одновременно одним глотком воды. Для большинства это не опасно, но для некоторых пар минералов удобнее разнести время приёма. Третья ошибка — принять один раз очень высокую дозу, чтобы «восполнить запас». Витамины обычно лучше работают при ежедневном приёме небольших количеств.",
            "Четвёртая ошибка — забыть вместо витаминов изменить питание. Добавка не заменяет рацион: она лишь закрывает конкретный пробел. При сомнениях самый надёжный путь — сначала поговорить с врачом и при необходимости сдать анализы.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Barcha vitaminlarni bir vaqtda ichish mumkinmi? Odatdagi miqdorlarda koʻpchilik uchun mumkin; muhimi — umumiy miqdor chegaradan oshmasin va yoʻriqnomadagi shartlar bajarilsin.",
            "Vitamin C va D ni birga ichish zararlimi? Yoʻq, ular bir-biriga xalaqit bermaydi.",
            "Magniy va kalsiyni birga ichish mumkinmi? Ular koʻpincha bir kunda ichiladi; ikkalasi ham yuqori dozada boʻlsa, ularni turli vaqtda ichish va yoʻriqnomaga amal qilish qulayroq.",
            "Vitaminlar orasida tanaffus kerakmi? Doimiy tanaffus shart emas; muddatni mahsulot yoʻriqnomasi va shifokor belgilaydi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Можно ли принимать все витамины одновременно? В обычных количествах большинству можно; главное, чтобы общее количество не превышало границу, а условия из инструкции соблюдались.",
            "Вредно ли принимать витамины C и D вместе? Нет, они не мешают друг другу.",
            "Можно ли принимать магний и кальций вместе? Их часто принимают в один день; если оба в высокой дозе, удобнее разнести по времени и следовать инструкции.",
            "Нужны ли перерывы между курсами витаминов? Постоянные перерывы не обязательны; срок определяют инструкция продукта и врач.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-calcivit-30", "swiss-energy-vitamin-c-20", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["vitaminlarni-qachon-ichish-kerak", "kalsiy-va-vitamin-d3-birga", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
];
