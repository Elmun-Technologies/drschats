import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-26. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements thiamin fact sheet (RDA values, food
  sources, groups at risk, no UL set), EFSA thiamin dietary reference values (PRI 0.1 mg/MJ) and the
  authorised wording for thiamin. Label amounts are the ones in shopflow/mock.ts (nutrients table).
  Topic: vitamin B1 had no article of its own (B-complex, B6 and B12 do).
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026l: RawArticle[] = [
  {
    slug: "vitamin-b1-tiamin-nima-uchun-kerak-qaysi-mahsulotlarda-bor",
    date: "2026-12-26",
    imageSeed: "bank4-healthy-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin B1 (tiamin): nima uchun kerak va qayerda bor",
      ru: "Витамин B1 (тиамин): для чего нужен и где содержится",
    },
    excerpt: {
      uz: "Vitamin B1 (tiamin) — suvda eriydigan vitamin: u uglevodlardan energiya olish jarayonida ishtirok etadi va asab tizimining normal ishiga hissa qoʻshadi. NIH ODS meʼyorlari, oziq-ovqat manbalari, kimlar ehtiyot boʻlishi kerak va yorliqda B1 ni qanday oʻqish.",
      ru: "Витамин B1 (тиамин) — водорастворимый витамин: он участвует в получении энергии из углеводов и способствует нормальной работе нервной системы. Нормы NIH ODS, источники в еде, кому стоит быть внимательнее и как читать B1 на этикетке.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: tiamin nima va nima uchun kerak", ru: "Коротко: что такое тиамин и для чего он нужен" },
        paragraphs: {
          uz: [
            "Vitamin B1, yaʼni tiamin — B guruhidagi suvda eriydigan vitamin. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, tiamin organizmda koferment sifatida ishlaydi: uglevodlar va baʼzi aminokislotalarni energiyaga aylantirish reaksiyalarida qatnashadi. EFSA tasdiqlagan ifodaga koʻra, tiamin energiya almashinuvining normal kechishiga, asab tizimi va yurak faoliyatining normal ishlashiga hamda normal psixologik funksiyaga hissa qoʻshadi.",
            "Tiamin suvda eriydigani uchun organizmda katta zaxira hosil qilmaydi: NIH ODS ga koʻra, jami zaxira taxminan 25–30 mg atrofida va u asosan mushaklar, yurak, jigar, buyrak va miyada saqlanadi. Shuning uchun uni har kuni ovqat bilan olib turish muhim. Odatdagi, xilma-xil ratsionda koʻpchilik kattalar tiaminni yetarli miqdorda oladi.",
            "Maqolada kunlik meʼyor, oziq-ovqat manbalari, ehtiyot boʻlishi kerak boʻlgan guruhlar va katalogdagi mahsulotlar yorligʻidagi B1 miqdori keltirilgan. Bu umumiy maʼlumot: charchoq, uyqu yoki asab bilan bogʻliq shikoyatlar uchun qoʻshimcha tanlashdan oldin shifokorga murojaat qiling.",
          ],
          ru: [
            "Витамин B1, или тиамин, — водорастворимый витамин группы B. По данным Управления пищевых добавок NIH (NIH ODS), в организме тиамин работает как кофермент: участвует в реакциях превращения углеводов и некоторых аминокислот в энергию. Согласно формулировке, одобренной EFSA, тиамин способствует нормальному энергетическому обмену, нормальной работе нервной системы и сердца, а также нормальной психологической функции.",
            "Поскольку тиамин водорастворим, крупных запасов он не создаёт: по данным NIH ODS, весь запас — около 25–30 мг, и хранится он в основном в мышцах, сердце, печени, почках и мозге. Поэтому важно получать его с едой каждый день. При обычном разнообразном рационе большинство взрослых получает тиамин в достаточном количестве.",
            "В статье — суточные нормы, источники в еде, группы, которым стоит быть внимательнее, и количество B1 на этикетках продуктов каталога. Это общая информация: при усталости, проблемах со сном или нервной системой перед выбором добавки обратитесь к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor qancha", ru: "Сколько нужно в сутки" },
        paragraphs: {
          uz: [
            "NIH ODS tavsiya etgan kunlik meʼyor (RDA): 19 yoshdan katta erkaklar uchun 1,2 mg, ayollar uchun 1,1 mg. Homiladorlikda va emizish davrida meʼyor 1,4 mg ga oshadi. Bolalarda u yoshga qarab oshib boradi: 1–3 yoshda 0,5 mg, 4–8 yoshda 0,6 mg, 9–13 yoshda 0,9 mg.",
            "Yevropada EFSA boshqacha yondashadi: tiamin uchun meʼyor energiya sarfiga bogʻlangan va 1 megajoul (MJ) ga 0,1 mg ni tashkil qiladi. Kuniga taxminan 8–10 MJ (taxminan 1900–2400 kkal) sarflaydigan kattalar uchun bu taxminan 0,8–1,0 mg demakdir. Ikki tashkilot raqamlari bir oz farq qiladi, lekin tartibi bir xil: kunlik ehtiyoj bir milligramm atrofida.",
            "NIH ODS ga koʻra, tiamin uchun yuqori chegara (UL) belgilanmagan: ovqat va qoʻshimchadan olingan ortiqcha tiamin odatda siydik bilan chiqib ketadi va zararli taʼsir haqida yetarli maʼlumot yoʻq. Bu «istalgancha ichish mumkin» degani emas: yorliqdagi miqdorga amal qiling va bir necha B-kompleks mahsulotini qoʻshib ichmang.",
          ],
          ru: [
            "Рекомендуемая суточная норма (RDA) по NIH ODS: для мужчин старше 19 лет — 1,2 мг, для женщин — 1,1 мг. При беременности и в период лактации норма растёт до 1,4 мг. У детей она повышается с возрастом: в 1–3 года — 0,5 мг, в 4–8 лет — 0,6 мг, в 9–13 лет — 0,9 мг.",
            "В Европе EFSA подходит иначе: норма тиамина привязана к расходу энергии и составляет 0,1 мг на 1 мегаджоуль (МДж). Для взрослого, расходующего около 8–10 МДж в сутки (примерно 1900–2400 ккал), это примерно 0,8–1,0 мг. Цифры двух организаций немного различаются, но порядок один: суточная потребность — около одного миллиграмма.",
            "По данным NIH ODS, верхняя допустимая граница (UL) для тиамина не установлена: избыток из еды и добавок обычно выводится с мочой, а данных о вредном действии недостаточно. Это не значит «можно принимать сколько угодно»: придерживайтесь количества на этикетке и не принимайте одновременно несколько B-комплексов.",
          ],
        },
      },
      {
        heading: { uz: "Qaysi oziq-ovqatlarda B1 koʻp", ru: "В каких продуктах много B1" },
        paragraphs: {
          uz: [
            "NIH ODS tiaminning asosiy manbalari sifatida quyidagilarni koʻrsatadi: baliq, goʻsht (jumladan choʻchqa goʻshti), dukkaklilar (loviya, yasmiq, noʻxat), kungaboqar urugʻi, butun donli mahsulotlar va tiamin bilan boyitilgan non hamda yormalar. Oʻzbekiston ratsionida amaliy manbalar — dukkaklilar (mosh, loviya, noʻxat), butun don noni, yorma (grechka, joʻxori), kungaboqar va qovoq urugʻi, goʻsht va baliq.",
            "Tiamin issiqlikka sezgir va suvda eriydi: uzoq qaynatish, katta hajmdagi suvda pishirish va suvni toʻkib tashlash miqdorni kamaytiradi. Tozalangan (oq) un va silliqlangan guruch donning tiaminga boy qobigʻi olib tashlangani uchun bu vitaminni kam saqlaydi, shu sababli koʻp mamlakatlarda ular boyitiladi. Dukkaklilarni suvda ivitib, pishirgan suvini shoʻrvaga qoʻshish — oddiy usul.",
            "Xom baliq va baʼzi dengiz mahsulotlarida tiaminni parchalaydigan ferment (tiaminaza) bor, issiqlik bilan ishlov berilganda u faolsizlanadi. Odatdagi pishirilgan ovqatda bu muammo emas, faqat xom baliqni juda koʻp va doimiy isteʼmol qiladiganlar uchun ahamiyatga ega.",
          ],
          ru: [
            "NIH ODS называет основными источниками тиамина свинину, рыбу, бобовые (фасоль, чечевицу, горох), семена подсолнечника, цельнозерновые продукты, а также хлеб и крупы, обогащённые тиамином. В нашем рационе практичные источники — бобовые (маш, фасоль, нут, горох), цельнозерновой хлеб, крупы (гречка, овсянка), семена подсолнечника и тыквы, мясо и рыба.",
            "Тиамин чувствителен к нагреву и растворяется в воде: долгая варка, приготовление в большом объёме воды и слив отвара снижают его количество. В очищенной (белой) муке и шлифованном рисе тиамина мало, так как богатая им оболочка зерна удалена, поэтому во многих странах такие продукты обогащают. Простой приём — замачивать бобовые и использовать отвар для супа.",
            "В сырой рыбе и некоторых морепродуктах есть фермент, разрушающий тиамин (тиаминаза); при термической обработке он инактивируется. В обычной готовой пище это не проблема, значение имеет лишь для тех, кто постоянно ест очень много сырой рыбы.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar B1 ga koʻproq eʼtibor berishi kerak", ru: "Кому стоит уделить B1 больше внимания" },
        paragraphs: {
          uz: [
            "NIH ODS tiamin yetishmovchiligi xavfi yuqori boʻlgan guruhlarni sanaydi: spirtli ichimlikni muntazam va koʻp isteʼmol qiladiganlar (spirt tiaminning oʻzlashishini kamaytiradi va chiqarilishini oshiradi), keksa odamlar, qandli diabet bilan yashayotganlar, oshqozon-ichak operatsiyasidan (masalan, ortiqcha vaznni kamaytirish uchun oshqozon operatsiyalari) keyingilar, uzoq muddat siydik haydovchi dorilar (furosemid kabi) ichayotganlar va ovqatlanishi juda cheklangan odamlar.",
            "Bu guruhlarda tiamin holati haqida qaror qabul qilish shifokorning ishi. Ogʻir yetishmovchilik jiddiy holat boʻlib, uni oddiy BAD bilan hal qilib boʻlmaydi va oʻz-oʻzidan tashxis qoʻyish mumkin emas. Agar siz yuqoridagilardan biriga kirsangiz, ratsion va tahlil haqida shifokor bilan gaplashing.",
            "Aksariyat sogʻlom kattalarda qoʻshimcha B1 shart emas. Ampulada sotiladigan tiamin eritmasi esa dori vositasi: u faqat shifokor tayinlovi bilan va tibbiy xodim tomonidan qoʻllanadi. Uyda oʻzingiz ukol qilish uchun bu maqola asos boʻla olmaydi.",
          ],
          ru: [
            "NIH ODS перечисляет группы с повышенным риском недостатка тиамина: люди, регулярно употребляющие много алкоголя (алкоголь ухудшает усвоение тиамина и ускоряет его выведение), пожилые, люди с сахарным диабетом, перенёсшие операции на желудочно-кишечном тракте (например, бариатрические), длительно принимающие мочегонные препараты (такие как фуросемид) и люди с очень ограниченным питанием.",
            "Решение о статусе тиамина в этих группах принимает врач. Выраженный недостаток — серьёзное состояние, которое нельзя решить обычной БАД, и ставить себе диагноз самостоятельно нельзя. Если вы относитесь к одной из групп, обсудите с врачом рацион и анализы.",
            "Большинству здоровых взрослых дополнительный B1 не нужен. Раствор тиамина в ампулах — это лекарственное средство: его применяют только по назначению врача и медицинские работники. Эта статья не основание для самостоятельных инъекций.",
          ],
        },
      },
      {
        heading: { uz: "Yorliqda B1 ni qanday oʻqish: katalogdagi mahsulotlar", ru: "Как читать B1 на этикетке: продукты каталога" },
        paragraphs: {
          uz: [
            "B1 turli mahsulotlarda har xil miqdorda uchraydi. Yorliq maʼlumotlariga koʻra: Dr. Frei Multivitamins + Biotin — 1,8 mg (kunlik qiymatning 164%), Dr. Frei Gold Vitamins — 1,4 mg (127%), Dr. Frei Kids — 1,25 mg (114%), Swiss Energy Hair, Nail & Skin — 3 mg (273%). Swiss Energy NeuroForce tarkibida B1 ni oʻz ichiga olgan sakkizta B vitamini bor; B1 ning aniq miqdori mahsulot yorligʻida koʻrsatilgan.",
            "Foizlarga eʼtibor bering: 273% — ehtiyojdan koʻp, degani emas, balki bir kapsula kunlik qiymatdan taxminan 2,7 baravar koʻp beradi. Tiamin uchun yuqori chegara belgilanmagan, lekin bir vaqtning oʻzida multivitamin, B-kompleks va soch-tirnoq vitaminini ichsangiz, miqdorlar qoʻshiladi. Bu B6 uchun ayniqsa muhim: uning yuqori chegarasi 100 mg, batafsil — «Vitamin B6: yuqori chegara» maqolasida.",
            "Qoʻshimcha tanlayotganda savol oddiy: ratsionda qaysi bosh boʻshliq bor va bitta mahsulot uni yopadimi? B1 uchun odatda alohida preparat kerak emas — B-kompleks yoki multivitamin tarkibidagi miqdor yetarli. B-vitaminlari guruhi haqida umumiy tasavvur uchun «B vitaminlari nima uchun kerak» maqolasiga qarang.",
          ],
          ru: [
            "B1 содержится в разных продуктах в разных количествах. По этикеткам: Dr. Frei Multivitamins + Biotin — 1,8 мг (164% суточного значения), Dr. Frei Gold Vitamins — 1,4 мг (127%), Dr. Frei Kids — 1,25 мг (114%), Swiss Energy Hair, Nail & Skin — 3 мг (273%). В Swiss Energy NeuroForce входят восемь витаминов группы B, включая B1; точное количество B1 указано на этикетке продукта.",
            "Смотрите на проценты: 273% означает не «избыток», а то, что одна капсула даёт примерно в 2,7 раза больше суточного значения. Для тиамина верхняя граница не установлена, но если вы одновременно принимаете поливитамины, B-комплекс и витамины для волос и ногтей, количества суммируются. Особенно это важно для B6: его верхняя граница — 100 мг, подробнее — в статье «Витамин B6: верхняя граница».",
            "Вопрос при выборе добавки простой: какой пробел есть в рационе и закрывает ли его один продукт? Для B1 отдельный препарат обычно не нужен — количества в B-комплексе или поливитамине достаточно. Общее представление о группе B — в статье «Для чего нужны витамины группы B».",
          ],
        },
      },
      {
        heading: { uz: "Amaliy maslahatlar: ovqatdan B1 ni qanday olish", ru: "Практика: как получать B1 из еды" },
        paragraphs: {
          uz: [
            "Kundalik menyuda B1 ni oshirishning oddiy yoʻllari: nonushtada butun don yormasi; tushlikda dukkakli shoʻrva (moshxoʻrda, loviya, nohot); goʻsht yoki baliq; kungaboqar va qovoq urugʻi gazak sifatida. Har bir ovqatda 2–3 xil manba boʻlsa, koʻpincha alohida hisoblash shart emas.",
            "Oq non va tozalangan guruchni butunlay butun donli variant bilan almashtirish shart emas: oʻrtacha yondashuv — haftada bir necha marta butun don va dukkaklilarni kiritish. Spirtli ichimlik va koʻp miqdorda qahva-choy tiaminning ovqatdan oʻzlashishiga taʼsir qilishi mumkin; bu masalada asosiy ogohlantirish spirt uchun.",
            "Agar ratsion cheklangan boʻlsa (vegetarianlik, parhez, kam ishtaha), ovqat kundaligini 3–5 kun yuritib, oʻzingizdagi boʻshliqlarni koʻring va natijani shifokor yoki dietolog bilan muhokama qiling. Faqat tahlil va tibbiy koʻrik aniq javob beradi.",
          ],
          ru: [
            "Простые способы добавить B1 в ежедневное меню: на завтрак — цельнозерновая каша или обогащённые крупы; на обед — суп из бобовых (машхурда, фасоль, нут), мясо или рыба; семена подсолнечника и тыквы как перекус. Когда в каждом приёме пищи 2–3 разных источника, отдельный подсчёт часто не нужен.",
            "Полностью заменять белый хлеб и очищенный рис цельнозерновыми вариантами не обязательно: разумный подход — несколько раз в неделю вводить цельное зерно и бобовые. Алкоголь и большое количество кофе и чая могут влиять на усвоение тиамина из еды; главное предупреждение здесь относится к алкоголю.",
            "Если рацион ограничен (вегетарианство, диета, плохой аппетит), 3–5 дней ведите дневник питания, посмотрите на свои пробелы и обсудите результат с врачом или диетологом. Точный ответ дают только анализы и осмотр.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "B1 vitamini nima uchun kerak? U uglevodlardan energiya olishda qatnashadi va EFSA ifodasiga koʻra asab tizimi, yurak va psixologik funksiyaning normal ishiga hissa qoʻshadi.",
            "Kuniga qancha B1 kerak? NIH ODS: erkaklarga 1,2 mg, ayollarga 1,1 mg, homiladorlikda va emizish davrida 1,4 mg. EFSA: 1 MJ energiyaga 0,1 mg.",
            "B1 ni ortiqcha ichib zarar qilish mumkinmi? NIH ODS tiamin uchun yuqori chegara belgilamagan, lekin yorlikdagi miqdorga amal qilish va bir nechta kompleksni qoʻshib ichmaslik maʼqul. Boshqa B vitaminlari (masalan, B6) uchun chegara bor.",
            "B1 ni qachon ichish yaxshi? Suvda eriydigani uchun odatda ovqat bilan ichiladi; aniq vaqt uchun mahsulot yorligʻiga qarang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Для чего нужен витамин B1? Он участвует в получении энергии из углеводов и, согласно формулировке EFSA, способствует нормальной работе нервной системы, сердца и психологической функции.",
            "Сколько B1 нужно в сутки? NIH ODS: мужчинам 1,2 мг, женщинам 1,1 мг, при беременности и лактации 1,4 мг. EFSA: 0,1 мг на 1 МДж энергии.",
            "Можно ли навредить избытком B1? NIH ODS не установил верхнюю границу для тиамина, но лучше придерживаться количества на этикетке и не принимать несколько комплексов одновременно. Для других витаминов группы B (например, B6) граница есть.",
            "Когда лучше принимать B1? Он водорастворим, поэтому обычно его принимают с едой; точное время смотрите на этикетке продукта.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-neuroforce-30", "dr-frei-multivitamins-biotin-20", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: [
      "b-vitaminlari-nima-uchun-kerak",
      "vitamin-b6-nima-uchun-kerak-yuqori-chegara",
      "vitamin-b12-kimlarga-kerak",
    ],
  },
];
