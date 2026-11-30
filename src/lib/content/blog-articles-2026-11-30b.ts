import type { RawArticle } from "./blog";

/*
  Weekly SEO batch, 2026-11-30. Topics come from Search Console (aminomorin queries, 28 days) and the
  keyword demand list. General guidance only, no promise of effect (blog.test.ts runs the claim checks).
  Sources: WHO/FAO/UNU protein and amino acid requirements (2007), EFSA protein reference values and
  authorised health claims, NIH Office of Dietary Supplements fact sheets (vitamin B6, B12, folate, iron,
  zinc), WHO physical activity guidance. Photos: Adobe Stock bank, docs/IMAGE-BANK.md.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначений врача.";

export const articlesNov2026n: RawArticle[] = [
  {
    slug: "aminokislotalar-nima-uchun-kerak",
    date: "2026-11-30",
    imageSeed: "bank-protein-foods-b12",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Aminokislotalar nima va qachon kerak boʻladi",
      ru: "Аминокислоты: что это и когда они нужны",
    },
    excerpt: {
      uz: "Aminokislotalar nima, 9 ta almashtirib boʻlmaydigan aminokislota qaysilar, oqsil meʼyori va qaysi ovqatlarda bor. Aminokislotali qoʻshimchani yorliqdan qanday oʻqish kerak: WHO va EFSA maʼlumotlari.",
      ru: "Что такое аминокислоты, какие 9 из них незаменимы, какая норма белка и в каких продуктах они есть. Как читать этикетку аминокислотной добавки: данные ВОЗ и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Aminokislotalar nima", ru: "Что такое аминокислоты" },
        paragraphs: {
          uz: [
            "Aminokislotalar — oqsilning qurilish bloklari. Ovqatdagi oqsil hazm boʻlganda aminokislotalarga ajraladi, organizm esa ulardan oʻz oqsillarini: mushak, teri, soch, fermentlar va boshqalarni quradi. Oqsil tarkibida odatda 20 ta asosiy aminokislota uchraydi.",
            "Shu 20 tadan toʻqqiztasini organizm yetarli miqdorda oʻzi hosil qila olmaydi, shuning uchun ular ovqat orqali kelishi kerak. Ularni «almashtirib boʻlmaydigan» (essensial) aminokislotalar deyiladi. Bu roʻyxat Jahon sogʻliqni saqlash tashkiloti (WHO), FAO va BMT universiteti (UNU) 2007-yilgi oqsil va aminokislota ehtiyoji boʻyicha hisobotida keltirilgan.",
            "Qolgan aminokislotalar organizmda hosil qilinadi, lekin bu ularning ahamiyati kam degani emas: ular ham oqsil tarkibida va koʻplab jarayonlarda ishtirok etadi. «Almashtirib boʻlmaydigan» soʻzi faqat bitta narsani bildiradi — manba ovqatdir.",
          ],
          ru: [
            "Аминокислоты — строительные блоки белка. При переваривании пищевой белок распадается на аминокислоты, а организм собирает из них собственные белки: мышцы, кожу, волосы, ферменты и другие. В составе белков обычно встречаются 20 основных аминокислот.",
            "Девять из этих 20 организм не может синтезировать в достаточном количестве, поэтому они должны поступать с пищей. Их называют незаменимыми (эссенциальными). Этот перечень приведён в докладе ВОЗ, ФАО и Университета ООН (ВОЗ/ФАО/УООН, 2007) о потребностях в белке и аминокислотах.",
            "Остальные аминокислоты организм синтезирует сам, но это не значит, что они менее важны: они тоже входят в состав белков и участвуют во множестве процессов. Слово «незаменимые» означает лишь одно — источник для них пища.",
          ],
        },
      },
      {
        heading: { uz: "9 ta almashtirib boʻlmaydigan aminokislota", ru: "Девять незаменимых аминокислот" },
        paragraphs: {
          uz: [
            "WHO/FAO/UNU roʻyxati boʻyicha almashtirib boʻlmaydigan aminokislotalar: gistidin, izoleysin, leysin, lizin, metionin, fenilalanin, treonin, triptofan va valin. Ularning uchtasi — leysin, izoleysin va valin — tarmoqlangan zanjirli aminokislotalar (BCAA) deb ataladi va sport ovqatlanishida koʻp tilga olinadi.",
            "Ovqat oqsili tarkibida barcha toʻqqiztasi yetarli boʻlsa, uni «toʻliq» oqsil deyishadi. Goʻsht, parranda, baliq, tuxum, sut va qatiq mahsulotlari odatda shunday hisoblanadi. Oʻsimlik manbalarida (dukkaklilar, yormalar, yongʻoq) ayrim aminokislotalar nisbatan kam boʻlishi mumkin, lekin turli manbalarni bir kunda birga isteʼmol qilish buni muvozanatlaydi: masalan, dukkakli va yorma.",
            "Shuning uchun oʻsimlik asosida ovqatlanadiganlar uchun xilma-xillik muhim: bir kunda nuxat, loviya, yorma, yongʻoq va urugʻlarni birga ishlatish yetarli boʻlishi mumkin. Aynan bir ovqatda qoʻshish shart emas.",
          ],
          ru: [
            "Согласно перечню ВОЗ/ФАО/УООН, незаменимые аминокислоты: гистидин, изолейцин, лейцин, лизин, метионин, фенилаланин, треонин, триптофан и валин. Три из них — лейцин, изолейцин и валин — называют аминокислотами с разветвлённой цепью (BCAA), о них часто говорят в спортивном питании.",
            "Если в пищевом белке достаточно всех девяти, его называют «полноценным». Обычно к таким относят мясо, птицу, рыбу, яйца, молоко и кисломолочные продукты. В растительных источниках (бобовые, крупы, орехи) некоторых аминокислот может быть относительно меньше, но сочетание разных источников в течение дня это уравновешивает: например, бобовые и крупы.",
            "Поэтому тем, кто питается преимущественно растительной пищей, важно разнообразие: нут, фасоль, крупы, орехи и семена в течение одного дня могут обеспечить нужный набор. Смешивать их в одном приёме пищи необязательно.",
          ],
        },
      },
      {
        heading: { uz: "Oqsil meʼyori va ovqat manbalari", ru: "Норма белка и пищевые источники" },
        paragraphs: {
          uz: [
            "Sogʻlom kattalar uchun oqsilning xavfsiz meʼyori WHO va EFSA maʼlumotlarida taxminan 0,8 g tana vazni kilogrammiga (EFSA — 0,83 g/kg) deb koʻrsatilgan. 70 kg odam uchun bu kuniga taxminan 56–58 g oqsil. Homiladorlik, emizish, keksalik, katta jismoniy yuklama va tiklanish davrida ehtiyoj koʻproq boʻlishi mumkin; aniq raqamni shifokor yoki dietolog aytadi.",
            "Amalda bu qanday koʻrinadi: 100 g tovuq koʻkragi, 2 ta tuxum, bir stakan qatiq, bir kosa pishirilgan nuxat — har biri oqsilning sezilarli qismini beradi. Koʻpchilik sogʻlom odam odatiy ovqatlanishda meʼyorni oʻzi bajaradi.",
            "EFSA tasdiqlagan bayonotlarga koʻra, oqsil mushak massasining oʻsishiga va saqlanishiga hamda oddiy suyaklarning saqlanishiga hissa qoʻshadi. Bu — umumiy oqsil haqida; alohida aminokislotalar boʻyicha EFSA tasdiqlagan bayonotlarning aksariyati yoʻq.",
          ],
          ru: [
            "Безопасный уровень потребления белка для здоровых взрослых по данным ВОЗ и EFSA — около 0,8 г на килограмм массы тела (EFSA — 0,83 г/кг). Для человека весом 70 кг это примерно 56–58 г белка в сутки. При беременности, кормлении грудью, в пожилом возрасте, при больших физических нагрузках и в период восстановления потребность может быть выше; точную цифру назовёт врач или диетолог.",
            "Как это выглядит на практике: 100 г куриной грудки, 2 яйца, стакан кефира или йогурта, миска варёного нута — каждый из этих продуктов даёт заметную часть белка. Большинство здоровых людей при обычном питании покрывают норму самостоятельно.",
            "По авторизованным формулировкам EFSA, белок вносит вклад в рост и поддержание мышечной массы, а также в поддержание нормального состояния костей. Это относится к белку в целом; для отдельных аминокислот большинства разрешённых формулировок EFSA нет.",
          ],
        },
      },
      {
        heading: { uz: "Aminokislotali qoʻshimcha: kimga va nimaga eʼtibor", ru: "Аминокислотные добавки: кому и на что смотреть" },
        paragraphs: {
          uz: [
            "Aminokislotali qoʻshimchalar ovqatning oʻrnini bosmaydi: ular ratsionni toʻldirishi mumkin. Koʻpincha ularga qiziqish bildiradiganlar — oʻsimlik asosida ovqatlanuvchilar, ishtahasi past keksalar, kuchli mashq qiluvchilar va ovqatlanish tartibi notekis boʻlganlar.",
            "Yorliqda nima yozilganiga qarang: qaysi aminokislotalar kiradi, har biri necha mg, qanday vitaminlar qoʻshilgan, kuniga necha kapsula. Aminomorin Forte qadogʻida «aminokislota kompleksi vitaminlar bilan» deyilgan, qadoqda 30 kapsula; aniq tarkib va miqdor qadoq va ichki varaqadagi yozuv boʻyicha oʻqiladi — saytdagi taʼrif bilan emas, qadoqning oʻzi bilan solishtiring.",
            "Alohida aminokislotalarni yuqori dozada qabul qilish uchun koʻpchiligida aniq xavfsiz yuqori chegara belgilanmagan, shuning uchun yorliqdagi miqdordan oshirmaslik va bir nechta shunday mahsulotni qoʻshib ichmaslik oqilona. Bir narsani eslab qoʻying: bitta aminokislotaning ortiqcha miqdori boshqalarining soʻrilishiga taʼsir qilishi mumkin.",
          ],
          ru: [
            "Аминокислотные добавки не заменяют питание, а могут дополнять рацион. Чаще всего ими интересуются те, кто питается преимущественно растительной пищей, пожилые люди со сниженным аппетитом, люди с интенсивными тренировками и нерегулярным питанием.",
            "Смотрите, что написано на этикетке: какие аминокислоты входят, сколько каждой в мг, какие витамины добавлены, сколько капсул в сутки. На упаковке Аминоморин Форте указано «аминокислотный комплекс с витаминами», в упаковке 30 капсул; точный состав и количества читайте на самой упаковке и во вкладыше, а не только в описании на сайте.",
            "Для отдельных аминокислот в высоких дозах чёткий безопасный верхний уровень в большинстве случаев не установлен, поэтому разумно не превышать дозу с этикетки и не комбинировать несколько подобных продуктов. Помните и о том, что избыток одной аминокислоты может влиять на усвоение других.",
          ],
        },
      },
      {
        heading: { uz: "Kimga ehtiyot boʻlish kerak", ru: "Кому нужна осторожность" },
        paragraphs: {
          uz: [
            "Fenilketonuriya (fenilalanin almashinuvi buzilishi) bor odamlar fenilalanin kiradigan mahsulotlardan ehtiyot boʻlishi shart — bunday holatda har qanday aminokislotali qoʻshimchani faqat shifokor bilan kelishing.",
            "Buyrak yoki jigar kasalligi boʻlganlarga oqsil va aminokislota miqdori shifokor nazoratida belgilanadi: ortiqcha oqsil bunday hollarda qoʻshimcha yuk boʻlishi mumkin. Homiladorlik, emizish, bolalar va dori ichayotganlar ham qoʻshimchadan oldin shifokorga murojaat qilishi kerak.",
            "Agar sizni ishtahasizlik, kuchsizlik yoki vazn yoʻqotish bezovta qilayotgan boʻlsa, avval sababni aniqlash kerak: bu belgilar qoʻshimchadan emas, tekshiruvdan boshlanadi.",
          ],
          ru: [
            "Людям с фенилкетонурией (нарушением обмена фенилаланина) необходимо с осторожностью относиться к продуктам, содержащим фенилаланин — в таком случае любую аминокислотную добавку нужно согласовывать только с врачом.",
            "При заболеваниях почек или печени количество белка и аминокислот определяет врач: избыток белка в этих случаях может быть дополнительной нагрузкой. Беременным, кормящим, детям и тем, кто принимает лекарства, также нужно посоветоваться с врачом до начала приёма.",
            "Если вас беспокоят отсутствие аппетита, слабость или потеря веса, сначала нужно выяснить причину: эти признаки — повод для обследования, а не для добавки.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Aminokislota va oqsil bir narsami? Yoʻq: aminokislotalar oqsilning qurilish bloklari, oqsil esa ularning uzun zanjiri.",
            "Nechta aminokislota «almashtirib boʻlmaydigan»? WHO/FAO/UNU roʻyxatiga koʻra toʻqqiztasi: gistidin, izoleysin, leysin, lizin, metionin, fenilalanin, treonin, triptofan, valin.",
            "Aminokislotalarni qachon ichish kerak? Mahsulotga qarab farq qiladi; yorliqdagi yoʻriqnomaga amal qiling. Aniq vaqt va muddatni shifokor bilan kelishing.",
            "Vitaminlar bilan birga ichish mumkinmi? Koʻpincha mumkin, lekin umumiy vitamin miqdori yuqori chegaradan oshmasligini tekshiring; bunda yorliqlarni solishtirish yordam beradi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Аминокислоты и белок — это одно и то же? Нет: аминокислоты — строительные блоки белка, а белок — их длинная цепь.",
            "Сколько аминокислот считаются незаменимыми? По перечню ВОЗ/ФАО/УООН — девять: гистидин, изолейцин, лейцин, лизин, метионин, фенилаланин, треонин, триптофан, валин.",
            "Когда принимать аминокислоты? Зависит от продукта; следуйте инструкции на этикетке. Точное время и длительность согласуйте с врачом.",
            "Можно ли принимать вместе с витаминами? Часто можно, но проверьте, чтобы суммарное количество витаминов не превышало верхний уровень; помогает сравнение этикеток.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["aminomorin-forte-30", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["vegetarianlar-uchun-vitaminlar-b12-temir-sink", "60-yoshdan-keyin-qaysi-vitaminlar-kerak", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
  {
    slug: "diqqat-va-xotira-uchun-qaysi-moddalar",
    date: "2026-11-30",
    imageSeed: "bank4-healthy-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Diqqat va xotira: ovqat, uyqu va B vitaminlari",
      ru: "Внимание и память: питание, сон и витамины B",
    },
    excerpt: {
      uz: "Diqqat va xotira uchun qaysi moddalar ahamiyatli: B vitaminlari, temir, sink, magniy. EFSA ruxsat bergan bayonotlar, kofein chegarasi va qachon shifokorga borish kerak.",
      ru: "Какие вещества важны для внимания и памяти: витамины группы B, железо, цинк, магний. Разрешённые формулировки EFSA, предел кофеина и когда обращаться к врачу.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: nimalar eng koʻp taʼsir qiladi", ru: "Коротко: что влияет сильнее всего" },
        paragraphs: {
          uz: [
            "Diqqat va xotira uchun «sehrli vitamin» yoʻq. Koʻpchilik uchun eng katta hissa — uyqu, harakat, muntazam ovqatlanish va suv ichish. Qoʻshimcha esa shu asos ustiga, aniq boʻshliq boʻlganda qoʻshiladi.",
            "WHO kattalar uchun haftasiga kamida 150–300 daqiqa oʻrtacha intensivlikdagi jismoniy faollikni tavsiya qiladi. Bu yurak-qon tomir uchun ham, kundalik tetiklik uchun ham asos boʻladi. Ekran oldida uzoq oʻtirish, nonushtasiz tong va uyqusiz kechalar esa koʻpincha «xotira yomonlashdi» degan tuygʻuning asosiy sababi boʻladi.",
            "Shuning uchun birinchi qadam — odatlarni sinab koʻrish: bir-ikki hafta davomida bir xil vaqtda uxlash, nonushta qilish, kuniga bir necha marta suv ichish. Yaxshilanish boʻlmasa, keyin sabablarni izlash mantiqli.",
          ],
          ru: [
            "«Волшебного витамина» для внимания и памяти не существует. Для большинства людей самый большой вклад дают сон, движение, регулярное питание и достаточное количество воды. Добавки накладываются на эту основу, когда есть конкретный дефицит.",
            "ВОЗ рекомендует взрослым не менее 150–300 минут умеренной физической активности в неделю. Это основа и для сердечно-сосудистой системы, и для бодрости в течение дня. Долгое сидение за экраном, утро без завтрака и недосып чаще всего и создают ощущение, что «память ухудшилась».",
            "Поэтому первый шаг — проверить привычки: одну-две недели ложиться спать в одно и то же время, завтракать, пить воду в течение дня. Если улучшения нет, тогда логично искать причины.",
          ],
        },
      },
      {
        heading: { uz: "B vitaminlari va asab tizimi", ru: "Витамины группы B и нервная система" },
        paragraphs: {
          uz: [
            "EFSA ruxsat etilgan bayonotlari boʻyicha tiamin (B1), vitamin B6, vitamin B12, niatsin (B3), biotin (B7) va foliy kislota (B9) asab tizimining normal ishlashiga va normal psixologik funksiyaga hissa qoʻshadi; pantoten kislotasi (B5) esa normal aqliy faoliyatga. Bu tasdiqlangan ibora — «yoʻqotilgan xotirani qaytaradi» degani emas.",
            "Tanqislik bu yerda muhim: B12 asosan hayvon mahsulotlarida, shuning uchun oʻsimlik asosida ovqatlanganlar va keksalar xavf guruhida. NIH ODS maʼlumotlariga koʻra B12 yetishmovchiligi holsizlik, diqqat bilan bogʻliq qiyinchiliklar va oyoq-qoʻllarda uvishish bilan kechishi mumkin; bu belgilar boshqa sabablardan ham boʻlgani uchun tahlil kerak.",
            "Swiss Energy NeuroForce qadogʻida «for healthy nervous system» deb yozilgan va uning tarkibida sakkizta B vitamini (B1, B2, B3, B5, B6, B7, B9, B12) bor; har birining miqdori qadoq va ichki varaqada. Vitamin B6 uchun yuqori chegara bor (EFSA 2023: kattalar uchun 12 mg/kun), shuning uchun boshqa B-kompleks yoki multivitamin bilan birga ichishda umumiy miqdorni hisoblab chiqing.",
          ],
          ru: [
            "По разрешённым формулировкам EFSA, тиамин (B1), витамин B6, витамин B12, ниацин (B3), биотин (B7) и фолиевая кислота (B9) вносят вклад в нормальную работу нервной системы и нормальную психологическую функцию; пантотеновая кислота (B5) — в нормальную умственную деятельность. Это утверждённые формулировки, а не обещание «вернуть утраченную память».",
            "Здесь важен дефицит: B12 содержится в основном в продуктах животного происхождения, поэтому в группе риска те, кто питается растительной пищей, и пожилые люди. По данным NIH ODS, дефицит B12 может проявляться слабостью, трудностями с концентрацией и онемением в конечностях; эти признаки бывают и по другим причинам, поэтому нужен анализ.",
            "На упаковке Swiss Energy NeuroForce написано «for healthy nervous system», а в составе восемь витаминов группы B (B1, B2, B3, B5, B6, B7, B9, B12); количество каждого указано на упаковке и во вкладыше. Для витамина B6 существует верхний уровень (EFSA 2023: 12 мг/сут для взрослых), поэтому при одновременном приёме другого B-комплекса или мультивитамина посчитайте суммарное количество.",
          ],
        },
      },
      {
        heading: { uz: "Temir, sink, magniy va boshqalar", ru: "Железо, цинк, магний и другие вещества" },
        paragraphs: {
          uz: [
            "EFSA temir, sink va yodning normal kognitiv funksiyaga, magniy, vitamin C va mis esa normal psixologik funksiyaga hissa qoʻshishini tasdiqlagan. Bu moddalar kichik miqdorda kerak, ularni asosan oddiy ovqatdan olish mumkin: goʻsht, jigar, dukkaklilar (temir), qovoq urugʻi, yongʻoq (sink va magniy), sitrus va qizil bolgʻar qalampiri (C).",
            "Temir tanqisligi ayollar va bolalarda tez-tez uchraydi va holsizlik hamda diqqatni jamlashga qiyinchilik bilan kechishi mumkin (NIH ODS). Lekin «har ehtimolga qarshi» temirni oʻzboshimchalik bilan ichish yaxshi emas: avval qon tahlili (ferritin, gemoglobin) va shifokor tavsiyasi kerak.",
            "Omega-3 (DHA) haqida: EFSA kuniga 250 mg DHA normal miya faoliyatining saqlanishiga hissa qoʻshadi degan bayonotni tasdiqlagan; manba — yogʻli baliq. Bu mavzuda batafsil maʼlumot uchun alohida maqolamizga qarang.",
          ],
          ru: [
            "EFSA подтвердила, что железо, цинк и йод вносят вклад в нормальную когнитивную функцию, а магний, витамин C и медь — в нормальную психологическую функцию. Эти вещества нужны в небольших количествах, и получить их можно в основном из обычной пищи: мясо, печень, бобовые (железо), тыквенные семечки, орехи (цинк и магний), цитрусовые и красный болгарский перец (C).",
            "Дефицит железа часто встречается у женщин и детей и может проявляться слабостью и трудностями с концентрацией (NIH ODS). Но принимать железо «на всякий случай» самостоятельно не стоит: сначала нужны анализ крови (ферритин, гемоглобин) и рекомендация врача.",
            "Об омега-3 (DHA): EFSA подтвердила формулировку, что 250 мг DHA в сутки вносят вклад в поддержание нормальной функции мозга; источник — жирная рыба. Подробности — в отдельной статье об омега-3.",
          ],
        },
      },
      {
        heading: { uz: "Kofein va «aqliy» ichimliklar", ru: "Кофеин и «умные» напитки" },
        paragraphs: {
          uz: [
            "Kofein vaqtincha hushyorlikni oshirishi mumkin, lekin uyquning oʻrnini bosmaydi. EFSA (2015) sogʻlom kattalar uchun kuniga 400 mg gacha (bir martalik doza ~200 mg gacha) kofeinni xavfsiz deb hisoblagan; homiladorlarda — kuniga 200 mg gacha. Bir finjon espresso odatda 60–80 mg, bir piyola filtr qahva bundan koʻproq boʻladi.",
            "Kechqurun kofein uyquni qisqartirsa, ertasi kuni diqqat yomonlashadi va yana koʻproq qahva ichishga toʻgʻri keladi. Agar shu doira tanish boʻlsa, kofeinni tushlikdan keyin kamaytirib koʻring.",
            "«Energetik» ichimliklar va boshqa kofeinli qoʻshimchalarni qoʻshib hisoblashni unutmang: yorliqdagi kofein miqdori umumiy kunlik yigʻindiga kiradi.",
          ],
          ru: [
            "Кофеин может временно повышать бодрость, но не заменяет сон. EFSA (2015) считает безопасным для здоровых взрослых потребление кофеина до 400 мг в сутки (разовая доза — до ~200 мг); для беременных — до 200 мг в сутки. Одна чашка эспрессо обычно содержит 60–80 мг, чашка фильтр-кофе — больше.",
            "Если вечерний кофеин укорачивает сон, на следующий день внимание ухудшается, и приходится пить ещё больше кофе. Если этот круг вам знаком, попробуйте сократить кофеин после обеда.",
            "Не забывайте учитывать «энергетические» напитки и другие добавки с кофеином: количество кофеина на этикетке входит в общий суточный итог.",
          ],
        },
      },
      {
        heading: { uz: "Qachon shifokorga murojaat qilish kerak", ru: "Когда обратиться к врачу" },
        paragraphs: {
          uz: [
            "Quyidagi holatlarda qoʻshimchani emas, shifokorni tanlang: xotira tez va sezilarli yomonlashsa; yaqinlaringiz buni sezsa; diqqat buzilishi bosh ogʻrigʻi, koʻrish yoki nutqning oʻzgarishi, oyoq-qoʻlda kuchsizlik bilan birga kelsa; yoki kayfiyat va uyqu uzoq muddat yomon boʻlsa.",
            "Odatda shifokor qon tahlillari (gemoglobin, ferritin, B12, qalqonsimon bez gormoni, vitamin D) va uyqu hamda dori-darmonlarni koʻrib chiqadi. Natijaga qarab, kerak boʻlsa, qoʻshimcha tavsiya qilinadi. Qoʻshimchalarni dori ichayotgan boʻlsangiz, albatta shifokor bilan kelishing.",
            "Imtihon yoki ish yuklamasi davridagi charchoq ham normal hodisa; bunday vaqtda uyqu va ovqatlanish tartibi qoʻshimchadan koʻra koʻproq yordam beradi.",
          ],
          ru: [
            "В следующих случаях выбирайте врача, а не добавку: если память быстро и заметно ухудшается; если это замечают близкие; если нарушение внимания сопровождается головной болью, изменением зрения или речи, слабостью в конечностях; или если настроение и сон долго остаются плохими.",
            "Обычно врач оценивает анализы крови (гемоглобин, ферритин, B12, гормоны щитовидной железы, витамин D), а также сон и принимаемые лекарства. По результатам при необходимости рекомендуют добавку. Если вы принимаете лекарства, согласуйте добавки с врачом.",
            "Усталость в период экзаменов или рабочей нагрузки — тоже нормальное явление; в такое время режим сна и питания помогает больше, чем добавка.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Xotira uchun qaysi vitamin eng yaxshi? «Eng yaxshi» yagona vitamin yoʻq; B vitaminlari, temir, sink va magniy normal funksiyaga hissa qoʻshadi, lekin muhimi — tanqislik boʻlmasligi.",
            "B-kompleksni qachon ichish kerak? Odatda ertalab ovqat bilan; aniq vaqt va miqdor mahsulot yorligʻida.",
            "Kofein oʻrniga nima? Suv, yengil nonushta, qisqa yurish va yaxshi uyqu.",
            "Bolalarga ham berish mumkinmi? Kattalar uchun mahsulotlarni bolalarga bermang; bolalar uchun alohida mahsulot va shifokor tavsiyasi kerak.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Какой витамин лучше всего для памяти? Единого «лучшего» витамина нет; витамины группы B, железо, цинк и магний вносят вклад в нормальную функцию, но главное — отсутствие дефицита.",
            "Когда принимать B-комплекс? Обычно утром во время еды; точное время и количество — на этикетке продукта.",
            "Чем заменить кофеин? Водой, лёгким завтраком, короткой прогулкой и полноценным сном.",
            "Можно ли давать детям? Продукты для взрослых детям не давать; для детей нужны отдельные продукты и рекомендация врача.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-neuroforce-30", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["b-vitaminlari-nima-uchun-kerak", "vitamin-b12-kimlarga-kerak", "kuniga-qancha-qahva-ichsa-boladi"],
  },
];
