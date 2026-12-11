import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-12. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (zinc, iodine, vitamin C);
  figures are rounded. The zinc and vitamin C sheets give no rule on time of day, so the articles
  say so instead of inventing one. Demand: docs/KEYWORDS-2026-11-19.md (sink 10 170, vitamin C 8 050,
  yod 3 510 — the last has no dedicated article yet) and the "qachon / qanday ichiladi" intent that the
  existing "nima uchun" and "qaysi mahsulotlarda" pieces do not answer.
  Series: "qachon va qanday ichiladi" (continues 2026-12-11).
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026g: RawArticle[] = [
  {
    slug: "sink-qachon-ichiladi-ovqat-bilan-yoki-bosh-qoringa",
    date: "2026-12-12",
    imageSeed: "bank-pumpkin-seeds-zinc",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Sink qachon ichiladi: ovqat bilan yoki boʻsh qoringa",
      ru: "Когда пить цинк: с едой или натощак",
    },
    excerpt: {
      uz: "Sink qoʻshimchasini odatda ovqat bilan ichish qulay: boʻsh qoringa ichilganda koʻngil aynishi mumkin. Meʼyor, yuqori chegara, temir va antibiotiklar bilan oraliq: NIH maʼlumotlari.",
      ru: "Добавки цинка обычно удобнее принимать с едой: натощак возможна тошнота. Норма, верхняя граница, интервал с железом и антибиотиками: данные NIH.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: sinkni qachon ichish kerak", ru: "Коротко: когда принимать цинк" },
        paragraphs: {
          uz: [
            "Sink qoʻshimchasini kunning istalgan vaqtida ichish mumkin, lekin koʻpchilik uchun ovqat bilan yoki ovqatdan keyin ichish qulayroq. NIH Dietary Supplements ofisi (NIH ODS) sink maʼlumotnomasida ertalab yoki kechqurun ichish haqida alohida qoida bermaydi, ovqat bilan yoki boʻsh qoringa ichish haqida ham aniq koʻrsatma yoʻq. Lekin ortiqcha sink koʻngil aynishi, qorin noqulayligi va ishtaha pasayishiga olib kelishi mumkinligi qayd etilgan, shu sabab sezgir oshqozonli odamlar uchun ovqat bilan ichish amaliy tanlov.",
            "Eng muhim narsa — yorliqdagi miqdorga amal qilish va uni har kuni bir vaqtda ichish. Sink bir nechta mahsulotda boʻlishi mumkin: multivitamin, immunitetga moʻljallangan kompleks va alohida sink tabletkasi. Ularning yigʻindisi yuqori chegaradan oshib ketmasligi kerak.",
            "Quyida kunlik meʼyor, yuqori chegara, oʻzlashishni kamaytiradigan omillar va dorilar bilan oraliq yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan.",
          ],
          ru: [
            "Добавку цинка можно принимать в любое время суток, но многим удобнее во время еды или после неё. Управление пищевых добавок NIH (NIH ODS) в справочнике по цинку не даёт отдельного правила про утро или вечер и не даёт чёткой инструкции «с едой или натощак». Зато отмечено, что избыток цинка может вызывать тошноту, дискомфорт в желудке и снижение аппетита, поэтому людям с чувствительным желудком практичнее принимать его с едой.",
            "Главное — придерживаться дозы на упаковке и принимать её каждый день в одно время. Цинк может входить в состав нескольких продуктов: мультивитаминов, комплексов для иммунитета и отдельных таблеток цинка. Их сумма не должна превышать верхнюю границу.",
            "Ниже — суточная норма, верхняя граница, факторы, снижающие усвоение, и интервалы с лекарствами. Цифры взяты из справочника NIH ODS.",
          ],
        },
      },
      {
        heading: { uz: "Ovqat bilan yoki boʻsh qoringa: nimaga eʼtibor berish kerak", ru: "С едой или натощак: на что обратить внимание" },
        paragraphs: {
          uz: [
            "Sink ovqatdan ham, qoʻshimchadan ham olinadi, lekin ularning oʻzlashishi har xil. NIH ODS boʻyicha oziq-ovqatdagi sinkning oʻzlashishi taxminan 5% dan 50% dan koʻpgacha oʻzgaradi va bu asosan fitat miqdoriga bogʻliq: fitat don, dukkakli va moyli urugʻlarda boʻladi va ichakda sinkni eruvchan boʻlmagan birikmaga bogʻlaydi. Aralash, oʻsimlik va hayvon mahsulotlari bor ovqatdan sink hayvon mahsulotlaridan alohida koʻra kamroq oʻzlashadi.",
            "Qoʻshimchada sink citrate yoki gluconate shaklida taxminan 61%, sink oksid shaklida taxminan 50% oʻzlashadi. Demak, qaysi shakl ekanini yorliqdan koʻrish foydali, lekin farq katta emas. Maʼlumotnomada ovqat bilan ichish oʻzlashishni oshiradi yoki kamaytiradi deb aniq yozilmagan, shuning uchun «boʻsh qoringa ichmasangiz sink ishlamaydi» degan qoida yoʻq.",
            "Amaliy yondashuv: agar sink ichgandan keyin koʻngil aynisa, uni nonushta yoki tushlik bilan, bir stakan suv bilan ichib koʻring. Agar noqulaylik saqlansa, miqdorni oʻzgartirmasdan mutaxassisga murojaat qiling.",
          ],
          ru: [
            "Цинк поступает и из пищи, и из добавок, но усваивается по-разному. По данным NIH ODS, усвоение цинка из пищи колеблется примерно от 5% до более чем 50% и зависит в первую очередь от содержания фитатов: они есть в зерновых, бобовых и семенах и связывают цинк в кишечнике в нерастворимое соединение. Из смешанной пищи, где есть и растительные, и животные продукты, цинк усваивается хуже, чем из одних животных продуктов.",
            "Из добавок цитрат и глюконат цинка усваиваются примерно на 61%, оксид цинка — примерно на 50%. Полезно посмотреть на упаковке, какая форма использована, но разница небольшая. В справочнике прямо не сказано, что приём с едой повышает или снижает усвоение, поэтому правила «натощак цинк не работает» нет.",
            "Практичный подход: если после цинка возникает тошнота, попробуйте принимать его с завтраком или обедом, запивая стаканом воды. Если дискомфорт остаётся, не меняйте дозу самостоятельно и обратитесь к специалисту.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va yuqori chegara", ru: "Суточная норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha tavsiya etilgan kunlik miqdor (RDA): 19 yoshdan katta erkaklar uchun 11 mg, ayollar uchun 8 mg; homiladorlikda 11 mg, emizish davrida 12 mg. 14–18 yoshdagi oʻsmir yigitlar uchun 11 mg, qizlar uchun 9 mg. 4–8 yosh uchun 5 mg, 9–13 yosh uchun 8 mg.",
            "Yuqori chegara (UL) ovqat va qoʻshimchalardagi sinkning yigʻindisiga nisbatan belgilanadi: 19 yoshdan katta kishilar uchun 40 mg, 14–18 yosh uchun 34 mg, 9–13 yosh uchun 23 mg, 4–8 yosh uchun 12 mg. Bu chegara hammaga ham «shuncha ichish kerak» degani emas, balki oshirib yubormaslik kerak boʻlgan chiziq.",
            "NIH ODS maʼlumotiga koʻra, bir necha hafta davomida kuniga 50 mg va undan koʻp sink mis oʻzlashishiga xalaqit berishi mumkin; bunda immun faoliyat va «yaxshi» xolesterin darajasi ham oʻzgarishi mumkin. Shu sababli oddiy kundalik qoʻshimcha uchun yorliqdagi miqdor yetarli: oʻzboshimchalik bilan oshirish shart emas.",
          ],
          ru: [
            "По NIH ODS рекомендуемая суточная норма (RDA): для мужчин старше 19 лет — 11 мг, для женщин — 8 мг; при беременности — 11 мг, при кормлении — 12 мг. Для юношей 14–18 лет — 11 мг, для девушек — 9 мг. Для детей 4–8 лет — 5 мг, 9–13 лет — 8 мг.",
            "Верхняя допустимая граница (UL) относится к сумме цинка из пищи и добавок: для людей старше 19 лет — 40 мг, для 14–18 лет — 34 мг, для 9–13 лет — 23 мг, для 4–8 лет — 12 мг. Это не количество, которое нужно набирать, а черта, которую не стоит превышать.",
            "По данным NIH ODS, 50 мг в сутки и больше в течение нескольких недель могут мешать усвоению меди; при этом могут меняться показатели иммунной функции и уровень «хорошего» холестерина. Поэтому для обычной ежедневной добавки достаточно дозы с упаковки: увеличивать её самостоятельно не нужно.",
          ],
        },
      },
      {
        heading: { uz: "Sink va temir, kalsiy: birga ichish mumkinmi", ru: "Цинк, железо и кальций: можно ли вместе" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha 25 mg va undan koʻp elementar temir sink qoʻshimchasi bilan birga ichilganda sinkning oʻzlashishini va qondagi sink darajasini kamaytirishi mumkin. Boyitilgan oziq-ovqatdagi temir bunday taʼsir koʻrsatmaydi. Agar sizga shifokor yuqori dozali temir tayinlagan boʻlsa, sink qoʻshimchasini boshqa vaqtga surish haqida mutaxassisdan soʻrang.",
            "Kalsiy bilan oʻzaro taʼsir haqida bu maʼlumotnomada gap yoʻq, shuning uchun «kalsiy sinkni yutib yuboradi» deb aytmaymiz. Agar kalsiy, temir va sink bir nechta alohida mahsulotda ichilsa, ularni kunning turli ovqatlariga taqsimlash qulay: masalan, sinkni nonushta bilan, kalsiyni kechki ovqat bilan.",
            "Multivitamin yoki kompleksdagi sink miqdori odatda kichik: masalan, Dr. Frei Gold shipuchi vitaminlarida yorliq boʻyicha 5 mg, Swiss Energy ImmunoVit kapsulasida 4,5 mg. Bunday tarkibda 25 mg temir chegarasi haqida qayta oʻylash shart emas, lekin yorliqni baribir oʻqing.",
          ],
          ru: [
            "По NIH ODS, 25 мг и более элементарного железа, принятые вместе с добавкой цинка, могут снижать усвоение цинка и его уровень в крови. Железо из обогащённых продуктов такого влияния не оказывает. Если врач назначил высокую дозу железа, уточните у специалиста, не стоит ли разнести приём цинка по времени.",
            "О взаимодействии с кальцием в этом справочнике ничего не сказано, поэтому утверждать, что «кальций забирает цинк», мы не будем. Если кальций, железо и цинк принимаются в нескольких разных продуктах, их удобно распределить по разным приёмам пищи: например, цинк на завтрак, кальций на ужин.",
            "Доза цинка в мультивитаминах и комплексах обычно небольшая: например, в шипучих витаминах Dr. Frei Gold по этикетке 5 мг, в капсуле Swiss Energy ImmunoVit — 4,5 мг. При таком составе порог в 25 мг железа обычно не актуален, но этикетку всё равно прочитайте.",
          ],
        },
      },
      {
        heading: { uz: "Dorilar bilan moslik", ru: "Совместимость с лекарствами" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha xinolon va tetratsiklin guruhidagi antibiotiklar sink bilan oʻzaro taʼsir qiladi: antibiotikni sinkdan kamida 2 soat oldin yoki 4–6 soat keyin ichish tavsiya etiladi. Penitsillamin sink bilan kamida 1 soat oraliqda ichiladi. Tiazid siydik haydovchilar (gidroxlorotiazid va shunga oʻxshash) sinkning siydik bilan chiqishini oshirib, qondagi sink darajasini kamaytirishi mumkin.",
            "Agar doimiy dori ichsangiz, sink qoʻshimchasini boshlashdan oldin shifokor yoki farmatsevt bilan kelishing. Aniq oraliq dori nomi va shakliga bogʻliq, shuning uchun uni yorliqdan emas, mutaxassisdan aniqlang.",
          ],
          ru: [
            "По NIH ODS антибиотики из групп хинолонов и тетрациклинов взаимодействуют с цинком: антибиотик рекомендуется принимать не менее чем за 2 часа до цинка или через 4–6 часов после него. Пеницилламин и цинк принимают с интервалом не менее 1 часа. Тиазидные диуретики (гидрохлоротиазид и подобные) увеличивают выведение цинка с мочой и могут снижать его уровень в крови.",
            "Если вы постоянно принимаете лекарства, до начала приёма цинка согласуйте его с врачом или фармацевтом. Точный интервал зависит от названия и формы лекарства, поэтому уточняйте его у специалиста, а не по упаковке.",
          ],
        },
      },
      {
        heading: { uz: "Qaysi mahsulotlarda sink bor", ru: "В каких продуктах есть цинк" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, eng koʻp sink istiridyelarda (85 g da 28–32 mg), mol goʻshtida (85 g da taxminan 3,8 mg), qisqichbaqada (85 g da 3,2 mg) boʻladi. Oʻsimlik manbalaridan qovoq urugʻi (28 g da 2,2 mg), yasmiq (yarim stakanda 1,3 mg) va loviya (yarim stakanda 0,6 mg) maʼlum. Grek yogurti 170 g da taxminan 1,0 mg beradi.",
            "Oʻsimlik manbalarida fitat koʻp boʻlgani uchun ulardan sink hayvon manbalariga qaraganda kamroq oʻzlashadi. Vegetarian ovqatlanuvchilar uchun maslahat: dukkaklilarni suvda ivitish va xamirturush bilan pishirilgan non fitat miqdorini kamaytirishi mumkin, lekin buni qoʻshimcha manba sifatida emas, ovqat odati sifatida koʻring.",
          ],
          ru: [
            "По данным NIH ODS, больше всего цинка в устрицах (28–32 мг на 85 г), говядине (около 3,8 мг на 85 г) и крабе (3,2 мг на 85 г). Из растительных источников известны тыквенные семечки (2,2 мг на 28 г), чечевица (1,3 мг на полстакана) и фасоль (0,6 мг на полстакана). Греческий йогурт даёт около 1,0 мг на 170 г.",
            "Из растительных источников из-за фитатов цинк усваивается хуже, чем из животных. Для тех, кто питается преимущественно растительной пищей: замачивание бобовых и хлеб на закваске могут снижать содержание фитатов, но это скорее привычка питания, чем дополнительный источник.",
          ],
        },
      },
      {
        heading: { uz: "Kundalik odat sifatida: amaliy maslahatlar", ru: "Как встроить в распорядок дня: практические советы" },
        paragraphs: {
          uz: [
            "Sink qoʻshimchasini unutmaslik uchun uni har kuni bir xil ovqat bilan bogʻlang: masalan, nonushtadagi choydan keyin. Haftalik tabletka qutisi qaysi kuni ichilganini koʻrsatib turadi. Agar bir kunni oʻtkazib yuborsangiz, ertasiga ikki hissa ichish shart emas: yuqori chegara ovqat va barcha qoʻshimchalar yigʻindisiga nisbatan olinadi, shuning uchun odatdagi miqdorga qaytish kifoya.",
            "Sinkni juda uzoq muddat yuqori miqdorda ichmaslik uchun qadoqdagi kurs davomiyligiga eʼtibor bering. Agar qoʻshimchani bir necha oy ichmoqchi boʻlsangiz, ratsiondagi sink va umumiy yigʻindini hisoblab chiqing yoki mutaxassisdan soʻrang. Sink — kundalik meʼyori kichik mineral: kerakli miqdor taxminan 8–11 mg, yaʼni ovqat va oddiy multivitamin uni koʻpincha yopadi.",
          ],
          ru: [
            "Чтобы не забывать о добавке цинка, привяжите её к одному и тому же приёму пищи: например, к чаю за завтраком. Недельный органайзер для таблеток показывает, в какой день приём уже был. Если вы пропустили день, на следующий не нужно принимать двойную дозу: верхняя граница считается по сумме из пищи и всех добавок, поэтому достаточно вернуться к обычному количеству.",
            "Чтобы не принимать высокие дозы слишком долго, обращайте внимание на длительность курса, указанную на упаковке. Если вы хотите принимать добавку несколько месяцев, посчитайте цинк из рациона и общую сумму или спросите специалиста. Цинк — минерал с небольшой суточной нормой, примерно 8–11 мг, и еда вместе с обычным мультивитамином нередко её покрывает.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Sinkni ertalab ichgan yaxshimi yoki kechqurun? NIH ODS aniq soat koʻrsatmaydi; ovqat bilan va har kuni bir vaqtda ichish qulay.",
            "Boʻsh qoringa ichsam boʻladimi? Maʼlumotnomada taqiq yoʻq, lekin ortiqcha sink koʻngil aynishiga olib kelishi mumkin; noqulaylik boʻlsa ovqat bilan iching.",
            "Bir kunda qancha ichish mumkin? Yuqori chegara 19 yoshdan katta kishilar uchun 40 mg, ovqat va barcha qoʻshimchalardagi sink yigʻindisi bilan. Yorliqdagi miqdorga amal qiling.",
            "Temir bilan birga ichsam boʻladimi? 25 mg va undan koʻp temir sinkning oʻzlashishini kamaytirishi mumkin; dozalar katta boʻlsa, mutaxassis bilan kelishing.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Когда лучше пить цинк, утром или вечером? NIH ODS не указывает конкретный час; удобно принимать с едой и ежедневно в одно время.",
            "Можно ли натощак? В справочнике запрета нет, но избыток цинка может вызывать тошноту; при дискомфорте принимайте с едой.",
            "Сколько можно в сутки? Верхняя граница для людей старше 19 лет — 40 мг с учётом пищи и всех добавок. Придерживайтесь дозы на упаковке.",
            "Можно ли вместе с железом? 25 мг и более железа могут снижать усвоение цинка; при больших дозах согласуйте приём со специалистом.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-immunovit-30", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["sink-nima-uchun-kerak-teri-soch", "sink-qaysi-mahsulotlarda-kop"],
  },
  {
    slug: "yod-nima-uchun-kerak-qaysi-mahsulotlarda-bor",
    date: "2026-12-12",
    imageSeed: "bank4-healthy-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Yod nima uchun kerak va qaysi mahsulotlarda bor",
      ru: "Йод: для чего нужен и в каких продуктах есть",
    },
    excerpt: {
      uz: "Yod qalqonsimon bez gormonlari uchun kerak: kunlik meʼyor kattalar uchun 150 mkg, yuqori chegara 1100 mkg. Yodlangan tuz, sut mahsulotlari, baliq, tuxum va qoʻshimchalar: NIH maʼlumotlari.",
      ru: "Йод нужен для гормонов щитовидной железы: норма для взрослых 150 мкг, верхняя граница 1100 мкг. Йодированная соль, молочные продукты, рыба, яйца и добавки: данные NIH.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: yod nima uchun kerak", ru: "Коротко: для чего нужен йод" },
        paragraphs: {
          uz: [
            "Yod — qalqonsimon bez gormonlarini hosil qilish uchun kerak boʻladigan mineral. Bu gormonlar organizmning energiya almashinuvida va bola rivojlanishida ishtirok etadi. Organizm yodni oʻzi hosil qilmaydi, shuning uchun u ovqat yoki qoʻshimchalar orqali kelishi kerak. NIH Dietary Supplements ofisi (NIH ODS) boʻyicha 19 yoshdan katta kattalar uchun tavsiya etilgan kunlik miqdor 150 mkg, homiladorlikda 220 mkg, emizish davrida 290 mkg.",
            "Yodning asosiy manbalari: yodlangan tuz, sut va sut mahsulotlari, dengiz baliqlari, tuxum va dengiz oʻtlari. Yodlangan tuz yodning eng oddiy va keng tarqalgan manbasi, lekin tayyor ovqat va yarim tayyor mahsulotlarda koʻpincha yodlanmagan tuz ishlatiladi.",
            "Quyida miqdorlar, mahsulotlardagi yod, kimlar eʼtiborli boʻlishi kerakligi, ortiqcha yod xavfi va dorilar bilan moslik berilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan.",
          ],
          ru: [
            "Йод — минерал, необходимый для образования гормонов щитовидной железы. Эти гормоны участвуют в энергетическом обмене и в развитии ребёнка. Организм сам йод не вырабатывает, поэтому он должен поступать с пищей или добавками. По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма для взрослых старше 19 лет — 150 мкг, при беременности — 220 мкг, при кормлении — 290 мкг.",
            "Основные источники йода: йодированная соль, молоко и молочные продукты, морская рыба, яйца и водоросли. Йодированная соль — самый простой и распространённый источник, но в готовых и полуфабрикатных продуктах часто используют обычную, неиодированную соль.",
            "Ниже — нормы, содержание йода в продуктах, кому стоит быть внимательнее, риск избытка и совместимость с лекарствами. Цифры взяты из справочника NIH ODS.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor yosh boʻyicha", ru: "Суточная норма по возрасту" },
        paragraphs: {
          uz: [
            "NIH ODS jadvali boʻyicha: 1–8 yosh uchun 90 mkg, 9–13 yosh uchun 120 mkg, 14 yoshdan katta kishilar uchun 150 mkg. Chaqaloqlar uchun yetarli miqdor (AI): 6 oygacha 110 mkg, 7–12 oy uchun 130 mkg. Homilador ayollar uchun 220 mkg, emizikli ayollar uchun 290 mkg: ehtiyoj ortadi, chunki yod bola rivojlanishi uchun ham sarflanadi.",
            "Chaqaloqlar uchun yodning asosiy manbai ona suti yoki sut aralashmasi. Homiladorlikda yod qoʻshimchasi masalasini ginekolog hal qiladi.",
          ],
          ru: [
            "По таблице NIH ODS: для детей 1–8 лет — 90 мкг, 9–13 лет — 120 мкг, для людей старше 14 лет — 150 мкг. Для младенцев адекватное потребление (AI): до 6 месяцев — 110 мкг, 7–12 месяцев — 130 мкг. Для беременных — 220 мкг, для кормящих — 290 мкг: потребность растёт, потому что йод расходуется и на развитие ребёнка.",
            "Для младенцев основной источник йода — грудное молоко или смесь. Вопрос о добавках йода при беременности решает акушер-гинеколог.",
          ],
        },
      },
      {
        heading: { uz: "Qaysi mahsulotlarda yod bor", ru: "В каких продуктах есть йод" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, taxminan 1,5 g (choy qoshiqning chorak qismi) yodlangan tuz 76 mkg yod beradi. Pishirilgan treska baligʻi 85 g da taxminan 158 mkg, yogʻsiz grek yogurti 1 stakanda 116 mkg, yogʻsiz sut 1 stakanda 85 mkg, bitta qaynatilgan tuxum taxminan 26 mkg yod saqlaydi. Quritilgan nori dengiz oʻti 10 g da 232 mkg beradi, lekin dengiz oʻtlarida yod miqdori turiga qarab juda katta farq qiladi.",
            "Yodlanmagan dengiz tuzida yod 1 mkg dan ham kam. Yaʼni «dengiz tuzi» yozuvi yod manbai degani emas: yodlangan yoki yodlanmaganligi qadoqda koʻrsatiladi. Tayyor ovqatlardagi tuz odatda yodlanmagan, yodlangan tuz tarkibda yozilgan boʻlishi kerak.",
            "Aniq hisob oʻzingiz isteʼmol qiladigan mahsulotlar va porsiyalarga bogʻliq; yodlangan tuz ishlatilishi yoki ishlatilmasligi umumiy miqdorni sezilarli oʻzgartiradi.",
          ],
          ru: [
            "По данным NIH ODS, около 1,5 г (примерно четверть чайной ложки) йодированной соли даёт 76 мкг йода. Запечённая треска даёт около 158 мкг на 85 г, нежирный греческий йогурт — 116 мкг на стакан, обезжиренное молоко — 85 мкг на стакан, одно варёное яйцо — около 26 мкг. Сушёная нори даёт 232 мкг на 10 г, но содержание йода в водорослях сильно зависит от вида.",
            "В неиодированной морской соли йода меньше 1 мкг. То есть надпись «морская соль» не означает источник йода: йодирована соль или нет, указано на упаковке. В готовых продуктах соль обычно неиодированная, а йодированная должна быть указана в составе.",
            "Точный подсчёт зависит от того, что и в каких порциях вы едите; использование или неиспользование йодированной соли заметно меняет общую сумму.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar yodga eʼtiborli boʻlishi kerak", ru: "Кому стоит обратить внимание на йод" },
        paragraphs: {
          uz: [
            "NIH ODS yod yetishmasligi xavfi yuqori guruhlarni sanaydi: yodlangan tuz ishlatmaydiganlar, homilador ayollar, vegan ovqatlanuvchilar va sut mahsulotlari, dengiz mahsulotlari yoki tuxum kam yeydiganlar, shuningdek tuprogʻida yod kam hududlarda (togʻli va daryo vodiylari) yashovchilar. Soya, kassava va kelam oilasi sabzavotlari (karam, brokkoli) yodni oʻzlashtirishga xalaqit beruvchi moddalar saqlagani uchun, ularni koʻp yeydiganlarda yod boshqa manbadan kam boʻlsa, eʼtibor kerak.",
            "Bu «sizda yetishmovchilik bor» degani emas. Yod holatini qalqonsimon bez shifokori yoki tahlil bilan baholaydi; ovqatlanish odatlari faqat xavf haqida taxmin beradi.",
          ],
          ru: [
            "NIH ODS называет группы повышенного риска недостаточности йода: тех, кто не использует йодированную соль, беременных, веганов и людей, которые мало едят молочные продукты, морепродукты или яйца, а также жителей регионов с бедной йодом почвой (горные районы и речные долины). Соя, маниок и крестоцветные овощи (капуста, брокколи) содержат вещества, которые могут мешать усвоению йода, поэтому тем, кто ест их много, а других источников йода мало, стоит быть внимательнее.",
            "Это не значит, что у вас есть дефицит. Статус йода оценивает врач-эндокринолог или анализ; пищевые привычки лишь подсказывают риск.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara va dorilar bilan moslik", ru: "Верхняя граница и совместимость с лекарствами" },
        paragraphs: {
          uz: [
            "Yuqori chegara (UL) 19 yoshdan katta kishilar uchun 1100 mkg, 14–18 yosh uchun 900 mkg, 9–13 yosh uchun 600 mkg, 4–8 yosh uchun 300 mkg va 1–3 yosh uchun 200 mkg. Homiladorlik va emizish davrida ham 19 yoshdan katta ayollar uchun 1100 mkg. Oʻzboshimchalik bilan oshirish shart emas: ortiqcha yod ham qalqonsimon bez faoliyatini oʻzgartirishi, buqoq va tireoidit xavfini oshirishi mumkin. Avtoimmun qalqonsimon bez kasalligi yoki yod yetishmasligi bor odamlar umumiy aholi uchun xavfsiz hisoblangan miqdorga ham boshqacha reaksiya berishi mumkin.",
            "NIH ODS boʻyicha antitiroid dorilar (metimazol) bilan yuqori dozali yod qoʻshimcha taʼsir koʻrsatib, qalqonsimon bez faoliyatini pasaytirishi mumkin. AAF (ACE) ingibitorlari (lizinopril va boshqalar) va kaliy saqlovchi siydik haydovchilar (spironolakton) bilan kaliy yodid qondagi kaliy darajasini oshirishi mumkin. Shuning uchun bunday dorilarni ichayotganlar yod qoʻshimchasidan oldin shifokor bilan kelishi kerak.",
          ],
          ru: [
            "Верхняя допустимая граница (UL) — 1100 мкг для людей старше 19 лет, 900 мкг для 14–18 лет, 600 мкг для 9–13 лет, 300 мкг для 4–8 лет и 200 мкг для 1–3 лет. При беременности и кормлении для женщин старше 19 лет она также 1100 мкг. Превышать её самостоятельно не нужно: избыток йода тоже может менять работу щитовидной железы и повышать риск зоба и тиреоидита. Люди с аутоиммунным заболеванием щитовидной железы или дефицитом йода могут иначе реагировать даже на количества, безопасные для остальных.",
            "По NIH ODS, у принимающих антитиреоидные препараты (метимазол) высокие дозы йода могут давать суммарный эффект и снижать функцию щитовидной железы. С ингибиторами АПФ (лизиноприл и другие) и калийсберегающими диуретиками (спиронолактон) йодид калия может повышать уровень калия в крови. Поэтому тем, кто принимает такие лекарства, перед добавкой йода нужно согласовать её с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchalarda yod: yorliqni qanday oʻqish", ru: "Йод в добавках: как читать этикетку" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, koʻpchilik multivitamin va mineral qoʻshimchalarda bir dozada taxminan 150 mkg yod boʻladi; eng koʻp sotiladigan prenatal multivitaminlarning yarmidan koʻpida yod bor, medianasi 150 mkg. Bizning katalogda yorliq boʻyicha Swiss Energy Prenatal Forte kapsulasida 150 mkg, Dr. Frei Multivitamins + Biotin shipuchi tabletkasida 100 mkg yod koʻrsatilgan.",
            "Qoʻshimchani tanlashdan oldin ovqatdagi yod hisobini ham olib qarang: yodlangan tuz va sut mahsulotlari yetarli boʻlsa, multivitamindagi 100–150 mkg yigʻindi yuqori chegaradan ancha past qoladi. Bir nechta mahsulotni birga ichsangiz, yigʻindini hisoblang.",
          ],
          ru: [
            "По данным NIH ODS, большинство мультивитаминов и минеральных добавок содержат около 150 мкг йода на дозу; больше чем в половине самых продаваемых пренатальных мультивитаминов йод есть, медиана — 150 мкг. В нашем каталоге по этикетке в капсуле Swiss Energy Prenatal Forte указано 150 мкг, в шипучей таблетке Dr. Frei Multivitamins + Biotin — 100 мкг йода.",
            "Перед выбором добавки учтите и йод из пищи: если вы регулярно используете йодированную соль и едите молочные продукты, 100–150 мкг из мультивитамина остаются заметно ниже верхней границы. Если вы принимаете несколько продуктов, подсчитайте общую сумму.",
          ],
        },
      },
      {
        heading: { uz: "Yod va tuz: kundalik odatda nimaga eʼtibor berish kerak", ru: "Йод и соль: на что обратить внимание в повседневной жизни" },
        paragraphs: {
          uz: [
            "Yodlangan tuz yodning eng oddiy manbasi, lekin tuz miqdori ham muhim: yod uchun koʻproq tuz isteʼmol qilish shart emas. Tuzni yopiq idishda, quruq va nur tushmaydigan joyda saqlash maʼqul, chunki yod vaqt oʻtishi bilan kamayishi mumkin; bu haqda qadoqdagi saqlash shartlarini oʻqing. Yodlangan tuzni ovqat pishirishning oxirida qoʻshish yodning bir qismini saqlab qolishi haqida umumiy tavsiya bor, lekin NIH ODS maʼlumotnomasida bu haqda aniq raqam yoʻq, shuning uchun bu yerda qatʼiy qoida keltirmaymiz.",
            "Qadoq yorligini oʻqing: «yodlangan tuz» (iodized salt) yozuvi va tarkibdagi kaliy yodid yoki yodat yod mavjudligini bildiradi. Dengiz oʻtlari, masalan nori yoki kelp, yodning juda katta miqdorini berishi mumkin; turiga qarab 1 g da 16 mkg dan 2984 mkg gacha farq qiladi, shuning uchun ularni muntazam va koʻp yeyish yuqori chegaraga yaqinlashtirib qoʻyishi mumkin.",
            "Agar qalqonsimon bez boʻyicha shifokor kuzatuvida boʻlsangiz, ovqatdagi yod yoki qoʻshimchani oʻzgartirishdan oldin shifokorga ayting: ayrim holatlarda yod miqdorini cheklash kerak boʻladi.",
          ],
          ru: [
            "Йодированная соль — самый простой источник йода, но количество соли тоже важно: для йода не нужно есть больше соли. Соль лучше хранить в закрытой посуде, в сухом тёмном месте, потому что йод со временем может убывать; прочитайте условия хранения на упаковке. Есть общий совет добавлять йодированную соль в конце приготовления, чтобы сохранить часть йода, но точной цифры в справочнике NIH ODS нет, поэтому жёсткого правила мы не даём.",
            "Читайте этикетку: надпись «йодированная соль» (iodized salt) и йодид или йодат калия в составе означают, что йод есть. Водоросли, например нори или ламинария, могут давать очень много йода; в зависимости от вида — от 16 до 2984 мкг на 1 г, поэтому их регулярное употребление в большом количестве может приблизить вас к верхней границе.",
            "Если вы наблюдаетесь у эндокринолога по поводу щитовидной железы, перед изменением йода в рационе или приёмом добавки сообщите об этом врачу: в некоторых случаях количество йода нужно ограничивать.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Yod nima uchun kerak? Qalqonsimon bez gormonlari hosil boʻlishi uchun; kattalar uchun kunlik meʼyor 150 mkg.",
            "Qaysi mahsulotlarda yod koʻp? Yodlangan tuz, treska baligʻi, sut va yogurt, tuxum, dengiz oʻtlari. Yodlanmagan dengiz tuzida yod deyarli yoʻq.",
            "Yodni ortiqcha ichsa boʻladimi? Yuqori chegara 19 yoshdan katta kishilar uchun 1100 mkg; undan oshish qalqonsimon bez faoliyatini oʻzgartirishi mumkin.",
            "Homiladorlikda yod kerakmi? Meʼyor 220 mkg; qoʻshimcha kerakligini ginekolog hal qiladi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Для чего нужен йод? Для образования гормонов щитовидной железы; суточная норма для взрослых — 150 мкг.",
            "В каких продуктах много йода? Йодированная соль, треска, молоко и йогурт, яйца, водоросли. В неиодированной морской соли йода почти нет.",
            "Можно ли принимать йод в избытке? Верхняя граница для людей старше 19 лет — 1100 мкг; превышение может менять работу щитовидной железы.",
            "Нужен ли йод при беременности? Норма — 220 мкг; нужна ли добавка, решает акушер-гинеколог.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-prenatal-forte-60", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["multivitamin-qanday-tanlash", "homiladorlikda-qaysi-vitaminlar-kerak"],
  },
  {
    slug: "vitamin-c-qachon-ichiladi-ertalab-yoki-ovqat-bilan",
    date: "2026-12-12",
    imageSeed: "bank-citrus-top",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin C qachon ichiladi: ertalabmi, ovqat bilanmi",
      ru: "Когда пить витамин C: утром или с едой",
    },
    excerpt: {
      uz: "Vitamin C ni kunning istalgan vaqtida ichish mumkin; NIH aniq soat koʻrsatmaydi. Meʼyor 75–90 mg, yuqori chegara 2000 mg, katta dozada oʻzlashish kamayadi, temir bilan birga ichish: NIH maʼlumotlari.",
      ru: "Витамин C можно принимать в любое время суток; NIH не указывает конкретный час. Норма 75–90 мг, верхняя граница 2000 мг, при больших дозах усвоение падает, приём с железом: данные NIH.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: vitamin C ni qachon ichish kerak", ru: "Коротко: когда принимать витамин C" },
        paragraphs: {
          uz: [
            "Vitamin C ni kunning istalgan vaqtida ichish mumkin. NIH Dietary Supplements ofisi (NIH ODS) vitamin C maʼlumotnomasida ertalab yoki kechqurun ichish haqida qoida bermaydi va ovqat bilan ichish oʻzlashishni oʻzgartirishi haqida ham yozmaydi. Amaliy jihatdan koʻpchilik uni ovqat bilan yoki ovqatdan keyin ichadi, chunki yuqori dozalarda ichak noqulayligi (koʻngil aynishi, qorin ogʻrigʻi, suyuq axlat) kuzatilishi mumkin.",
            "Muhim narsa — vaqtdan koʻra miqdor va muntazamlik. Vitamin C suvda eriydi, organizmda koʻp toʻplanmaydi, shuning uchun uni har kuni bir vaqtda ichish va unutmaslik qulay. Shipuchi tabletkani ichganda yorliqdagi suv miqdoriga amal qiling.",
            "Quyida kunlik meʼyor, katta dozada oʻzlashish, yuqori chegara, temir bilan oʻzaro taʼsir va oziq-ovqat manbalari yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan.",
          ],
          ru: [
            "Витамин C можно принимать в любое время суток. Управление пищевых добавок NIH (NIH ODS) в справочнике по витамину C не даёт правила про утро или вечер и не пишет, меняет ли приём с едой усвоение. На практике многие принимают его с едой или после еды, потому что при высоких дозах возможен дискомфорт в кишечнике (тошнота, боль в животе, жидкий стул).",
            "Важнее времени — доза и регулярность. Витамин C водорастворим и почти не накапливается в организме, поэтому удобно принимать его каждый день в одно время и не пропускать. Шипучую таблетку растворяйте в количестве воды, указанном на упаковке.",
            "Ниже — суточная норма, усвоение при больших дозах, верхняя граница, взаимодействие с железом и пищевые источники. Цифры взяты из справочника NIH ODS.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kimga qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha tavsiya etilgan kunlik miqdor (RDA): 19 yoshdan katta erkaklar uchun 90 mg, ayollar uchun 75 mg. Homiladorlikda 85 mg, emizish davrida 120 mg. Chekuvchilar uchun ehtiyoj 35 mg ga koʻp: chunki chekish vitamin C ning organizmda sarflanishini oshiradi.",
            "Bu miqdorlar oddiy ovqatdan ham olinadi: bir dona oʻrtacha apelsin taxminan 70 mg, yarim stakan xom qizil qalampir 95 mg, bitta kivi 64 mg, yarim stakan qaynatilgan brokkoli 51 mg beradi. Yaʼni meʼyor uchun odatda qoʻshimcha shart emas, lekin sabzavot va mevani kam yeydiganlar uchun u ratsionni toʻldirishi mumkin.",
            "Shu bois, qoʻshimchani tanlashda «qancha koʻp, shuncha yaxshi» deb oʻylamang. Ancha yuqori miqdorli mahsulotlar (500 mg va undan koʻp) kundalik meʼyordan bir necha baravar koʻp.",
          ],
          ru: [
            "По NIH ODS рекомендуемая суточная норма (RDA): для мужчин старше 19 лет — 90 мг, для женщин — 75 мг. При беременности — 85 мг, при кормлении — 120 мг. Курящим нужно на 35 мг больше: курение увеличивает расход витамина C в организме.",
            "Эти количества поступают и с обычной едой: один средний апельсин даёт около 70 мг, полстакана сырого красного перца — 95 мг, один киви — 64 мг, полстакана варёной брокколи — 51 мг. То есть для нормы добавка обычно не обязательна, но тем, кто мало ест овощей и фруктов, она может дополнить рацион.",
            "Поэтому при выборе добавки не думайте «чем больше, тем лучше». Продукты с высоким содержанием (500 мг и больше) превышают суточную норму в несколько раз.",
          ],
        },
      },
      {
        heading: { uz: "Katta dozada oʻzlashish kamayadi", ru: "При больших дозах усвоение падает" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, kuniga 30–180 mg miqdorda vitamin C taxminan 70–90% oʻzlashadi. Kuniga 1 g dan oshganda oʻzlashish 50% dan pastga tushadi. Yaʼni 1000 mg ichish organizmga 500 mg ga yaqin vitamin C yetkazmaydi: oʻzlashmagan qismi ichakda qoladi.",
            "Oʻzlashmagan vitamin C osmotik taʼsir koʻrsatib, ich ketishi, koʻngil aynishi va qorin spazmlariga olib kelishi mumkin. Shu sababli kichikroq miqdorni kun davomida taqsimlab ichish yoki yorliqdagi dozaga amal qilish ichak uchun qulayroq.",
            "Swiss Energy Vitamin C 550 mg shipuchi tabletkasida (20 dona, apelsin taʼmi) yorliq boʻyicha kuniga 1 marta, ovqat paytida yoki darhol keyin ichish koʻrsatilgan. Bu yorliq tavsiyasi: mahsulotda koʻrsatilgan miqdorni oshirmang.",
          ],
          ru: [
            "По данным NIH ODS, при приёме 30–180 мг в сутки витамин C усваивается примерно на 70–90%. При дозах больше 1 г в сутки усвоение падает ниже 50%. То есть приём 1000 мг не даёт организму ближе к 1000 мг: неусвоенная часть остаётся в кишечнике.",
            "Неусвоенный витамин C оказывает осмотическое действие и может вызывать диарею, тошноту и спазмы в животе. Поэтому меньшие дозы в течение дня или доза с упаковки обычно комфортнее для кишечника.",
            "В шипучей таблетке Swiss Energy Vitamin C 550 мг (20 штук, вкус апельсина) на упаковке указан приём 1 раз в день во время еды или сразу после. Это рекомендация производителя: не превышайте указанную дозу.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara va ehtiyot choralari", ru: "Верхняя граница и меры предосторожности" },
        paragraphs: {
          uz: [
            "Yuqori chegara (UL) 19 yoshdan katta kishilar uchun, shu jumladan homilador va emizikli ayollar uchun, 2000 mg; 14–18 yosh uchun 1800 mg. Bu ovqat va barcha qoʻshimchalar yigʻindisi. Immunovit kabi kompleksda ham vitamin C bor: masalan, Swiss Energy ImmunoVit kapsulasida yorliq boʻyicha 250 mg, Dr. Frei Gold shipuchi tabletkasida 60 mg.",
            "NIH ODS siydik toshlari haqida: yuqori dozalar siydikda oksalat va urat miqdorini oshirishi mumkin, lekin dalillar bir xil emas va sogʻlom odamlarda bu odatda xavf deb hisoblanmaydi. Ammo buyrak toshi tarixi boʻlsa, qoʻshimchani shifokor bilan kelishing.",
          ],
          ru: [
            "Верхняя допустимая граница (UL) для людей старше 19 лет, включая беременных и кормящих, — 2000 мг; для 14–18 лет — 1800 мг. Это сумма из еды и всех добавок. Витамин C есть и в комплексах: например, в капсуле Swiss Energy ImmunoVit по этикетке 250 мг, в шипучей таблетке Dr. Frei Gold — 60 мг.",
            "О камнях в почках NIH ODS пишет: высокие дозы могут повышать содержание оксалата и урата в моче, но данные противоречивы, и у здоровых людей это обычно не считается риском. Если в прошлом были камни в почках, добавку нужно согласовать с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Temir, dorilar va boshqa oʻzaro taʼsirlar", ru: "Железо, лекарства и другие взаимодействия" },
        paragraphs: {
          uz: [
            "Vitamin C gem boʻlmagan temirning (oʻsimlik manbalaridan) oʻzlashishini oshiradi. Shu sababli temir saqlovchi ovqat bilan, masalan dukkakli taom va limon sharbati bilan, vitamin C ni birga ichish temirning oʻzlashishiga yordam berishi mumkin. Lekin irsiy gemoxromatozda, yaʼni organizmda temir ortiqcha yigʻiladigan holatda, yuqori dozali vitamin C temir ortiqchaligini kuchaytirishi mumkin.",
            "NIH ODS boʻyicha statinlar va niatsin bilan simvastatinni birga qabul qiluvchilarda antioksidantlar (shu jumladan vitamin C) «yaxshi» xolesterin oʻsishini susaytirishi mumkin; shifokor lipid darajasini nazorat qilishi kerak. Kimyoterapiya yoki nur terapiyasi olayotganlar qoʻshimchalarni, ayniqsa yuqori dozalarini, onkolog bilan kelishishi lozim.",
          ],
          ru: [
            "Витамин C повышает усвоение негемового железа (из растительных источников). Поэтому приём витамина C вместе с железосодержащей едой, например блюдами из бобовых и лимонным соком, может помогать усвоению железа. Но при наследственном гемохроматозе, когда железо накапливается в избытке, высокие дозы витамина C могут усиливать перегрузку железом.",
            "По NIH ODS, у принимающих статины и ниацин с симвастатином антиоксиданты (включая витамин C) могут ослаблять рост «хорошего» холестерина; врач должен контролировать липиды. Тем, кто проходит химио- или лучевую терапию, добавки, особенно в высоких дозах, нужно согласовывать с онкологом.",
          ],
        },
      },
      {
        heading: { uz: "Shipuchi tabletka va oʻzlashish: yana nimaga eʼtibor berish kerak", ru: "Шипучая таблетка и усвоение: на что ещё обратить внимание" },
        paragraphs: {
          uz: [
            "Vitamin C shipuchi tabletka, kapsula yoki sharbat shaklida ichilishi mumkin. NIH ODS shakllar orasidagi farq haqida aniq xulosa bermaydi: asosiysi — miqdor va yorliq. Shipuchi tabletkada ayrim ishlab chiqaruvchilar natriy yoki shirinlatgich qoʻshadi; agar tuz yoki shakar isteʼmolini cheklasangiz, tarkibni yorliqdan oʻqing.",
            "Vitamin C yorugʻlik, issiqlik va havo taʼsirida parchalanishi mumkin, shuning uchun shipuchi tabletkani suvga solishdan oldin qadoqdan chiqarmang, quvurni mahkam yoping va namlikdan saqlang. Mevalarda vitamin C ni saqlab qolish uchun sabzavot va mevani uzoq pishirmaslik, mayda toʻgʻramaslik va uzoq saqlamaslik foydali: bu umumiy oshpazlik tavsiyasi, aniq foiz keltirmaymiz.",
            "Bolalar uchun vitamin C miqdorini ovqat va qoʻshimcha yigʻindisi sifatida hisoblang: NIH ODS yuqori chegarani 1–3 yosh uchun 400 mg, 4–8 yosh uchun 650 mg, 9–13 yosh uchun 1200 mg qilib belgilaydi. Bolaga qoʻshimcha berishdan oldin pediatr bilan kelishing.",
            "Agar siz yuqori dozada yoki uzoq vaqt vitamin C ichmoqchi boʻlsangiz, qon tahlillari va boshqa dorilaringiz haqida shifokorga ayting. Odatiy ovqatlanishda sabzavot va mevalar bilan birga yorliqdagi miqdorda ichish yetarli.",
          ],
          ru: [
            "Витамин C можно принимать в форме шипучей таблетки, капсулы или сока. NIH ODS не делает чёткого вывода о разнице между формами: главное — доза и этикетка. В шипучие таблетки некоторые производители добавляют натрий или подсластитель; если вы ограничиваете соль или сахар, прочитайте состав на упаковке.",
            "Витамин C может разрушаться под действием света, тепла и воздуха, поэтому не доставайте шипучую таблетку из упаковки заранее, плотно закрывайте тубу и берегите её от влаги. Чтобы сохранить витамин C в продуктах, овощи и фрукты полезно недолго готовить, не измельчать слишком мелко и не хранить слишком долго: это общий кулинарный совет, точных процентов мы не приводим.",
            "Для детей учитывайте витамин C как сумму из еды и добавок: NIH ODS задаёт верхнюю границу 400 мг для 1–3 лет, 650 мг для 4–8 лет и 1200 мг для 9–13 лет. Перед тем как давать ребёнку добавку, согласуйте её с педиатром.",
            "Если вы хотите принимать витамин C в высокой дозе или долго, сообщите врачу об анализах крови и других лекарствах. При обычном питании с овощами и фруктами достаточно принимать дозу с упаковки.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin C ni ertalab ichgan yaxshimi? NIH ODS aniq soat koʻrsatmaydi; ovqat bilan va har kuni bir vaqtda ichish qulay.",
            "Boʻsh qoringa ichsam boʻladimi? Maʼlumotnomada taqiq yoʻq, lekin yuqori dozalar ichak noqulayligini keltirishi mumkin; shuning uchun koʻpchilik ovqat bilan ichadi.",
            "Bir kunda qancha ichish mumkin? Yuqori chegara 19 yoshdan katta kishilar uchun 2000 mg, ovqat va barcha qoʻshimchalar yigʻindisi bilan. 1 g dan oshganda oʻzlashish kamayadi.",
            "Temir bilan birga ichsam boʻladimi? Vitamin C gem boʻlmagan temirning oʻzlashishini oshiradi; temir qoʻshimchasi ichayotgan boʻlsangiz, shifokor bilan kelishing.",
            "Chekuvchilarga koʻproq kerakmi? NIH ODS boʻyicha chekuvchilar uchun kunlik miqdor 35 mg ga koʻp. Bu qoʻshimcha ichish kerak degani emas: dastlab ratsiondagi meva va sabzavot miqdorini koʻrib chiqing.",
            "Bolalarga berish mumkinmi? Bolalar uchun yuqori chegara yoshga bogʻliq, shuning uchun miqdor va shaklni pediatr bilan kelishing; kattalar uchun tabletkani bolaga bermang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Когда лучше пить витамин C, утром? NIH ODS не указывает конкретный час; удобно принимать с едой и ежедневно в одно время.",
            "Можно ли натощак? В справочнике запрета нет, но высокие дозы могут вызывать дискомфорт в кишечнике; поэтому многие принимают его с едой.",
            "Сколько можно в сутки? Верхняя граница для людей старше 19 лет — 2000 мг с учётом пищи и всех добавок. При дозе выше 1 г усвоение снижается.",
            "Можно ли вместе с железом? Витамин C повышает усвоение негемового железа; если вы принимаете добавку железа, согласуйте приём с врачом.",
            "Нужно ли курящим больше? По NIH ODS курящим требуется на 35 мг в сутки больше. Это не значит, что нужна добавка: сначала посмотрите, сколько овощей и фруктов в рационе.",
            "Можно ли давать детям? Верхняя граница для детей зависит от возраста, поэтому дозу и форму согласуйте с педиатром; таблетку для взрослых ребёнку не давайте.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-vitamin-c-20", "swiss-energy-immunovit-30"],
    relatedArticleSlugs: ["vitamin-c-qancha-kerak", "vitamin-c-qaysi-mahsulotlarda-kop"],
  },
];
