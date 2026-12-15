import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-16. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (calcium, vitamin D, iron,
  magnesium, zinc, vitamin A, vitamin C, vitamin E, vitamin B12, "Dietary Supplements for Exercise
  and Athletic Performance"); figures are rounded RDA/UL values. Label amounts are the ones in
  shopflow/mock.ts (nutrients table). Audience queue: docs/KEYWORDS-2026-11-19.md → «Blog navbati —
  auditoriya» (sport, maktab/oʻsmir, erkaklar 40+). The earlier "qachon ichiladi" queue
  (foliy, temir, vitamin A) was finished or skipped on 2026-12-15.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʼshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026j: RawArticle[] = [
  {
    slug: "sportchilar-uchun-vitaminlar-va-minerallar-nimani-tanlash",
    date: "2026-12-16",
    imageSeed: "bank-sport-running",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Sportchilar uchun vitaminlar va minerallar",
      ru: "Витамины и минералы для спортсменов",
    },
    excerpt: {
      uz: "Mashgʻulot qilganlarga vitamin kerakmi? NIH ODS: muvozanatli ovqatlanadigan kishilarga odatda qoʻshimcha shart emas; qoʻshimcha faqat ratsiondagi boʻshliqni toʻldiradi. Magniy, vitamin C, temir va D, yorliq va sertifikat boʻyicha maʼlumot.",
      ru: "Нужны ли витамины тем, кто тренируется? NIH ODS: при сбалансированном питании добавки обычно не обязательны; они лишь закрывают пробелы рациона. Магний, витамин C, железо и D, этикетка и сертификаты.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: sportchiga vitamin kerakmi", ru: "Коротко: нужны ли спортсмену витамины" },
        paragraphs: {
          uz: [
            "Sport bilan shugʻullanadigan koʻpchilik kishiga vitamin va mineral qoʻshimchasi shart emas. NIH Dietary Supplements ofisi (NIH ODS) sport va jismoniy faollik boʻyicha maʼlumotnomasida shunday yozadi: muvozanatli ovqatlanadigan odamlar odatda vitamin va minerallarni mashgʻulot uchun yetarli miqdorda ovqatdan oladi. Qoʻshimcha ratsiondagi aniq boʻshliqni toʻldirishi mumkin, lekin ovqat, suv va uyquning oʻrnini bosmaydi.",
            "Demak, savol «qaysi vitaminni ichsam kuchliroq boʻlaman» emas, balki «ratsionimda nima yetishmayapti va buni qanday bilaman». Bu savolga javobni ovqat kundaligi va kerak boʻlsa qon tahlili beradi, reklama emas.",
            "Quyida kimda ehtiyoj koʻproq boʻlishi mumkin, magniy va vitamin C qanday ichiladi, qoʻshimchani sertifikat boʻyicha qanday tanlash va bir nechta mahsulotni birga ichganda miqdor qanday yigʻilishi haqida. Raqamlar NIH ODS maʼlumotnomalaridan, yorliqdagi miqdorlar katalogdagi mahsulot sahifalaridan olingan.",
          ],
          ru: [
            "Большинству людей, которые занимаются спортом, витаминные и минеральные добавки не обязательны. Справочник Управления пищевых добавок NIH (NIH ODS) по физической активности указывает: при сбалансированном питании человек обычно получает из еды достаточно витаминов и минералов для тренировок. Добавка может закрыть конкретный пробел в рационе, но не заменяет еду, воду и сон.",
            "Поэтому вопрос не «какой витамин выпить, чтобы стать сильнее», а «чего не хватает в моём рационе и как это узнать». Ответ дают дневник питания и, при необходимости, анализы крови, а не реклама.",
            "Ниже — у кого потребность может быть выше, как принимать магний и витамин C, как выбирать добавку по сертификату и как складываются количества, если пить несколько продуктов. Цифры взяты из справочников NIH ODS, количества на этикетках — со страниц продуктов каталога.",
          ],
        },
      },
      {
        heading: { uz: "Kimda ehtiyoj koʻproq boʻlishi mumkin", ru: "У кого потребность может быть выше" },
        paragraphs: {
          uz: [
            "NIH ODS sportchilar orasida eng koʻp tilga olinadigan kamchiliklar temir, vitamin D va kalsiy. Temirni ayniqsa hayz koʻradigan ayollar va chidamlilik sportida shugʻullanuvchilar kuzatishi kerak; kalsiy va D esa suyak uchun muhim, ayniqsa quyosh kam boʻlgan qish oylarida va yopiq zalda mashq qilganda.",
            "Oʻsimlik ovqati asosidagi ratsionda vitamin B12 va temir manbalari kam boʻlishi mumkin. NIH ODS vegetarianlar uchun temir ehtiyoji taxminan 1,8 baravar yuqori deb hisoblanishini yozadi, B12 esa asosan hayvon mahsulotlarida boʻladi. Qoʻshimcha ichish haqida qaror ratsionni koʻrib chiqqandan soʻng olinadi.",
            "Muhim: temir yetishmovchiligi yoki vitamin D darajasi faqat tahlil bilan aniqlanadi. Temirni «har ehtimolga qarshi» ichish ortiqcha yuklanishga olib kelishi mumkin. Kattalar uchun temirning yuqori chegarasi (UL) 45 mg, vitamin D uchun 100 mkg (4000 IU), kalsiy uchun 19–50 yoshda 2500 mg.",
          ],
          ru: [
            "По данным NIH ODS, у спортсменов чаще всего обсуждаются дефициты железа, витамина D и кальция. За железом особенно стоит следить женщинам с менструациями и тем, кто занимается на выносливость; кальций и D важны для костей, особенно зимой, когда мало солнца, и при тренировках в зале.",
            "В рационе на растительной основе источников витамина B12 и железа может быть мало. NIH ODS пишет, что потребность в железе у вегетарианцев считается примерно в 1,8 раза выше, а B12 содержится в основном в продуктах животного происхождения. Решение о добавке принимают после разбора рациона.",
            "Важно: дефицит железа или уровень витамина D определяют только анализы. Приём железа «на всякий случай» может привести к избытку. Верхняя допустимая граница (UL) для взрослых: железо — 45 мг, витамин D — 100 мкг (4000 IU), кальций в 19–50 лет — 2500 мг.",
          ],
        },
      },
      {
        heading: { uz: "Magniy: meʼyor, chegara va qachon ichiladi", ru: "Магний: норма, граница и когда принимать" },
        paragraphs: {
          uz: [
            "Magniy mushaklar va asab tizimining normal ishlashida ishtirok etadi. NIH ODS boʻyicha kattalar uchun kunlik meʼyor (RDA): erkaklar uchun 31 yoshdan 420 mg, ayollar uchun 320 mg (19–30 yoshda 400 va 310 mg). Qoʻshimchalardagi magniy uchun yuqori chegara 350 mg; ovqatdagi magniy bu chegaraga kirmaydi.",
            "Ratsion magniyni koʻpincha koʻp beradi: qovoq urugʻi, bodom, loviya, yasmiq, toʻliq donli non, ismaloq. Terlash bilan magniy ham ozgina yoʻqoladi, lekin bu avtomatik ravishda qoʻshimcha kerakligini bildirmaydi.",
            "Katalogdagi Dr. Frei Antistress shipuchi tabletkasida yorliq boʻyicha magniy 150 mg (kunlik qiymatning 40%), vitamin B6 1 mg, vitamin C 250 mg, kaliy 234 mg va taurin 25 mg bor. Yoʻriqnomada 1 tabletkani 200 ml suvda eritib, kechqurun ovqatdan keyin ichish koʻrsatilgan. 150 mg qoʻshimcha chegaradan past, lekin boshqa magniyli mahsulot qoʻshsangiz, yigʻindini hisoblang. Ich ketishi kuzatilsa, miqdorni kamaytiring yoki shifokorga murojaat qiling.",
          ],
          ru: [
            "Магний участвует в нормальной работе мышц и нервной системы. По NIH ODS суточная норма (RDA) для взрослых: мужчины от 31 года — 420 мг, женщины — 320 мг (в 19–30 лет 400 и 310 мг). Верхняя граница для магния из добавок — 350 мг; магний из еды в эту границу не входит.",
            "Рацион часто даёт много магния: тыквенные семечки, миндаль, фасоль, чечевица, цельнозерновой хлеб, шпинат. С потом магний немного теряется, но это само по себе не значит, что нужна добавка.",
            "В шипучей таблетке Dr. Frei Антистресс из каталога по этикетке магний 150 мг (40% суточной нормы), витамин B6 1 мг, витамин C 250 мг, калий 234 мг и таурин 25 мг. В инструкции: 1 таблетку растворить в 200 мл воды и пить вечером после еды. 150 мг ниже границы для добавок, но если вы добавляете другой продукт с магнием, посчитайте сумму. При послаблении стула уменьшите количество или обратитесь к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Vitamin C va antioksidantlar: koʻp ichish shart emas", ru: "Витамин C и антиоксиданты: больше — не значит лучше" },
        paragraphs: {
          uz: [
            "Vitamin C immun tizimning normal ishlashiga hissa qoʻshadi. NIH ODS boʻyicha kattalar uchun meʼyor erkaklarda 90 mg, ayollarda 75 mg, yuqori chegara 2000 mg. Apelsin, limon, bolgar qalampiri, kiwi va karam bir kunlik meʼyorni oson beradi.",
            "Mashq bilan bogʻliq tadqiqotlarda vitamin C va E ni juda katta miqdorda ichishning mashqqa moslashishga taʼsiri haqida natijalar bir xil emas. Shuning uchun «qancha koʻp boʻlsa shuncha yaxshi» degan fikr asossiz. Amaliy yoʻl: ovqatdan olingan miqdorni asos qilib, qoʻshimchani yorliqdagi dozadan oshirmaslik.",
            "Swiss Energy Vitamin C shipuchi tabletkasida 550 mg vitamin C bor (kunlik qiymatning 688%); yoʻriqnomada kuniga 1 marta, ovqat paytida yoki darhol keyin ichish koʻrsatilgan. Bir kunda bir nechta mahsulot ichsangiz, yigʻindini hisoblang: Antistress (250 mg), Dr. Frei Multivitamins + Biotin (75 mg) va Vitamin C 550 mg birga ichilsa 875 mg boʻladi. Bu 2000 mg chegaradan past, lekin ehtiyojdan ancha koʻp; koʻpincha bitta mahsulot yetarli.",
          ],
          ru: [
            "Витамин C вносит вклад в нормальную работу иммунной системы. По NIH ODS норма для взрослых: мужчины — 90 мг, женщины — 75 мг, верхняя граница — 2000 мг. Апельсин, лимон, болгарский перец, киви и капуста легко покрывают суточную норму.",
            "В исследованиях, связанных с тренировками, результаты о влиянии очень больших количеств витаминов C и E на адаптацию к нагрузке неоднозначны. Поэтому мнение «чем больше, тем лучше» ничем не подкреплено. Практичный подход: опираться на количество из еды и не превышать дозу на этикетке.",
            "В шипучей таблетке Swiss Energy Витамин C — 550 мг витамина C (688% суточной нормы); по инструкции принимать 1 раз в день во время еды или сразу после. Если вы пьёте несколько продуктов, считайте сумму: Антистресс (250 мг), Dr. Frei Multivitamins + Biotin (75 мг) и Витамин C 550 мг вместе дадут 875 мг. Это ниже границы 2000 мг, но заметно выше потребности; чаще достаточно одного продукта.",
          ],
        },
      },
      {
        heading: { uz: "Suv, tuz va ovqat: qoʻshimchadan oldin", ru: "Вода, соль и еда: прежде чем добавки" },
        paragraphs: {
          uz: [
            "Terlaganda tanadan suv bilan birga natriy va oz miqdorda kaliy, magniy ham yoʻqoladi. Uzoq va issiq sharoitdagi mashgʻulotda suv va elektrolitlarni toʻldirish muhim; qisqa mashgʻulotda esa odatda oddiy suv va keyingi ovqat yetadi. Kaliy asosan banan, kartoshka, loviya, sut mahsulotlaridan olinadi.",
            "Mashgʻulotdan keyingi ovqatda oqsil va uglevod boʻlishi, kun davomida yetarli uyqu — vitamindan koʻra kattaroq omillar. Agar ovqatlanish juda cheklangan boʻlsa (parhez, vazn toifasi uchun kamaytirish), bu holat ratsionni mutaxassis bilan koʻrib chiqish uchun sabab, oʻzboshimchalik bilan vitamin qoʻshish uchun emas.",
          ],
          ru: [
            "При потоотделении вместе с водой теряются натрий и небольшие количества калия и магния. При длительных тренировках в жару важно восполнять воду и электролиты; после короткой тренировки обычно достаточно воды и следующего приёма пищи. Калий в основном дают бананы, картофель, фасоль и молочные продукты.",
            "Белок и углеводы после тренировки и достаточный сон — более весомые факторы, чем витамины. Если питание сильно ограничено (диета, сгонка веса), это повод разобрать рацион со специалистом, а не добавлять витамины самостоятельно.",
          ],
        },
      },
      {
        heading: { uz: "Yorliq, sertifikat va bir nechta mahsulot", ru: "Этикетка, сертификат и несколько продуктов сразу" },
        paragraphs: {
          uz: [
            "NIH ODS sportchilar uchun alohida ogohlantiradi: baʼzi qoʻshimchalarda yorliqda koʻrsatilmagan yoki taqiqlangan moddalar boʻlishi mumkin. Musobaqada qatnashadigan sportchi uchun mustaqil laboratoriya sertifikati (masalan, sport uchun uchinchi tomon sinovi) va federatsiyaning antidoping qoidalari muhim. Shubha boʻlsa, sport shifokoriga koʻrsating.",
            "Yorliqda uch narsani tekshiring: har bir komponentning miqdori (mg yoki mkg), kunlik qiymat foizi va yoshga cheklov. Dr. Frei Multivitamins + Biotin 14 yoshdan, shipuchi tabletkada vitamin A 900 mkg, C 75 mg, D3 5 mkg, E 8,74 mg va B12 5 mkg bor. Bu kompleks va alohida vitamin C yoki magniy bir kunda birga ichilsa, moddalar qoʻshilib ketadi; qaysi biri kerakligini oldindan hal qiling.",
            "Qoʻshimcha oʻzgartirgandan keyin oʻzingizni qanday his qilishingizni mashgʻulot kundaligiga yozib boring. Natija boʻlmasa yoki noqulaylik paydo boʻlsa, davom ettirishdan avval mutaxassisga murojaat qiling.",
          ],
          ru: [
            "NIH ODS отдельно предупреждает спортсменов: в некоторых добавках могут быть вещества, не указанные на этикетке, или запрещённые. Для тех, кто участвует в соревнованиях, важны независимый лабораторный сертификат (например, проверка третьей стороной для спорта) и антидопинговые правила федерации. При сомнении покажите состав спортивному врачу.",
            "На этикетке проверьте три вещи: количество каждого компонента (мг или мкг), процент суточной нормы и возрастное ограничение. В Dr. Frei Multivitamins + Biotin (с 14 лет) в шипучей таблетке витамин A 900 мкг, C 75 мг, D3 5 мкг, E 8,74 мг и B12 5 мкг. Если пить этот комплекс вместе с отдельным витамином C или магнием, вещества суммируются; заранее решите, что именно вам нужно.",
            "После смены добавки записывайте в дневник тренировок, как вы себя чувствуете. Если эффекта нет или появился дискомфорт, прежде чем продолжать, обратитесь к специалисту.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Mashgʻulotdan oldin yoki keyin vitamin ichish kerakmi? NIH ODS aniq soat bermaydi. Yoʻriqnomaga amal qiling: magniyli Antistress kechqurun ovqatdan keyin, vitamin C ovqat paytida yoki keyin.",
            "Sportchiga multivitamin shartmi? Muvozanatli ovqatlanishda odatda shart emas; ratsion bir xil boʻlsa yoki cheklangan boʻlsa, u qoʻshimcha boʻlishi mumkin. 14 yoshdan kichiklarga Multi + Biotin mos emas.",
            "Magniy oyoq kramplariga yordam beradimi? Bu borada aniq vaʼda bera olmaymiz; kramplar tez-tez boʻlsa, sababini shifokor aniqlaydi.",
            "Temirni oʻzim ichsam boʻladimi? Faqat tahlil va shifokor tavsiyasi bilan: yuqori chegara 45 mg, ortiqcha temir zararli.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Нужно ли пить витамины до или после тренировки? NIH ODS не называет точного часа. Следуйте инструкции: Антистресс с магнием — вечером после еды, витамин C — во время еды или после.",
            "Обязателен ли спортсмену мультивитамин? При сбалансированном питании обычно нет; при однообразном или ограниченном рационе он может быть дополнением. Multi + Biotin не подходит младше 14 лет.",
            "Помогает ли магний при судорогах в ногах? Твёрдых обещаний мы дать не можем; если судороги частые, причину определяет врач.",
            "Можно ли принимать железо самому? Только по анализам и рекомендации врача: верхняя граница 45 мг, избыток железа вреден.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-antistress-magniy-20", "swiss-energy-vitamin-c-20", "dr-frei-multivitamins-biotin-20"],
    relatedArticleSlugs: ["magniy-qachon-ichiladi-ertalab-yoki-kechqurun", "vitamin-c-qancha-kerak", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
  {
    slug: "maktab-oquvchilari-va-osmirlar-uchun-vitaminlar",
    date: "2026-12-16",
    imageSeed: "bank3-student",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Oʻsmirlar va maktab oʻquvchilari uchun vitaminlar",
      ru: "Витамины для подростков и школьников",
    },
    excerpt: {
      uz: "Oʻsmirlik davrida kalsiy meʼyori eng yuqori: 9–18 yoshda 1300 mg (NIH ODS). Qizlarda temir, D vitamini, yosh chegarasi va ota-ona tekshirishi kerak boʻlgan yorliq: 7+ va 14+ mahsulotlar farqi.",
      ru: "В подростковом возрасте норма кальция самая высокая: 1300 мг в 9–18 лет (NIH ODS). Железо у девочек, витамин D, возрастные ограничения и что проверить на этикетке: чем отличаются продукты 7+ и 14+.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: oʻsmirga vitamin kerakmi", ru: "Коротко: нужны ли подростку витамины" },
        paragraphs: {
          uz: [
            "Koʻpchilik sogʻlom oʻsmir va maktab oʻquvchisi uchun asosiy manba — ovqat: sut mahsulotlari, goʻsht, baliq, tuxum, sabzavot, meva va yormalar. Multivitamin ratsiondagi boʻshliqni toʻldirishi mumkin, lekin uyqu, ovqat va harakatning oʻrnini bosmaydi. Vitaminni bolaning yoshiga mos shaklda va yorliqdagi dozada tanlash muhim.",
            "Oʻsmirlik davrining oʻzi alohida eʼtibor talab qiladi: bu vaqtda boʻy tez oʻsadi va suyak massasining katta qismi toʻplanadi, shuning uchun kalsiy, vitamin D va qizlarda temir ehtiyoji yuqori. NIH ODS boʻyicha 9–18 yoshda kalsiy meʼyori kattalardan ham koʻp.",
            "Maqolada yosh guruhlari boʻyicha meʼyorlar, qaysi mahsulot qaysi yoshga mos kelishi va yorliqda ota-ona nimani tekshirishi kerakligi yoritilgan. Boshlangʻich maktab yoshi uchun umumiy maʼlumot alohida maqolada: «Bolalar uchun vitaminlar: yoshga qarab tanlash».",
          ],
          ru: [
            "Для большинства здоровых подростков и школьников основной источник — еда: молочные продукты, мясо, рыба, яйца, овощи, фрукты и крупы. Мультивитамин может закрыть пробелы рациона, но не заменяет сон, питание и движение. Важно выбрать форму по возрасту и дозу, указанную на этикетке.",
            "Подростковый возраст требует отдельного внимания: в это время быстро растёт рост и накапливается большая часть костной массы, поэтому выше потребность в кальции, витамине D и, у девочек, в железе. По NIH ODS норма кальция в 9–18 лет выше, чем у взрослых.",
            "В статье — нормы по возрастным группам, какой продукт подходит какому возрасту и что родителям проверить на этикетке. Общая информация для младшего школьного возраста — в отдельной статье: «Витамины для детей: как выбирать по возрасту».",
          ],
        },
      },
      {
        heading: { uz: "Kalsiy va D: suyak toʻplanadigan yillar", ru: "Кальций и D: годы, когда накапливается кость" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha kalsiy uchun kunlik meʼyor (RDA) 9–18 yoshda 1300 mg, 4–8 yoshda 1000 mg. Yuqori chegara (UL) 9–18 yoshda 3000 mg. Bu ovqat va qoʻshimcha yigʻindisi: bir stakan sut yoki qatiq taxminan 300 mg beradi, shuning uchun kuniga 2–3 porsiya sut mahsuloti koʻp hollarda meʼyorning katta qismini yopadi.",
            "Vitamin D uchun 1 yoshdan 70 yoshgacha meʼyor 15 mkg (600 IU), yuqori chegara 9 yoshdan boshlab 100 mkg (4000 IU). Qishda quyosh kam boʻladi va maktab oʻquvchisining kuni asosan yopiq joyda oʻtadi; yogʻli baliq, tuxum sarigʻi va boyitilgan mahsulotlar manba boʻladi.",
            "Dr. Frei Kids shipuchi tabletkasida (7 yoshdan) yorliq boʻyicha kalsiy 200 mg (kunlik qiymatning 25%) va vitamin D3 2,3 mkg (46%), vitamin C 60 mg, A 270 mkg bor. Bu bola uchun «toʻliq» kalsiy emas, balki qoʻshimcha; qolgan qismi ovqatdan kelishi kerak.",
          ],
          ru: [
            "По NIH ODS суточная норма кальция (RDA) в 9–18 лет — 1300 мг, в 4–8 лет — 1000 мг. Верхняя граница (UL) в 9–18 лет — 3000 мг. Это сумма еды и добавок: стакан молока или кефира даёт около 300 мг, поэтому 2–3 порции молочных продуктов в день часто покрывают большую часть нормы.",
            "Для витамина D норма от 1 года до 70 лет — 15 мкг (600 IU), верхняя граница с 9 лет — 100 мкг (4000 IU). Зимой мало солнца, а день школьника проходит в основном в помещении; источниками служат жирная рыба, яичный желток и обогащённые продукты.",
            "В шипучей таблетке Dr. Frei Kids (с 7 лет) по этикетке кальций 200 мг (25% суточной нормы) и витамин D3 2,3 мкг (46%), витамин C 60 мг, A 270 мкг. Это не «полная» норма кальция для ребёнка, а добавка; остальное должно приходить из еды.",
          ],
        },
      },
      {
        heading: { uz: "Temir: qizlar va oʻgʻil bolalar uchun farq", ru: "Железо: разница между девочками и мальчиками" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha temir meʼyori 9–13 yoshda 8 mg, 14–18 yoshda oʻgʻil bolalar uchun 11 mg, qizlar uchun 15 mg. Qizlarda farq hayz boshlanishi bilan bogʻliq: qon yoʻqotish bilan temir ham chiqib ketadi. Temir manbalari: goʻsht, jigar, loviya, yasmiq; vitamin C oʻsimlik temirining soʻrilishiga yordam beradi.",
            "Oʻsmirda toliqish, rangi oqarishi yoki diqqatning pasayishi temir tanqisligidan boʻlishi mumkin, lekin boshqa sabablar ham bor. Temir yetishmovchiligi tashxisi faqat tahlil asosida qoʻyiladi, shuning uchun temirni oʻzboshimchalik bilan ichmang. Yuqori chegara 14–18 yoshda 45 mg, bolalarda ortiqcha temir xavfli, ayniqsa tasodifan koʻp ichib yuborilsa.",
            "Dr. Frei Gold (14 yoshdan) tarkibida yorliq boʻyicha temir 10 mg (kunlik qiymatning 71%), Dr. Frei Multivitamins + Biotin tarkibida esa temir koʻrsatilmagan. Temir kerakligini shifokor tahlil bilan hal qiladi.",
          ],
          ru: [
            "По NIH ODS норма железа в 9–13 лет — 8 мг, в 14–18 лет у мальчиков — 11 мг, у девочек — 15 мг. Разница у девочек связана с началом менструаций: с кровопотерей уходит и железо. Источники железа: мясо, печень, фасоль, чечевица; витамин C помогает усвоению растительного железа.",
            "Усталость, бледность или снижение внимания у подростка могут быть связаны с нехваткой железа, но есть и другие причины. Дефицит железа диагностируют только по анализам, поэтому не давайте железо самостоятельно. Верхняя граница в 14–18 лет — 45 мг; избыток железа опасен для детей, особенно при случайном приёме большого количества.",
            "В Dr. Frei Gold (с 14 лет) по этикетке железо 10 мг (71% суточной нормы), а в Dr. Frei Multivitamins + Biotin железо не указано. Нужно ли железо, решает врач по анализам.",
          ],
        },
      },
      {
        heading: { uz: "Qaysi mahsulot qaysi yoshga mos", ru: "Какой продукт для какого возраста" },
        paragraphs: {
          uz: [
            "Katalogda yosh cheklovi yorliqda koʻrsatilgan: Dr. Frei Kids — 7 yoshdan, Dr. Frei Multivitamins + Biotin va Dr. Frei Gold — 14 yoshdan. 7–13 yosh oraligʻida katta yoshdagilar uchun kompleksni «yarmini» berish yoʻriqnomada yoʻq; qadoqdagi yosh va dozaga amal qiling.",
            "Dr. Frei Multivitamins + Biotin shipuchi tabletkasida (14+) vitamin A 900 mkg, C 75 mg, D3 5 mkg, E 8,74 mg, B12 5 mkg, foliy kislotasi 200 mkg va biotin 50 mkg bor. NIH ODS boʻyicha vitamin A uchun yuqori chegara 14–18 yoshda 2800 mkg RAE, shuning uchun bu kompleksni boshqa vitamin A li mahsulot bilan birga ichmang.",
            "Magniy meʼyori 14–18 yoshda oʻgʻil bolalar uchun 410 mg, qizlar uchun 360 mg; sink uchun 11 va 9 mg, yuqori chegara 34 mg. Bu raqamlarga ovqat asosiy hissa qoʻshadi; bir kunda bitta kompleks koʻpincha yetarli, bir nechta mahsulot qoʻshish ortiqcha yuklanish xavfini oshiradi.",
          ],
          ru: [
            "В каталоге возрастное ограничение указано на этикетке: Dr. Frei Kids — с 7 лет, Dr. Frei Multivitamins + Biotin и Dr. Frei Gold — с 14 лет. Для 7–13 лет давать «половину» комплекса для взрослых инструкция не предусматривает; следуйте возрасту и дозе на упаковке.",
            "В шипучей таблетке Dr. Frei Multivitamins + Biotin (14+) витамин A 900 мкг, C 75 мг, D3 5 мкг, E 8,74 мг, B12 5 мкг, фолиевая кислота 200 мкг и биотин 50 мкг. По NIH ODS верхняя граница витамина A в 14–18 лет — 2800 мкг RAE, поэтому не принимайте этот комплекс вместе с другим продуктом с витамином A.",
            "Норма магния в 14–18 лет: у мальчиков 410 мг, у девочек 360 мг; цинка — 11 и 9 мг, верхняя граница 34 мг. Основной вклад в эти цифры вносит еда; одного комплекса в день часто достаточно, добавление нескольких продуктов повышает риск превышения.",
          ],
        },
      },
      {
        heading: { uz: "Maktab yuklamasi, uyqu va «diqqat uchun vitamin»", ru: "Школьная нагрузка, сон и «витамины для внимания»" },
        paragraphs: {
          uz: [
            "B guruhi vitaminlari energiya almashinuvi va asab tizimining normal ishlashida ishtirok etadi, lekin «xotirani oshiradi» yoki «baholarni yaxshilaydi» deb vaʼda berib boʻlmaydi. Maktab davridagi toliqishning koʻp sababi — kech yotish, ekran, nonushtasiz ketish; bular vitamin bilan hal boʻlmaydi.",
            "Amaliy qadamlar: 8–10 soatlik uyqu, nonushta, kuniga yetarli suv, ekranni yotishdan oldin cheklash, yuqori shakarli ichimliklarni kamaytirish. Imtihon davri haqida alohida maqolada: «Imtihon davrida talaba ovqatlanishi va uyqusi».",
            "Energetik ichimliklar va kofeinli qoʻshimchalar bolalar va oʻsmirlar uchun tavsiya etilmaydi: kofein chegarasi haqida «Kuniga qancha qahva ichsa boʻladi» maqolasiga qarang. Ota-ona uchun oddiy qoida: vitaminni ovqat bilan birga, kattalar nazoratida va bolalar qoʻli yetmaydigan joyda saqlang; shirin taʼmli shipuchi tabletka konfet emas, ortiqcha ichib yuborish xavfli. Bola bir necha oy davomida holsizlik, ishtahaning keskin pasayishi yoki vazn yoʻqotishdan shikoyat qilsa, bu vitamin masalasi emas, pediatrga murojaat sababi.",
          ],
          ru: [
            "Витамины группы B участвуют в энергетическом обмене и нормальной работе нервной системы, но обещать «улучшение памяти» или «рост оценок» нельзя. Причины школьной усталости чаще в позднем отходе ко сну, экранах, отсутствии завтрака; витаминами это не решается.",
            "Практичные шаги: 8–10 часов сна, завтрак, достаточно воды, ограничение экрана перед сном, меньше сладких напитков. Про период экзаменов — отдельная статья: «Питание и сон студента в период экзаменов».",
            "Энергетические напитки и кофеиносодержащие добавки детям и подросткам не рекомендуются: о границах кофеина см. статью «Сколько кофе можно пить в день». Простое правило для родителей: давайте витамины во время еды, под контролем взрослых и храните там, куда ребёнок не дотянется; вкусная шипучая таблетка — не конфета, избыток опасен. Если несколько месяцев подряд ребёнок жалуется на слабость, резко снизился аппетит или падает вес, это не вопрос витаминов, а повод обратиться к педиатру.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Oʻsmirga multivitamin har kuni berish kerakmi? Shart emas. Ratsion xilma-xil boʻlsa, koʻpincha kerak emas; qoʻshimcha ichilsa, yoshiga mos va yorliqdagi dozada.",
            "12 yoshli bolaga Gold yoki Multi + Biotin berish mumkinmi? Yorliqda 14 yoshdan koʻrsatilgan. 7 yoshdan Dr. Frei Kids mos.",
            "Shipuchi tabletkani qanday ichiladi? 1 tabletkani 200 ml suvda eritib, yoʻriqnomadagi vaqtda; Kids uchun 200 ml suvga 1 tabletka.",
            "Qizimda hayz boshlandi, temir ichishim kerakmi? Avval shifokor tahlil buyuradi; oʻzboshimchalik bilan ichmang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Нужно ли давать подростку мультивитамин каждый день? Не обязательно. При разнообразном рационе часто не нужно; если даёте, то в соответствии с возрастом и дозой на этикетке.",
            "Можно ли дать 12-летнему Gold или Multi + Biotin? На этикетке указано с 14 лет. С 7 лет подходит Dr. Frei Kids.",
            "Как принимать шипучую таблетку? Растворить 1 таблетку в 200 мл воды в то время, которое указано в инструкции; для Kids — 1 таблетка на 200 мл воды.",
            "У дочери начались месячные, нужно ли железо? Сначала врач назначает анализы; самостоятельно не давайте.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-kids-multivitamins-20", "dr-frei-multivitamins-biotin-20", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["bolalar-uchun-vitaminlar-yoshga-qarab", "imtihon-davrida-talaba-ovqatlanishi-va-uyqusi", "kuniga-qancha-qahva-ichsa-boladi"],
  },
  {
    slug: "erkaklar-uchun-vitaminlar-40-yoshdan-keyin",
    date: "2026-12-16",
    imageSeed: "bank4-blood-tests",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Erkaklar uchun vitaminlar 40 yoshdan keyin",
      ru: "Витамины для мужчин после 40 лет",
    },
    excerpt: {
      uz: "40 yoshda vitamin meʼyorlari keskin oʻzgarmaydi (NIH ODS): 51 yoshdan B12, 71 yoshdan D va kalsiy. Erkaklarga temir va E vitamini bilan ehtiyot boʻlish, tahlil va yorliq boʻyicha tanlash.",
      ru: "В 40 лет нормы витаминов резко не меняются (NIH ODS): B12 — с 51 года, D и кальций — с 71. Осторожность с железом и витамином E у мужчин, анализы и выбор по этикетке.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: 40 yoshda nima oʻzgaradi", ru: "Коротко: что меняется после 40" },
        paragraphs: {
          uz: [
            "40 yoshdan keyin erkak uchun vitamin va mineral meʼyorlari keskin oʻzgarmaydi. NIH Dietary Supplements ofisi (NIH ODS) boʻyicha koʻpchilik moddaning kunlik meʼyori (RDA) 31–50 va 51–70 yosh guruhlarida bir xil; oʻzgarishlar asosan 51 yoshdan (B12 manbai) va 71 yoshdan (vitamin D va kalsiy) boshlanadi. Shuning uchun «40 dan keyin hamma uchun maxsus kompleks kerak» degan gapni maʼlumotnoma tasdiqlamaydi.",
            "Haqiqiy farq boshqa joyda: yosh bilan ovqatlanish odati, harakat, dorilar va surunkali holatlar koʻpayadi, bu esa baʼzi moddalarning soʻrilishi yoki ehtiyojiga taʼsir qilishi mumkin. Shuning uchun asosiy qadam — ratsionni va kerak boʻlsa tahlillarni koʻrib chiqish, keyin qoʻshimcha haqida qaror.",
            "Quyida erkaklar uchun muhim boʻlgan B12, vitamin D, magniy, sink hamda temir va E vitamini boʻyicha ehtiyot choralari. Raqamlar NIH ODS maʼlumotnomalaridan, yorliqdagi miqdorlar — katalogdagi mahsulot sahifalaridan.",
          ],
          ru: [
            "После 40 лет нормы витаминов и минералов для мужчины резко не меняются. По данным Управления пищевых добавок NIH (NIH ODS), суточная норма (RDA) большинства веществ одинакова для групп 31–50 и 51–70 лет; изменения в основном начинаются с 51 года (источник B12) и с 71 года (витамин D и кальций). Поэтому утверждение «после 40 всем нужен особый комплекс» справочник не подтверждает.",
            "Реальная разница в другом: с возрастом больше привычек питания, малоподвижности, лекарств и хронических состояний, что может влиять на усвоение или потребность в некоторых веществах. Поэтому основной шаг — разобрать рацион и при необходимости анализы, а затем решать вопрос о добавке.",
            "Ниже — B12, витамин D, магний, цинк, а также меры предосторожности с железом и витамином E, важные для мужчин. Цифры из справочников NIH ODS, количества на этикетках — со страниц продуктов каталога.",
          ],
        },
      },
      {
        heading: { uz: "Vitamin B12: 50 yoshdan keyin soʻrilish", ru: "Витамин B12: усвоение после 50" },
        paragraphs: {
          uz: [
            "Vitamin B12 uchun kattalar meʼyori 2,4 mkg. NIH ODS 50 yoshdan oshganlarga B12 ni boyitilgan mahsulotlardan yoki qoʻshimchadan olishni maslahat beradi, chunki yoshga qarab oshqozon kislotaligi pasayishi ovqatdagi B12 soʻrilishini qiyinlashtirishi mumkin; qoʻshimchadagi kristall B12 esa bunga bogʻliq emas.",
            "Manbalar: goʻsht, jigar, baliq, tuxum, sut mahsulotlari. Vegetarianlar va oshqozon kislotasini pasaytiruvchi dorilarni (masalan, uzoq muddat ichiladigan oshqozon dorilari) ichuvchilar B12 holatini tahlil bilan tekshirgani maʼqul.",
            "Dr. Frei Multivitamins + Biotin shipuchi tabletkasida yorliq boʻyicha B12 5 mkg (kunlik qiymatning 200%), Dr. Frei Gold da 1 mkg (40%). Swiss Energy NeuroForce — B guruhi kompleksi, aniq miqdor mahsulot sahifasida va qadoqda. B12 yetishmasligini faqat tahlil koʻrsatadi.",
          ],
          ru: [
            "Норма витамина B12 для взрослых — 2,4 мкг. NIH ODS советует людям старше 50 лет получать B12 из обогащённых продуктов или добавок, так как с возрастом снижение кислотности желудка может затруднять усвоение B12 из пищи; кристаллический B12 из добавок от этого не зависит.",
            "Источники: мясо, печень, рыба, яйца, молочные продукты. Вегетарианцам и тем, кто принимает лекарства, снижающие кислотность желудка (например, длительный приём некоторых желудочных препаратов), лучше проверить уровень B12 по анализу.",
            "В шипучей таблетке Dr. Frei Multivitamins + Biotin по этикетке B12 5 мкг (200% суточной нормы), в Dr. Frei Gold — 1 мкг (40%). Swiss Energy NeuroForce — комплекс витаминов группы B, точное количество указано на странице продукта и на упаковке. Дефицит B12 показывает только анализ.",
          ],
        },
      },
      {
        heading: { uz: "Vitamin D, kalsiy va magniy", ru: "Витамин D, кальций и магний" },
        paragraphs: {
          uz: [
            "Vitamin D meʼyori 70 yoshgacha 15 mkg (600 IU), 71 yoshdan 20 mkg (800 IU); yuqori chegara 100 mkg (4000 IU). Qish, yopiq ish va quyoshdan saqlanish D darajasini pasaytirishi mumkin; aniq qiymat 25(OH)D tahlilida koʻrinadi. Tahlil natijasiga koʻra dozani shifokor belgilaydi.",
            "Kalsiy meʼyori erkaklar uchun 70 yoshgacha 1000 mg, 71 yoshdan 1200 mg; yuqori chegara 50 yoshgacha 2500 mg, undan keyin 2000 mg. Ratsion koʻp hollarda yetarli beradi; sut mahsulotlari, baliq, koʻkatlar. Ortiqcha kalsiy qoʻshimchasini ichishdan oldin ratsiondagi miqdorni hisoblang.",
            "Magniy meʼyori erkaklar uchun 31 yoshdan 420 mg; qoʻshimchalar uchun chegara 350 mg. Dr. Frei Antistress shipuchi tabletkasida magniy 150 mg, vitamin C 250 mg va B6 1 mg bor, yoʻriqnomaga koʻra kechqurun ovqatdan keyin ichiladi. Qoʻshimcha magniyli mahsulot qoʻshsangiz, yigʻindini tekshiring.",
          ],
          ru: [
            "Норма витамина D до 70 лет — 15 мкг (600 IU), с 71 года — 20 мкг (800 IU); верхняя граница — 100 мкг (4000 IU). Зима, работа в помещении и защита от солнца могут снижать уровень D; точное значение видно в анализе 25(OH)D. Дозу по результату анализа назначает врач.",
            "Норма кальция для мужчин до 70 лет — 1000 мг, с 71 года — 1200 мг; верхняя граница до 50 лет — 2500 мг, позже — 2000 мг. Рацион часто даёт достаточно: молочные продукты, рыба, зелень. Прежде чем пить добавку кальция, посчитайте количество из еды.",
            "Норма магния для мужчин с 31 года — 420 мг; граница для добавок — 350 мг. В шипучей таблетке Dr. Frei Антистресс магний 150 мг, витамин C 250 мг и B6 1 мг; по инструкции принимается вечером после еды. Если добавляете другой продукт с магнием, проверьте сумму.",
          ],
        },
      },
      {
        heading: { uz: "Erkaklarda temir va E vitamini bilan ehtiyot", ru: "Осторожность с железом и витамином E у мужчин" },
        paragraphs: {
          uz: [
            "Erkaklar uchun temir meʼyori 19 yoshdan 8 mg, yaʼni hayz koʻrmaydigan kishida temirga ehtiyoj kam, ratsion odatda yetarli. Ortiqcha temir toʻplanib, jigar va yurak uchun yuk boʻlishi mumkin; irsiy gemoxromatozi bor kishilarda temir qoʻshimchasi ayniqsa xavfli. Yuqori chegara 45 mg.",
            "Dr. Frei Gold tarkibida yorliq boʻyicha temir 10 mg (71%) bor, shuning uchun uni boshqa temirli mahsulot bilan birga ichmang va temirni faqat tahlil boʻyicha qoʻshing. NIH ODS boʻyicha vitamin E meʼyori 15 mg, yuqori chegara 1000 mg; Gold da 10 mg (83%), Multi + Biotin da 8,74 mg.",
            "Katta tadqiqot (SELECT) erkaklarda yuqori dozali vitamin E qoʻshimchasini prostata bilan bogʻliq xavfning ortishi bilan bogʻlagan; shuning uchun vitamin E ni alohida katta miqdorda oʻzboshimchalik bilan ichish tavsiya etilmaydi. Sink uchun yuqori chegara 40 mg: uzoq muddat koʻp sink mis soʻrilishiga xalaqit beradi; Gold da sink 5 mg.",
          ],
          ru: [
            "Норма железа для мужчин с 19 лет — 8 мг, то есть у мужчин потребность в железе невелика, рацион обычно покрывает её. Избыток железа может накапливаться и нагружать печень и сердце; людям с наследственным гемохроматозом добавки железа особенно опасны. Верхняя граница — 45 мг.",
            "В Dr. Frei Gold по этикетке железо 10 мг (71%), поэтому не пейте его вместе с другим продуктом с железом и добавляйте железо только по анализам. По NIH ODS норма витамина E — 15 мг, верхняя граница — 1000 мг; в Gold 10 мг (83%), в Multi + Biotin — 8,74 мг.",
            "Крупное исследование (SELECT) связало приём витамина E в высокой дозе у мужчин с повышением риска, связанного с простатой; поэтому самостоятельно принимать витамин E отдельно в большом количестве не рекомендуется. Верхняя граница цинка — 40 мг: длительный избыток цинка мешает усвоению меди; в Gold цинка 5 мг.",
          ],
        },
      },
      {
        heading: { uz: "Tahlillar, dorilar va tanlash tartibi", ru: "Анализы, лекарства и порядок выбора" },
        paragraphs: {
          uz: [
            "Tartib oddiy: 1) ovqat kundaligini 3–5 kun yuriting; 2) shifokor bilan kerak boʻlsa 25(OH)D, B12, ferritin kabi tahlillarni muhokama qiling; 3) qoʻshimcha kerak boʻlsa, bitta mahsulotni tanlang va miqdorni yorliqdan tekshiring; 4) bir necha oydan soʻng natijani baholang.",
            "Dori ichuvchilar shifokor yoki farmatsevt bilan maslahatlashsin: vitamin K qon suyultiruvchilar (varfarin) taʼsirini oʻzgartirishi mumkin, Gold da vitamin K1 30 mkg bor; magniy va kalsiy ayrim antibiotiklar va qalqonsimon bez dorilarining soʻrilishiga xalaqit beradi, shuning uchun ichish vaqtini farqlash kerak boʻlishi mumkin.",
            "Qon bosimi, yurak yoki buyrak kasalligi, 40 yoshdan keyin yangi paydo boʻlgan toliqish, vazn yoʻqotish kabi alomatlar vitamin bilan hal qilinadigan masala emas: avval shifokorga murojaat qiling. Shuningdek, ratsionning oʻzini yaxshilash koʻpincha eng samarali qadam: haftada kamida 2 marta baliq, har kuni sabzavot va meva, toʻliq donli mahsulotlar, yongʻoq va ziravorlarda tuz va shakarni cheklash. Qoʻshimcha shu asosga qoʻshiladi, uning oʻrnini bosmaydi; tanlagan mahsulotingizni bir necha oy doimiy ichib, keyin shifokor bilan koʻrib chiqing.",
          ],
          ru: [
            "Порядок простой: 1) ведите дневник питания 3–5 дней; 2) обсудите с врачом при необходимости анализы 25(OH)D, B12, ферритин; 3) если добавка нужна, выберите один продукт и проверьте количество по этикетке; 4) через несколько месяцев оцените результат.",
            "Тем, кто принимает лекарства, нужно посоветоваться с врачом или фармацевтом: витамин K может менять действие антикоагулянтов (варфарин), в Gold есть витамин K1 30 мкг; магний и кальций мешают усвоению некоторых антибиотиков и препаратов для щитовидной железы, поэтому время приёма может потребоваться разнести.",
            "Давление, болезни сердца или почек, новая усталость после 40, потеря веса — это не вопрос витаминов: сначала обратитесь к врачу. Кроме того, улучшение самого рациона часто — самый эффективный шаг: рыба минимум 2 раза в неделю, ежедневно овощи и фрукты, цельнозерновые, орехи, ограничение соли и сахара. Добавка накладывается на эту основу и не заменяет её; выбранный продукт принимайте регулярно несколько месяцев, затем пересмотрите вместе с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "40 yoshdan keyin kompleks vitamin shartmi? Yoʻq: meʼyorlar oʻzgarmagan; ratsion asos. Ratsion bir xil boʻlsa, kompleks qoʻshimcha boʻlishi mumkin.",
            "Qaysi vitamin eng kerak? Hamma uchun bir javob yoʻq. 50 yoshdan keyin B12 va qish oylarida D ga alohida eʼtibor beriladi, buni tahlil aniqlaydi.",
            "Multi + Biotin va Gold ni birga ichish mumkinmi? Yoʻq, ikkalasida vitamin A, E, C bor va miqdorlar yigʻiladi; bittasini tanlang.",
            "Erkaklar uchun alohida «kuch» vitaminlari bormi? Bu borada vaʼda bera olmaymiz; tarkibni yorliqdan oʻqing.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Нужен ли комплекс витаминов после 40? Нет: нормы не изменились, основа — рацион. При однообразном питании комплекс может быть дополнением.",
            "Какой витамин нужнее всего? Единого ответа нет. После 50 особое внимание уделяют B12, зимой — D; это определяют анализы.",
            "Можно ли пить Multi + Biotin и Gold вместе? Нет, в обоих есть витамины A, E, C, и количества суммируются; выберите один.",
            "Есть ли отдельные «мужские» витамины для силы? Обещаний мы дать не можем; читайте состав на этикетке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-gold-vitamins-20", "dr-frei-multivitamins-biotin-20", "dr-frei-antistress-magniy-20"],
    relatedArticleSlugs: ["erkaklar-uchun-vitaminlar", "vitamin-b12-kimlarga-kerak", "vitamin-d-tahlili-25-oh-normasi"],
  },
];
