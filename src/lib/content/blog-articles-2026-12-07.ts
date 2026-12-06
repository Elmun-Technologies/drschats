import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-07. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (iron, vitamin B12, folate),
  EFSA authorised health claims. Figures are rounded and approximate.
  Demand: docs/KEYWORDS-2026-11-19.md (temir / kamqonlik 4 550, B12 3 700, foliy kislota 7 520).
  Series: "qaysi mahsulotlarda" (food sources), same intent as the vitamin C / D / zinc / magnesium pieces.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026c: RawArticle[] = [
  {
    slug: "temir-qaysi-mahsulotlarda-kop",
    date: "2026-12-07",
    imageSeed: "bank5-iron-food",
    category: { uz: "Mineral moddalar", ru: "Минералы" },
    categoryKey: "nutrition",
    title: {
      uz: "Temir qaysi mahsulotlarda koʻp: roʻyxat va meʼyor",
      ru: "В каких продуктах много железа: список и норма",
    },
    excerpt: {
      uz: "Temir eng koʻp jigar, goʻsht, dengiz mahsulotlari, dukkakli va yashil bargli sabzavotlarda. Kunlik meʼyor, oʻzlashtirishni nima oshirishi va qoʻshimcha qachon kerak boʻlishi: NIH va EFSA maʼlumotlari.",
      ru: "Больше всего железа в печени, мясе, морепродуктах, бобовых и зелёных листовых овощах. Суточная норма, что влияет на усвоение и когда нужна добавка: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: temir eng koʻp qayerda", ru: "Коротко: где больше всего железа" },
        paragraphs: {
          uz: [
            "Temir eng koʻp mol jigari, qizil goʻsht, ayrim dengiz mahsulotlari (masalan, ustritsa va midiya), dukkaklilar (loviya, yasmiq, noʻxat), tofu, ismaloq va boyitilgan nonushta donlarida bor. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) erkaklar uchun 8 mg, 19–50 yoshdagi ayollar uchun 18 mg. Hayz koʻrish davridagi ayollarda ehtiyoj yuqoriroq, chunki temir qon bilan birga yoʻqotiladi.",
            "Muhim jihat: temir bir xil emas. Hayvon mahsulotlaridagi temir (gem shakli) va oʻsimlik mahsulotlaridagi temir (gemsiz shakl) organizmga turlicha soʻriladi. Shuning uchun «qaysi mahsulotda necha milligramm bor» degan raqamdan tashqari, «bu temir qanchalik oʻzlashadi» degan savol ham muhim. Bu maqolada ikkala jihat tushuntirilgan.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, oʻzlashtirishga taʼsir qiluvchi omillar va qoʻshimcha qachon oʻylab koʻrilishi mumkinligi keltirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; aniq miqdor tayyorlash usuliga va mahsulot turiga qarab farq qiladi.",
          ],
          ru: [
            "Больше всего железа в говяжьей печени, красном мясе, некоторых морепродуктах (например, устрицах и мидиях), бобовых (фасоль, чечевица, нут), тофу, шпинате и обогащённых готовых завтраках. По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма (RDA) для взрослых — 8 мг для мужчин и 18 мг для женщин 19–50 лет. У женщин в период менструаций потребность выше, поскольку железо теряется вместе с кровью.",
            "Важный момент: железо бывает разным. Железо из продуктов животного происхождения (гемовое) и из растительных продуктов (негемовое) усваивается по-разному. Поэтому помимо цифры «сколько миллиграммов в продукте» важен вопрос «насколько это железо усваивается». В статье разобраны оба аспекта.",
            "Ниже — примерное содержание по продуктам, факторы, влияющие на усвоение, и случаи, когда можно рассмотреть добавку. Цифры взяты из таблиц NIH ODS и округлены; точное количество зависит от способа приготовления и вида продукта.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha kattalar uchun RDA: 19 yoshdan oshgan erkaklar 8 mg, 19–50 yoshdagi ayollar 18 mg, 51 yoshdan keyin ayollar 8 mg. Homiladorlikda meʼyor 27 mg, emizish davrida 9 mg (19 yoshdan katta ayollar uchun). Bolalar uchun: 1–3 yoshda 7 mg, 4–8 yoshda 10 mg, 9–13 yoshda 8 mg. Oʻsmir qizlarda hayz boshlangach ehtiyoj ortadi.",
            "Vegetarianlar uchun NIH ODS ehtiyoj taxminan 1,8 barobar yuqori boʻlishi mumkinligini yozadi, chunki oʻsimlik temiri kamroq soʻriladi. Sport bilan jiddiy shugʻullanuvchilar, tez-tez qon topshiruvchilar ham ehtiyotkor boʻlishi kerak.",
            "EFSA temir uchun quyidagi umumiy tasdiqlangan bayonotlarni tan oladi: temir normal bilish funksiyasiga, normal energiya almashinuviga, qizil qon tanachalari va gemoglobinning normal hosil boʻlishiga, kislorodning normal tashilishiga, immun tizimning normal ishlashiga, hujayralar boʻlinishiga hissa qoʻshadi hamda charchoq va holsizlik hissini kamaytirishga hissa qoʻshadi. Bu bayonotlar moddaning normal funksiyalari haqida, kasallik haqida emas.",
          ],
          ru: [
            "RDA для взрослых по NIH ODS: мужчины старше 19 лет — 8 мг, женщины 19–50 лет — 18 мг, женщины после 51 года — 8 мг. При беременности норма 27 мг, при кормлении грудью — 9 мг (для женщин старше 19 лет). Для детей: 1–3 года — 7 мг, 4–8 лет — 10 мг, 9–13 лет — 8 мг. У девочек-подростков потребность растёт с началом менструаций.",
            "Для вегетарианцев NIH ODS указывает, что потребность может быть примерно в 1,8 раза выше, поскольку растительное железо усваивается хуже. Внимательными стоит быть и тем, кто серьёзно занимается спортом или часто сдаёт кровь.",
            "EFSA признаёт для железа следующие общие формулировки: железо способствует нормальной когнитивной функции, нормальному энергетическому обмену, нормальному образованию эритроцитов и гемоглобина, нормальному транспорту кислорода, нормальной работе иммунной системы, делению клеток, а также способствует снижению усталости и утомляемости. Эти формулировки описывают нормальные функции вещества, а не заболевания.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, boyitilgan nonushta donlarining bir porsiyasida 18 mg gacha temir boʻlishi mumkin (yorliqni tekshiring). 85 gramm (3 untsiya) pishirilgan ustritsada taxminan 8 mg, shuncha miqdordagi mol jigarida taxminan 5 mg, dimlangan mol goʻshtida taxminan 2 mg bor.",
            "Oʻsimlik manbalari: yarim piyola konservalangan oq loviyada taxminan 4 mg, pishirilgan yasmiqda taxminan 3 mg, qaynatilgan ismaloqda taxminan 3 mg, qattiq tofuda taxminan 3 mg, konservalangan noʻxatda taxminan 2 mg. 45–69 foiz kakaoli qora shokoladning 85 grammida taxminan 7 mg, bir untsiya (28 g) kajuda taxminan 2 mg, qobigʻi bilan pishirilgan bitta kartoshkada taxminan 2 mg bor.",
            "Tuxum, tovuq goʻshti, yashil noʻxat, boyitilgan guruch va tegirmon unidan non kabi mahsulotlar har porsiyada taxminan 1 mg beradi, lekin kundalik ratsionda koʻp isteʼmol qilingani uchun ulushi sezilarli boʻladi. Ratsionda jigar, goʻsht yoki dukkaklilar muntazam boʻlmasa, bu raqamlar kunlik meʼyorga yetishni qiyinlashtirishi mumkin.",
          ],
          ru: [
            "По таблицам NIH ODS, в одной порции обогащённых готовых завтраков может быть до 18 мг железа (проверяйте этикетку). В 85 граммах (3 унциях) приготовленных устриц — около 8 мг, в такой же порции говяжьей печени — около 5 мг, в тушёной говядине — около 2 мг.",
            "Растительные источники: в половине стакана консервированной белой фасоли около 4 мг, в варёной чечевице около 3 мг, в варёном шпинате около 3 мг, в плотном тофу около 3 мг, в консервированном нуте около 2 мг. В 85 граммах тёмного шоколада с содержанием какао 45–69% около 7 мг, в одной унции (28 г) кешью около 2 мг, в одной запечённой картофелине с кожурой около 2 мг.",
            "Яйцо, курица, зелёный горошек, обогащённый рис и цельнозерновой хлеб дают примерно по 1 мг на порцию, но из-за того, что их едят часто, вклад заметен. Если в рационе нет регулярно печени, мяса или бобовых, набрать суточную норму бывает непросто.",
          ],
        },
      },
      {
        heading: { uz: "Gem va gemsiz temir: qaysi biri yaxshi oʻzlashadi", ru: "Гемовое и негемовое железо: что усваивается лучше" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, goʻsht, parranda va baliqdagi gem temir taxminan 15–35 foiz oʻzlashadi. Oʻsimlik mahsulotlari va boyitilgan oziq-ovqatlardagi gemsiz temir esa taxminan 2–20 foiz oʻzlashadi. Shu sababli bir xil milligrammdagi yasmiq va jigar organizmga turlicha miqdor beradi.",
            "Gemsiz temirning soʻrilishi ovqatning tarkibiga ancha bogʻliq. Mol goʻshti, parranda yoki baliq oʻsimlik temiri bilan birga yeyilsa, oʻsimlik temirining ham soʻrilishi yaxshilanishi mumkin. Shuning uchun yasmiq shoʻrvasiga goʻsht qoʻshish yoki loviya bilan salat tayyorlash ratsionni foydaliroq qiladi.",
          ],
          ru: [
            "По данным NIH ODS, гемовое железо из мяса, птицы и рыбы усваивается примерно на 15–35%. Негемовое железо из растительных продуктов и обогащённой пищи усваивается примерно на 2–20%. Поэтому одинаковое количество миллиграммов в чечевице и в печени даёт организму разное количество железа.",
            "Усвоение негемового железа заметно зависит от состава приёма пищи. Если мясо, птица или рыба съедены вместе с растительным железом, усвоение растительного тоже может улучшаться. Поэтому добавить мясо в чечевичный суп или приготовить салат с фасолью и овощами — разумное решение.",
          ],
        },
      },
      {
        heading: { uz: "Oʻzlashtirishni nima oshiradi va nima kamaytiradi", ru: "Что улучшает и что ухудшает усвоение" },
        paragraphs: {
          uz: [
            "Vitamin C gemsiz temirning soʻrilishini oshiradi: dukkakli yoki ismaloqli taomga bolgar qalampiri, pomidor, limon yoki apelsin qoʻshish oddiy va arzon usul. Bu EFSA bayonoti bilan ham mos: vitamin C temirning oʻzlashtirilishini oshirishga hissa qoʻshadi.",
            "Oʻzlashtirishni pasaytiradigan omillar: choy va qahvadagi polifenollar, donlar va dukkaklilardagi fitatlar, kalsiy (sut mahsulotlari yoki kalsiy qoʻshimchasi). Amaliy maslahat: choy yoki qahvani temirga boy ovqat bilan bir vaqtda emas, ovqatdan bir-ikki soat oʻtgach ichish; dukkaklilarni ivitib, yaxshilab pishirish.",
            "Choʻyan idishda pishirilgan taomga ozgina temir oʻtadi, lekin ratsionni shunga tayanib rejalashtirmang.",
          ],
          ru: [
            "Витамин C повышает усвоение негемового железа: добавить к блюду из бобовых или шпината болгарский перец, помидор, лимон или апельсин — простой и недорогой способ. Это согласуется и с формулировкой EFSA: витамин C способствует усвоению железа.",
            "Ухудшают усвоение полифенолы чая и кофе, фитаты зерновых и бобовых, кальций (молочные продукты или добавка с кальцием). Практический совет: пить чай или кофе не одновременно с железосодержащей едой, а через час-два после неё; бобовые замачивать и хорошо варить.",
            "Небольшое количество железа переходит в еду из чугунной посуды, но строить на этом рацион не стоит.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha qachon va nimaga ehtiyot boʻlish kerak", ru: "Когда нужна добавка и на что обратить внимание" },
        paragraphs: {
          uz: [
            "Koʻpchilik sogʻlom odam uchun asosiy yoʻl — ratsion. Qoʻshimchani homiladorlikda, ratsion cheklangan boʻlsa yoki shifokor qon tahlili asosida tavsiya qilsa oʻylab koʻrish mumkin. Charchoq yoki rangning oqarishi har doim temir yetishmasligi degani emas; buni faqat shifokor tahlil (masalan, ferritin va gemoglobin) bilan aniqlaydi. Oʻzboshimchalik bilan temir ichish xavfli boʻlishi mumkin.",
            "NIH ODS boʻyicha temirning yuqori ruxsat etilgan chegarasi (UL) kattalar uchun kuniga 45 mg. Undan koʻp miqdor ich qotishi, koʻngil aynishi va qorin ogʻrigʻi berishi mumkin. Ortiqcha temir toʻplanadigan holatlar (gemoxromatoz) bor odamlar temir qoʻshimchasini ichmasligi kerak. Temir saqlovchi mahsulotlar bolalar yetmaydigan joyda saqlansin: NIH ODS boʻyicha bu yosh bolalarda zaharlanishning keng tarqalgan sabablaridan biri.",
            "Tarkibida temir boʻlgan komplekslar mavjud: masalan, katalogimizdagi homiladorlar uchun Prenatal Forte kapsulasida etiketkaga koʻra 14 mg temir, Dr. Frei Gold Vitamins tabletkasida 10 mg temir bor. Dozani har doim yorliqdan tekshiring.",
          ],
          ru: [
            "Для большинства здоровых людей основной путь — рацион. Добавку можно рассмотреть при беременности, ограниченном питании или по рекомендации врача на основании анализа крови. Усталость или бледность не всегда означают дефицит железа; это определяет только врач по анализам (например, ферритин и гемоглобин). Принимать железо самостоятельно может быть небезопасно.",
            "По NIH ODS, верхняя допустимая граница (UL) для железа у взрослых — 45 мг в день. Большее количество может вызывать запор, тошноту и боль в животе. Людям с состояниями, при которых железо накапливается (гемохроматоз), добавки с железом принимать нельзя. Продукты с железом храните в недоступном для детей месте: по NIH ODS, это одна из частых причин отравлений у маленьких детей.",
            "Есть комплексы, содержащие железо: например, в капсуле Prenatal Forte для беременных в нашем каталоге по этикетке 14 мг железа, в таблетке Dr. Frei Gold Vitamins — 10 мг. Дозу всегда проверяйте на этикетке.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Anor va olma temirga boy deyishadi, bu rostmi? Ularda temir kam; olma va anor asosan vitamin va tola manbai. Temir manbai sifatida jigar, goʻsht, dukkaklilar va boyitilgan donlar ancha muhimroq.",
            "Temirni qachon ichgan yaxshi? Qoʻshimcha uchun yorliqdagi yoʻriqnomaga amal qiling. NIH ODS bir qancha odamda temir ovqatsiz yaxshi soʻrilishini, lekin oshqozonni bezovta qilishi mumkinligini yozadi; shifokor yoki farmatsevtga murojaat qiling.",
            "Vegetarian temirni yetarli olishi mumkinmi? Ha, dukkaklilar, tofu, yashil bargli sabzavotlar va boyitilgan donlar bilan, vitamin C ga boy mahsulot qoʻshilsa; lekin ehtiyoj yuqoriroq boʻlgani uchun vaqti-vaqti bilan shifokor nazoratidan oʻtish yaxshi.",
            "Kuniga qancha temir ortiqcha? NIH ODS boʻyicha kattalar uchun yuqori chegara 45 mg; dozani yorliqdan tekshiring.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Говорят, что гранат и яблоко богаты железом, это правда? В них железа мало; яблоко и гранат — скорее источники витаминов и клетчатки. Как источники железа гораздо важнее печень, мясо, бобовые и обогащённые злаки.",
            "Когда лучше принимать железо? Для добавки следуйте инструкции на этикетке. NIH ODS пишет, что у части людей железо лучше усваивается натощак, но может раздражать желудок; уточните у врача или фармацевта.",
            "Может ли вегетарианец получать достаточно железа? Да, за счёт бобовых, тофу, зелёных листовых овощей и обогащённых злаков, если добавлять продукты с витамином C; но потребность выше, поэтому время от времени полезно наблюдаться у врача.",
            "Сколько железа в день — это слишком много? По данным NIH ODS, верхняя граница для взрослых — 45 мг; проверяйте дозу на этикетке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-prenatal-forte-60", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["temir-nima-uchun-kerak", "vegetarianlar-uchun-vitaminlar-b12-temir-sink", "vitamin-c-qaysi-mahsulotlarda-kop"],
  },
  {
    slug: "vitamin-b12-qaysi-mahsulotlarda-bor",
    date: "2026-12-07",
    imageSeed: "bank-protein-foods-b12",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin B12 qaysi mahsulotlarda bor: roʻyxat va meʼyor",
      ru: "В каких продуктах есть витамин B12: список и норма",
    },
    excerpt: {
      uz: "Vitamin B12 deyarli faqat hayvon mahsulotlarida: jigar, dengiz mahsulotlari, baliq, goʻsht, sut va tuxum. Kunlik meʼyor, kim uchun oʻzlashtirish qiyinroq va qoʻshimcha qachon kerak boʻlishi: NIH va EFSA.",
      ru: "Витамин B12 содержится почти только в продуктах животного происхождения: печени, морепродуктах, рыбе, мясе, молоке и яйцах. Суточная норма, кому сложнее усваивать и когда нужна добавка: NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: B12 eng koʻp qayerda", ru: "Коротко: где больше всего B12" },
        paragraphs: {
          uz: [
            "Vitamin B12 (kobalamin) tabiiy holda deyarli faqat hayvon mahsulotlarida uchraydi. Eng koʻp: mol jigari va dengiz mahsulotlari (masalan, midiya), keyin baliq (alabalik, losos, tunets), goʻsht, sut mahsulotlari va tuxum. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) 2,4 mkg; bu juda kichik miqdor va bir porsiya baliq yoki goʻsht bilan osongina qoplanadi.",
            "Muhim jihat: oʻsimlik mahsulotlarida (sabzavot, meva, don, dukkakli) B12 tabiiy holda boʻlmaydi. Shu sababli vegetarianlar, ayniqsa vegan ratsioniga oʻtganlar uchun manba masalasi alohida ahamiyatga ega: boyitilgan mahsulotlar yoki qoʻshimcha. Shuningdek, yoshi bilan B12 ni oʻzlashtirish qobiliyati ham oʻzgarishi mumkin.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, oʻzlashtirishga taʼsir qiluvchi omillar va qoʻshimcha qachon oʻylab koʻrilishi mumkinligi keltirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; aniq miqdor mahsulot turiga qarab farq qiladi.",
          ],
          ru: [
            "Витамин B12 (кобаламин) в природе встречается почти исключительно в продуктах животного происхождения. Больше всего его в говяжьей печени и морепродуктах (например, моллюсках), затем в рыбе (форель, лосось, тунец), мясе, молочных продуктах и яйцах. По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма (RDA) для взрослых — 2,4 мкг; это очень небольшое количество, и одной порции рыбы или мяса достаточно, чтобы его покрыть.",
            "Важный момент: в растительных продуктах (овощи, фрукты, злаки, бобовые) B12 в природе нет. Поэтому для вегетарианцев, особенно для тех, кто перешёл на веганский рацион, вопрос источника особенно важен: обогащённые продукты или добавка. Кроме того, с возрастом способность усваивать B12 может меняться.",
            "Ниже — примерное содержание по продуктам, факторы, влияющие на усвоение, и случаи, когда можно рассмотреть добавку. Цифры взяты из таблиц NIH ODS и округлены; точное количество зависит от вида продукта.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA: kattalar uchun 2,4 mkg, homiladorlikda 2,6 mkg, emizish davrida 2,8 mkg. Bolalar uchun: 1–3 yoshda 0,9 mkg, 4–8 yoshda 1,2 mkg, 9–13 yoshda 1,8 mkg. B12 uchun yuqori ruxsat etilgan chegara (UL) belgilanmagan, chunki ortiqchasi odatda siydik bilan chiqadi; baribir dozani yorliqdan tekshirish kerak.",
            "EFSA vitamin B12 uchun quyidagi umumiy tasdiqlangan bayonotlarni tan oladi: B12 normal energiya almashinuviga, asab tizimining normal ishlashiga, normal psixologik funksiyaga, gomotsistein almashinuviga, qizil qon tanachalarining normal hosil boʻlishiga, immun tizimning normal ishlashiga, hujayralar boʻlinishiga hissa qoʻshadi hamda charchoq va holsizlik hissini kamaytirishga hissa qoʻshadi. Bu bayonotlar vitaminning normal funksiyalari haqida, kasallik haqida emas.",
          ],
          ru: [
            "RDA по NIH ODS: взрослые — 2,4 мкг, беременность — 2,6 мкг, кормление грудью — 2,8 мкг. Для детей: 1–3 года — 0,9 мкг, 4–8 лет — 1,2 мкг, 9–13 лет — 1,8 мкг. Верхняя допустимая граница (UL) для B12 не установлена, поскольку излишки обычно выводятся с мочой; всё равно дозу нужно проверять на этикетке.",
            "EFSA признаёт для витамина B12 следующие общие формулировки: B12 способствует нормальному энергетическому обмену, нормальной работе нервной системы, нормальной психологической функции, обмену гомоцистеина, нормальному образованию эритроцитов, нормальной работе иммунной системы, делению клеток, а также способствует снижению усталости и утомляемости. Эти формулировки описывают нормальные функции витамина, а не заболевания.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, 85 gramm (3 untsiya) pishirilgan mol jigarida taxminan 70 mkg vitamin B12 bor, bu meʼyordan bir necha baravar koʻp; jigar kamdan-kam yeyiladi, shuning uchun kundalik manba sifatida emas, balki gohida isteʼmol qilinadigan mahsulot sifatida qaraladi. Shuncha miqdordagi midiya (yoki shunga oʻxshash molyuskalar)da taxminan 17 mkg, alabaligʻida taxminan 5 mkg, loson baligʻida taxminan 5 mkg, konservalangan tunetsda taxminan 2,5 mkg bor.",
            "Goʻsht va sut mahsulotlari: 85 gramm mol goʻshtida taxminan 1,4 mkg, bir stakan sutda taxminan 1,2 mkg, bir stakan yogurtda taxminan 1 mkg, bitta tuxumda taxminan 0,5 mkg, 85 gramm tovuq koʻkragida taxminan 0,3 mkg bor. Demak, kuniga bir stakan sut, bitta tuxum va bir porsiya goʻsht yoki baliq yeyilsa, 2,4 mkg meʼyor odatda yopiladi.",
            "Boyitilgan mahsulotlar: ayrim nonushta donlari va oʻsimlik sutlari B12 bilan boyitilgan; NIH ODS boʻyicha bir porsiya boyitilgan donda taxminan 6 mkg boʻlishi mumkin, lekin bu mahsulotdan mahsulotga farq qiladi, shuning uchun yorliqni tekshiring. Achitqi (nutritional yeast) ham boyitilgan boʻlsa, manba boʻlishi mumkin.",
          ],
          ru: [
            "По таблицам NIH ODS, в 85 граммах (3 унциях) приготовленной говяжьей печени около 70 мкг витамина B12, что в разы больше нормы; печень едят нечасто, поэтому её рассматривают не как ежедневный источник, а как продукт, который иногда бывает в рационе. В такой же порции моллюсков около 17 мкг, в форели около 5 мкг, в лососе около 5 мкг, в консервированном тунце около 2,5 мкг.",
            "Мясо и молочные продукты: в 85 граммах говядины около 1,4 мкг, в стакане молока около 1,2 мкг, в стакане йогурта около 1 мкг, в одном яйце около 0,5 мкг, в 85 граммах куриной грудки около 0,3 мкг. То есть если в день есть стакан молока, одно яйцо и порцию мяса или рыбы, норма 2,4 мкг обычно покрывается.",
            "Обогащённые продукты: некоторые готовые завтраки и растительные напитки обогащены B12; по NIH ODS, в порции обогащённых хлопьев может быть около 6 мкг, но у разных продуктов это сильно отличается, поэтому проверяйте этикетку. Питательные дрожжи (nutritional yeast) тоже могут быть источником, если они обогащены.",
          ],
        },
      },
      {
        heading: { uz: "Kimlarda oʻzlashtirish qiyinroq", ru: "Кому сложнее усваивать B12" },
        paragraphs: {
          uz: [
            "B12 oshqozonda ovqatdan ajralib, maxsus oqsil (ichki omil) bilan bogʻlanib, ingichka ichakda soʻriladi. Shu zanjirning har bir bosqichi buzilsa, ratsionda yetarli miqdor boʻlsa ham oʻzlashtirish pasayishi mumkin. NIH ODS quyidagi guruhlarni ehtiyotkor boʻlishi kerak deb koʻrsatadi: 50 yoshdan oshganlar (oshqozon kislotasi kamayishi mumkin), oshqozon yoki ichak kasalliklari boʻlganlar, oshqozon-ichak jarrohligidan oʻtganlar, vegetarianlar va veganlar.",
            "Ayrim dorilar ham taʼsir qilishi mumkin: uzoq muddat metformin yoki oshqozon kislotasini kamaytiruvchi vositalar qabul qiladiganlar buni shifokoriga aytishi kerak. NIH ODS 50 yoshdan oshganlarga B12 ni asosan boyitilgan oziq-ovqat yoki qoʻshimcha shaklida olish oʻzlashtirish uchun qulayroq boʻlishi mumkinligini yozadi, chunki bu shakl ovqat oqsilidan ajralishni talab qilmaydi.",
            "B12 yetishmovchiligi sekin rivojlanadi va belgilari boshqa holatlarga oʻxshash boʻlishi mumkin; shuning uchun xulosa qilishni faqat shifokorga qoldiring. Gumon boʻlsa, qon tahlili topshiriladi.",
          ],
          ru: [
            "B12 отделяется от пищи в желудке, связывается со специальным белком (внутренним фактором) и всасывается в тонком кишечнике. Если нарушается любой этап этой цепочки, усвоение может снижаться, даже если в рационе достаточно витамина. NIH ODS называет группы, которым стоит быть внимательнее: люди старше 50 лет (кислотность желудка может снижаться), люди с заболеваниями желудка или кишечника, перенёсшие операции на желудочно-кишечном тракте, вегетарианцы и веганы.",
            "Влиять могут и некоторые лекарства: тем, кто долго принимает метформин или препараты, снижающие кислотность желудка, об этом нужно сказать врачу. NIH ODS пишет, что людям старше 50 лет получать B12 удобнее из обогащённых продуктов или добавок, поскольку эта форма не требует отделения от белка пищи.",
            "Дефицит B12 развивается медленно, а его проявления могут напоминать другие состояния; поэтому выводы оставьте врачу. При сомнениях назначается анализ крови.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha qachon oʻylab koʻriladi", ru: "Когда можно рассмотреть добавку" },
        paragraphs: {
          uz: [
            "Hayvon mahsulotlarini muntazam isteʼmol qiladigan sogʻlom odam uchun asosiy yoʻl — ratsion. Qoʻshimcha vegan ratsionda, 50 yoshdan keyin, oʻzlashtirishga taʼsir qiluvchi holatlarda yoki shifokor tahlil asosida tavsiya qilsa oʻylab koʻrilishi mumkin. B12 koʻpincha B-kompleks tarkibida keladi.",
            "Katalogimizda B12 saqlovchi mahsulotlar: Swiss Energy NeuroForce (B1–B12 kompleksi, 30 kapsula), Dr. Frei Gold Vitamins (etiketkaga koʻra 1 mkg B12) va Dr. Frei Multivitamins + Biotin (5 mkg B12). Dozalar mahsulotga qarab farq qiladi; yorliqni oʻqing va shifokor bilan kelishing.",
          ],
          ru: [
            "Для здорового человека, который регулярно ест продукты животного происхождения, основной путь — рацион. Добавку можно рассмотреть при веганском рационе, после 50 лет, при состояниях, влияющих на усвоение, или по рекомендации врача на основании анализа. B12 нередко входит в состав B-комплексов.",
            "В нашем каталоге B12 содержат: Swiss Energy NeuroForce (комплекс B1–B12, 30 капсул), Dr. Frei Gold Vitamins (по этикетке 1 мкг B12) и Dr. Frei Multivitamins + Biotin (5 мкг B12). Дозы у продуктов разные; читайте этикетку и согласуйте с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Bir kunlik ratsion namunasi", ru: "Пример рациона на один день" },
        paragraphs: {
          uz: [
            "Namuna sifatida: nonushtada bir stakan sut va bitta tuxum (taxminan 1,7 mkg), tushlikda 85 gramm baliq yoki goʻsht (taxminan 1,4–5 mkg) bilan bir porsiya garnir. Bu kundalik 2,4 mkg meʼyordan oshib ketishi mumkin. Bu raqamlar yaxlitlangan va taxminiy, lekin ular B12 haqidagi asosiy fikrni koʻrsatadi: hayvon mahsulotlari muntazam boʻlsa, meʼyor odatda yopiladi.",
            "Vegan ratsionda esa tabiiy manba yoʻq; boyitilgan oʻsimlik sutining bir stakani yoki boyitilgan donning bir porsiyasi yorliqqa koʻra kerakli qismni berishi mumkin, lekin bunga tayanishdan oldin yorliqni oʻqing va shifokor bilan gaplashing. Oʻzboshimchalik bilan xulosa qilmang: B12 holati faqat tahlil bilan aniqlanadi.",
            "Yorliqni oʻqiganda B12 shakli (sianokobalamin, metilkobalamin) va dozaning mkg dagi qiymatiga eʼtibor bering; kundalik qiymatning foizi odatda 2,4 mkg ga nisbatan hisoblanadi.",
          ],
          ru: [
            "Для примера: на завтрак стакан молока и одно яйцо (около 1,7 мкг), на обед порция рыбы или мяса весом 85 граммов (около 1,4–5 мкг) с гарниром. Это может превысить суточную норму 2,4 мкг. Цифры округлены и приблизительны, но они показывают главное: если продукты животного происхождения есть в рационе регулярно, норма обычно покрывается.",
            "При веганском рационе природного источника нет; по этикетке стакан обогащённого растительного напитка или порция обогащённых хлопьев могут дать нужную часть, но прежде чем на это опираться, прочитайте этикетку и поговорите с врачом. Не делайте выводов самостоятельно: статус B12 определяется только анализом.",
            "Читая этикетку, обратите внимание на форму B12 (цианокобаламин, метилкобаламин) и на значение дозы в мкг; процент суточной нормы обычно считается относительно 2,4 мкг.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Spirulina yoki dengiz oʻti B12 manbaimi? Ularda B12 ga oʻxshash birikmalar boʻlishi mumkin, lekin ular odam uchun ishonchli manba hisoblanmaydi; shuning uchun boyitilgan mahsulotlar yoki qoʻshimcha afzal.",
            "B12 ni qachon ichgan yaxshi? Qatʼiy qoida yoʻq; yorliqdagi yoʻriqnomaga amal qiling. Vitamin suvda eriydi.",
            "Vegetarian B12 ni ovqatdan olishi mumkinmi? Tuxum va sut mahsulotlarini isteʼmol qiluvchi vegetarianlarga bu osonroq; vegan ratsionda boyitilgan mahsulotlar yoki qoʻshimcha kerak boʻladi.",
            "Kuniga qancha B12 ortiqcha? Yuqori chegara belgilanmagan, lekin dozani yorliqdan tekshiring va shifokor bilan kelishing.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Спирулина или морские водоросли — источник B12? В них могут быть B12-подобные соединения, но надёжным источником для человека они не считаются; поэтому лучше обогащённые продукты или добавка.",
            "Когда лучше принимать B12? Строгого правила нет; следуйте инструкции на этикетке. Витамин водорастворимый.",
            "Может ли вегетарианец получать B12 из еды? Тем, кто ест яйца и молочные продукты, это проще; при веганском рационе нужны обогащённые продукты или добавка.",
            "Сколько B12 в день — это слишком много? Верхняя граница не установлена, но проверяйте дозу на этикетке и согласуйте с врачом.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-neuroforce-30", "dr-frei-gold-vitamins-20", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["vitamin-b12-kimlarga-kerak", "vegetarianlar-uchun-vitaminlar-b12-temir-sink", "b-vitaminlari-nima-uchun-kerak"],
  },
  {
    slug: "foliy-kislota-qaysi-mahsulotlarda-bor",
    date: "2026-12-07",
    imageSeed: "bank-folate-spinach",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Foliy kislota qaysi mahsulotlarda bor: roʻyxat",
      ru: "В каких продуктах есть фолиевая кислота: список",
    },
    excerpt: {
      uz: "Folat eng koʻp jigar, dukkaklilar, ismaloq, yashil bargli sabzavotlar, sparja va boyitilgan donlarda. Meʼyor, pishirishda yoʻqolishi, folat va foliy kislota farqi: NIH va EFSA maʼlumotlari.",
      ru: "Больше всего фолата в печени, бобовых, шпинате, зелёных листовых овощах, спарже и обогащённых злаках. Норма, потери при готовке, разница между фолатом и фолиевой кислотой: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: folat eng koʻp qayerda", ru: "Коротко: где больше всего фолата" },
        paragraphs: {
          uz: [
            "Folat (vitamin B9) eng koʻp mol jigari, dukkaklilar (loviya, noʻxat, yasmiq), ismaloq, sparja, Bryussel karami, brokkoli, yashil bargli salat va boyitilgan nonushta donlarida bor. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) 400 mkg DFE (dietary folate equivalents, ovqat folat ekvivalenti); homiladorlikda 600 mkg.",
            "Muhim jihat: «folat» va «foliy kislota» bir xil emas. Folat oziq-ovqatda tabiiy holda uchraydigan shakl, foliy kislota esa qoʻshimchalar va boyitilgan mahsulotlarda ishlatiladigan sintetik shakl. Shu sababli oʻlchov birligi — DFE: u ikkala shaklning oʻzlashtirilishidagi farqni hisobga oladi.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, pishirishning taʼsiri, homiladorlikka tayyorgarlikdagi oʻrni va qoʻshimcha qachon oʻylab koʻrilishi mumkinligi keltirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; aniq miqdor mahsulot turi va tayyorlash usuliga qarab farq qiladi.",
          ],
          ru: [
            "Фолат (витамин B9) больше всего содержится в говяжьей печени, бобовых (фасоль, нут, чечевица), шпинате, спарже, брюссельской капусте, брокколи, зелёном салате и обогащённых готовых завтраках. По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма (RDA) для взрослых — 400 мкг DFE (dietary folate equivalents, фолатный эквивалент пищи); при беременности — 600 мкг.",
            "Важный момент: «фолат» и «фолиевая кислота» — не одно и то же. Фолат — форма, которая природно содержится в пище, а фолиевая кислота — синтетическая форма, используемая в добавках и обогащённых продуктах. Поэтому единица измерения — DFE: она учитывает разницу в усвоении обеих форм.",
            "Ниже — примерное содержание по продуктам, влияние готовки, роль при планировании беременности и случаи, когда можно рассмотреть добавку. Цифры взяты из таблиц NIH ODS и округлены; точное количество зависит от вида продукта и способа приготовления.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA: kattalar uchun 400 mkg DFE, homiladorlikda 600 mkg DFE, emizish davrida 500 mkg DFE. Bolalar uchun: 1–3 yoshda 150 mkg, 4–8 yoshda 200 mkg, 9–13 yoshda 300 mkg. Sintetik foliy kislota uchun yuqori ruxsat etilgan chegara (UL) kattalarga kuniga 1000 mkg; bu chegara faqat qoʻshimcha va boyitilgan mahsulotlardagi foliy kislotaga tegishli, ovqatdagi folatga emas.",
            "EFSA folat uchun quyidagi umumiy tasdiqlangan bayonotlarni tan oladi: folat homiladorlik davrida ona toʻqimalarining normal oʻsishiga, aminokislotalar sintezining normal kechishiga, qon hosil boʻlishiga, normal gomotsistein almashinuviga, psixologik funksiyaga, immun tizimning normal ishlashiga hamda charchoq va holsizlik hissini kamaytirishga hissa qoʻshadi. Bu bayonotlar moddaning normal funksiyalari haqida, kasallik haqida emas.",
          ],
          ru: [
            "RDA по NIH ODS: взрослые — 400 мкг DFE, беременность — 600 мкг DFE, кормление грудью — 500 мкг DFE. Для детей: 1–3 года — 150 мкг, 4–8 лет — 200 мкг, 9–13 лет — 300 мкг. Верхняя допустимая граница (UL) синтетической фолиевой кислоты для взрослых — 1000 мкг в день; она относится только к добавкам и обогащённым продуктам, но не к фолату из еды.",
            "EFSA признаёт для фолата следующие общие формулировки: фолат способствует росту материнских тканей во время беременности, нормальному синтезу аминокислот, образованию клеток крови, нормальному обмену гомоцистеина, психологической функции, нормальной работе иммунной системы, а также способствует снижению усталости и утомляемости. Эти формулировки описывают нормальные функции вещества, а не заболевания.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, 85 gramm (3 untsiya) pishirilgan mol jigarida taxminan 215 mkg DFE folat bor. Yarim piyola qaynatilgan ismaloqda taxminan 130 mkg, yarim piyola pishirilgan qora koʻzli noʻxatda taxminan 105 mkg, toʻrtta sparja novdasida taxminan 90 mkg, yarim piyola Bryussel karamida taxminan 78 mkg, bir piyola maydalangan romen salatida taxminan 64 mkg bor.",
            "Yarim piyola avokadoda taxminan 59 mkg, yarim piyola brokkolida taxminan 52 mkg, yarim piyola konservalangan qizil loviyada taxminan 46 mkg, yarim piyola yashil noʻxatda taxminan 47 mkg, bitta kichik apelsinda taxminan 29 mkg, bitta bananda taxminan 24 mkg, bitta tuxumda taxminan 22 mkg, bir bosh non boʻlagida taxminan 25 mkg bor. Boyitilgan nonushta donlarida 100 foiz kunlik qiymatgacha (400 mkg DFE) boʻlishi mumkin; yorliqni tekshiring.",
            "Demak, kunlik meʼyor bir necha porsiya yashil bargli sabzavot, dukkakli va meva bilan yopilishi mumkin: masalan, ismaloqli salat, loviyali shoʻrva va apelsin.",
          ],
          ru: [
            "По таблицам NIH ODS, в 85 граммах (3 унциях) приготовленной говяжьей печени около 215 мкг DFE фолата. В половине стакана варёного шпината около 130 мкг, в половине стакана варёной вигны (чёрноглазого гороха) около 105 мкг, в четырёх стеблях спаржи около 90 мкг, в половине стакана брюссельской капусты около 78 мкг, в стакане нашинкованного салата ромэн около 64 мкг.",
            "В половине стакана авокадо около 59 мкг, в половине стакана брокколи около 52 мкг, в половине стакана консервированной красной фасоли около 46 мкг, в половине стакана зелёного горошка около 47 мкг, в одном небольшом апельсине около 29 мкг, в одном банане около 24 мкг, в одном яйце около 22 мкг, в ломтике хлеба около 25 мкг. В обогащённых готовых завтраках может быть до 100% суточной нормы (400 мкг DFE); проверяйте этикетку.",
            "Таким образом, суточную норму можно набрать из нескольких порций зелёных листовых овощей, бобовых и фруктов: например, салат со шпинатом, суп с фасолью и апельсин.",
          ],
        },
      },
      {
        heading: { uz: "Pishirish va saqlash folatni qanday oʻzgartiradi", ru: "Как готовка и хранение влияют на фолат" },
        paragraphs: {
          uz: [
            "Folat issiqlikka, yorugʻlikka va suvda uzoq qaynatishga sezgir: sabzavotni koʻp suvda uzoq pishirsangiz, uning bir qismi qaynatma suvga oʻtadi va yoʻqoladi. Amaliy maslahat: sabzavotni qisqa vaqt bugʻda pishirish yoki tez qovurish, qaynatilgan suvdan shoʻrva tayyorlashda foydalanish, bargli sabzavotlarni xom salat sifatida ham isteʼmol qilish.",
            "Yangi sabzavotni uzoq saqlash ham miqdorni kamaytiradi; yangi yoki tez muzlatilgan mahsulot yaxshi variant. Yuqorida keltirilgan raqamlar ham tayyorlash usuliga qarab farq qiladi, shuning uchun ularni aniq qiymat emas, yoʻnalish deb qabul qilish toʻgʻri.",
          ],
          ru: [
            "Фолат чувствителен к нагреванию, свету и длительному кипячению: если овощи долго варить в большом количестве воды, часть фолата переходит в отвар и теряется. Практический совет: готовить овощи на пару недолго или быстро обжаривать, использовать отвар для супа, листовые овощи есть и в сыром виде в салатах.",
            "Долгое хранение свежих овощей тоже уменьшает содержание; хорошим вариантом будут свежие или быстро замороженные продукты. Приведённые выше цифры также зависят от способа приготовления, поэтому воспринимать их стоит как ориентир, а не точное значение.",
          ],
        },
      },
      {
        heading: { uz: "Homiladorlikka tayyorgarlik va qoʻshimcha", ru: "Планирование беременности и добавка" },
        paragraphs: {
          uz: [
            "NIH ODS homilador boʻlishi mumkin boʻlgan barcha ayollarga kuniga 400 mkg foliy kislotani qoʻshimcha yoki boyitilgan mahsulot shaklida olishni, ovqatdagi folatdan tashqari, tavsiya qiladi; chunki homiladorlikning dastlabki haftalari koʻpincha ayol homilador ekanini bilmasdan oʻtadi. Aniq reja va doza haqida albatta shifokor bilan kelishing: bu masalada individual yondashuv kerak.",
            "Katalogimizda mos mahsulotlar: Swiss Energy Prenatal Forte (etiketkaga koʻra folat 400 mkg, 60 kapsula), Dr. Frei Multivitamins + Biotin (vitamin B9 200 mkg) va Swiss Energy NeuroForce (B-kompleks tarkibida B9). Dozalar mahsulotga qarab farq qiladi; yorliqni oʻqing va ichishdan oldin shifokor yoki farmatsevt bilan maslahatlashing: ayniqsa homiladorlikda, dori qabul qilayotgan boʻlsangiz yoki surunkali kasallik boʻlsa.",
            "Eʼtibor: yuqori dozadagi foliy kislota B12 yetishmovchiligi belgilarini yashirib qoʻyishi mumkin, shuning uchun 1000 mkg dan oshiq dozani faqat shifokor bilan kelishib qabul qiling.",
          ],
          ru: [
            "NIH ODS рекомендует всем женщинам, которые могут забеременеть, получать 400 мкг фолиевой кислоты в день в виде добавки или обогащённых продуктов — помимо фолата из еды; первые недели беременности часто проходят, когда женщина ещё не знает о ней. План и дозу обязательно согласуйте с врачом: здесь нужен индивидуальный подход.",
            "В нашем каталоге подходящие продукты: Swiss Energy Prenatal Forte (по этикетке фолат 400 мкг, 60 капсул), Dr. Frei Multivitamins + Biotin (витамин B9 200 мкг) и Swiss Energy NeuroForce (B9 в составе B-комплекса). Дозы у продуктов разные; читайте этикетку и перед приёмом проконсультируйтесь с врачом или фармацевтом: особенно при беременности, приёме лекарств или хронических заболеваниях.",
            "Обратите внимание: высокие дозы фолиевой кислоты могут маскировать признаки дефицита B12, поэтому дозы выше 1000 мкг принимайте только по согласованию с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Bir kunlik ratsion namunasi", ru: "Пример рациона на один день" },
        paragraphs: {
          uz: [
            "Namuna sifatida: nonushtada bitta tuxum va bitta apelsin (taxminan 50 mkg), tushlikda yarim piyola loviya yoki noʻxatli shoʻrva va ismaloqli salat (taxminan 100–130 mkg), kechqurun yarim piyola brokkoli yoki sparja (taxminan 50–90 mkg). Bu 400 mkg DFE meʼyorining katta qismini beradi. Raqamlar yaxlitlangan va taxminiy.",
            "Tushunish muhim: yashil bargli sabzavot va dukkaklilar har kuni ratsionda boʻlmasa, folat yetarli boʻlmasligi mumkin; qishda bu koʻproq uchraydi. Shuning uchun asosiy yoʻl — xilma-xil ratsion, kerak boʻlsa shifokor bilan kelishilgan qoʻshimcha.",
            "Yorliqni oʻqiganda dozaning qaysi birlikda yozilganini tekshiring: mkg DFE, mkg foliy kislota yoki foizli kunlik qiymat. Bu birliklar bir-biriga teng emas, shuning uchun ikki mahsulotni solishtirishdan oldin ularni bir xil birlikka keltirish kerak.",
          ],
          ru: [
            "Для примера: на завтрак одно яйцо и один апельсин (около 50 мкг), на обед суп с фасолью или нутом (полстакана) и салат со шпинатом (около 100–130 мкг), на ужин полстакана брокколи или спаржи (около 50–90 мкг). Это покрывает значительную часть нормы 400 мкг DFE. Цифры округлены и приблизительны.",
            "Важно понимать: если зелёные листовые овощи и бобовые не бывают в рационе каждый день, фолата может не хватать; зимой это случается чаще. Поэтому основной путь — разнообразный рацион, а при необходимости добавка, согласованная с врачом.",
            "Читая этикетку, проверьте, в каких единицах указана доза: мкг DFE, мкг фолиевой кислоты или процент суточной нормы. Эти единицы не равны друг другу, поэтому перед сравнением двух продуктов их нужно привести к одной единице.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Foliy kislota va folat bir narsami? Yaqin, lekin bir xil emas: folat — oziq-ovqatdagi tabiiy shakl, foliy kislota — qoʻshimchalardagi sintetik shakl. Meʼyor DFE da hisoblanadi.",
            "Foliy kislotani qachon ichgan yaxshi? Qatʼiy qoida yoʻq; yorliqdagi yoʻriqnomaga amal qiling. Homiladorlikka tayyorgarlikda vaqt va dozani shifokor bilan kelishing.",
            "Faqat ovqatdan yetarli folat olish mumkinmi? Koʻp odam uchun mumkin, agar har kuni yashil bargli sabzavot, dukkakli va meva boʻlsa; lekin homilador boʻlish rejalashtirilsa, shifokor qoʻshimcha tavsiya qilishi mumkin.",
            "Kuniga qancha foliy kislota ortiqcha? NIH ODS boʻyicha kattalar uchun sintetik foliy kislotaning yuqori chegarasi 1000 mkg; dozani yorliqdan tekshiring.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Фолиевая кислота и фолат — одно и то же? Близко, но не одно и то же: фолат — природная форма из пищи, фолиевая кислота — синтетическая форма из добавок. Норма считается в DFE.",
            "Когда лучше принимать фолиевую кислоту? Строгого правила нет; следуйте инструкции на этикетке. При планировании беременности время и дозу согласуйте с врачом.",
            "Можно ли получить достаточно фолата только из еды? Многим это удаётся, если каждый день есть зелёные листовые овощи, бобовые и фрукты; но при планировании беременности врач может рекомендовать добавку.",
            "Сколько фолиевой кислоты в день — это слишком много? По данным NIH ODS, верхняя граница синтетической фолиевой кислоты для взрослых — 1000 мкг; проверяйте дозу на этикетке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-prenatal-forte-60", "dr-frei-multivitamins-biotin-20", "swiss-energy-neuroforce-30"],
    relatedArticleSlugs: ["foliy-kislota-nima-uchun-kerak", "homiladorlikda-qaysi-vitaminlar-kerak", "vitamin-b12-qaysi-mahsulotlarda-bor"],
  },
];
