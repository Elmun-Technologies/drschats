import type { RawArticle } from "./blog";

/*
  Weekly SEO batch, 2026-12-29. General guidance only, no promise of effect (blog.test.ts runs the claim
  checks). Sources: NIH ODS fact sheets (Folate, Iron, Iodine, Vitamin A, Vitamin D, Calcium), EFSA dietary
  reference values and tolerable upper intake levels. Label amounts are the ones in shopflow/mock.ts
  (Swiss Energy Prenatal Forte 60, Dr. Frei Kids 20). Queue source: docs/KEYWORDS-2026-11-19.md «Blog navbati».
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026p: RawArticle[] = [
  {
    slug: "homiladorlar-uchun-vitaminlar-tarkibni-qanday-oqish",
    date: "2027-01-02",
    imageSeed: "bank-pregnancy-salad",
    category: { uz: "Homiladorlik", ru: "Беременность" },
    categoryKey: "pregnancy",
    title: {
      uz: "Homiladorlar uchun vitaminlar: tarkibni qanday oʻqish",
      ru: "Витамины для беременных: как читать состав",
    },
    excerpt: {
      uz: "Homiladorlar uchun vitamin tanlashda «qaysi biri yaxshi» emas, yorliqdagi raqamlar muhim: foliy kislotasi va folat, temir, yod, vitamin A va D. NIH ODS meʼyorlari, yuqori chegaralar va Prenatal Forte yorligʻi misolida tarkibni oʻqish tartibi.",
      ru: "При выборе витаминов для беременных важнее не «какие лучше», а цифры на этикетке: фолиевая кислота и фолат, железо, йод, витамины A и D. Нормы NIH ODS, верхние границы и разбор состава на примере Prenatal Forte.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: nimaga qarash kerak", ru: "Коротко: на что смотреть" },
        paragraphs: {
          uz: [
            "«Homiladorlar uchun qaysi vitamin yaxshi» degan savolga bitta nom bilan javob berib boʻlmaydi: tanlov yorliqdagi raqamlarga, ovqatlanishga va shifokor aytgan tahlillarga bogʻliq. Yorliqda eng avval beshta qatorga qarang: foliy kislotasi yoki folat, temir, yod, vitamin A va vitamin D.",
            "Qoida oddiy: har bir modda uchun yorliqdagi miqdorni kunlik meʼyor va yuqori chegara bilan solishtiring, bir nechta kompleksni qoʻshib ichmang va yangi qoʻshimchani homiladorlikni olib boruvchi shifokor bilan kelishing. Quyida shu tartib — raqamlar bilan.",
          ],
          ru: [
            "На вопрос «какие витамины лучше для беременных» одним названием не ответить: выбор зависит от цифр на этикетке, питания и анализов, о которых говорит врач. На этикетке сначала посмотрите на пять строк: фолиевая кислота или фолат, железо, йод, витамин A и витамин D.",
            "Правило простое: сравните количество каждого вещества с суточной нормой и верхней границей, не принимайте несколько комплексов одновременно и согласуйте новую добавку с врачом, который ведёт беременность. Ниже — этот порядок с цифрами.",
          ],
        },
      },
      {
        heading: { uz: "Foliy kislotasi va folat: yorliqda nima farq qiladi", ru: "Фолиевая кислота и фолат: в чём разница на этикетке" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, homiladorlikda folat boʻyicha kunlik meʼyor — 600 mkg DFE (ovqat folati ekvivalenti). Homilador boʻlishi mumkin boʻlgan ayollarga esa qoʻshimcha va boyitilgan mahsulotlardan kuniga 400 mkg foliy kislotasi olish tavsiya etiladi. EFSA ham reproduktiv yoshdagi ayollar uchun 400 mkg foliy kislotasini koʻrsatadi.",
            "Yorliqda ikki shakl uchraydi: sintetik foliy kislotasi va faol shakl — L-metilfolat. Swiss Energy Prenatal Forte yorligʻida folat 400 mkg, u foliy kislotasi va L-metilfolatdan iborat deb yozilgan. Qaysi shakl «yaxshiroq» ekani haqida yagona qoidani biz bermaymiz — bu savol shifokor bilan, ayniqsa tahlil yoki oilaviy anamnez boʻlsa, hal qilinadi.",
            "Muhim chegara: sintetik foliy kislotasi uchun NIH ODS yuqori chegarani kattalar uchun 1000 mkg deb belgilagan. Shuning uchun prenatal kompleksga alohida foliy kislotasi tabletkasini oʻzboshimchalik bilan qoʻshmang — avval shifokor bilan umumiy miqdorni hisoblang.",
          ],
          ru: [
            "По данным NIH ODS, суточная норма фолата при беременности — 600 мкг DFE (эквивалент пищевого фолата). Женщинам, которые могут забеременеть, рекомендуют получать 400 мкг фолиевой кислоты в сутки из добавок и обогащённых продуктов. EFSA для женщин репродуктивного возраста тоже называет 400 мкг фолиевой кислоты.",
            "На этикетках встречаются две формы: синтетическая фолиевая кислота и активная форма — L-метилфолат. На этикетке Swiss Energy Prenatal Forte указано: фолат 400 мкг, фолиевая кислота + L-метилфолат. Единого правила, какая форма «лучше», мы не даём — этот вопрос решается с врачом, особенно если есть анализы или семейный анамнез.",
            "Важная граница: для синтетической фолиевой кислоты NIH ODS задаёт верхний предел для взрослых — 1000 мкг. Поэтому не добавляйте к пренатальному комплексу отдельную таблетку фолиевой кислоты по своей инициативе — сначала посчитайте общее количество с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Temir va yod: meʼyor va yuqori chegara", ru: "Железо и йод: норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS: homiladorlikda temir boʻyicha kunlik meʼyor — 27 mg, yuqori chegara — 45 mg. Yod boʻyicha meʼyor — 220 mkg, yuqori chegara — 1100 mkg. Prenatal Forte yorligʻida bitta kapsulada temir 14 mg va yod 150 mkg koʻrsatilgan: yaʼni kunlik meʼyorning bir qismi, qolgani ovqatdan yoki shifokor aytgan boshqa manbadan keladi.",
            "Temir kamchiligi tahlil bilan aniqlanadi (gemoglobin, ferritin). Tahlilsiz «koʻproq temir» tanlash maʼnosiz: ortiqchasi oshqozon-ichakda noqulaylik berishi mumkin, kamqonlik boʻlsa esa dozani shifokor belgilaydi. Yod uchun ham xuddi shunday: qalqonsimon bez kasalligi boʻlsa, yod qoʻshimchasini faqat shifokor bilan kelishgan holda iching.",
            "Yorlikdagi foiz (% kunlik qiymat) odatda oddiy kattalar uchun hisoblanadi, homiladorlik meʼyori uchun emas — shuning uchun foizga emas, milligramm va mikrogrammga qarang.",
          ],
          ru: [
            "NIH ODS: суточная норма железа при беременности — 27 мг, верхняя граница — 45 мг. Норма йода — 220 мкг, верхняя граница — 1100 мкг. На этикетке Prenatal Forte в одной капсуле указаны железо 14 мг и йод 150 мкг: то есть часть суточной нормы, остальное поступает с едой или из других источников по назначению врача.",
            "Недостаток железа определяют анализами (гемоглобин, ферритин). Выбирать «побольше железа» без анализов бессмысленно: избыток может вызывать дискомфорт в желудочно-кишечном тракте, а при анемии дозу определяет врач. С йодом так же: при заболеваниях щитовидной железы добавки с йодом принимайте только по согласованию с врачом.",
            "Процент суточного значения на этикетке обычно считается для обычного взрослого, а не для нормы беременных — поэтому смотрите не на проценты, а на миллиграммы и микрограммы.",
          ],
        },
      },
      {
        heading: { uz: "Vitamin A va D: qayerda ehtiyot boʻlish kerak", ru: "Витамины A и D: где нужна осторожность" },
        paragraphs: {
          uz: [
            "Vitamin A homiladorlikda alohida eʼtibor talab qiladi: NIH ODS tayyor (retinol) shakli uchun yuqori chegarani 3000 mkg RAE (taxminan 10 000 ME) deb belgilagan; undan koʻp miqdor rivojlanayotgan homilaga zarar qilishi mumkin. Beta-karotin shakli bunday xavf tugʻdirmaydi, lekin yorlikda qaysi shakl borligini oʻqish kerak. Prenatal kompleksdan tashqari multivitamin, baliq moyi yoki jigarli mahsulotlarni koʻp isteʼmol qilsangiz, jami A miqdorini hisoblang.",
            "Vitamin D boʻyicha NIH ODS meʼyori — 15 mkg (600 ME), yuqori chegara — 100 mkg (4000 ME). Prenatal Forte tarkibida D3 va K2 bor; aniq miqdor qadoqdagi jadvalda. Agar D vitamini darajasi tahlil qilingan boʻlsa va shifokor alohida doza aytgan boʻlsa, jami miqdorni birga koʻrib chiqing. D vitamini haqida koʻproq — «vitamin D tahlili 25-OH normasi» maqolasida.",
          ],
          ru: [
            "Витамин A при беременности требует особого внимания: NIH ODS задаёт верхнюю границу для готовой (ретинол) формы — 3000 мкг RAE (около 10 000 МЕ); большее количество может навредить развивающемуся плоду. Форма бета-каротина такого риска не несёт, но на этикетке нужно прочитать, какая форма указана. Если помимо пренатального комплекса вы принимаете мультивитамин, рыбий жир или часто едите печень, посчитайте общее количество A.",
            "По витамину D норма NIH ODS — 15 мкг (600 МЕ), верхняя граница — 100 мкг (4000 МЕ). В Prenatal Forte есть D3 и K2; точное количество — в таблице на упаковке. Если уровень D проверяли и врач назначил отдельную дозу, смотрите общее количество вместе. Подробнее — в статье «Анализ на витамин D: норма 25-OH».",
          ],
        },
      },
      {
        heading: { uz: "Tanlashdan oldingi kichik roʻyxat", ru: "Короткий список перед выбором" },
        paragraphs: {
          uz: [
            "1) Yorliqda foliy kislotasi yoki folat miqdori mkg da yozilganmi? 2) Temir, yod, A va D miqdori yuqori chegaradan past ekanini tekshirdingizmi? 3) Boshqa multivitamin yoki B-kompleks ichyapsizmi — jami miqdorni qoʻshdingizmi? 4) Qanday tahlillar bor (gemoglobin, ferritin, D, TSH) va shifokor nimani aytgan? 5) Bitta kompleks yetarlimi yoki shifokor alohida modda aytganmi?",
            "Mahsulot sahifasida tarkib toʻliq koʻrsatilgan: homiladorlar uchun mahsulotlar boʻlimida Swiss Energy Prenatal Forte — 60 kapsula, bir kapsulada folat 400 mkg, temir 14 mg, yod 150 mkg. Dozani va qabul davomiyligini qadoqdagi yoʻriqnoma va shifokor tavsiyasi belgilaydi.",
          ],
          ru: [
            "1) Указано ли на этикетке количество фолиевой кислоты или фолата в мкг? 2) Проверили ли вы, что железо, йод, A и D ниже верхней границы? 3) Принимаете ли вы другой мультивитамин или B-комплекс — сложили ли общее количество? 4) Какие есть анализы (гемоглобин, ферритин, D, ТТГ) и что сказал врач? 5) Достаточно ли одного комплекса или врач назначил отдельное вещество?",
            "На странице продукта состав указан полностью: в разделе для беременных — Swiss Energy Prenatal Forte, 60 капсул, в одной капсуле фолат 400 мкг, железо 14 мг, йод 150 мкг. Дозу и длительность приёма определяют инструкция на упаковке и рекомендация врача.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Homiladorlikda qaysi vitamin eng muhim? Odatda foliy kislotasi/folat, temir, yod va D vitamini eʼtiborda boʻladi, lekin aniq ehtiyoj ovqatlanish va tahlillarga bogʻliq — buni shifokor aytadi.",
            "Prenatal kompleksni qachon boshlash kerak? Foliy kislotasi boʻyicha tavsiya homilador boʻlishdan oldin boshlanadi (NIH ODS, EFSA), lekin qachon va qaysi mahsulotni boshlashni shifokor bilan kelishing.",
            "Prenatal vitamin bilan alohida temir yoki foliy kislotasini ichsam boʻladimi? Faqat shifokor hisob-kitobi bilan: jami miqdor yuqori chegaradan oshmasligi kerak.",
            "Vitamin ichsam, ovqatlanish shart emasmi? Yoʻq: qoʻshimcha ratsionni toʻldiradi, oʻrnini bosmaydi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Какие витамины самые важные при беременности? Обычно внимание уделяют фолиевой кислоте/фолату, железу, йоду и витамину D, но точная потребность зависит от питания и анализов — это определяет врач.",
            "Когда начинать пренатальный комплекс? Рекомендация по фолиевой кислоте начинается до наступления беременности (NIH ODS, EFSA), но когда и какой продукт начинать — согласуйте с врачом.",
            "Можно ли пить отдельное железо или фолиевую кислоту вместе с пренатальным комплексом? Только по расчёту врача: общее количество не должно превышать верхнюю границу.",
            "Если принимать витамины, можно не заботиться о питании? Нет: добавка дополняет рацион, а не заменяет его.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-prenatal-forte-60"],
    relatedArticleSlugs: [
      "homiladorlikda-qaysi-vitaminlar-kerak",
      "foliy-kislota-nima-uchun-kerak",
      "temir-nima-uchun-kerak",
      "vitamin-d-tahlili-25-oh-normasi",
    ],
  },
  {
    slug: "bolalar-vitaminlari-sirop-chaynaladigan-shipuchi",
    date: "2027-01-02",
    imageSeed: "bank-kids-tea",
    category: { uz: "Bolalar", ru: "Дети" },
    categoryKey: "kids",
    title: {
      uz: "Bolalar vitaminlari: sirop, chaynaladigan, shipuchi",
      ru: "Детские витамины: сироп, жевательные, шипучие",
    },
    excerpt: {
      uz: "Bolalar vitaminlari uch shaklda keladi: sirop, chaynaladigan tabletka va shipuchi. Yosh boʻyicha qaysi biri mos, shakl qanday farq qiladi, yorliqda nimaga qarash kerak (NIH ODS meʼyorlari) va 7 yoshdan Dr. Frei Kids haqida halol maʼlumot.",
      ru: "Детские витамины бывают в трёх формах: сироп, жевательные таблетки и шипучие. Какая подходит по возрасту, чем формы отличаются, на что смотреть на этикетке (нормы NIH ODS) и честно о Dr. Frei Kids с 7 лет.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: shakl yoshga qarab tanlanadi", ru: "Коротко: форма выбирается по возрасту" },
        paragraphs: {
          uz: [
            "Bolalar vitamini shakli ikki narsaga bogʻliq: bolaning yoshi va uning shakli qanday qabul qilishi. Kichik yoshdagi bolalarga odatda suyuq shakl (sirop, tomchi) mos; maktab yoshida chaynaladigan va shipuchi tabletkalar qulay. Eng muhimi — shakl emas, yorliqdagi yosh chegarasi va miqdor.",
            "Qoʻshimcha berishdan oldin bolaning ovqatlanishini koʻring va pediatr bilan maslahatlashing: koʻp bolalarga multivitamin umuman kerak boʻlmasligi mumkin, vitamin D esa alohida masala. Quyida har shaklning afzallik va ehtiyot tomonlari.",
          ],
          ru: [
            "Форма детских витаминов зависит от двух вещей: возраста ребёнка и того, как он её принимает. Малышам обычно подходит жидкая форма (сироп, капли); в школьном возрасте удобны жевательные и шипучие таблетки. Главное — не форма, а возрастное ограничение и количество на этикетке.",
            "Прежде чем давать добавку, посмотрите на питание ребёнка и посоветуйтесь с педиатром: многим детям мультивитамин может вообще не понадобиться, а витамин D — отдельный вопрос. Ниже — плюсы и осторожность для каждой формы.",
          ],
        },
      },
      {
        heading: { uz: "Sirop: kichik yoshdagilar uchun qulay", ru: "Сироп: удобен для малышей" },
        paragraphs: {
          uz: [
            "Sirop va tomchi yutish qiyin boʻlgan bolalarga qulay: dozani oʻlchov qoshiq yoki shprits bilan aniq berish mumkin. Kamchiligi: koʻpincha shakar yoki sirop asosi boʻladi, ochilgach saqlash muddati cheklangan, dozalash xatosi ehtimoli bor.",
            "Yorliqda yosh chegarasini, bir doza hajmini va ochilgandan keyingi saqlash muddatini tekshiring. Sirop yoki tomchi uchun doza bolaning yoshiga qarab oʻzgaradi — shuning uchun qadoqdagi yoʻriqnoma yoki pediatr aytgan miqdorga amal qiling. Hozir katalogimizda 7 yoshgacha moʻljallangan sirop yoki tomchi mahsulot yoʻq — bunday yoshdagi bola uchun qoʻshimchani pediatr bilan tanlang.",
          ],
          ru: [
            "Сироп и капли удобны детям, которым трудно глотать: дозу можно точно отмерить ложкой или шприцем. Минусы: часто содержат сахар или сиропную основу, после вскрытия срок хранения ограничен, возможна ошибка дозировки.",
            "Проверьте на этикетке возрастное ограничение, объём одной дозы и срок хранения после вскрытия. Доза сиропа или капель зависит от возраста ребёнка — поэтому следуйте инструкции на упаковке или количеству, которое назвал педиатр. Сейчас в нашем каталоге нет сиропа или капель для детей младше 7 лет — для такого возраста добавку подбирайте с педиатром.",
          ],
        },
      },
      {
        heading: { uz: "Chaynaladigan tabletka va marmelad", ru: "Жевательные таблетки и мармелад" },
        paragraphs: {
          uz: [
            "Chaynaladigan shakl bolalarga yoqadi, lekin shu sababli ehtiyot kerak: tatli taʼm tufayli bola uni konfet deb oʻylab koʻp yeb qoʻyishi mumkin. Vitamin A, D, temir kabi moddalar uchun yuqori chegaralar bor, shuning uchun qadoqni bolalar yetmaydigan joyda saqlang va miqdorni kattalar beradi.",
            "Kichik yoshdagi bolalar uchun qattiq va yopishqoq shakllar boʻgʻilish xavfi tugʻdirishi mumkin — yorliqdagi yosh chegarasiga qatʼiy amal qiling. Shakar miqdori ham yorliqda koʻrsatiladi: tish salomatligi uchun uni hisobga oling va vitaminni ichgach tishni tozalash odatini saqlang.",
          ],
          ru: [
            "Жевательная форма нравится детям, но именно поэтому нужна осторожность: из-за сладкого вкуса ребёнок может принять её за конфету и съесть слишком много. Для таких веществ, как витамин A, D, железо, есть верхние границы, поэтому храните упаковку в недоступном для детей месте, а количество выдаёт взрослый.",
            "Для маленьких детей твёрдые и липкие формы могут создавать риск удушья — строго соблюдайте возрастное ограничение на этикетке. Количество сахара тоже указано на этикетке: учитывайте его для здоровья зубов и сохраняйте привычку чистить зубы.",
          ],
        },
      },
      {
        heading: { uz: "Shipuchi tabletka: Dr. Frei Kids misolida", ru: "Шипучие таблетки: на примере Dr. Frei Kids" },
        paragraphs: {
          uz: [
            "Shipuchi tabletka suvda eriydi va ichimlik sifatida ichiladi — tabletka yutish shart emas. Dr. Frei Kids yorligʻiga koʻra: 7 yoshdan, bitta tabletka 200 ml suvga; 12 ta vitamin (A, B1, B2, B3, B5, B6, B9, B12, C, D3, E, H) va kalsiy; bitta tabletkada kalsiy 200 mg, D3 2,3 mkg, B1 1,25 mg.",
            "Taqqoslash uchun NIH ODS meʼyorlari: 4–8 yoshda kalsiy 1000 mg, 9–18 yoshda 1300 mg; 1–18 yoshda vitamin D 15 mkg (600 ME). Yaʼni bitta tabletka kunlik meʼyorning faqat bir qismini beradi — bu toʻliq ovqatlanish oʻrnini bosmaydi, balki yetishmayotgan qismini toʻldirishi mumkin. Ichishdan oldin yorliqdagi tartibni oʻqing; boshqa multivitamin yoki D vitamini bilan birga ichmang.",
            "Shipuchi shaklda suyuqlik ham beriladi: kuniga suv ichish odatini qoʻllab-quvvatlaydi. Mahsulot 7 yoshgacha moʻljallanmagan — undan yosh bolaga bermang.",
          ],
          ru: [
            "Шипучая таблетка растворяется в воде и принимается как напиток — глотать таблетку не нужно. По этикетке Dr. Frei Kids: с 7 лет, одна таблетка на 200 мл воды; 12 витаминов (A, B1, B2, B3, B5, B6, B9, B12, C, D3, E, H) и кальций; в одной таблетке кальций 200 мг, D3 2,3 мкг, B1 1,25 мг.",
            "Для сравнения нормы NIH ODS: в 4–8 лет кальций 1000 мг, в 9–18 лет 1300 мг; в 1–18 лет витамин D 15 мкг (600 МЕ). То есть одна таблетка даёт лишь часть суточной нормы — она не заменяет полноценное питание, а может дополнить недостающее. Перед приёмом прочитайте схему на этикетке; не принимайте вместе с другим мультивитамином или витамином D.",
            "Шипучая форма ещё и добавляет жидкость: поддерживает привычку пить воду. Продукт не предназначен для детей младше 7 лет — не давайте его более маленьким.",
          ],
        },
      },
      {
        heading: { uz: "Yorliqda nimaga qarash kerak", ru: "На что смотреть на этикетке" },
        paragraphs: {
          uz: [
            "Yosh chegarasi — birinchi. Keyin: har bir moddaning miqdori (mg, mkg), kunlik qiymatga nisbatan foizi, shakar va boʻyoqlar, allergenlar, bir doza hajmi. Bir nechta mahsulot (multivitamin + D + baliq moyi) ichirsangiz, vitamin A, D va temirning jami miqdorini qoʻshing.",
            "Bolaning surunkali kasalligi boʻlsa, dori ichayotgan boʻlsa yoki ishtahasi uzoq vaqt past boʻlsa, qoʻshimcha tanlashdan oldin pediatrga murojaat qiling. Vitamin D haqida alohida: «bolalarga vitamin D qancha va qachon» maqolasida yosh boʻyicha meʼyorlar yozilgan.",
          ],
          ru: [
            "Первое — возрастное ограничение. Затем: количество каждого вещества (мг, мкг), процент суточного значения, сахар и красители, аллергены, объём одной дозы. Если даёте несколько продуктов (мультивитамин + D + рыбий жир), складывайте общее количество витаминов A, D и железа.",
            "Если у ребёнка хроническое заболевание, он принимает лекарства или у него долго плохой аппетит, обратитесь к педиатру до выбора добавки. Про витамин D — отдельно: в статье «Витамин D детям: сколько и когда» описаны нормы по возрасту.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Bolaga qaysi shakl yaxshiroq? Yoshiga va qanday qabul qilishiga bogʻliq: kichiklarga suyuq, maktab yoshida chaynaladigan yoki shipuchi. Asosiysi — yorliqdagi yosh chegarasi.",
            "Dr. Frei Kids nechchi yoshdan? Yorliqqa koʻra 7 yoshdan, bir tabletka 200 ml suvga.",
            "Bolaga vitamin har kuni berish shartmi? Ovqatlanishi toʻliq boʻlsa, koʻpincha shart emas; qaror pediatr bilan qabul qilinadi.",
            "Bir vaqtda ikki xil vitamin berish mumkinmi? Faqat jami miqdorni hisoblab, pediatr bilan kelishgan holda.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Какая форма лучше для ребёнка? Зависит от возраста и того, как он принимает: малышам жидкая, школьникам жевательная или шипучая. Главное — возрастное ограничение на этикетке.",
            "С какого возраста Dr. Frei Kids? По этикетке с 7 лет, одна таблетка на 200 мл воды.",
            "Обязательно ли давать ребёнку витамины каждый день? При полноценном питании часто нет; решение принимается вместе с педиатром.",
            "Можно ли давать два вида витаминов одновременно? Только посчитав общее количество и согласовав с педиатром.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-kids-multivitamins-20"],
    relatedArticleSlugs: [
      "bolalar-uchun-vitaminlar-yoshga-qarab",
      "vitamin-d-bolalarga-qancha-va-qachon",
      "shipuchi-vitaminlar-qanday-ichiladi",
      "maktab-oquvchilari-va-osmirlar-uchun-vitaminlar",
    ],
  },
];
