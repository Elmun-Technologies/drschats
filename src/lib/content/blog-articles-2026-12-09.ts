import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-09. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (vitamin A, vitamin E, biotin),
  EFSA authorised health claims. Figures are rounded and approximate; vitamin E food amounts are
  ranked, not quoted, because the consumer fact sheet gives no per-serving table.
  Demand: docs/KEYWORDS-2026-11-19.md and 0037 export (vitamin A / ретинол 720 + 1 000 + 2 400,
  vitamin E 1 600 + 1 600, biotin 1 900 + 1 600).
  Series: "qaysi mahsulotlarda" (food sources), same intent as the iron / B12 / folate pieces.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026d: RawArticle[] = [
  {
    slug: "vitamin-a-qaysi-mahsulotlarda-bor",
    date: "2026-12-09",
    imageSeed: "bank-carrots-vitamin-a",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin A qaysi mahsulotlarda bor: roʻyxat va meʼyor",
      ru: "В каких продуктах есть витамин A: список и норма",
    },
    excerpt: {
      uz: "Vitamin A eng koʻp mol jigarida, tuxum, sut va baliqda (retinol), sabzi, shirin kartoshka, ismaloq va qovunda esa provitamin shaklida (beta-karotin). Meʼyor, yuqori chegara va ehtiyot choralari: NIH va EFSA.",
      ru: "Больше всего витамина A в говяжьей печени, яйцах, молоке и рыбе (ретинол), а в моркови, батате, шпинате и дыне — в виде провитамина (бета-каротин). Норма, верхняя граница и меры предосторожности: NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: vitamin A eng koʻp qayerda", ru: "Коротко: где больше всего витамина A" },
        paragraphs: {
          uz: [
            "Vitamin A hayvon mahsulotlarida tayyor shaklda (retinol) uchraydi: eng koʻp mol jigarida, undan keyin tuxum, sut mahsulotlari va yogʻli baliqda. Oʻsimlik mahsulotlarida esa provitamin A karotinoidlari boʻladi, asosan beta-karotin: sabzi, shirin kartoshka (batat), qovoq, ismaloq, qovun va mangoda. Organizm beta-karotinning bir qismini vitamin Aga aylantiradi.",
            "NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) erkaklar uchun 900 mkg RAE, ayollar uchun 700 mkg RAE. Koʻpchilik odam bu miqdorni oddiy ratsion bilan oladi, shuning uchun qoʻshimchadan oldin ratsionni koʻrib chiqish mantiqan toʻgʻri.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, oʻzlashtirishga taʼsir qiluvchi omillar va ortiqcha qabul qilishdagi ehtiyot choralari keltirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; aniq miqdor tayyorlash usuliga qarab farq qiladi.",
          ],
          ru: [
            "Витамин A в готовом виде (ретинол) содержится в продуктах животного происхождения: больше всего в говяжьей печени, затем в яйцах, молочных продуктах и жирной рыбе. В растительных продуктах есть провитамин A — каротиноиды, главным образом бета-каротин: в моркови, батате, тыкве, шпинате, дыне и манго. Организм превращает часть бета-каротина в витамин A.",
            "По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма (RDA) для взрослых — 900 мкг RAE для мужчин и 700 мкг RAE для женщин. Большинство людей получает это количество с обычным рационом, поэтому перед добавкой разумно посмотреть на питание.",
            "Ниже — примерное содержание по продуктам, факторы, влияющие на усвоение, и меры предосторожности при избыточном приёме. Цифры взяты из таблиц NIH ODS и округлены; точное количество зависит от способа приготовления.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA (mkg RAE): 1–3 yosh 300, 4–8 yosh 400, 9–13 yosh 600; 14 yoshdan kattalarda erkaklar 900, ayollar 700. Homiladorlikda 770 (19–50 yosh), emizish davrida 1 300. Oʻlchov birligi «RAE» retinol va karotinoidlarning turlicha oʻzlashishini hisobga oladi, shuning uchun yorliqdagi mkg va xalqaro birlik (IU) bir-biriga toʻgʻridan-toʻgʻri teng emas.",
            "EFSA vitamin A uchun quyidagi umumiy tasdiqlangan bayonotlarni tan oladi: u temirning normal almashinuviga, immun tizimning normal ishlashiga, teri va shilliq qavatlarning normal holatini saqlashga, normal koʻrishni saqlashga hamda hujayralar ixtisoslashuviga hissa qoʻshadi. Bu bayonotlar moddaning normal funksiyalari haqida, kasallik haqida emas.",
          ],
          ru: [
            "RDA по NIH ODS (мкг RAE): 1–3 года — 300, 4–8 лет — 400, 9–13 лет — 600; с 14 лет мужчины — 900, женщины — 700. При беременности 770 (19–50 лет), при кормлении грудью 1 300. Единица «RAE» учитывает разное усвоение ретинола и каротиноидов, поэтому мкг и международные единицы (IU) на этикетке напрямую не равны.",
            "EFSA признаёт для витамина A следующие общие формулировки: он способствует нормальному обмену железа, нормальной работе иммунной системы, поддержанию нормального состояния кожи и слизистых оболочек, поддержанию нормального зрения, а также специализации клеток. Эти формулировки описывают нормальные функции вещества, а не заболевания.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, 85 gramm (3 untsiya) qovurilgan mol jigarida taxminan 6 580 mkg RAE bor, bu kunlik meʼyordan bir necha baravar koʻp. Shu sababli jigarni kundalik emas, gohida va oz miqdorda yeyish kerak; homilador ayollarga esa jigarni cheklash tavsiya qilinadi, bu haqida shifokoringizdan soʻrang.",
            "Oʻsimlik manbalari: pishirilgan bitta shirin kartoshkada (batat) taxminan 1 400 mkg RAE, yarim piyola muzlatilgan qaynatilgan ismaloqda taxminan 570, yarim piyola xom sabzida taxminan 460, yarim piyola qovunda taxminan 135, bitta mangoda taxminan 110 mkg RAE.",
            "Hayvon mahsulotlari: bir stakan vitamin A va D bilan boyitilgan yogʻsiz sutda taxminan 150, bitta qaynatilgan tuxumda taxminan 75, 85 gramm pishirilgan losos baligʻida taxminan 60 mkg RAE. Boyitilgan nonushta donlarining bir porsiyasida taxminan 90 mkg RAE boʻlishi mumkin; yorliqni tekshiring.",
          ],
          ru: [
            "По таблицам NIH ODS, в 85 граммах (3 унциях) обжаренной говяжьей печени около 6 580 мкг RAE — в несколько раз больше суточной нормы. Поэтому печень стоит есть не каждый день и понемногу; беременным обычно советуют ограничивать печень — уточните это у врача.",
            "Растительные источники: в одном запечённом батате около 1 400 мкг RAE, в половине стакана замороженного варёного шпината около 570, в половине стакана сырой моркови около 460, в половине стакана дыни около 135, в одном манго около 110 мкг RAE.",
            "Продукты животного происхождения: в стакане обезжиренного молока, обогащённого витаминами A и D, около 150, в одном варёном яйце около 75, в 85 граммах приготовленного лосося около 60 мкг RAE. В порции обогащённых готовых завтраков может быть около 90 мкг RAE; проверяйте этикетку.",
          ],
        },
      },
      {
        heading: { uz: "Retinol va beta-karotin: qaysi biri yaxshi oʻzlashadi", ru: "Ретинол и бета-каротин: что усваивается лучше" },
        paragraphs: {
          uz: [
            "NIH ODS yozishicha, organizm oziq-ovqatdagi retinolning 75–100 foizini, beta-karotinning esa odatda 10–30 foizini oʻzlashtiradi. Demak, bir xil milligrammdagi sabzi va jigar organizmga turlicha miqdor beradi; shuning uchun RAE birligi qoʻllanadi.",
            "Vitamin A yogʻda eruvchi vitamin. Sabzi, ismaloq yoki qovoqni ozgina oʻsimlik yogʻi bilan yeyish karotinoidlarning soʻrilishiga yordam beradi. NIH ODS pishirish beta-karotinning oʻzlashuvchanligini oshirishi mumkinligini ham qayd etadi, shuning uchun ozgina dimlangan yoki pishirilgan sabzavot xom holatiga qaraganda foydaliroq boʻlishi mumkin.",
          ],
          ru: [
            "NIH ODS пишет, что организм усваивает 75–100% ретинола из пищи и обычно 10–30% бета-каротина. Значит, одинаковое количество моркови и печени даёт организму разное количество витамина; поэтому и применяется единица RAE.",
            "Витамин A жирорастворим. Морковь, шпинат или тыкву полезно есть с небольшим количеством растительного масла — это помогает усвоению каротиноидов. NIH ODS также отмечает, что приготовление может повышать усвояемость бета-каротина, поэтому слегка тушёный или запечённый овощ может быть лучше сырого.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara va kimlar ehtiyot boʻlishi kerak", ru: "Верхняя граница и кому быть осторожнее" },
        paragraphs: {
          uz: [
            "Tayyor vitamin A (retinol) uchun yuqori ruxsat etilgan chegara (UL) kattalarda kuniga 3 000 mkg. Oziq-ovqat orqali bu chegaradan oshish qiyin, lekin koʻp jigar yeyish yoki bir necha qoʻshimchani birga ichish oshirishi mumkin. Beta-karotinning oʻzi uchun bunday chegara belgilanmagan.",
            "NIH ODS homiladorlikda UL dan yuqori miqdordagi tayyor vitamin A tugʻma nuqsonlarga olib kelishi mumkinligini yozadi; homilador va emizikli ayollar qoʻshimchada kuniga 3 000 mkg RAE (10 000 IU) dan oshirmasligi tavsiya etiladi, aslida esa dozani faqat shifokor bilan kelishish kerak. Chekuvchilarga yuqori dozali beta-karotin qoʻshimchasi tavsiya etilmaydi.",
            "Vitamin A bir nechta kompleksda ham bor, ular birga ichilsa miqdor yigʻiladi. Masalan, katalogimizdagi Dr. Frei Gold Vitamins tabletkasida va Swiss Energy Visiovit kapsulasida yorliqqa koʻra 800 mkg vitamin A bor, Dr. Frei Multivitamins + Biotin tabletkasida 900 mkg. Dozani har doim yorliqdan tekshiring va bir vaqtda bir nechta shunday vositani ichmang.",
          ],
          ru: [
            "Верхняя допустимая граница (UL) для готового витамина A (ретинола) у взрослых — 3 000 мкг в день. Превысить её с обычной едой трудно, но можно, если много есть печень или принимать несколько добавок одновременно. Для самого бета-каротина такой границы не установлено.",
            "NIH ODS пишет, что готовый витамин A выше UL при беременности может приводить к врождённым порокам; беременным и кормящим советуют не превышать в добавках 3 000 мкг RAE (10 000 IU) в день, а на деле дозу стоит согласовывать с врачом. Курильщикам не рекомендуются добавки с высокими дозами бета-каротина.",
            "Витамин A входит и в несколько комплексов, и при совместном приёме количество суммируется. Например, в таблетке Dr. Frei Gold Vitamins и капсуле Swiss Energy Visiovit из нашего каталога по этикетке 800 мкг витамина A, в таблетке Dr. Frei Multivitamins + Biotin — 900 мкг. Всегда проверяйте дозу на этикетке и не принимайте одновременно несколько таких средств.",
          ],
        },
      },
      {
        heading: { uz: "Amaliy menyu gʻoyalari", ru: "Идеи для повседневного меню" },
        paragraphs: {
          uz: [
            "Oddiy ratsion uchun kifoya qiladigan variantlar: nonushtada tuxum va bir stakan sut yoki yogurt, tushlikda sabzi yoki qovoqli osh yoki shoʻrva, kechqurun ismaloqli yoki shirin kartoshkali taom. Ovqatga bir qoshiq oʻsimlik yogʻi qoʻshilsa, karotinoidlar yaxshiroq soʻriladi.",
            "Koʻrish va teri uchun alohida «sehrli» mahsulot yoʻq: vitamin A ratsionning bir qismi, uni boshqa moddalar bilan birga va muvozanatli ovqatlanish ichida olgan maʼqul. Koʻz uchun qoʻshimchalar haqida «Koʻz uchun vitaminlar va lyutein» maqolamizda yozganmiz.",
          ],
          ru: [
            "Варианты, которых достаточно для обычного рациона: на завтрак яйцо и стакан молока или йогурта, на обед плов с морковью или суп с тыквой, на ужин блюдо со шпинатом или бататом. Если добавить к еде ложку растительного масла, каротиноиды усваиваются лучше.",
            "Отдельного «волшебного» продукта для зрения и кожи нет: витамин A — часть рациона, и лучше получать его вместе с другими веществами в рамках сбалансированного питания. О добавках для глаз мы писали в статье «Витамины для глаз и лютеин».",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Sabzi koʻp yesa, vitamin A ortiqcha boʻlib qoladimi? Beta-karotin uchun yuqori chegara belgilanmagan; koʻp sabzi terini vaqtincha sargʻish qilishi mumkin, bu zararsiz holat. Tayyor vitamin A (retinol) esa qoʻshimchada va jigarda koʻp boʻlsa, chegaradan oshishi mumkin.",
            "Vitamin A ni qachon ichgan yaxshi? Yogʻda eruvchi vitamin boʻlgani uchun yogʻli ovqat bilan yaxshiroq soʻriladi; qoʻshimchada yorliqdagi yoʻriqnomaga amal qiling.",
            "Retinol va vitamin A bir narsami? Retinol — vitamin Aning tayyor shakli. Terini parvarishlash kremlaridagi retinol esa boshqa masala: u ichishga moʻljallanmagan va bu maqolada koʻrib chiqilmaydi.",
            "Bolaga vitamin A qoʻshimchasi kerakmi? Koʻpchilik bola uchun ratsion yetarli; qoʻshimchani faqat pediatr maslahati bilan va yoshiga mos dozada bering.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Если есть много моркови, не станет ли витамина A слишком много? Для бета-каротина верхняя граница не установлена; много моркови может временно окрасить кожу в желтоватый цвет — это безвредно. А вот готового витамина A (ретинола) в добавках и печени может быть больше допустимого.",
            "Когда лучше принимать витамин A? Он жирорастворим и лучше усваивается с жирной едой; для добавки следуйте инструкции на этикетке.",
            "Ретинол и витамин A — одно и то же? Ретинол — готовая форма витамина A. Ретинол в кремах для ухода за кожей — другое дело: он не предназначен для приёма внутрь и в статье не рассматривается.",
            "Нужна ли ребёнку добавка с витамином A? Для большинства детей хватает рациона; добавку давайте только по совету педиатра и в дозе по возрасту.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-gold-vitamins-20", "swiss-energy-visiovit-30"],
    relatedArticleSlugs: ["vitamin-a-nima-uchun-kerak", "koz-uchun-vitaminlar-lyutein", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
  {
    slug: "vitamin-e-qaysi-mahsulotlarda-kop",
    date: "2026-12-09",
    imageSeed: "bank-seeds-jars",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin E qaysi mahsulotlarda koʻp: roʻyxat va meʼyor",
      ru: "В каких продуктах много витамина E: список и норма",
    },
    excerpt: {
      uz: "Vitamin E eng koʻp bugʻdoy murtagi va kungaboqar yogʻida, kungaboqar urugʻi, bodom, funduq va yeryongʻoqda. Kunlik meʼyor, yuqori chegara va qoʻshimchadagi ehtiyot choralari: NIH va EFSA.",
      ru: "Больше всего витамина E в масле зародышей пшеницы и подсолнечном масле, семечках подсолнечника, миндале, фундуке и арахисе. Суточная норма, верхняя граница и меры предосторожности при добавках: NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: vitamin E eng koʻp qayerda", ru: "Коротко: где больше всего витамина E" },
        paragraphs: {
          uz: [
            "Vitamin E eng koʻp oʻsimlik yogʻlarida va moyli magʻizlarda uchraydi. NIH Dietary Supplements ofisi (NIH ODS) eng yaxshi manbalar qatoriga bugʻdoy murtagi yogʻi, kungaboqar va aygʻabaqay (safflor) yogʻi, kungaboqar urugʻi, bodom, funduq va yeryongʻoqni kiritadi. Maʼlum miqdorni makkajoʻxori va soya yogʻi, ismaloq va brokkoli ham beradi.",
            "Kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) 15 mg ni tashkil qiladi. Bir hovuch (taxminan 30 gramm) bodom yoki kungaboqar urugʻi va ovqatga qoʻshilgan bir-ikki osh qoshiq oʻsimlik yogʻi bu meʼyorning katta qismini yopishi mumkin, shuning uchun sogʻlom odamda vitamin E yetishmasligi kam uchraydi.",
            "Quyida mahsulotlar guruhlari, ularning qiyosiy ahamiyati, yuqori chegara va qoʻshimchadagi ehtiyot choralari keltirilgan. Bu maqolada aniq milligramm emas, NIH ODS dagi tartib (qaysi biri boyroq) keltirilgan.",
          ],
          ru: [
            "Больше всего витамина E в растительных маслах и масличных орехах. Управление пищевых добавок NIH (NIH ODS) относит к лучшим источникам масло зародышей пшеницы, подсолнечное и сафлоровое масла, семечки подсолнечника, миндаль, фундук и арахис. Определённое количество дают также кукурузное и соевое масла, шпинат и брокколи.",
            "Рекомендуемая суточная норма (RDA) для взрослых — 15 мг. Горсть (около 30 граммов) миндаля или семечек и одна-две столовые ложки растительного масла в блюдах могут закрыть значительную часть этой нормы, поэтому дефицит витамина E у здоровых людей встречается редко.",
            "Ниже — группы продуктов, их сравнительная ценность, верхняя граница и меры предосторожности при добавках. В статье приведён не точный вес в миллиграммах, а порядок из NIH ODS (что богаче).",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA (mg): 1–3 yosh 6, 4–8 yosh 7, 9–13 yosh 11, 14 yoshdan kattalar 15, shu jumladan homilador ayollar. Emizish davrida meʼyor 19 mg. Vitamin E «alfa-tokoferol» sifatida hisoblanadi; yorliqdagi milligramm va xalqaro birlik (IU) bir-biriga teng emas, tabiiy va sintetik shakl ham farq qiladi.",
            "EFSA vitamin E uchun hujayralarni oksidlanish stressidan himoya qilishga hissa qoʻshishi haqidagi bayonotni tan oladi. Bu bayonot moddaning normal funksiyasi haqida; u kasallik haqida emas, shuning uchun qoʻshimchadan bunday natija kutmang.",
          ],
          ru: [
            "RDA по NIH ODS (мг): 1–3 года — 6, 4–8 лет — 7, 9–13 лет — 11, с 14 лет — 15, включая беременных. При кормлении грудью норма 19 мг. Витамин E считают как «альфа-токоферол»; миллиграммы и международные единицы (IU) на этикетке не равны, различаются и натуральная и синтетическая формы.",
            "EFSA признаёт для витамина E формулировку о том, что он способствует защите клеток от окислительного стресса. Это формулировка о нормальной функции вещества, а не о болезнях, поэтому не ждите от добавки такого результата.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar guruhlari: qaysi biri boyroq", ru: "Группы продуктов: что богаче" },
        paragraphs: {
          uz: [
            "Birinchi oʻrinda oʻsimlik yogʻlari: bugʻdoy murtagi yogʻi eng boy manba hisoblanadi, undan keyin kungaboqar va aygʻabaqay yogʻi. Oddiy oshxona sharoitida kungaboqar yogʻi eng qulay: ovqat pishirishda va salatga ishlatiladigan har bir osh qoshiq sezilarli ulush beradi. Makkajoʻxori va soya yogʻida vitamin E kamroq.",
            "Ikkinchi oʻrinda moyli urugʻ va magʻizlar: kungaboqar urugʻi, bodom, funduq, yeryongʻoq. Ular vitamin E ni yogʻ bilan birga beradi, bu soʻrilish uchun qulay. Shuni yodda tutingki, magʻizlar kaloriyasi yuqori; bir hovuch kifoya.",
            "Uchinchi oʻrinda yashil bargli sabzavotlar: ismaloq va brokkoli kamroq, lekin kundalik ratsionda tez-tez yeyilgani uchun hissasi sezilarli. Yogʻsiz yoki past yogʻli ovqatlanishda vitamin E yetishmay qolishi mumkin, chunki asosiy manbalar aynan yogʻli mahsulotlar.",
          ],
          ru: [
            "На первом месте растительные масла: масло зародышей пшеницы — самый богатый источник, затем подсолнечное и сафлоровое. На обычной кухне удобнее всего подсолнечное масло: каждая столовая ложка при готовке и в салате даёт заметную долю. В кукурузном и соевом масле витамина E меньше.",
            "На втором месте масличные семена и орехи: семечки подсолнечника, миндаль, фундук, арахис. Они дают витамин E вместе с жиром, что удобно для усвоения. Помните, что орехи калорийны; достаточно горсти.",
            "На третьем месте зелёные листовые овощи: в шпинате и брокколи его меньше, но из-за частого употребления вклад заметен. При очень малом количестве жиров в питании витамина E может не хватать, ведь основные источники — именно жирные продукты.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara va ehtiyot choralari", ru: "Верхняя граница и меры предосторожности" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha qoʻshimchadagi vitamin E uchun kattalar yuqori ruxsat etilgan chegarasi (UL) kuniga 1 000 mg (tabiiy shaklda taxminan 1 500 IU, sintetik shaklda taxminan 1 100 IU). Bolalar uchun chegara pastroq. Oziq-ovqatdan bu chegaraga yetish mumkin emas, ortiqcha esa asosan qoʻshimchadan keladi.",
            "NIH ODS yuqori dozali qoʻshimcha qon ketish xavfini oshirishi mumkinligini yozadi, ayniqsa varfarin kabi qon suyultiruvchi yoki trombotsitlarga taʼsir qiluvchi dori ichadigan odamlarda. Antioksidant qoʻshimchalar ayrim dori vositalari va muolajalar bilan taʼsirlashishi mumkin, shu sababli shifokor nazoratida boʻlsangiz qoʻshimchani oldin shifokor bilan kelishing. Ayrim tadqiqotlarda UL dan past dozalarda ham muammo koʻrsatilgan, shuning uchun «koʻproq yaxshiroq» degan yondashuv toʻgʻri emas.",
            "Vitamin E ni bir nechta kompleks tarkibida ham olish mumkin. Masalan, katalogimizdagi Dr. Frei Gold Vitamins tabletkasida yorliqqa koʻra 10 mg, Swiss Energy Visiovit kapsulasida 7,6 mg, Dr. Frei Multivitamins + Biotin tabletkasida 8,74 mg vitamin E bor. Bir vaqtda bir nechta shunday vositani ichsangiz, miqdorlar yigʻiladi.",
          ],
          ru: [
            "По NIH ODS, верхняя допустимая граница (UL) для витамина E из добавок у взрослых — 1 000 мг в день (около 1 500 IU натуральной формы или около 1 100 IU синтетической). Для детей граница ниже. Из пищи добраться до неё невозможно, избыток чаще всего приходит из добавок.",
            "NIH ODS пишет, что добавки с высокой дозой могут повышать риск кровотечений, особенно у людей, принимающих антикоагулянты вроде варфарина или препараты, влияющие на тромбоциты. Антиоксидантные добавки могут взаимодействовать с некоторыми препаратами и процедурами, поэтому если вы наблюдаетесь у врача, согласуйте добавку заранее. В некоторых исследованиях проблемы отмечались и ниже UL, поэтому подход «чем больше, тем лучше» неверен.",
            "Витамин E входит и в несколько комплексов. Например, в таблетке Dr. Frei Gold Vitamins из нашего каталога по этикетке 10 мг, в капсуле Swiss Energy Visiovit — 7,6 мг, в таблетке Dr. Frei Multivitamins + Biotin — 8,74 мг витамина E. Если принимать несколько таких средств одновременно, количества суммируются.",
          ],
        },
      },
      {
        heading: { uz: "Oʻzlashtirish va yetishmaslik", ru: "Усвоение и дефицит" },
        paragraphs: {
          uz: [
            "Vitamin E yogʻda eruvchi vitamin, shuning uchun ozgina yogʻ bilan yaxshi soʻriladi. Salatga bir qoshiq kungaboqar yogʻi yoki yoniga bir hovuch bodom qoʻshish oddiy yoʻl. Qizdirish va uzoq saqlash yogʻdagi vitamin E ni kamaytirishi mumkin: yogʻni yopiq idishda, salqin va qorongʻi joyda saqlang.",
            "NIH ODS maʼlumotiga koʻra, sogʻlom odamlarda yetishmaslik juda kam uchraydi; u deyarli har doim yogʻ soʻrilishini buzadigan kasalliklar bilan bogʻliq (masalan, Kron kasalligi, kistoz fibroz va ayrim irsiy holatlar). Charchoq yoki terining quruqligi vitamin E yetishmasligini bildirmaydi; sababni shifokor aniqlaydi.",
          ],
          ru: [
            "Витамин E жирорастворим, поэтому хорошо усваивается с небольшим количеством жира. Простой способ — добавить в салат ложку подсолнечного масла или съесть рядом горсть миндаля. Нагрев и долгое хранение могут снижать содержание витамина E в масле: храните масло в закрытой ёмкости в прохладном тёмном месте.",
            "По данным NIH ODS, у здоровых людей дефицит встречается очень редко; он почти всегда связан с заболеваниями, нарушающими усвоение жиров (например, болезнь Крона, муковисцидоз и некоторые наследственные состояния). Усталость или сухость кожи не означают нехватку витамина E; причину определяет врач.",
          ],
        },
      },
      {
        heading: { uz: "Kundalik ratsionda vitamin E: amaliy gʻoyalar", ru: "Витамин E в ежедневном рационе: практические идеи" },
        paragraphs: {
          uz: [
            "Oddiy kunni tasavvur qiling: nonushtada bir hovuch bodom yoki funduq qoʻshilgan yogurt yoki bugʻdoy boʻtqasi, tushlikda kungaboqar yogʻida tayyorlangan salat va ismaloqli yoki brokkolili garnir, kechqurun yengil taom. Bunday menyu vitamin E boʻyicha meʼyorning katta qismini beradi va qoʻshimcha masalasi koʻpincha oʻz-oʻzidan yopiladi.",
            "Oʻzbek oshxonasida kungaboqar yogʻi, yeryongʻoq, bodom va kungaboqar urugʻi keng tarqalgan, shuning uchun alohida eksklyuziv mahsulot qidirish shart emas. Yagona ehtiyot chorasi: yogʻni ortiqcha qizdirmang va bir necha marta ishlatmang, ayniqsa uzoq qovurishda. Magʻizlarni tuzsiz va shakarsiz tanlang, porsiyani oʻlchang: bir hovuch odatda 25–30 gramm.",
          ],
          ru: [
            "Представьте обычный день: на завтрак йогурт или каша с горстью миндаля или фундука, на обед салат с подсолнечным маслом и гарнир со шпинатом или брокколи, вечером лёгкое блюдо. Такое меню даёт значительную часть нормы по витамину E, и вопрос добавки часто закрывается сам собой.",
            "В узбекской кухне распространены подсолнечное масло, арахис, миндаль и семечки, поэтому искать особый экзотический продукт не нужно. Единственная предосторожность: не перегревайте масло и не используйте его многократно, особенно при длительной жарке. Выбирайте орехи без соли и сахара и отмеряйте порцию: горсть обычно 25–30 граммов.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin E ni har kuni ichish kerakmi? Koʻpchilik sogʻlom odam uchun ratsion yetarli. Qoʻshimchani ratsion cheklangan boʻlsa yoki shifokor maslahat bersa oʻylab koʻring, dozani yorliqdan tekshiring.",
            "Vitamin E ni qachon ichgan yaxshi? Yogʻda eruvchi vitamin boʻlgani uchun yogʻli ovqat bilan yaxshiroq soʻriladi; qoʻshimchada yorliqdagi yoʻriqnomaga amal qiling.",
            "Qon suyultiruvchi dori ichsam, vitamin E ichsam boʻladimi? Faqat shifokor bilan kelishgan holda: NIH ODS qon ketish xavfi oshishi mumkinligini yozadi.",
            "Teriga surtiladigan vitamin E va ichiladigan bir narsami? Kimyoviy modda bir xil, lekin qoʻllanishi va maqsadi turlicha; bu maqola faqat ovqat va ichiladigan qoʻshimcha haqida.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Нужно ли принимать витамин E каждый день? Большинству здоровых людей хватает рациона. Добавку стоит рассматривать при ограниченном питании или по совету врача, дозу проверяйте на этикетке.",
            "Когда лучше принимать витамин E? Он жирорастворим и лучше усваивается с жирной едой; для добавки следуйте инструкции на этикетке.",
            "Можно ли принимать витамин E, если я пью препараты, разжижающие кровь? Только по согласованию с врачом: NIH ODS пишет, что риск кровотечений может повышаться.",
            "Витамин E для кожи и для приёма внутрь — одно и то же? Вещество одно, но применение и цели разные; эта статья только о пище и добавках для приёма внутрь.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-gold-vitamins-20", "swiss-energy-visiovit-30", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["vitamin-e-nima-uchun-kerak", "multivitamin-qanday-tanlash", "vitaminlar-yogda-va-suvda-eriydigan-farqi"],
  },
  {
    slug: "biotin-qaysi-mahsulotlarda-bor",
    date: "2026-12-09",
    imageSeed: "bank4-healthy-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Biotin qaysi mahsulotlarda bor: roʻyxat va meʼyor",
      ru: "В каких продуктах есть биотин: список и норма",
    },
    excerpt: {
      uz: "Biotin (vitamin B7, H) eng koʻp jigar, tuxum sarigʻi, baliq, goʻsht, kungaboqar urugʻi va shirin kartoshkada. Kunlik meʼyor, xom tuxum oqining roli va qoʻshimcha tahlil natijalariga qanday taʼsir qilishi: NIH va EFSA.",
      ru: "Биотин (витамин B7, H) больше всего в печени, яичном желтке, рыбе, мясе, семечках подсолнечника и батате. Суточная норма, роль сырого яичного белка и как добавка влияет на результаты анализов: NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: biotin eng koʻp qayerda", ru: "Коротко: где больше всего биотина" },
        paragraphs: {
          uz: [
            "Biotin (vitamin B7, ayrim joylarda vitamin H) koʻp oziq-ovqatda oz-ozdan uchraydi. NIH Dietary Supplements ofisi (NIH ODS) jadvaliga koʻra, eng boy manba pishirilgan jigar; undan keyin tuxum, baliq (masalan, konservalangan losos), goʻsht, kungaboqar urugʻi, shirin kartoshka va bodom.",
            "Kattalar uchun yetarli miqdor (AI) kuniga 30 mkg. Oddiy aralash ratsion odatda shu miqdorni beradi: NIH ODS yozishicha, biotin yetishmasligi kam uchraydi va normal ovqatlanadigan sogʻlom odamda hech qachon qayd etilmagan.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, xom tuxum oqi haqidagi muhim eslatma va qoʻshimcha tahlil natijalarini buzishi mumkinligi haqida ogohlantirish keltirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan.",
          ],
          ru: [
            "Биотин (витамин B7, местами называемый витамином H) содержится понемногу во многих продуктах. По таблицам Управления пищевых добавок NIH (NIH ODS), самый богатый источник — приготовленная печень; далее яйца, рыба (например, консервированный лосось), мясо, семечки подсолнечника, батат и миндаль.",
            "Достаточное потребление (AI) для взрослых — 30 мкг в день. Обычный смешанный рацион, как правило, даёт это количество: NIH ODS пишет, что дефицит биотина встречается редко и у здоровых людей с обычным питанием никогда не описывался.",
            "Ниже — примерное содержание по продуктам, важное замечание о сыром яичном белке и предупреждение о том, что добавка может искажать результаты анализов. Цифры взяты из таблиц NIH ODS и округлены.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha AI (mkg): 1–3 yosh 8, 4–8 yosh 12, 9–13 yosh 20, 14–18 yosh 25, kattalar 30. Homiladorlikda 30 (14 yoshdan katta), emizish davrida 35 mkg. Biotin uchun yuqori ruxsat etilgan chegara (UL) belgilanmagan: odamlarda zaharlanish isboti yoʻq, lekin bu «istagancha ichish mumkin» degani emas, sababi quyida tahlil natijalari bilan bogʻliq.",
            "EFSA biotin uchun quyidagi umumiy tasdiqlangan bayonotlarni tan oladi: u normal energiya almashinuviga, asab tizimining normal ishlashiga, makroelementlar almashinuviga, normal psixologik funksiyaga hamda sochning, terining va shilliq qavatlarning normal holatini saqlashga hissa qoʻshadi. Bu bayonotlar moddaning normal funksiyalari haqida; biotin sochni oʻstiradi yoki toʻkilishni toʻxtatadi degan maʼnoni anglatmaydi.",
          ],
          ru: [
            "AI по NIH ODS (мкг): 1–3 года — 8, 4–8 лет — 12, 9–13 лет — 20, 14–18 лет — 25, взрослые — 30. При беременности 30 (старше 14 лет), при кормлении грудью 35 мкг. Верхняя допустимая граница (UL) для биотина не установлена: доказательств токсичности у людей нет, но это не значит «можно сколько угодно» — причина связана с анализами, о ней ниже.",
            "EFSA признаёт для биотина следующие общие формулировки: он способствует нормальному энергетическому обмену, нормальной работе нервной системы, обмену макронутриентов, нормальной психологической функции, а также поддержанию нормального состояния волос, кожи и слизистых оболочек. Эти формулировки описывают нормальные функции вещества; они не означают, что биотин отращивает волосы или останавливает их выпадение.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, 85 gramm (3 untsiya) pishirilgan mol jigarida taxminan 31 mkg biotin bor, bu kunlik meʼyorga teng. Bitta pishirilgan tuxumda taxminan 10 mkg, 85 gramm konservalangan pushti loson baligʻida taxminan 5, 85 gramm pishirilgan choʻchqa goʻshti kotletida taxminan 4 mkg.",
            "Oʻsimlik manbalari: choragi piyola qovurilgan kungaboqar urugʻida taxminan 2,6, yarim piyola pishirilgan shirin kartoshkada taxminan 2,4, choragi piyola qovurilgan bodomda taxminan 1,5 mkg. Koʻrinib turibdiki, bitta mahsulot kunlik meʼyorni yopmaydi; ratsionning umumiy xilma-xilligi muhim.",
            "Tuxum sarigʻi va oqini bir-biridan ajratib oʻylash kerak: biotin asosan sarigʻida, oqida esa avidin degan oqsil bor (keyingi boʻlimga qarang).",
          ],
          ru: [
            "По таблицам NIH ODS, в 85 граммах (3 унциях) приготовленной говяжьей печени около 31 мкг биотина — это суточная норма. В одном варёном яйце около 10 мкг, в 85 граммах консервированного розового лосося около 5, в 85 граммах приготовленной свиной отбивной около 4 мкг.",
            "Растительные источники: в четверти стакана жареных семечек подсолнечника около 2,6, в половине стакана варёного батата около 2,4, в четверти стакана жареного миндаля около 1,5 мкг. Видно, что один продукт норму не закрывает; важно общее разнообразие рациона.",
            "Яичный желток и белок стоит рассматривать отдельно: биотин в основном в желтке, а в белке содержится белок авидин (см. следующий раздел).",
          ],
        },
      },
      {
        heading: { uz: "Xom tuxum oqi va avidin", ru: "Сырой яичный белок и авидин" },
        paragraphs: {
          uz: [
            "NIH ODS xom tuxum oqidagi avidin glikoproteini biotinni mahkam bogʻlab, uning soʻrilishiga toʻsqinlik qilishini yozadi. Pishirish avidinni parchalaydi, shu sababli pishirilgan tuxum muammo tugʻdirmaydi.",
            "Amaliy xulosa: kundalik ratsionda xom tuxum oqini koʻp miqdorda isteʼmol qilish biotin nuqtai nazaridan maqsadga muvofiq emas; qolaversa, xom tuxum oziq-ovqat xavfsizligi nuqtai nazaridan ham tavsiya etilmaydi. Tuxumni toʻliq pishirib yeyish ikkala masalani hal qiladi.",
          ],
          ru: [
            "NIH ODS пишет, что гликопротеин авидин в сыром яичном белке прочно связывает биотин и мешает его усвоению. Приготовление разрушает авидин, поэтому варёные яйца проблемы не создают.",
            "Практический вывод: употреблять много сырого яичного белка ежедневно нецелесообразно с точки зрения биотина; кроме того, сырые яйца не рекомендуются и по соображениям безопасности пищи. Хорошо приготовленное яйцо решает оба вопроса.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha va qon tahlili natijalari", ru: "Добавки и результаты анализов крови" },
        paragraphs: {
          uz: [
            "Muhim ogohlantirish: NIH ODS va FDA maʼlumotiga koʻra, yuqori dozali biotin qoʻshimchasi biotin-streptavidin usulidagi laboratoriya tahlillarining natijasini buzishi mumkin. Bunday usullar qalqonsimon bez gormonlarini va 25-gidroksivitamin D ni aniqlashda ishlatiladi; natija notoʻgʻri baland yoki notoʻgʻri past chiqishi mumkin. FDA shifokorlarga bemordan biotin qoʻshimchasi haqida soʻrashni tavsiya qiladi.",
            "Shuning uchun biotin ichayotgan boʻlsangiz, qon topshirishdan oldin buni shifokor va laboratoriyaga aytib, qoʻshimchani qancha vaqt oldin toʻxtatish kerakligini ulardan soʻrang. Oʻzboshimchalik bilan tahlil natijasini sharhlamang.",
            "Biotin bir necha kompleksda ham bor. Masalan, katalogimizdagi Swiss Energy Hair, Nail & Skin kapsulasida yorliqqa koʻra 150 mkg, Dr. Frei Gold Vitamins tabletkasida 150 mkg, Dr. Frei Multivitamins + Biotin tabletkasida 50 mkg biotin bor. Bu qiymatlar kunlik yetarli miqdordan bir necha baravar koʻp (yorliqdagi foiz ham shuni koʻrsatadi), shuning uchun bir vaqtda bir nechta shunday vositani ichmang va dozani yorliqdan tekshiring.",
          ],
          ru: [
            "Важное предупреждение: по данным NIH ODS и FDA, добавка биотина в высокой дозе может искажать результаты лабораторных анализов, основанных на методе «биотин-стрептавидин». Такие методы используются для определения гормонов щитовидной железы и 25-гидроксивитамина D; результат может оказаться ложно завышенным или заниженным. FDA советует врачам спрашивать пациентов о приёме биотина.",
            "Поэтому, если вы принимаете биотин, перед сдачей крови сообщите об этом врачу и лаборатории и уточните у них, за сколько времени до анализа добавку нужно прекратить. Не трактуйте результаты анализов самостоятельно.",
            "Биотин входит и в несколько комплексов. Например, в капсуле Swiss Energy Hair, Nail & Skin из нашего каталога по этикетке 150 мкг, в таблетке Dr. Frei Gold Vitamins — 150 мкг, в таблетке Dr. Frei Multivitamins + Biotin — 50 мкг биотина. Эти значения в несколько раз выше суточного достаточного потребления, поэтому не принимайте одновременно несколько таких средств и проверяйте дозу на этикетке.",
          ],
        },
      },
      {
        heading: { uz: "Ratsionni qanday tuzish mumkin", ru: "Как составить рацион" },
        paragraphs: {
          uz: [
            "Biotin boʻyicha kunlik 30 mkg ni taxminiy hisoblasak: bitta pishirilgan tuxum (10 mkg), 85 gramm baliq yoki goʻsht (4–5 mkg), choragi piyola kungaboqar urugʻi (2,6 mkg) va yarim piyola shirin kartoshka (2,4 mkg) birga taxminan 20 mkg beradi; qolgan qismi boshqa mahsulotlardan, jumladan kam miqdorda koʻp oziq-ovqatdan keladi. Shu bilan birga ichak mikroblari ham oz miqdorda biotin hosil qiladi, ammo bu manbaning ratsionga nisbatan ulushi aniq emas, shuning uchun unga tayanmang.",
            "Amaliy maslahat: nonushtaga tuxum, tushlikka baliq yoki goʻshtli taom, atrofga yashil sabzavot, tushdan keyin bir hovuch urugʻ yoki bodom. Tuxumni toʻliq pishiring. Qoʻshimcha sifatida ham, ovqat orqali ham biotin olish mumkin; ikkala yoʻl birga qoʻllansa, yigʻindi miqdorni hisobga oling va tahlil topshirishdan oldin shifokorni ogohlantiring. Xilma-xil ratsion hamma B guruhi vitaminlarini birga beradi va bitta mahsulotga tayanib qolishdan saqlaydi; B12, foliy kislota va temirning mahsulot manbalari haqida bizning boshqa maqolalarimizda ham yozganmiz.",
          ],
          ru: [
            "Если прикинуть 30 мкг биотина в день: одно варёное яйцо (10 мкг), 85 граммов рыбы или мяса (4–5 мкг), четверть стакана семечек (2,6 мкг) и полстакана батата (2,4 мкг) вместе дают около 20 мкг; остальное приходит из других продуктов, где биотина понемногу. Небольшое количество биотина образуют и кишечные микроорганизмы, но их доля относительно рациона неясна, поэтому полагаться на этот источник не стоит.",
            "Практический совет: на завтрак яйцо, на обед блюдо с рыбой или мясом и зелёный гарнир, днём горсть семечек или миндаля. Яйцо готовьте полностью. Добавка и пища могут сочетаться; в этом случае учитывайте суммарное количество и предупреждайте врача перед сдачей анализов. Разнообразный рацион даёт сразу все витамины группы B; об источниках B12, фолиевой кислоты и железа мы писали и в других статьях.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Biotin yetishmasligi belgilari qanday? NIH ODS yetishmaslik kam uchrashini yozadi. Soch toʻkilishi yoki tirnoqning sinuvchanligi koʻp sabablarga ega (temir, tiroid, stress, parvarish); sababni shifokor aniqlaydi, oʻzboshimchalik bilan qoʻshimcha ichish yechim emas.",
            "Biotin ni qachon ichgan yaxshi? Suvda eruvchi vitamin; qoʻshimchada yorliqdagi yoʻriqnomaga amal qiling va ortiqcha ichmang.",
            "Homilador ayol biotin ichsa boʻladimi? Meʼyor 30 mkg; qoʻshimcha va multivitamin haqida homiladorlikni kuzatayotgan shifokor bilan kelishing.",
            "Bolaga biotin kerakmi? Bolalarning biotin ehtiyoji kam (1–3 yosh 8 mkg) va oddiy ratsiondan qoplanadi; qoʻshimchani faqat pediatr maslahati bilan bering.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Каковы признаки дефицита биотина? NIH ODS пишет, что дефицит встречается редко. Выпадение волос и ломкость ногтей имеют много причин (железо, щитовидная железа, стресс, уход); причину определяет врач, а приём добавки самостоятельно не решение.",
            "Когда лучше принимать биотин? Он водорастворим; для добавки следуйте инструкции на этикетке и не превышайте дозу.",
            "Можно ли биотин беременным? Норма 30 мкг; о добавках и мультивитаминах договоритесь с врачом, ведущим беременность.",
            "Нужен ли биотин ребёнку? Потребность детей невелика (1–3 года — 8 мкг) и покрывается обычным рационом; добавку давайте только по совету педиатра.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-multivitamins-biotin-20", "swiss-energy-hair-nail-skin-30"],
    relatedArticleSlugs: ["soch-va-tirnoq-uchun-biotin", "soch-tokilishi-qaysi-vitaminlar-muhim", "vitamin-b12-qaysi-mahsulotlarda-bor"],
  },
];
