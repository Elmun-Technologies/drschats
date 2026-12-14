import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-14. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (vitamin B12, biotin,
  vitamin E); figures are rounded. The B12 and biotin sheets give no rule on time of day or on
  taking with food, and the vitamin E sheet only says fat is needed for absorption — the articles
  say so instead of inventing a rule. Label amounts are the ones on the catalogue product pages.
  Demand: docs/KEYWORDS-2026-11-19.md (biotin 4 790, vitamin E 4 550, B12 3 700) and the
  "qachon / qanday ichiladi" intent that the existing "nima uchun" and "qaysi mahsulotlarda"
  pieces do not answer. Series: "qachon va qanday ichiladi" (continues 2026-12-12).
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026h: RawArticle[] = [
  {
    slug: "vitamin-b12-qachon-ichiladi-ertalab-yoki-kechqurun",
    date: "2026-12-14",
    imageSeed: "bank-protein-foods-b12",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin B12 qachon ichiladi: ertalab yoki kechqurun",
      ru: "Витамин B12: когда принимать, утром или вечером",
    },
    excerpt: {
      uz: "B12 qoʻshimchasini ichish uchun NIH ODS aniq soat koʻrsatmaydi: muhimi — yorliqdagi miqdor va muntazamlik. Meʼyor, oʻzlashish, dorilar bilan oraliq va kimlarga eʼtibor kerak.",
      ru: "NIH ODS не называет точного часа приёма добавки B12: важнее доза на упаковке и регулярность. Норма, усвоение, взаимодействие с лекарствами и кому стоит быть внимательнее.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: B12 ni qachon ichish kerak", ru: "Коротко: когда принимать B12" },
        paragraphs: {
          uz: [
            "Vitamin B12 qoʻshimchasini kunning istalgan vaqtida ichish mumkin: ertalab ham, tushlikda ham, kechqurun ham. NIH Dietary Supplements ofisi (NIH ODS) B12 maʼlumotnomasida soat boʻyicha ham, ovqat bilan yoki boʻsh qoringa ichish boʻyicha ham aniq qoida bermaydi. Shu sababli «faqat ertalab ichilsa ishlaydi» degan gap maʼlumotnomaga tayanmaydi.",
            "Amalda eng yaxshi vaqt — siz har kuni unutmasdan ichadigan vaqt. Koʻpchilik uchun bu nonushta yoki tushlik: ovqat bilan ichish odatni mustahkamlaydi. Agar B12 tarkibida boʻlgan kompleks yoki multivitamin ichsangiz, uni yorliqda yozilgan vaqtda va yorliqdagi miqdorda ichish kifoya. Qoʻshimchani boshlagandan keyin ham ratsiondagi goʻsht, baliq, tuxum va sut mahsulotlarini kamaytirmang: qoʻshimcha ovqatni almashtirmaydi, faqat uni toʻldiradi.",
            "Quyida kunlik meʼyor, oʻzlashish mexanizmi, qaysi guruhlarga alohida eʼtibor kerakligi, dorilar bilan oraliq va yorliqdagi miqdorlar yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan.",
          ],
          ru: [
            "Добавку витамина B12 можно принимать в любое время суток: утром, днём или вечером. Управление пищевых добавок NIH (NIH ODS) в справочнике по B12 не даёт чёткого правила ни по часам, ни по приёму с едой или натощак. Поэтому утверждение «работает только утром» на справочник не опирается.",
            "На практике лучшее время — то, в которое вы принимаете добавку каждый день без пропусков. Многим удобно во время завтрака или обеда: привязка к еде закрепляет привычку. Если вы принимаете комплекс или мультивитамин с B12, достаточно соблюдать время и дозу, указанные на упаковке.",
            "Ниже — суточная норма, механизм усвоения, группы, которым стоит быть внимательнее, взаимодействие с лекарствами и количества по этикеткам. Цифры взяты из справочника NIH ODS.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va yuqori chegara", ru: "Суточная норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha tavsiya etilgan kunlik miqdor (RDA) 14 yosh va undan katta kishilar uchun 2,4 mkg. Homiladorlikda 2,6 mkg, emizish davrida 2,8 mkg. Bolalar uchun: 1–3 yosh — 0,9 mkg, 4–8 yosh — 1,2 mkg, 9–13 yosh — 1,8 mkg.",
            "B12 uchun yuqori chegara (UL) belgilanmagan. Maʼlumotnomada B12 yuqori dozalarda ham zarar keltirgani koʻrsatilmagani, 500 yoki 1000 mkg dozalar xavfsiz hisoblanishi, lekin organizm ularning faqat kichik qismini oʻzlashtirishi aytilgan. Bu «qancha koʻp, shuncha yaxshi» degani emas: katta doza oʻzlashishni oshirmaydi, faqat ortiqcha chiqib ketadi.",
            "Yana bir muhim fakt: organizm B12 zaxirasini jigarda saqlaydi — NIH ODS yozishicha, zaxira bir kunlik isteʼmoldan 1000–2000 baravar koʻp boʻlishi mumkin. Shuning uchun bir kunni oʻtkazib yuborish muammo emas; muhimi — uzoq davrdagi muntazamlik.",
          ],
          ru: [
            "По NIH ODS рекомендуемая суточная норма (RDA) для людей от 14 лет — 2,4 мкг. При беременности — 2,6 мкг, при кормлении грудью — 2,8 мкг. Для детей: 1–3 года — 0,9 мкг, 4–8 лет — 1,2 мкг, 9–13 лет — 1,8 мкг.",
            "Верхняя допустимая граница (UL) для B12 не установлена. В справочнике сказано, что вред от высоких доз B12 не показан, дозы 500 или 1000 мкг считаются безопасными, но организм усваивает лишь небольшую их часть. Это не значит «чем больше, тем лучше»: большая доза не повышает усвоение, излишек просто выводится.",
            "Ещё один важный факт: организм хранит запас B12 — по данным NIH ODS, он может в 1000–2000 раз превышать суточное потребление. Поэтому один пропущенный день — не проблема; важна регулярность на длинной дистанции.",
          ],
        },
      },
      {
        heading: { uz: "B12 qanday oʻzlashadi: nega soat emas, mexanizm muhim", ru: "Как усваивается B12: почему важен механизм, а не час" },
        paragraphs: {
          uz: [
            "Oziq-ovqatdagi B12 oqsil bilan bogʻlangan boʻladi. Oshqozondagi xlorid kislota uni oqsildan ajratadi, soʻng B12 oshqozonda ishlab chiqariladigan «ichki omil» (intrinsic factor) oqsiliga birikadi va shu holda ichakda oʻzlashadi. Qoʻshimchadagi B12 kislota bosqichini oʻtkazib yuboradi, lekin ichki omilga baribir muhtoj.",
            "Bu mexanizm kun vaqtiga emas, oshqozon va ichakning holatiga bogʻliq. Shuning uchun B12 oʻzlashishi haqida gap ketganda soatdan koʻra boshqa narsalar muhimroq: oshqozon kislotaligi, ichki omil mavjudligi, ichak holati va qabul qilinayotgan dorilar.",
            "Qoʻshimcha ichganda ovqat bilan birga yoki alohida ichish haqida NIH ODS aniq koʻrsatma bermagani sababli, qulayligingizga tayaning. Agar boʻsh qoringa ichganda koʻngil aynisa, ovqat bilan ichib koʻring.",
          ],
          ru: [
            "B12 в пище связан с белком. Соляная кислота желудка отделяет его от белка, затем B12 соединяется с белком «внутренний фактор» (intrinsic factor), который вырабатывается в желудке, и в таком виде усваивается в кишечнике. B12 из добавки пропускает этап с кислотой, но внутренний фактор ему всё равно нужен.",
            "Этот механизм зависит не от времени суток, а от состояния желудка и кишечника. Поэтому для усвоения B12 важнее другое: кислотность желудка, наличие внутреннего фактора, состояние кишечника и принимаемые лекарства.",
            "Поскольку NIH ODS не даёт чёткой инструкции, принимать ли добавку вместе с едой или отдельно, ориентируйтесь на удобство. Если натощак возникает тошнота, попробуйте принимать с едой.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar B12 ga alohida eʼtibor berishi kerak", ru: "Кому стоит особенно следить за B12" },
        paragraphs: {
          uz: [
            "NIH ODS bir necha guruhni sanab oʻtadi: keksa yoshdagilar (yetishmovchilik 3% dan 43% gacha uchrashi qayd etilgan), pernitsioz anemiyasi, atrofik gastriti, oshqozon yoki ichak operatsiyalari, seliakiya yoki Kron kasalligi bor kishilar, hamda vegetarian va vegan ratsionida yuruvchilar. Vegetarian yoki vegan onaning emizikli chaqalogʻi ham xavf guruhida boʻlishi mumkin.",
            "50 yoshdan oshgan kishilar B12 ning asosiy qismini boyitilgan oziq-ovqat yoki qoʻshimcha orqali olishi tavsiya etiladi, chunki yoshga qarab oshqozon kislotaligi pasayishi mumkin va oziq-ovqat B12 sini ajratish qiyinlashadi.",
            "Bu roʻyxat «sizda yetishmovchilik bor» degani emas. Holatni faqat shifokor tahlil bilan baholaydi; ratsion va yosh esa faqat eʼtibor kerakligini koʻrsatadi. Agar tez-tez charchash yoki boshqa shikoyat boʻlsa, qoʻshimchani oʻzboshimchalik bilan tanlamang, mutaxassisga murojaat qiling.",
          ],
          ru: [
            "NIH ODS перечисляет несколько групп: пожилые люди (дефицит отмечается у 3–43%), люди с пернициозной анемией, атрофическим гастритом, операциями на желудке или кишечнике, целиакией или болезнью Крона, а также придерживающиеся вегетарианского и веганского рациона. Грудные дети строго вегетарианских и веганских матерей тоже могут быть в группе риска.",
            "Людям старше 50 лет рекомендуется получать основную часть B12 из обогащённых продуктов или добавок: с возрастом кислотность желудка может снижаться, и отделять B12 от белка пищи становится труднее.",
            "Этот перечень не означает, что у вас дефицит. Состояние оценивает только врач по анализам; рацион и возраст лишь показывают, что стоит быть внимательнее. При частой усталости или других жалобах не подбирайте добавку самостоятельно, обратитесь к специалисту.",
          ],
        },
      },
      {
        heading: { uz: "Dorilar bilan oraliq", ru: "Взаимодействие с лекарствами" },
        paragraphs: {
          uz: [
            "NIH ODS ikki guruh dorini eslatadi. Birinchisi — oshqozon kislotasini kamaytiradigan dorilar (masalan, omeprazol, lansoprazol, simetidin, ranitidin): ular oshqozon kislotasi ajralishini sekinlashtirgani uchun oziq-ovqatdan B12 oʻzlashishini kamaytirishi mumkin. Ikkinchisi — metformin: u B12 oʻzlashishini kamaytirishi va qondagi darajasini pasaytirishi mumkin.",
            "Agar shunday dorilarni uzoq muddat ichsangiz, B12 holatini shifokor bilan muhokama qiling. Maʼlumotnomada aniq soat oraligʻi koʻrsatilmagan, shuning uchun «dorini ertalab, B12 ni kechqurun ichaman» kabi oʻzingizcha reja tuzishdan koʻra, shifokor yoki farmatsevtdan soʻrang.",
            "Doimiy dori ichayotgan boʻlsangiz, har qanday yangi qoʻshimchani boshlashdan oldin shifokorni xabardor qiling.",
          ],
          ru: [
            "NIH ODS упоминает две группы лекарств. Первая — препараты, снижающие кислотность желудка (например, омепразол, лансопразол, циметидин, ранитидин): они замедляют выделение кислоты и могут снижать усвоение B12 из пищи. Вторая — метформин: он может снижать усвоение B12 и его уровень в крови.",
            "Если вы принимаете такие препараты длительно, обсудите состояние B12 с врачом. Точный интервал в справочнике не указан, поэтому вместо самостоятельной схемы «лекарство утром, B12 вечером» уточните у врача или фармацевта.",
            "Если вы постоянно принимаете лекарства, перед началом любой новой добавки сообщите об этом врачу.",
          ],
        },
      },
      {
        heading: { uz: "Shakllar va yorliqdagi miqdorlar", ru: "Формы и количества на упаковке" },
        paragraphs: {
          uz: [
            "Qoʻshimchalarda B12 koʻpincha sianokobalamin shaklida boʻladi; metilkobalamin, adenozilkobalamin, gidroksokobalamin va til ostiga qoʻyiladigan shakllar ham uchraydi. NIH ODS boʻyicha tadqiqotlar birorta shaklning ustunligini koʻrsatmagan, shuning uchun shakl nomiga emas, yorliqdagi miqdorga eʼtibor bering.",
            "Katalogdagi mahsulotlarda B12 yorliq boʻyicha: Dr. Frei Multivitamins + Biotin shipuchi tabletkasida 5 mkg (kunlik qiymatning 200%), Dr. Frei Gold shipuchi vitaminlarida 1 mkg (40%). Swiss Energy NeuroForce kapsulasida B12 B-kompleks tarkibida koʻrsatilgan; aniq miqdor uchun mahsulot sahifasi va qadoqdagi yorliqqa qarang.",
            "Bir necha mahsulot ichsangiz (masalan, multivitamin va alohida B-kompleks), B12 yigʻindisini hisoblab qoʻying. Yuqori chegara yoʻq, lekin ortiqcha miqdor foyda bermaydi.",
          ],
          ru: [
            "В добавках B12 чаще всего представлен в виде цианокобаламина; встречаются также метилкобаламин, аденозилкобаламин, гидроксокобаламин и сублингвальные формы. По данным NIH ODS, исследования не показали преимущества какой-либо формы, поэтому ориентируйтесь не на название формы, а на дозу на упаковке.",
            "По этикетке продуктов каталога: в шипучей таблетке Dr. Frei Multivitamins + Biotin — 5 мкг (200% суточной нормы), в шипучих витаминах Dr. Frei Gold — 1 мкг (40%). В капсулах Swiss Energy NeuroForce B12 указан в составе B-комплекса; точное количество смотрите на странице товара и на упаковке.",
            "Если вы принимаете несколько продуктов (например, мультивитамин и отдельный B-комплекс), сложите B12 из всех источников. Верхней границы нет, но излишек пользы не добавляет.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "B12 ni ertalab ichgan yaxshimi? NIH ODS aniq soat koʻrsatmaydi; ertalab ham, kechqurun ham mumkin. Muhimi — har kuni bir vaqtda ichish.",
            "Ovqat bilan ichish kerakmi? Maʼlumotnomada bu haqida koʻrsatma yoʻq. Boʻsh qoringa ichganda noqulaylik sezsangiz, ovqat bilan iching.",
            "Bir kun oʻtkazib yuborsam nima boʻladi? Organizmda B12 zaxirasi bor, shuning uchun bir kunlik tanaffus muammo emas. Keyingi kuni odatdagi miqdorda davom eting, ikki barobar ichmang.",
            "Yuqori chegara bormi? NIH ODS B12 uchun UL belgilamagan, lekin katta dozalarning oʻzlashishi past. Yorliqdagi miqdorga amal qiling.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Лучше принимать B12 утром? NIH ODS не называет точного часа; можно и утром, и вечером. Важно принимать каждый день в одно время.",
            "Нужно ли принимать с едой? В справочнике на этот счёт нет указаний. Если натощак возникает дискомфорт, принимайте с едой.",
            "Что будет, если пропустить день? В организме есть запас B12, поэтому один день перерыва — не проблема. На следующий день продолжайте в обычной дозе, не удваивайте.",
            "Есть ли верхняя граница? NIH ODS не устанавливает UL для B12, но усвоение больших доз низкое. Придерживайтесь дозы на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-neuroforce-30", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["vitamin-b12-kimlarga-kerak", "vitamin-b12-qaysi-mahsulotlarda-bor"],
  },
  {
    slug: "biotin-qachon-ichiladi-va-qon-tahliliga-taasiri",
    date: "2026-12-14",
    imageSeed: "bank-hair-woman",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Biotin qachon ichiladi va qon tahliliga taʼsiri",
      ru: "Биотин: когда принимать и влияние на анализы",
    },
    excerpt: {
      uz: "Biotinni ichish uchun NIH ODS aniq soat koʻrsatmaydi. Kunlik miqdor 30 mkg, yuqori chegara belgilanmagan; lekin yuqori dozalar ayrim qon tahlillarini buzishi mumkin. Tahlil oldidan nima qilish.",
      ru: "NIH ODS не называет точного часа приёма биотина. Суточная потребность — 30 мкг, верхняя граница не установлена; но высокие дозы могут искажать часть анализов крови. Что делать перед сдачей.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: biotinni qachon ichish kerak", ru: "Коротко: когда принимать биотин" },
        paragraphs: {
          uz: [
            "Biotinni (vitamin B7, vitamin H) kunning istalgan vaqtida ichish mumkin. NIH Dietary Supplements ofisi (NIH ODS) biotin maʼlumotnomasida ertalab yoki kechqurun ichish haqida ham, ovqat bilan yoki boʻsh qoringa ichish haqida ham aniq qoida bermaydi. Qoʻshimchadagi erkin biotin ichakda deyarli toʻliq oʻzlashadi, shuning uchun vaqtni tanlashda qulaylik asosiy mezon.",
            "Biotin bilan bogʻliq eng muhim amaliy masala vaqt emas, balki qon tahlili: yuqori dozali biotin ayrim laboratoriya tekshiruvlari natijasini buzib koʻrsatishi mumkin. Shu sababli tahlil topshirishdan oldin biotin ichayotganingizni albatta aytish kerak.",
            "Quyida kunlik miqdor, oʻzlashish, yorliqdagi miqdorlar, tahlillarga taʼsir va kimlarga eʼtibor kerakligi yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan.",
          ],
          ru: [
            "Биотин (витамин B7, витамин H) можно принимать в любое время суток. Управление пищевых добавок NIH (NIH ODS) в справочнике по биотину не даёт чёткого правила ни про утро или вечер, ни про приём с едой или натощак. Свободный биотин из добавок усваивается в кишечнике практически полностью, поэтому при выборе времени главный критерий — удобство.",
            "Самый важный практический вопрос с биотином — не время, а анализы крови: высокие дозы биотина могут искажать результаты некоторых лабораторных исследований. Поэтому перед сдачей анализов обязательно сообщите, что принимаете биотин.",
            "Ниже — суточная потребность, усвоение, количества по этикеткам, влияние на анализы и кому стоит быть внимательнее. Цифры взяты из справочника NIH ODS.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik miqdor va yuqori chegara", ru: "Суточная потребность и верхняя граница" },
        paragraphs: {
          uz: [
            "Biotin uchun RDA emas, yetarli miqdor (AI) belgilangan. NIH ODS boʻyicha 19 yosh va undan katta kishilar uchun 30 mkg, 14–18 yosh uchun 25 mkg, 9–13 yosh uchun 20 mkg, 4–8 yosh uchun 12 mkg. Homiladorlikda 30 mkg, emizish davrida 35 mkg.",
            "Biotin uchun yuqori chegara (UL) belgilanmagan: maʼlumotnomada Milliy akademiyalar odamlarda zaharlanish dalili topilmagani sababli UL aniqlay olmagani yozilgan. Bu yuqori dozalarni «tavsiya» degani emas, balki xavfsizlik chegarasi aniqlanmaganini bildiradi.",
            "Oziq-ovqat orqali biotin yetarli boʻlgan sogʻlom odamlarda uning jiddiy yetishmovchiligi NIH ODS maʼlumotiga koʻra aralash ratsionda hech qachon qayd etilmagan. Demak, koʻpchilik uchun asosiy manba — oddiy ovqatlanish.",
          ],
          ru: [
            "Для биотина установлена не RDA, а адекватное потребление (AI). По NIH ODS: для людей от 19 лет — 30 мкг, 14–18 лет — 25 мкг, 9–13 лет — 20 мкг, 4–8 лет — 12 мкг. При беременности — 30 мкг, при кормлении грудью — 35 мкг.",
            "Верхняя граница (UL) для биотина не установлена: в справочнике сказано, что Национальные академии не смогли определить UL, так как данных о токсичности у людей нет. Это не рекомендация высоких доз, а означает лишь, что граница безопасности не определена.",
            "По данным NIH ODS, выраженный дефицит биотина у здоровых людей на смешанном рационе не описан ни разу. Значит, для большинства основной источник — обычное питание.",
          ],
        },
      },
      {
        heading: { uz: "Biotin qanday oʻzlashadi va ovqatdagi manbalar", ru: "Как усваивается биотин и источники в пище" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, ichiladigan erkin biotin sutkada 20 mg gacha dozalarda ham 100% oʻzlashadi. Oziq-ovqatdagi biotin esa koʻpincha oqsil bilan bogʻlangan: uni ajratish uchun ovqat hazm qilish fermentlari va biotinidaza kerak boʻladi.",
            "Xom tuxum oqida avidin oqsili bor — u biotinni bogʻlab, oʻzlashishiga xalaqit beradi. Pishirish avidinni buzadi, shuning uchun pishirilgan tuxumda bu muammo yoʻq. Konservalash ovqatdagi biotin miqdorini kamaytirishi mumkin.",
            "NIH ODS jadvalidan: pishirilgan mol jigari 85 g da taxminan 30,8 mkg, bitta pishirilgan tuxum 10 mkg, konservalangan pushti losos 85 g da 5 mkg, qovurilgan kungaboqar urugʻi chorak stakanda 2,6 mkg, pishirilgan shirin kartoshka yarim stakanda 2,4 mkg, qovurilgan bodom chorak stakanda 1,5 mkg. Kundalik qiymat 30 mkg ekanini hisobga olsak, aralash ovqatlanish bu miqdorni qoplashi mumkin.",
          ],
          ru: [
            "По данным NIH ODS, свободный биотин при приёме внутрь усваивается на 100% даже в дозах до 20 мг в сутки. Биотин из пищи чаще связан с белком: чтобы его высвободить, нужны пищеварительные ферменты и биотинидаза.",
            "В сыром яичном белке есть белок авидин — он связывает биотин и мешает его усвоению. Тепловая обработка разрушает авидин, поэтому в варёных яйцах этой проблемы нет. Консервирование может снижать содержание биотина в продуктах.",
            "Из таблицы NIH ODS: варёная говяжья печень — около 30,8 мкг на 85 г, одно варёное яйцо — 10 мкг, консервированная горбуша — 5 мкг на 85 г, жареные семена подсолнечника — 2,6 мкг на четверть стакана, варёный батат — 2,4 мкг на полстакана, жареный миндаль — 1,5 мкг на четверть стакана. С учётом нормы 30 мкг смешанное питание может покрывать эту потребность.",
          ],
        },
      },
      {
        heading: { uz: "Biotin va qon tahlili: tahlildan oldin nima qilish", ru: "Биотин и анализы крови: что делать перед сдачей" },
        paragraphs: {
          uz: [
            "Koʻpchilik laboratoriya testlari biotin–streptavidin bogʻlanishiga asoslangan. Qonda biotin koʻp boʻlsa, ayrim testlar notoʻgʻri yuqori yoki notoʻgʻri past natija berishi mumkin; bu, xususan, qalqonsimon bez gormonlari testlariga ham tegishli. NIH ODS keltirishicha, 10 mg biotinning bitta dozasi 24 soat ichida topshirilgan qalqonsimon bez testlariga xalaqit bergan.",
            "AQSh FDA shifokorlarga bemorlardan biotin qoʻshimchalari haqida soʻrashni va natija klinik manzaraga mos kelmasa, biotin taʼsirini hisobga olishni tavsiya qiladi. Maʼlumotnomada qancha kun oldin toʻxtatish kerakligi koʻrsatilmagan, shuning uchun muddatni laboratoriya yoki shifokordan aniqlang.",
            "Amaliy qoida oddiy: tahlilga yoʻllanma olgach, qanday qoʻshimchalar (ayniqsa soch, tirnoq va teri uchun mahsulotlar) ichayotganingizni shifokorga yoki laboratoriyaga ayting. Oʻzingiz natijaga qarab biotin ichishni boshlamang yoki toʻxtatmang.",
          ],
          ru: [
            "Многие лабораторные тесты основаны на связывании биотина со стрептавидином. Если в крови много биотина, часть тестов может давать ложно завышенный или ложно заниженный результат; это касается, в частности, тестов гормонов щитовидной железы. По данным NIH ODS, одна доза биотина 10 мг мешала тестам щитовидной железы, сданным в течение 24 часов.",
            "Американское FDA советует врачам спрашивать пациентов о добавках биотина и учитывать его влияние, если результаты не соответствуют клинической картине. Сколько дней нужно не принимать биотин перед анализом, в справочнике не указано, поэтому срок уточните в лаборатории или у врача.",
            "Практическое правило простое: получив направление на анализ, скажите врачу или лаборатории, какие добавки вы принимаете (особенно продукты для волос, ногтей и кожи). Не начинайте и не прекращайте приём самостоятельно, ориентируясь на результат.",
          ],
        },
      },
      {
        heading: { uz: "Yorliqdagi miqdorlar va kimlarga eʼtibor kerak", ru: "Количества на упаковке и кому быть внимательнее" },
        paragraphs: {
          uz: [
            "Katalogdagi mahsulotlarda biotin yorliq boʻyicha: Swiss Energy Hair, Nail & Skin kapsulasida 150 mkg (kunlik qiymatning 300%), Dr. Frei Gold shipuchi vitaminlarida 150 mkg (300%), Dr. Frei Kids shipuchi tabletkasida 70 mkg (140%), Dr. Frei Multivitamins + Biotin tabletkasida 50 mkg (100%). Bu miqdorlar NIH ODS tadqiqotlarida tilga olingan milligrammli dozalardan ancha kam. Yorliqdagi miqdor va kurs davomiyligiga amal qiling, koʻproq ichish tezroq natija bermaydi.",
            "Biotin soch, tirnoq va terining normal holatini saqlashga hissa qoʻshadi, lekin qoʻshimcha natijani kafolatlamaydi va soch yoki tirnoq muammosining sababini aniqlamaydi. Muammo davom etsa, sababini shifokor aniqlaydi.",
            "NIH ODS boʻyicha past biotin darajasi quyidagi hollarda uchraydi: biotinidaza yetishmovchiligi (kam uchraydigan irsiy holat), surunkali alkogol isteʼmoli, homiladorlik va emizish (kamida uchdan bir homilador ayolda biotin zaxirasi chegaraviy past boʻlishi mumkin). Tutqanoqqa qarshi dorilar (karbamazepin, primidon, fenitoin, fenobarbital) bir yildan koʻp qabul qilinganda qondagi biotin pasayishi bilan bogʻliq boʻlgan.",
          ],
          ru: [
            "По этикетке продуктов каталога биотин содержится так: в капсулах Swiss Energy Hair, Nail & Skin — 150 мкг (300% суточной нормы), в шипучих витаминах Dr. Frei Gold — 150 мкг (300%), в шипучей таблетке Dr. Frei Kids — 70 мкг (140%), в таблетке Dr. Frei Multivitamins + Biotin — 50 мкг (100%). Это заметно меньше миллиграммовых доз, упомянутых в исследованиях из справочника NIH ODS.",
            "Биотин способствует поддержанию нормального состояния волос, ногтей и кожи, но добавка не гарантирует результата и не выясняет причину проблем с волосами или ногтями. Если проблема сохраняется, причину определяет врач.",
            "По NIH ODS, сниженный уровень биотина встречается в таких ситуациях: дефицит биотинидазы (редкое наследственное состояние), хроническое употребление алкоголя, беременность и кормление (как минимум у трети беременных женщин запас биотина может быть пограничным). Противоэпилептические препараты (карбамазепин, примидон, фенитоин, фенобарбитал) при приёме дольше года были связаны со снижением биотина в крови.",
          ],
        },
      },
      {
        heading: { uz: "Biotinni kundalik odatga qanday kiritish", ru: "Как встроить биотин в распорядок дня" },
        paragraphs: {
          uz: [
            "Biotinni unutmaslik uchun uni har kuni bir xil ovqatga bogʻlang: masalan, nonushtadan keyin. Soch va tirnoq oʻsishi sekin jarayon, shuning uchun bir necha kunlik oʻzgarishni kutish mantiqsiz; yorliqdagi kurs davomiyligiga amal qiling.",
            "Bir necha mahsulotda biotin boʻlishi mumkin (multivitamin, soch-tirnoq kompleksi, shipuchi vitaminlar). Ularni birga ichsangiz, jami miqdorni hisoblang. Yuqori chegara belgilanmagan boʻlsa-da, ortiqcha dozalar tahlillarga xalaqit berish xavfini oshiradi.",
            "Ovqatlanishda tuxum (pishirilgan), baliq, urugʻ va yongʻoqlar, shirin kartoshkani kiriting. Xom tuxum oqini koʻp isteʼmol qilmang: avidin biotin oʻzlashishiga xalaqit beradi.",
          ],
          ru: [
            "Чтобы не забывать о биотине, привяжите его к одному и тому же приёму пищи: например, к завтраку. Рост волос и ногтей — медленный процесс, поэтому ждать изменений через несколько дней нет смысла; придерживайтесь длительности курса, указанной на упаковке.",
            "Биотин может входить в несколько продуктов (мультивитамины, комплекс для волос и ногтей, шипучие витамины). Если вы принимаете их вместе, сложите общее количество. Хотя верхняя граница не установлена, лишние дозы повышают риск искажения анализов.",
            "Включайте в рацион яйца (варёные), рыбу, семена и орехи, батат. Не употребляйте много сырого яичного белка: авидин мешает усвоению биотина.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Biotinni ertalab ichgan yaxshimi? NIH ODS aniq soat koʻrsatmaydi; ertalab ham, kechqurun ham mumkin. Har kuni bir vaqtda ichish qulay.",
            "Ovqat bilan ichish kerakmi? Maʼlumotnomada bu haqida qoida yoʻq; erkin biotin oʻzlashishi yuqori. Noqulaylik boʻlsa, ovqat bilan iching.",
            "Tahlildan oldin biotinni toʻxtatish kerakmi? Qalqonsimon bez va boshqa testlar buzilishi mumkin; NIH ODS muddatni koʻrsatmagani uchun shifokor yoki laboratoriyadan soʻrang.",
            "Yuqori chegara bormi? Biotin uchun UL belgilanmagan, lekin bu yuqori dozani tavsiya qilmaydi. Yorliqdagi miqdorga amal qiling.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Лучше принимать биотин утром? NIH ODS не называет точного часа; можно и утром, и вечером. Удобно принимать каждый день в одно время.",
            "Нужно ли принимать с едой? В справочнике правила на этот счёт нет; усвоение свободного биотина высокое. При дискомфорте принимайте с едой.",
            "Нужно ли прекращать биотин перед анализами? Тесты щитовидной железы и другие могут искажаться; поскольку NIH ODS не указывает срок, уточните у врача или в лаборатории.",
            "Есть ли верхняя граница? Для биотина UL не установлена, но это не рекомендация больших доз. Придерживайтесь дозы на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-hair-nail-skin-30", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["biotin-qaysi-mahsulotlarda-bor", "soch-va-tirnoq-uchun-biotin"],
  },
  {
    slug: "vitamin-e-qachon-va-qanday-ichiladi",
    date: "2026-12-14",
    imageSeed: "bank-seeds-jars",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin E qachon va qanday ichiladi",
      ru: "Витамин E: когда и как принимать",
    },
    excerpt: {
      uz: "Vitamin E yogʻda eriydi, uni oʻzlashtirish uchun ichakda yogʻ kerak. Meʼyor 15 mg, qoʻshimchalar uchun yuqori chegara 1000 mg; antikoagulyantlar bilan ehtiyot choralari.",
      ru: "Витамин E жирорастворим: для его усвоения в кишечнике нужен жир. Норма — 15 мг, верхняя граница для добавок — 1000 мг; меры предосторожности при приёме антикоагулянтов.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: vitamin E ni qachon va nima bilan ichish", ru: "Коротко: когда и с чем принимать витамин E" },
        paragraphs: {
          uz: [
            "Vitamin E ni kunning istalgan vaqtida ichish mumkin, lekin uni ovqat bilan, ayniqsa oz miqdorda yogʻi bor ovqat bilan ichish mantiqiy. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotnomasi vitamin E ni oʻzlashtirish uchun ichakda yogʻ kerakligini yozadi; ammo ertalab yoki kechqurun ichish haqida aniq qoida bermaydi va «ovqat bilan ichish shart» demaydi.",
            "Amaliy xulosa: vitamin E yogʻda eriydi, shuning uchun uni yogʻsiz suv bilan boʻsh qoringa ichgandan koʻra, nonushta yoki tushlik bilan ichish qulayroq. Agar mahsulot yorligida alohida koʻrsatma boʻlsa, unga amal qiling.",
            "Quyida kunlik meʼyor, yuqori chegara, shakllar va IU/mg oʻtkazish, dorilar bilan oraliq va ovqatdagi manbalar yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan.",
          ],
          ru: [
            "Витамин E можно принимать в любое время суток, но логично принимать его с едой, особенно с едой, содержащей немного жира. Справочник Управления пищевых добавок NIH (NIH ODS) указывает, что для усвоения витамина E в кишечнике нужен жир; однако точного правила про утро или вечер он не даёт и не требует приёма обязательно с едой.",
            "Практический вывод: витамин E жирорастворим, поэтому удобнее принимать его с завтраком или обедом, чем натощак с обычной водой. Если на упаковке есть отдельные указания, следуйте им.",
            "Ниже — суточная норма, верхняя граница, формы и перевод IU/мг, взаимодействие с лекарствами и пищевые источники. Цифры взяты из справочника NIH ODS.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va yuqori chegara", ru: "Суточная норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha tavsiya etilgan kunlik miqdor (alfa-tokoferol): 14 yosh va undan katta kishilar uchun 15 mg, homiladorlikda 15 mg, emizish davrida 19 mg. Bolalar uchun: 1–3 yosh — 6 mg, 4–8 yosh — 7 mg, 9–13 yosh — 11 mg.",
            "Qoʻshimchalardagi alfa-tokoferol uchun yuqori chegara (UL): 19 yosh va undan katta kishilar uchun 1000 mg, 14–18 yosh uchun 800 mg (homiladorlik va emizishda ham), 9–13 yosh uchun 600 mg, 4–8 yosh uchun 300 mg, 1–3 yosh uchun 200 mg. Bu chegara oziq-ovqatdagi vitamin E ga emas, qoʻshimchalarga tegishli. Yaʼni bodom yoki kungaboqar urugʻidan olingan vitamin E chegaraga qoʻshilmaydi.",
            "Oddiy kundalik multivitamin yoki kompleksdagi vitamin E miqdori odatda bu chegaradan ancha past. Shunga qaramay, bir necha mahsulotni birga ichsangiz, vitamin E yigʻindisini yorliqlardan hisoblab chiqing.",
          ],
          ru: [
            "По NIH ODS рекомендуемая суточная норма (альфа-токоферол): для людей от 14 лет — 15 мг, при беременности — 15 мг, при кормлении грудью — 19 мг. Для детей: 1–3 года — 6 мг, 4–8 лет — 7 мг, 9–13 лет — 11 мг.",
            "Верхняя допустимая граница (UL) для альфа-токоферола из добавок: для людей от 19 лет — 1000 мг, для 14–18 лет — 800 мг (в том числе при беременности и кормлении), для 9–13 лет — 600 мг, для 4–8 лет — 300 мг, для 1–3 лет — 200 мг. Эта граница относится к добавкам, а не к витамину E из пищи.",
            "Количество витамина E в обычном ежедневном мультивитамине или комплексе, как правило, намного ниже этой границы. Тем не менее, если вы принимаете несколько продуктов, сложите витамин E по этикеткам.",
          ],
        },
      },
      {
        heading: { uz: "Yogʻ bilan oʻzlashish va shakllari", ru: "Усвоение с жиром и формы" },
        paragraphs: {
          uz: [
            "NIH ODS yozishicha, ovqat hazm qilish yoʻli vitamin E ni oʻzlashtirish uchun yogʻga muhtoj, shuning uchun yogʻlarni oʻzlashtirish buzilgan kishilarda yetishmovchilik xavfi yuqoriroq. Oddiy ovqatlanishda bu muammo kam uchraydi, chunki ratsiondagi oz miqdordagi yogʻ ham yetarli.",
            "Yorliqda vitamin E ham milligrammda (mg), ham xalqaro birlikda (IU) yozilishi mumkin. NIH ODS boʻyicha: 1 mg alfa-tokoferol = 1,49 IU tabiiy yoki 2,22 IU sintetik shakl. Teskarisi: 1 IU tabiiy shakl = 0,67 mg, 1 IU sintetik shakl = 0,45 mg. Masalan, 15 mg tabiiy alfa-tokoferol taxminan 22,4 IU ga teng.",
            "Shuning uchun yorliqdagi «100 IU» yoki «10 mg» ni solishtirishdan oldin bir xil birlikka keltiring va shakl (tabiiy yoki sintetik) qaysi ekanini tekshiring.",
          ],
          ru: [
            "По данным NIH ODS, для усвоения витамина E пищеварительному тракту нужен жир, поэтому у людей с нарушением усвоения жиров риск дефицита выше. При обычном питании эта проблема встречается редко, поскольку достаточно и небольшого количества жира в рационе.",
            "На упаковке витамин E может быть указан и в миллиграммах (мг), и в международных единицах (IU). По NIH ODS: 1 мг альфа-токоферола = 1,49 IU натуральной или 2,22 IU синтетической формы. Обратный пересчёт: 1 IU натуральной формы = 0,67 мг, 1 IU синтетической = 0,45 мг. Например, 15 мг натурального альфа-токоферола — около 22,4 IU.",
            "Поэтому прежде чем сравнивать «100 IU» и «10 мг» на этикетках, приведите их к одной единице и проверьте, какая форма использована, натуральная или синтетическая.",
          ],
        },
      },
      {
        heading: { uz: "Dorilar bilan oraliq va ehtiyot choralari", ru: "Взаимодействие с лекарствами и меры предосторожности" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha vitamin E ning katta dozalari qon ketish xavfini oshirishi mumkin, ayniqsa antikoagulyantlar va antitrombotsitar dorilar (masalan, varfarin) ichadigan va vitamin K isteʼmoli past kishilarda. Klinik jihatdan ahamiyatli miqdor aniq maʼlum emas, lekin, ehtimol, kuniga 400 IU dan oshadi. Ikki yirik tadqiqotda yuqori dozalar gemorragik insult xavfining oshishi bilan bogʻliq boʻlgan.",
            "Simvastatin va niatsin bilan birga vitamin E boshqa antioksidantlar (vitamin C, selen, beta-karotin) bilan ichilganda «yaxshi» xolesterin (HDL) oshishi susayganligi qayd etilgan. Kimyoterapiya va nur terapiyasi paytida onkologlar odatda antioksidant qoʻshimchalarni tavsiya qilmaydi; bu masalada tadqiqotlar davom etmoqda.",
            "Agar antikoagulyant, statin ichayotgan yoki onkolog nazoratida boʻlsangiz boʻlsangiz, vitamin E qoʻshimchasini faqat shifokor bilan kelishib iching. Katta dozalarni oʻzboshimchalik bilan boshlamang.",
          ],
          ru: [
            "По NIH ODS большие дозы витамина E могут повышать риск кровотечений, особенно у людей, принимающих антикоагулянты и антиагреганты (например, варфарин), и при низком потреблении витамина K. Клинически значимое количество точно не известно, но, вероятно, превышает 400 IU в сутки. В двух крупных исследованиях высокие дозы были связаны с повышением риска геморрагического инсульта.",
            "При сочетании витамина E с симвастатином и ниацином и другими антиоксидантами (витамин C, селен, бета-каротин) отмечено ослабление прироста «хорошего» холестерина (ЛПВП). Во время химио- и лучевой терапии онкологи обычно не рекомендуют антиоксидантные добавки; исследования на эту тему продолжаются.",
            "Если вы принимаете антикоагулянты, статины или наблюдаетесь у онколога, принимайте витамин E только по согласованию с врачом. Не начинайте большие дозы самостоятельно.",
          ],
        },
      },
      {
        heading: { uz: "Ovqatdagi manbalar va yorliqdagi miqdorlar", ru: "Пищевые источники и количества на упаковке" },
        paragraphs: {
          uz: [
            "NIH ODS jadvalidan: bugʻdoy murtagi yogʻi 1 osh qoshiqda 20,3 mg (kunlik qiymatning 135%), qovurilgan kungaboqar urugʻi 28 g da 7,4 mg (49%), qovurilgan bodom 28 g da 6,8 mg (45%), yeryongʻoq pastasi 2 osh qoshiqda 2,9 mg (19%). Vitamin E asosan oʻsimlik moylari, urugʻ va yongʻoqlarda boʻladi.",
            "Katalogdagi mahsulotlarda vitamin E yorliq boʻyicha: Dr. Frei Gold shipuchi vitaminlarida 10 mg (kunlik qiymatning 83%), Dr. Frei Multivitamins + Biotin tabletkasida 8,74 mg (73%), Swiss Energy Visiovit kapsulasida 7,6 mg (63%), Dr. Frei Kids shipuchi tabletkasida 6,7 mg (56%). Bu miqdorlar yuqori chegaradan ancha past.",
            "Oziq-ovqatdan yetarli vitamin E olayotgan sogʻlom odam uchun qoʻshimcha shart emas. Qoʻshimcha ratsion yetarli boʻlmaganda yoki mutaxassis tavsiya qilganda oʻylab koʻriladi.",
          ],
          ru: [
            "Из таблицы NIH ODS: масло зародышей пшеницы — 20,3 мг в столовой ложке (135% суточной нормы), жареные семена подсолнечника — 7,4 мг на 28 г (49%), жареный миндаль — 6,8 мг на 28 г (45%), арахисовая паста — 2,9 мг в двух столовых ложках (19%). Витамин E в основном содержится в растительных маслах, семенах и орехах.",
            "По этикетке продуктов каталога витамин E содержится так: в шипучих витаминах Dr. Frei Gold — 10 мг (83% суточной нормы), в таблетке Dr. Frei Multivitamins + Biotin — 8,74 мг (73%), в капсулах Swiss Energy Visiovit — 7,6 мг (63%), в шипучей таблетке Dr. Frei Kids — 6,7 мг (56%). Эти количества намного ниже верхней границы.",
            "Здоровому человеку, который получает достаточно витамина E из пищи, добавка не обязательна. Её рассматривают, когда рациона недостаточно или когда её рекомендует специалист.",
          ],
        },
      },
      {
        heading: { uz: "Kundalik odat sifatida: amaliy maslahatlar", ru: "Как встроить в распорядок дня: практические советы" },
        paragraphs: {
          uz: [
            "Vitamin E ni unutmaslik uchun uni har kuni bir xil ovqatga bogʻlang: masalan, tuxum, yongʻoq yoki yogʻli nonushta bilan. Haftalik tabletka qutisi qaysi kuni ichilganini koʻrsatib turadi. Bir kunni oʻtkazib yuborsangiz, ikki barobar ichmang.",
            "Ayni paytda ovqatingizga bir hovuch bodom, kungaboqar urugʻi yoki salatga oʻsimlik moyi qoʻshish ham vitamin E ni ratsion orqali oshiradi va qoʻshimcha miqdorini kamaytirishga imkon beradi.",
            "Operatsiyadan oldin yoki qon ketishi bilan bogʻliq holatlarda qoʻshimchani davom ettirish yoki toʻxtatish haqida shifokor bilan kelishing.",
          ],
          ru: [
            "Чтобы не забывать о витамине E, привяжите его к одному и тому же приёму пищи: например, к яйцам, орехам или завтраку с небольшим количеством жира. Недельный органайзер поможет видеть, в какой день добавка уже принята. Если пропустили день, не удваивайте дозу.",
            "Заодно горсть миндаля, семян подсолнечника или растительное масло в салате увеличивают витамин E из рациона и позволяют уменьшить дозу из добавок.",
            "Перед операцией и при состояниях, связанных с кровотечением, продолжать ли добавку, согласуйте с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin E ni ertalab ichgan yaxshimi yoki kechqurun? NIH ODS aniq soat koʻrsatmaydi. Yogʻi bor ovqat bilan ichish qulay va har kuni bir vaqtda ichish tavsiya etiladi.",
            "Boʻsh qoringa ichsam boʻladimi? Maʼlumotnomada taqiq yoʻq, lekin oʻzlashish uchun yogʻ kerakligi sababli ovqat bilan ichgan maʼqul.",
            "Bir kunda qancha ichish mumkin? Qoʻshimchalardagi alfa-tokoferol uchun UL 19 yoshdan katta kishilarda 1000 mg. Oddiy kundalik qoʻshimchada miqdor ancha past; yorliqdagi miqdorga amal qiling.",
            "Antikoagulyant ichsam-chi? Katta dozalar qon ketish xavfini oshirishi mumkin; qoʻshimchani boshlashdan oldin shifokor bilan kelishing.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Витамин E лучше принимать утром или вечером? NIH ODS не называет точного часа. Удобно принимать с едой, в которой есть жир, и каждый день в одно время.",
            "Можно ли натощак? Запрета в справочнике нет, но поскольку для усвоения нужен жир, лучше принимать с едой.",
            "Сколько можно в сутки? UL для альфа-токоферола из добавок у людей старше 19 лет — 1000 мг. В обычной ежедневной добавке количество намного ниже; придерживайтесь дозы на упаковке.",
            "А если я принимаю антикоагулянты? Большие дозы могут повышать риск кровотечений; перед началом добавки согласуйте её с врачом.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-gold-vitamins-20", "swiss-energy-visiovit-30"],
    relatedArticleSlugs: ["vitamin-e-nima-uchun-kerak", "vitamin-e-qaysi-mahsulotlarda-kop"],
  },
];
