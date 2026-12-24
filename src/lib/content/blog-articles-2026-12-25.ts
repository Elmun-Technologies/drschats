import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-25. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (calcium, vitamin D, iron,
  vitamin B12, vitamin B6, magnesium, vitamin K, biotin), WHO menopause fact sheet, EFSA
  authorised wording for biotin, zinc, vitamin C, vitamin D and calcium. Figures are rounded
  RDA/UL values for women. Label amounts are the ones in shopflow/mock.ts (nutrients table).
  Audience queue: docs/KEYWORDS-2026-11-19.md → «Blog navbati — auditoriya» (item 1: women 40+/50+).
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʼshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026k: RawArticle[] = [
  {
    slug: "ayollar-uchun-vitaminlar-40-va-50-yoshdan-keyin",
    date: "2026-12-25",
    imageSeed: "bank5-calcium-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Ayollar uchun vitaminlar 40 va 50 yoshdan keyin",
      ru: "Витамины для женщин после 40 и 50 лет",
    },
    excerpt: {
      uz: "40–50 yoshdan keyin ayollarga qaysi vitamin va minerallar muhim? NIH ODS raqamlari: kalsiy 1000 dan 1200 mg ga oshadi, temir 18 dan 8 mg ga tushadi, B12 ni oʻzlashtirish qiyinlashishi mumkin. Yuqori chegaralar va yorliqni oʻqish.",
      ru: "Какие витамины и минералы важны женщинам после 40–50 лет? Цифры NIH ODS: кальций растёт с 1000 до 1200 мг, железо снижается с 18 до 8 мг, усвоение B12 может ухудшаться. Верхние границы и чтение этикетки.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: 40 va 50 yoshdan keyin nima oʻzgaradi", ru: "Коротко: что меняется после 40 и 50 лет" },
        paragraphs: {
          uz: [
            "40 yoshdan keyin ayollarga «maxsus» vitamin shart emas: ehtiyojning asosiy qismi ovqatdan qoplanadi, qoʻshimcha esa ratsiondagi aniq boʻshliqni toʻldiradi. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotnomalariga koʻra, 50 yoshdan keyin uchta narsa oʻzgaradi: kalsiy va vitamin B6 ehtiyoji oshadi, temir ehtiyoji esa 18 mg dan 8 mg gacha tushadi, vitamin B12 ni ovqatdan oʻzlashtirish esa qiyinlashishi mumkin.",
            "Jahon sogʻliqni saqlash tashkiloti (JSST) maʼlumotiga koʻra, menopauza odatda 45–55 yosh oraligʻida boshlanadi, yaʼni hayz davri 12 oy ketma-ket boʻlmagan paytdan. Hayz toʻxtashi bilan temir yoʻqotilishi ham toʻxtaydi, estrogen darajasining pasayishi esa suyak zichligining kamayishi bilan bogʻliq. Shuning uchun 40+ va ayniqsa 50+ da qoʻshimcha tanlash 30 yoshdagidan boshqacha mantiqda qilinadi.",
            "Quyida har bir modda boʻyicha NIH ODS raqamlari, yuqori chegaralar va katalogdagi mahsulotlarning yorliq miqdorlari keltirilgan. Maqola umumiy maʼlumot: menopauza belgilari yoki sogʻliq holati boʻyicha qaror shifokor bilan qabul qilinadi.",
          ],
          ru: [
            "После 40 лет женщинам не нужны «особые» витамины: основная часть потребности закрывается едой, а добавка лишь заполняет конкретный пробел в рационе. По справочникам Управления пищевых добавок NIH (NIH ODS), после 50 лет меняются три вещи: растёт потребность в кальции и витамине B6, потребность в железе снижается с 18 до 8 мг, а усвоение витамина B12 из еды может ухудшаться.",
            "По данным Всемирной организации здравоохранения (ВОЗ), менопауза обычно наступает в возрасте 45–55 лет, то есть когда менструаций нет 12 месяцев подряд. Вместе с менструациями прекращается и потеря железа, а снижение уровня эстрогена связано с уменьшением плотности костей. Поэтому в 40+ и особенно в 50+ добавки подбирают по другой логике, чем в 30 лет.",
            "Ниже — цифры NIH ODS по каждому веществу, верхние границы и количества на этикетках продуктов каталога. Статья носит общий характер: решения о симптомах менопаузы и состоянии здоровья принимают вместе с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Kalsiy va vitamin D: suyaklar uchun juftlik", ru: "Кальций и витамин D: пара для костей" },
        paragraphs: {
          uz: [
            "NIH ODS: kalsiyning tavsiya etilgan kunlik meʼyori (RDA) 19–50 yoshdagi ayollar uchun 1000 mg, 51 yoshdan keyin 1200 mg. Yuqori chegara (UL) 50 yoshgacha 2500 mg, 51 yoshdan keyin 2000 mg. Asosiy manbalar — sut mahsulotlari, kunjut, bargli sabzavotlar va kalsiy qoʻshilgan ichimliklar; bir stakan (taxminan 240 ml) sut taxminan 300 mg beradi.",
            "Vitamin D uchun RDA 19–70 yoshda 15 mkg (600 IU), 71 yoshdan 20 mkg (800 IU); yuqori chegara — 100 mkg (4000 IU). EFSA tasdiqlagan ifodaga koʻra, vitamin D kalsiyning normal oʻzlashishiga va suyaklarning normal holatini saqlashga hissa qoʻshadi. Qish oylarida va yopiq xonada koʻp boʻlganda ovqat va quyoshdan yetarli olish qiyin; D darajasini faqat qon tahlili (25-OH) koʻrsatadi.",
            "Swiss Energy Calcivit 30 yorligʻida bitta kapsulada kalsiy 200 mg (kunlik qiymatning 25%), vitamin D3 7,5 mkg, vitamin K2 25 mkg, shuningdek sink, mis va marganets bor. Koʻrinib turibdiki, kapsula kalsiy ehtiyojining faqat kichik qismini qoplaydi: asosiy qism baribir ovqatdan kelishi kerak.",
            "NIH ODS yana shuni eslatadi: bir qabulda taxminan 500 mg dan ortiq kalsiy yaxshi oʻzlashmaydi, shuning uchun katta miqdor boʻlib-boʻlib ichiladi. Levotiroksin va suyak uchun baʼzi dorilar kalsiy bilan oʻzaro taʼsir qilishi mumkin, qabul vaqtini shifokor yoki farmatsevt bilan kelishing.",
          ],
          ru: [
            "NIH ODS: рекомендуемая суточная норма (RDA) кальция для женщин 19–50 лет — 1000 мг, после 51 года — 1200 мг. Верхняя допустимая граница (UL) до 50 лет — 2500 мг, после 51 года — 2000 мг. Основные источники — молочные продукты, кунжут, листовые овощи и напитки, обогащённые кальцием; стакан (около 240 мл) молока даёт примерно 300 мг.",
            "Для витамина D RDA в 19–70 лет — 15 мкг (600 IU), с 71 года — 20 мкг (800 IU); верхняя граница — 100 мкг (4000 IU). Согласно формулировке, одобренной EFSA, витамин D способствует нормальному усвоению кальция и поддержанию нормального состояния костей. В зимние месяцы и при малом пребывании на улице набрать его из еды и солнца трудно; уровень D показывает только анализ крови (25-OH).",
            "На этикетке Swiss Energy Calcivit 30 в одной капсуле: кальций 200 мг (25% суточного значения), витамин D3 7,5 мкг, витамин K2 25 мкг, а также цинк, медь и марганец. Видно, что капсула покрывает лишь небольшую часть потребности в кальции: основная доля всё равно должна приходить из еды.",
            "NIH ODS напоминает: за один приём усваивается не более примерно 500 мг кальция, поэтому большие количества делят. Кальций может взаимодействовать с левотироксином и некоторыми препаратами для костей — время приёма согласуйте с врачом или фармацевтом.",
          ],
        },
      },
      {
        heading: { uz: "Temir: 51 yoshdan keyin ehtiyoj kamayadi", ru: "Железо: после 51 года потребность снижается" },
        paragraphs: {
          uz: [
            "Hayz koʻrayotgan ayol har oy temir yoʻqotadi, shuning uchun NIH ODS 19–50 yoshdagi ayollarga 18 mg, 51 yoshdan keyin esa 8 mg tavsiya qiladi: menopauzadan keyin ehtiyoj ikki baravardan koʻproq kamayadi. Temirning yuqori chegarasi 45 mg; ortiqchasi oshqozon-ichak shikoyatlariga olib kelishi mumkin, juda katta dozalar esa xavfli.",
            "Demak, hayz toʻxtagandan keyin tarkibida temir boʻlgan multivitaminni «har ehtimolga» ichish shart emas. Temir yetishmovchiligini faqat tahlil (ferritin, gemoglobin) aniqlaydi. 40–50 yosh orasida, perimenopauza davrida hayz koʻp yoki tartibsiz boʻlsa, avval shifokorga murojaat qilgan maʼqul.",
            "Yorliqlarni solishtiring: Dr. Frei Multivitamins + Biotin tarkibida temir yoʻq, Swiss Energy Hair, Nail & Skin tarkibida esa 5 mg (kunlik qiymatning 36%). Temir haqida batafsil — «Temir qachon ichiladi» maqolasida.",
          ],
          ru: [
            "Женщина с менструациями ежемесячно теряет железо, поэтому NIH ODS рекомендует 18 мг в 19–50 лет и 8 мг после 51 года: после менопаузы потребность снижается более чем вдвое. Верхняя граница железа — 45 мг; избыток может вызывать жалобы со стороны ЖКТ, а очень большие дозы опасны.",
            "Значит, после прекращения менструаций пить поливитамины с железом «на всякий случай» не обязательно. Дефицит железа определяют только анализы (ферритин, гемоглобин). Если в 40–50 лет, в перименопаузе, менструации стали обильными или нерегулярными, сначала лучше обратиться к врачу.",
            "Сравнивайте этикетки: в Dr. Frei Multivitamins + Biotin железа нет, а в Swiss Energy Hair, Nail & Skin его 5 мг (36% суточного значения). Подробнее о железе — в статье «Когда принимать железо».",
          ],
        },
      },
      {
        heading: { uz: "B12, B6 va magniy: yoshga qarab oʻzgaradigan raqamlar", ru: "B12, B6 и магний: цифры, которые меняются с возрастом" },
        paragraphs: {
          uz: [
            "Vitamin B12 uchun RDA kattalarda 2,4 mkg. NIH ODS: keksa odamlarning 10–30% da oshqozon kislotaligi pasayishi sababli ovqatdagi B12 yomon oʻzlashadi, shuning uchun 50 yoshdan keyin uni boyitilgan mahsulotlar yoki qoʻshimcha shaklida olish tavsiya etiladi. Metformin va oshqozon kislotasini pasaytiradigan dorilar ham oʻzlashishga taʼsir qilishi mumkin. Dr. Frei Multivitamins + Biotin yorligʻida B12 5 mkg (kunlik qiymatning 200%).",
            "Vitamin B6 uchun RDA ayollarda 19–50 yoshda 1,3 mg, 51 yoshdan keyin 1,5 mg. Yuqori chegara — 100 mg: uzoq vaqt juda katta dozada olinsa, nerv bilan bogʻliq shikoyatlar kuzatilgan. Bir nechta mahsulotni birga ichsangiz, B6 miqdorini yorliqlardan qoʻshib hisoblang.",
            "Magniy uchun RDA 31 yoshdan boshlab ayollarda 320 mg; qoʻshimcha shaklidagi magniyning yuqori chegarasi 350 mg. Magniy asosan yongʻoq, urugʻ, dukkaklilar va yorma mahsulotlaridan olinadi; qoʻshimcha tanlash haqida «Magniy qachon ichiladi» maqolasida yozilgan.",
          ],
          ru: [
            "RDA витамина B12 для взрослых — 2,4 мкг. NIH ODS: у 10–30% пожилых людей из-за снижения кислотности желудка B12 из еды усваивается плохо, поэтому после 50 лет его советуют получать из обогащённых продуктов или в виде добавки. На усвоение могут влиять также метформин и препараты, снижающие кислотность желудка. На этикетке Dr. Frei Multivitamins + Biotin B12 — 5 мкг (200% суточного значения).",
            "RDA витамина B6 у женщин в 19–50 лет — 1,3 мг, после 51 года — 1,5 мг. Верхняя граница — 100 мг: при длительном приёме очень больших доз описаны жалобы со стороны нервной системы. Если вы принимаете несколько продуктов, суммируйте B6 по этикеткам.",
            "RDA магния у женщин с 31 года — 320 мг; верхняя граница для магния из добавок — 350 мг. Магний в основном поступает из орехов, семян, бобовых и круп; о выборе добавки написано в статье «Когда принимать магний».",
          ],
        },
      },
      {
        heading: { uz: "Soch, teri va tirnoq: nimani kutish va biotin haqida", ru: "Волосы, кожа и ногти: чего ждать и о биотине" },
        paragraphs: {
          uz: [
            "EFSA tasdiqlagan ifodalarga koʻra, biotin va sink soch va terining normal holatini saqlashga hissa qoʻshadi, sink tirnoqlar uchun ham shunday; vitamin C esa kollagenning normal hosil boʻlishiga hissa qoʻshadi. Bu natija kafolati emas: soch va teri holatiga yosh, gormonlar, uyqu, ovqat va quyosh taʼsiri ham taʼsir qiladi, natija har kimda boshqacha.",
            "Swiss Energy Hair, Nail & Skin yorligʻida biotin 150 mkg, sink 10 mg, vitamin B6 3,5 mg, temir 5 mg, tibbiy achitqi ekstrakti, L-sistein va L-metionin bor. Swiss Energy Nature Collagen esa bir porsiyada 10 g gidrolizlangan kollagen peptidi; oʻlchov va qabul haqida «Kollagen qanday ichiladi» maqolasida yozilgan.",
            "Muhim eslatma: NIH ODS ogohlantiradi — biotin baʼzi laboratoriya tahlillari (masalan, qalqonsimon bez gormonlari va yurak troponini) natijasini buzishi mumkin. Qon topshirishdan oldin biotinli qoʻshimcha ichayotganingizni shifokor va laborantga ayting.",
          ],
          ru: [
            "Согласно формулировкам, одобренным EFSA, биотин и цинк способствуют поддержанию нормального состояния волос и кожи, цинк — также ногтей, а витамин C способствует нормальному образованию коллагена. Это не гарантия результата: на волосы и кожу влияют возраст, гормоны, сон, питание и солнце, у всех результат разный.",
            "На этикетке Swiss Energy Hair, Nail & Skin: биотин 150 мкг, цинк 10 мг, витамин B6 3,5 мг, железо 5 мг, экстракт медицинских дрожжей, L-цистеин и L-метионин. В Swiss Energy Nature Collagen в одной порции 10 г гидролизованных пептидов коллагена; о порции и приёме написано в статье «Коллаген: как принимать».",
            "Важное предупреждение: NIH ODS отмечает, что биотин может искажать результаты некоторых лабораторных анализов (например, гормонов щитовидной железы и сердечного тропонина). Перед сдачей крови сообщите врачу и лаборанту, что принимаете добавку с биотином.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchani qanday tanlash: 5 qadam", ru: "Как выбрать добавку: 5 шагов" },
        paragraphs: {
          uz: [
            "Birinchi qadam — ovqat kundaligi: bir haftada sut mahsuloti, yongʻoq, baliq, yashil sabzavot va don necha marta boʻlganini yozing. Ikkinchi qadam — kerak boʻlsa tahlil: vitamin D (25-OH), ferritin, B12. Faqat shundan keyin «nima yetishmayapti» degan savolga javob beriladi.",
            "Uchinchi qadam — miqdorlarni qoʻshing. Kalsiy, vitamin D, vitamin A va B6 uchun yuqori chegaralar bor; bir nechta mahsulotdagi miqdorlar yigʻilib, chegaradan oshib ketishi mumkin. Dr. Frei Multivitamins + Biotin yorligʻida vitamin A 900 mkg bor (kunlik qiymatning 112%), tayyor vitamin A uchun UL 3000 mkg; shu sababli bir necha multivitaminni birga ichmang.",
            "Toʻrtinchi qadam — dorilar. Varfarin ichsangiz, vitamin K (Calcivit tarkibida K2 bor) miqdori doimiy boʻlishi kerak, uni shifokorga ayting; qalqonsimon bez, suyak va bosim uchun dorilar kalsiy, temir va magniy bilan oʻzaro taʼsir qilishi mumkin. Beshinchi qadam — qadoqdagi koʻrsatma va BAD ogohlantirishi: qoʻshimcha dori vositasi emas va ovqatning oʻrnini bosmaydi.",
          ],
          ru: [
            "Первый шаг — дневник питания: запишите за неделю, сколько раз были молочные продукты, орехи, рыба, зелёные овощи и крупы. Второй шаг — при необходимости анализы: витамин D (25-OH), ферритин, B12. Только после этого можно отвечать на вопрос «чего не хватает».",
            "Третий шаг — сложите количества. У кальция, витамина D, витамина A и B6 есть верхние границы; при приёме нескольких продуктов количества суммируются и могут превысить границу. На этикетке Dr. Frei Multivitamins + Biotin витамин A — 900 мкг (112% суточного значения), UL для готового витамина A — 3000 мкг; поэтому не принимайте несколько поливитаминов одновременно.",
            "Четвёртый шаг — лекарства. Если вы принимаете варфарин, количество витамина K (в Calcivit есть K2) должно быть постоянным, скажите об этом врачу; препараты для щитовидной железы, костей и давления могут взаимодействовать с кальцием, железом и магнием. Пятый шаг — инструкция на упаковке и предупреждение о БАД: добавка — не лекарство и не заменяет питание.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "40 yoshdan keyin multivitamin ichish shartmi? Yoʻq, shart emas. Ratsion xilma-xil boʻlsa, koʻpchilik ehtiyojini ovqatdan oladi; multivitamin faqat aniq boʻshliq boʻlganda mantiqli. Qaror ovqat kundaligi va tahlilga tayanadi.",
            "Menopauzadan keyin kalsiy va vitamin D ni birga ichish kerakmi? Ular suyak uchun bir-birini toʻldiradi: vitamin D kalsiyning oʻzlashishiga hissa qoʻshadi. Lekin avval ovqatdan qancha olayotganingizni baholang va yuqori chegaralardan (kalsiy 2000 mg, D 100 mkg) oshmang.",
            "50 yoshdan keyin temir ichish kerakmi? Ehtiyoj 8 mg ga tushadi va koʻpchilik ayol uni ovqatdan oladi. Qoʻshimcha temirni faqat tahlil yetishmovchilikni koʻrsatgandagina va shifokor tavsiyasi bilan ichish maʼqul.",
            "Biotin ichsam, qon tahlilini topshirsam boʻladimi? Biotin baʼzi tahlillar natijasini buzishi mumkin. Tahlildan oldin qoʻshimcha ichayotganingizni ayting; qancha vaqt oldin toʻxtatish kerakligini laboratoriya yoki shifokordan soʻrang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Обязательно ли пить поливитамины после 40 лет? Нет. При разнообразном рационе большинство получает потребность из еды; поливитамины имеют смысл при конкретном пробеле. Решение опирается на дневник питания и анализы.",
            "Нужно ли после менопаузы принимать кальций и витамин D вместе? Они дополняют друг друга для костей: витамин D способствует усвоению кальция. Но сначала оцените, сколько вы получаете из еды, и не превышайте верхние границы (кальций 2000 мг, D 100 мкг).",
            "Нужно ли пить железо после 50 лет? Потребность снижается до 8 мг, и большинство женщин получает его из еды. Дополнительное железо разумно принимать только если анализы показали дефицит и по рекомендации врача.",
            "Можно ли сдавать анализы крови, если я принимаю биотин? Биотин может искажать результаты некоторых анализов. Скажите о добавке перед сдачей; за сколько дней её прекратить, уточните в лаборатории или у врача.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-calcivit-30", "dr-frei-multivitamins-biotin-20", "swiss-energy-hair-nail-skin-30"],
    relatedArticleSlugs: [
      "kalsiy-qachon-va-qanday-ichiladi",
      "temir-qachon-ichiladi-nojoya-tasirlar-va-ehtiyot-choralari",
      "60-yoshdan-keyin-qaysi-vitaminlar-kerak",
    ],
  },
];
