import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-29. General guidance only, no promise of effect (blog.test.ts runs the claim
  checks). Sources: EFSA authorised health claims (Reg. EU 432/2012: vitamin C and normal collagen
  formation; magnesium and normal muscle function; vitamin A and zinc and normal vision), NIH ODS
  magnesium fact sheet (RDA, 350 mg UL from supplements), NIH/AREDS2 study design for lutein and
  zeaxanthin. Label amounts are the ones in shopflow/mock.ts.
  Topics chosen because they have no article of their own yet: collagen types and choosing,
  lutein food sources and amounts, leg cramps and magnesium.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026n: RawArticle[] = [
  {
    slug: "kollagen-turlari-va-qanday-tanlash",
    date: "2026-12-29",
    imageSeed: "blog-collagen",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "vitamins",
    title: {
      uz: "Kollagen turlari: qanday tanlash kerak",
      ru: "Виды коллагена: как выбрать добавку",
    },
    excerpt: {
      uz: "Kollagen kukuni, kapsula yoki suyuqlik; mol va dengiz kollageni; I, II va III tur. Yorliqda nimaga qarash kerak, bir porsiyada necha gramm boʻlishi va C vitamini nima uchun tilga olinishi haqida.",
      ru: "Коллаген в порошке, капсулах или жидкости; бычий и морской; I, II и III типы. На что смотреть на этикетке, сколько граммов в порции и почему рядом упоминают витамин C.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: nimaga qarab tanlanadi", ru: "Коротко: по чему выбирать" },
        paragraphs: {
          uz: [
            "Kollagen qoʻshimchasini tanlashda toʻrtta narsa muhim: kollagen gidrolizlangan (peptid shaklida) ekanligi, bir porsiyadagi gramm miqdori, manbasi (mol, dengiz yoki boshqa) va shakar, taʼm beruvchi hamda boshqa qoʻshimchalar bor-yoʻqligi. «Eng yaxshi tur» degan yagona javob yoʻq: tur nomi emas, yorliqdagi aniq maʼlumot va sizning ehtiyojingiz hal qiladi.",
            "Kollagen — organizmdagi asosiy tuzilma oqsili. Qoʻshimcha sifatida ichilganda u boshqa oqsillar kabi hazm boʻladi: aminokislotalar va kichik peptidlarga ajraladi. Shu sababli «kollagen aynan teriga yoki boʻgʻimga boradi» deb vaʼda berib boʻlmaydi, va tadqiqotlar natijalari ham bir xil emas. Quyida — tanlashni osonlashtiradigan oddiy tartib.",
            "Yorliqni oʻqish uchun qisqa roʻyxat: 1) «gidrolizlangan kollagen» yoki «kollagen peptidlari» yozilganmi; 2) bir porsiya necha gramm va bankada nechta porsiya; 3) manba (mol, baliq, parranda) koʻrsatilganmi; 4) shakar, tatlandirgich, boʻyoq va taʼm beruvchilar bormi; 5) ishlab chiqaruvchi, partiya raqami, yaroqlilik muddati va saqlash shartlari bormi. Shu besh nuqta tanlovning katta qismini hal qiladi.",
            "Narxlarni taqqoslaganda bankaning umumiy narxini emas, bir porsiya narxini hisoblang: umumiy vazn va porsiya hajmi mahsulotlarda ancha farq qiladi. Masalan, 10 g lik porsiyada 24 porsiyali banka 24 kunga yetadi; 5 g lik porsiyada esa xuddi shu vazn ikki barobar uzoqqa yetadi, lekin kunlik miqdor ham ikki barobar kam boʻladi.",
          ],
          ru: [
            "При выборе добавки с коллагеном важны четыре вещи: гидролизован ли коллаген (в виде пептидов), сколько граммов в одной порции, из чего он получен (бык, морская рыба или другое) и есть ли сахар, ароматизаторы и другие добавки. Единственного «лучшего вида» не существует: решает не название типа, а точные данные на этикетке и ваша задача.",
            "Коллаген — основной структурный белок организма. Когда его принимают как добавку, он усваивается как любой другой белок: расщепляется до аминокислот и небольших пептидов. Поэтому нельзя обещать, что коллаген «пойдёт именно в кожу или в суставы», а результаты исследований неоднозначны. Ниже — простой порядок, который упрощает выбор.",
            "Короткий список для чтения этикетки: 1) указано ли «гидролизованный коллаген» или «пептиды коллагена»; 2) сколько граммов в порции и сколько порций в банке; 3) указан ли источник (бык, рыба, птица); 4) есть ли сахар, подсластители, красители и ароматизаторы; 5) есть ли производитель, номер партии, срок годности и условия хранения. Эти пять пунктов решают большую часть выбора.",
            "При сравнении цен считайте не цену банки, а цену одной порции: общий вес и размер порции у разных продуктов сильно отличаются. Например, при порции 10 г банка на 24 порции хватает на 24 дня; при порции 5 г тот же вес хватит вдвое дольше, но и суточное количество будет вдвое меньше.",
          ],
        },
      },
      {
        heading: { uz: "I, II va III tur: nima farqi bor", ru: "Типы I, II и III: в чём разница" },
        paragraphs: {
          uz: [
            "Organizmda koʻp kollagen turi bor. Eng keng tarqalganlari: I tur — teri, paylar va suyakda; II tur — boʻgʻim togʻayida; III tur — qon tomirlari devori va terida I tur bilan birga uchraydi. Qoʻshimcha yorligʻida koʻpincha «I va III tur» yoki «II tur» deb yoziladi.",
            "Bu yozuv manba haqida maʼlumot beradi: mol terisi va suyagidan odatda I va III tur, parranda togʻayidan II tur olinadi. Lekin «II tur ichsam, togʻayimga boradi» degan xulosa tabiiy ravishda kelib chiqmaydi: hazm jarayonida oqsil baribir mayda boʻlaklarga ajraladi. Tur yozuvini manba va tarkib haqidagi maʼlumot deb qabul qiling, natija kafolati deb emas.",
            "Tadqiqotlar haqida ham ehtiyotkor boʻlish kerak. Baʼzi kichik tadqiqotlarda teri yoki boʻgʻim koʻrsatkichlarida oʻzgarishlar haqida xabar berilgan, ammo ular ishtirokchilar soni, davomiyligi, ishlatilgan mahsulot va moliyalashtirish manbai jihatidan bir-biridan farq qiladi. Shuning uchun umumiy «sinovdan oʻtgan» iborasi oʻrniga aniq tadqiqot shartlariga qarash kerak.",
            "Amaliy xulosa: kollagenni oqsil manbai va ratsionga qoʻshimcha deb qabul qiling, «yoshartiruvchi» yoki «boʻgʻim uchun maxsus» vosita deb emas. Agar boʻgʻim yoki teri bilan bogʻliq shikoyat boʻlsa, sababini shifokor aniqlaydi.",
          ],
          ru: [
            "В организме много видов коллагена. Самые распространённые: I тип — в коже, сухожилиях и костях; II тип — в хряще суставов; III тип — в стенках сосудов и в коже вместе с I типом. На этикетках часто пишут «I и III типы» или «II тип».",
            "Эта надпись говорит об источнике: из шкуры и костей быка обычно получают I и III типы, из хряща птицы — II тип. Но вывод «приму II тип — он попадёт в мой хрящ» напрашивается зря: при пищеварении белок всё равно расщепляется на мелкие фрагменты. Воспринимайте указание типа как сведения об источнике и составе, а не как гарантию результата.",
            "Исследования тоже нужно оценивать осторожно. В некоторых небольших работах сообщали об изменениях показателей кожи или суставов, но они различаются по числу участников, длительности, использованному продукту и источнику финансирования. Поэтому вместо общей фразы «проверено исследованиями» стоит смотреть на конкретные условия исследования.",
            "Практический вывод: воспринимайте коллаген как источник белка и дополнение к рациону, а не как «омолаживающее» или «специально для суставов» средство. Если есть жалобы на суставы или кожу, причину определяет врач.",
          ],
        },
      },
      {
        heading: { uz: "Mol, dengiz yoki boshqa manba", ru: "Бычий, морской или другой источник" },
        paragraphs: {
          uz: [
            "Kollagen asosan mol (qoramol), baliq (dengiz) va parranda manbalaridan olinadi. Dengiz kollageni baliq terisi yoki tarozisidan tayyorlanadi; baliqqa allergiyasi borlar uchun yorliqdagi allergen maʼlumotiga alohida eʼtibor kerak. Mol kollagenida esa dinlar va shaxsiy ovqatlanish qoidalariga mos kelishi boʻyicha ishlab chiqaruvchi maʼlumoti muhim.",
            "Manba yorliqda aniq yozilmagan boʻlsa, ishlab chiqaruvchi yoki sotuvchidan soʻrash oqilona. Sifatning aniq belgisi — yorliqdagi maʼlumotning toʻliqligi: tarkib, gramm miqdori, ishlab chiqaruvchi, yaroqlilik muddati va saqlash shartlari.",
          ],
          ru: [
            "Коллаген получают в основном из говядины (крупный рогатый скот), рыбы (морской) и птицы. Морской коллаген делают из кожи или чешуи рыбы; людям с аллергией на рыбу нужно особенно внимательно читать данные об аллергенах. Для бычьего коллагена важны сведения производителя, соответствующие религиозным и личным пищевым правилам.",
            "Если источник на этикетке не указан, разумно уточнить его у производителя или продавца. Надёжный признак качества — полнота сведений на упаковке: состав, граммы, производитель, срок годности и условия хранения.",
          ],
        },
      },
      {
        heading: { uz: "Kukun, kapsula yoki suyuqlik", ru: "Порошок, капсулы или жидкость" },
        paragraphs: {
          uz: [
            "Asosiy farq — bir porsiyadagi miqdor. Kapsulada odatda bor-yoʻgʻi 0,5–1 g sigʻadi, shuning uchun tadqiqotlarda uchraydigan bir necha gramm miqdorga yetish uchun koʻp kapsula kerak boʻladi. Kukunda bir porsiya bitta oʻlchov qoshigʻi bilan olinadi, suyuq shakllarda esa shakar va taʼm beruvchilar koʻp uchrashi mumkin — tarkibini oʻqing.",
            "Swiss Energy Nature Collagen — kukun shaklida: 240 g banka, 24 porsiya, bir porsiyada 10 g gidrolizlangan kollagen peptidlari, shakarsiz, laktoza va glyutensiz, taʼmi neytral. Uni suv, choy, smuzi yoki qatiqqa aralashtirish mumkin. Qadoqdagi koʻrsatmaga amal qiling.",
            "Kukunni aralashtirishda sovuq yoki iliq suyuqlikdan foydalaning va yaxshilab chayqating yoki aralashtiring; issiq ichimlikda ham ishlatsa boʻladi, ammo qadoqdagi koʻrsatmani tekshiring. Bankani quruq, qorongʻi, bolalar yetolmaydigan joyda saqlang va har safar mahkam yoping: kukun namlikni tortib, yopishib qolishi mumkin.",
            "Odatni oson saqlash uchun kollagenni har kuni bir xil ichimlik bilan, masalan ertalabki qahva yoki kechki choy bilan ichish mumkin. Asosiysi — miqdorni oʻlchov qoshigʻi bilan aniq olish va kunlik oqsil hisobini unutmaslik.",
          ],
          ru: [
            "Главное различие — количество в одной порции. В капсулу обычно помещается всего 0,5–1 г, поэтому чтобы набрать несколько граммов, которые встречаются в исследованиях, нужно много капсул. В порошке порция отмеряется одной мерной ложкой, а в жидких формах часто есть сахар и ароматизаторы — читайте состав.",
            "Swiss Energy Nature Collagen — порошок: банка 240 г, 24 порции, в порции 10 г гидролизованных пептидов коллагена, без сахара, лактозы и глютена, нейтральный вкус. Его можно размешать в воде, чае, смузи или йогурте. Следуйте инструкции на упаковке.",
            "Для смешивания используйте холодную или тёплую жидкость и хорошо размешайте или взболтайте; можно и в горячем напитке, но сверьтесь с инструкцией на упаковке. Храните банку в сухом тёмном месте, недоступном для детей, и каждый раз плотно закрывайте: порошок может впитывать влагу и слипаться.",
            "Чтобы привычка закрепилась, можно принимать коллаген каждый день с одним и тем же напитком, например с утренним кофе или вечерним чаем. Главное — точно отмерять количество мерной ложкой и не забывать о суточном белке.",
          ],
        },
      },
      {
        heading: { uz: "C vitamini nima uchun tilga olinadi", ru: "Почему упоминают витамин C" },
        paragraphs: {
          uz: [
            "EFSA tasdiqlagan formulaga koʻra, C vitamini kollagenning normal hosil boʻlishiga hissa qoʻshadi va shu orqali qon tomirlari, suyak, togʻay, milk, tish va terining normal ishlashiga yordam beradi. Bu kollagen qoʻshimchasining oʻzi haqidagi daʼvo emas, balki organizm kollagen hosil qilishi uchun C vitamini kerakligi haqida.",
            "Amalda bu — ratsionda C vitaminli mahsulotlar (sitrus, bolgʻar qalampiri, kivi) yetarli boʻlishi muhimligini bildiradi. Agar ovqatdan olish qiyin boʻlsa, Swiss Energy Vitamin C kabi alohida mahsulot haqida shifokor yoki farmatsevt bilan maslahatlashish mumkin.",
          ],
          ru: [
            "По разрешённой EFSA формулировке, витамин C способствует нормальному образованию коллагена и тем самым нормальной работе сосудов, костей, хрящей, дёсен, зубов и кожи. Это не заявление о самой добавке с коллагеном, а напоминание, что для образования коллагена организму нужен витамин C.",
            "На практике это значит: в рационе должно хватать продуктов с витамином C (цитрусовые, болгарский перец, киви). Если получить его из еды трудно, об отдельном продукте, например Swiss Energy Vitamin C, можно посоветоваться с врачом или фармацевтом.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar ehtiyot boʻlishi kerak", ru: "Кому стоит быть осторожнее" },
        paragraphs: {
          uz: [
            "Baliq, mol yoki boshqa manbaga allergiyasi borlar tarkib va allergen yozuvini diqqat bilan oʻqishi kerak. Homiladorlik va emizish davrida, surunkali kasalliklar (ayniqsa buyrak) boʻlsa yoki dori ichayotgan boʻlsangiz, qoʻshimchani boshlashdan oldin shifokor bilan maslahatlashing. Kollagen oqsil ekanini va kunlik oqsil hisobiga kirishini unutmang.",
            "Natijaga kafolat yoʻq: terining holati, boʻgʻimlar va soch yosh, ovqatlanish, uyqu, quyosh taʼsiri va genetikaga bogʻliq. Qoʻshimcha shu omillarning oʻrnini bosmaydi.",
          ],
          ru: [
            "Тем, у кого аллергия на рыбу, говядину или другой источник, нужно внимательно читать состав и пометки об аллергенах. При беременности и кормлении, хронических заболеваниях (особенно почек) или приёме лекарств перед началом проконсультируйтесь с врачом. Помните, что коллаген — белок, и он входит в суточный белок.",
            "Результат гарантировать нельзя: состояние кожи, суставов и волос зависит от возраста, питания, сна, солнца и наследственности. Добавка не заменяет эти факторы.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Kollagenning qaysi turi eng yaxshi? Yagona «eng yaxshi» tur yoʻq: yorliqdagi manba, gidrolizlanganligi va bir porsiyadagi miqdorga qarang.",
            "Gidrolizlangan kollagen nima? Oqsil mayda peptidlarga ajratilgan shakl; suvda yaxshi eriydi va taʼmi neytral boʻladi.",
            "Kapsula yoki kukun? Kunlik miqdorni olish uchun kukun qulayroq, chunki kapsulada bir porsiyaga kam gramm sigʻadi.",
            "C vitamini bilan birga ichish kerakmi? Majburiy emas; asosiysi — ratsionda C vitamini yetarli boʻlishi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Какой тип коллагена лучший? Единого «лучшего» типа нет: смотрите на источник, гидролизованность и количество в порции на этикетке.",
            "Что такое гидролизованный коллаген? Форма, в которой белок разделён на мелкие пептиды; она хорошо растворяется и нейтральна на вкус.",
            "Капсулы или порошок? Чтобы получить суточное количество, удобнее порошок: в капсуле помещается мало граммов.",
            "Нужно ли принимать вместе с витамином C? Обязательного правила нет; главное, чтобы витамина C хватало в рационе.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-nature-collagen", "swiss-energy-vitamin-c-20"],
    relatedArticleSlugs: ["kollagen-qanday-ichiladi", "vitamin-c-qancha-kerak", "ayollar-uchun-vitaminlar-qanday-tanlash"],
  },
  {
    slug: "lyutein-qaysi-mahsulotlarda-bor-va-qancha-kerak",
    date: "2026-12-29",
    imageSeed: "bank-folate-spinach",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "vitamins",
    title: {
      uz: "Lyutein qaysi mahsulotlarda bor va qancha kerak",
      ru: "Лютеин: в каких продуктах и сколько нужно",
    },
    excerpt: {
      uz: "Lyutein va zeaksantin — ismaloq, karam, makkajoʻxori va tuxum sarigʻida uchraydigan karotinoidlar. Ularning ovqatdagi manbalari, rasmiy kunlik meʼyor yoʻqligi, yorliqdagi miqdorlar farqi va qoʻshimcha haqida oʻylashdan oldin nimani bilish kerak.",
      ru: "Лютеин и зеаксантин — каротиноиды, которые есть в шпинате, капусте, кукурузе и яичном желтке. Их источники в еде, почему нет официальной суточной нормы, чем различаются количества на этикетках и что знать, прежде чем думать о добавке.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: lyutein eng koʻp qayerda", ru: "Коротко: где больше всего лютеина" },
        paragraphs: {
          uz: [
            "Lyutein va zeaksantin eng koʻp toʻq yashil bargli sabzavotlarda — ismaloq, karam (kale), brokkoli va ukrop-petrushkada — hamda makkajoʻxori, noʻxat, qovoqcha va tuxum sarigʻida uchraydi. Ular yogʻda eriydi, shuning uchun bu mahsulotlarni oz miqdorda oʻsimlik yogʻi bilan isteʼmol qilish soʻrilishga yordam beradi.",
            "Muhim eslatma: lyutein uchun rasmiy tavsiya etilgan kunlik meʼyor (RDA) belgilanmagan. Shuning uchun «kuniga aynan shuncha mg kerak» degan raqam ishonchli emas. Quyida ovqat manbalari, yorliqlardagi miqdorlar farqi va qoʻshimcha haqida oʻylashdan oldin nimani hisobga olish kerakligi.",
          ],
          ru: [
            "Больше всего лютеина и зеаксантина в тёмно-зелёных листовых овощах — шпинате, капусте кале, брокколи и зелени (укроп, петрушка), а также в кукурузе, горохе, кабачках и яичном желтке. Они жирорастворимы, поэтому употребление этих продуктов с небольшим количеством растительного масла помогает усвоению.",
            "Важное замечание: для лютеина не установлена официальная рекомендуемая суточная норма (RDA). Поэтому цифры вроде «нужно ровно столько мг в день» ненадёжны. Ниже — источники в еде, различия количеств на этикетках и что учесть, прежде чем думать о добавке.",
          ],
        },
      },
      {
        heading: { uz: "Lyutein va zeaksantin nima", ru: "Что такое лютеин и зеаксантин" },
        paragraphs: {
          uz: [
            "Bular karotinoidlar guruhidagi oʻsimlik pigmentlari. Organizm ularni oʻzi hosil qila olmaydi, ovqat orqali oladi. Koʻzning sariq dogʻida (makula) ikkala pigment ham uchraydi, shu sababli ular koʻz bilan bogʻliq mavzularda koʻp tilga olinadi.",
            "Bu «ularni koʻp ichsam, koʻzim yaxshi koʻradi» degani emas. Koʻrish uchun EFSA tasdiqlagan formulalar boshqa moddalarga tegishli: A vitamini va sink koʻrishning normal holatini saqlashga hissa qoʻshadi. Lyutein uchun bunday tasdiqlangan koʻz daʼvosi EFSA roʻyxatida yoʻq.",
            "Karotinoidlar rangli oʻsimlik pigmentlari boʻlib, ularning yuzdan ortigʻi ovqatda uchraydi. Lyutein va zeaksantin shu oilaga kiradi va oʻsimlik rangi (sariq, toʻq yashil) bilan bogʻliq. Rangi toʻq mahsulot albatta koʻp lyutein tutadi degani emas, lekin bargli sabzavotlar bu borada eng boy guruhlardan biri.",
            "Ekran bilan koʻp ishlaydigan odam uchun koʻz charchogʻi — tabiiy holat. Bu holatda qoʻshimchadan oldin amaliy odatlar muhim: har 20 daqiqada uzoqqa qarash, ekran yorugʻligini xonaga moslash, ravshan joyda ishlash va uyquga vaqt ajratish.",
          ],
          ru: [
            "Это растительные пигменты из группы каротиноидов. Организм не вырабатывает их сам и получает с пищей. Оба пигмента встречаются в жёлтом пятне сетчатки (макуле), поэтому о них часто говорят в темах, связанных со зрением.",
            "Но это не значит, что «чем больше выпью, тем лучше буду видеть». Разрешённые EFSA формулировки о зрении относятся к другим веществам: витамин A и цинк способствуют поддержанию нормального зрения. Для лютеина такой разрешённой формулировки о зрении в списке EFSA нет.",
            "Каротиноиды — окрашенные растительные пигменты, их известно более сотни видов. Лютеин и зеаксантин относятся к этому семейству и связаны с цветом растений (жёлтым, тёмно-зелёным). Тёмный цвет продукта не значит, что в нём обязательно много лютеина, но листовые овощи — одна из самых богатых групп.",
            "Для человека, который много работает за экраном, усталость глаз — естественное состояние. Здесь до добавки важны практические привычки: каждые 20 минут смотреть вдаль, подбирать яркость экрана под комнату, работать при хорошем свете и выделять время на сон.",
          ],
        },
      },
      {
        heading: { uz: "Ovqat manbalari va qanday isteʼmol qilish", ru: "Источники в еде и как их употреблять" },
        paragraphs: {
          uz: [
            "Amaliy roʻyxat: ismaloq, karam, brokkoli, salat barglari, ukrop va petrushka, makkajoʻxori, yashil noʻxat, qovoqcha, tuxum sarigʻi, apelsin rangli qalampir. Pishirish bilan karotinoidlar koʻpincha yaxshiroq soʻriladi, ammo uzoq qaynatish tarkibni suvga oʻtkazib yuboradi — bugʻda yoki qisqa pishirish qulay.",
            "Tuxum sarigʻida lyutein miqdori bargli sabzavotlarga qaraganda kam, ammo yogʻ bilan birga boʻlgani uchun soʻrilishi qulay. Har kuni bir-ikki porsiya bargli sabzavot boʻlsa, ratsion yetarli koʻrinadi; aniq raqam kerak boʻlsa, mahsulot jadvallariga yoki dietologga murojaat qiling.",
            "Namunaviy kun: nonushtada tuxum va yashil salat, tushlikda ismaloqli yoki karamli shoʻrva, kechki ovqatda bugʻda pishirilgan brokkoli yoki qovoqcha. Bunday ratsion oʻz-oʻzidan ancha miqdorda karotinoid beradi va maxsus qoʻshimcha talab qilmaydi.",
            "Sabzavotlarni yangi yoki tez muzlatilgan holda ishlatsa boʻladi. Eng muhimi — xilma-xillik: yashil, sariq va toʻq sariq sabzavotlarning har biri turli karotinoidlar beradi.",
          ],
          ru: [
            "Практический список: шпинат, капуста кале, брокколи, листовой салат, укроп и петрушка, кукуруза, зелёный горошек, кабачки, яичный желток, оранжевый перец. Каротиноиды после приготовления часто усваиваются лучше, но долгая варка уводит их в воду, поэтому удобнее готовить на пару или недолго.",
            "В яичном желтке лютеина меньше, чем в листовых овощах, но он идёт вместе с жиром, что удобно для усвоения. Если каждый день есть одна-две порции листовых овощей, рацион выглядит достаточным; точные цифры можно найти в таблицах продуктов или у диетолога.",
            "Пример дня: на завтрак яйцо и зелёный салат, на обед суп со шпинатом или капустой, на ужин брокколи или кабачки на пару. Такой рацион сам по себе даёт заметное количество каротиноидов и не требует специальной добавки.",
            "Овощи можно использовать свежие или быстрозамороженные. Главное — разнообразие: зелёные, жёлтые и оранжевые овощи дают разные каротиноиды.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimchalarda miqdor nega farq qiladi", ru: "Почему количества в добавках различаются" },
        paragraphs: {
          uz: [
            "Tadqiqotlarda, masalan, AREDS2 loyihasida, koʻzning yosh bilan bogʻliq kasalligi boʻlgan odamlarda kuniga 10 mg lyutein va 2 mg zeaksantin oʻrganilgan. Bu tadqiqot sharti, umumiy aholiga tavsiya emas. Yorliqdagi raqamlar mahsulotdan mahsulotga ancha farq qiladi.",
            "Bizning katalogda: Swiss Energy Visiovit tarkibida 6 mg lyutein, 0,5 mg zeaksantin, 50 mg chernika ekstrakti, 800 mkg A vitamini, 7,6 mg E vitamini va 6 mg sink bor. Dr. Frei Gold shipuchi tabletkasida esa lyutein 50 mkg (0,05 mg) — bu A, C, E vitaminlari, sink va boshqa moddalar bilan umumiy kompleksning bir qismi. Yaʼni ikki mahsulot turli maqsadda tuzilgan: birinchisida lyutein asosiy tarkib, ikkinchisida u qoʻshimcha komponent. Mahsulotlarni taqqoslaganda raqamlarni yonma-yon qoʻying.",
            "Yana bir nuqta: yorliqdagi miqdor mahsulot ichidagi shaklga bogʻliq boʻlishi mumkin, shuning uchun aniq taqqoslash uchun yorliqdagi «lyutein, mg» qatoriga qarang. Ikki mahsulotni «koʻz uchun» degan umumiy yozuvga qarab emas, raqamga qarab solishtiring.",
            "Qoʻshimcha kerak yoki kerak emasligini sizning ratsioningiz, ekran bilan ishlash vaqtingiz, yoshingiz va shifokor koʻrigi hal qiladi. Koʻzda shikoyat boʻlsa, qoʻshimcha tanlashdan oldin koʻz shifokoriga koʻrinish kerak.",
          ],
          ru: [
            "В исследованиях, например в проекте AREDS2, у людей с возрастным заболеванием глаз изучали 10 мг лютеина и 2 мг зеаксантина в сутки. Это условия исследования, а не рекомендация для всех. Цифры на этикетках разных продуктов заметно различаются.",
            "В нашем каталоге: в Swiss Energy Visiovit — 6 мг лютеина, 0,5 мг зеаксантина, 50 мг экстракта черники, 800 мкг витамина A, 7,6 мг витамина E и 6 мг цинка. В шипучих таблетках Dr. Frei Gold лютеина 50 мкг (0,05 мг) — это часть общего комплекса с витаминами A, C, E, цинком и другими веществами. То есть продукты задуманы для разных задач: в первом лютеин — основной компонент, во втором — дополнительный. Сравнивая продукты, сопоставляйте цифры рядом.",
            "Ещё один момент: количество на этикетке может зависеть от формы вещества внутри продукта, поэтому для точного сравнения смотрите строку «лютеин, мг». Сравнивайте два продукта по цифре, а не по общей надписи «для глаз».",
            "Нужна ли добавка, решают ваш рацион, время работы за экраном, возраст и осмотр врача. Если есть жалобы на глаза, перед выбором добавки нужно показаться офтальмологу.",
          ],
        },
      },
      {
        heading: { uz: "A vitamini va yuqori chegara", ru: "Витамин A и верхний предел" },
        paragraphs: {
          uz: [
            "Koʻz uchun moʻljallangan mahsulotlarda koʻpincha A vitamini ham boʻladi. A vitamini yogʻda eriydi va ortiqcha miqdori organizmda toʻplanadi, shuning uchun yuqori chegarasi bor. Bir nechta vitamin kompleksini birga ichsangiz, A vitamini yigʻindisini yorliqlardan hisoblang. Batafsil: «Vitaminlarni ortiqcha ichish: yuqori chegaralar» maqolasi.",
            "Homiladorlikni rejalashtirayotganlar yoki homilador ayollar A vitamini miqdori boʻyicha alohida ehtiyot boʻlishi kerak: yorliqdagi miqdorni shifokor bilan tekshiring. Qoʻshimchani oddiy ovqatlanish va koʻzni ekran charchogʻidan asrash odatlari bilan almashtirib boʻlmaydi.",
            "Yana bir amaliy maslahat: yorliqda A vitamini «mkg RAE» yoki «retinol ekvivalenti» yozilgan boʻlishi mumkin; birliklarni bir-biriga aralashtirmasdan solishtiring. Beta-karotin shaklidagi A vitamini retinolga qaraganda ehtiyotkorroq, ammo baribir yorliqdagi umumiy miqdorni hisoblab borgan maʼqul.",
            "Agar siz allaqachon multivitamin ichayotgan boʻlsangiz, yangi mahsulotni qoʻshishdan oldin ikki yorliqdagi A, E vitaminlari va sink miqdorini bir jadvalga yozib chiqing: shunda takrorlanish va ortiqcha miqdor koʻrinib turadi.",
          ],
          ru: [
            "В продуктах «для глаз» часто есть и витамин A. Он жирорастворим, его излишек накапливается в организме, поэтому у него есть верхний предел. Если вы принимаете несколько комплексов, сложите витамин A по этикеткам. Подробнее — в статье «Витамины в избытке: верхние пределы».",
            "Тем, кто планирует беременность или беременна, нужно особенно внимательно относиться к количеству витамина A: сверьте его с врачом. Добавка не заменяет нормальное питание и привычки, которые берегут глаза от усталости за экраном.",
            "Ещё один практический совет: на этикетке витамин A может быть указан в «мкг RAE» или как «ретиноловый эквивалент»; сравнивайте единицы, не смешивая их. Витамин A в форме бета-каротина осторожнее ретинола, но всё равно разумно считать общее количество по этикеткам.",
            "Если вы уже принимаете мультивитамин, прежде чем добавлять новый продукт, выпишите в одну таблицу количества витаминов A, E и цинка с обеих этикеток: так будут видны повторы и превышения.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Lyutein uchun kunlik meʼyor qancha? Rasmiy kunlik meʼyor belgilanmagan; tadqiqotlardagi miqdorlar tavsiya emas.",
            "Lyuteinni ovqatdan yetarli olsa boʻladimi? Ha, bargli sabzavotlar, makkajoʻxori va tuxum sarigʻi orqali olish mumkin.",
            "Lyutein yogʻ bilan birga ichiladimi? U yogʻda eriydi, shuning uchun ovqat va oz miqdordagi yogʻ bilan yaxshi soʻriladi.",
            "Visiovit va Gold farqi nima? Visiovit da lyutein 6 mg va ekstraktlar bor, Gold esa umumiy vitamin-mineral kompleks boʻlib, lyutein 50 mkg.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Какова суточная норма лютеина? Официальная суточная норма не установлена; количества из исследований не являются рекомендацией.",
            "Можно ли получить лютеин из еды? Да, из листовых овощей, кукурузы и яичного желтка.",
            "Принимать ли лютеин с жиром? Он жирорастворим, поэтому лучше усваивается во время еды с небольшим количеством жира.",
            "Чем отличаются Visiovit и Gold? В Visiovit 6 мг лютеина и экстракты, а Gold — общий витаминно-минеральный комплекс с 50 мкг лютеина.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-visiovit-30", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["koz-uchun-vitaminlar-lyutein", "vitamin-a-qaysi-mahsulotlarda-bor", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
  {
    slug: "oyoq-mushaklari-tortishishi-sabablari-va-magniy",
    date: "2026-12-29",
    imageSeed: "bank5-magnesium-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "vitamins",
    title: {
      uz: "Oyoq mushaklari tortishishi: sabablari va magniy",
      ru: "Судороги в ногах: причины и роль магния",
    },
    excerpt: {
      uz: "Oyoq mushaklarining tortishishi koʻp sabablarga ega va magniy yetishmasligining aniq belgisi emas. Mumkin sabablar, oddiy odatlar, shifokorga qachon borish, magniyning kunlik meʼyori va 350 mg qoʻshimcha chegarasi haqida.",
      ru: "Судороги в мышцах ног имеют много причин и не являются точным признаком нехватки магния. Возможные причины, простые привычки, когда идти к врачу, суточная норма магния и предел 350 мг из добавок.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: tortishish magniy yetishmasligini bildirmaydi", ru: "Коротко: судорога не значит нехватку магния" },
        paragraphs: {
          uz: [
            "Oyoq mushagining birdan, ogʻriq bilan qotishi (tortishishi) juda koʻp odamda uchraydi, ayniqsa tunda. Sababi turlicha: charchoq, suvsizlanish, uzoq vaqt bir holatda turish, homiladorlik, baʼzi dorilar va boshqa holatlar. Tortishishga qarab «magniy yetishmayapti» deb xulosa qilib boʻlmaydi.",
            "Magniy mushaklarning normal ishlashiga hissa qoʻshadi (bu EFSA tasdiqlagan formula), lekin uning qoʻshimchasi tortishishni bartaraf etishiga ishonchli dalil yetarli emas: tadqiqotlar sharhlarida, ayniqsa keksa yoshdagilarda, natijalar ishonarli emas. Quyida mumkin sabablar, amaliy odatlar va shifokorga murojaat belgilari.",
            "Tortishish odatda bir necha soniyadan bir necha daqiqagacha davom etadi va keyin mushakda ogʻriq qolishi mumkin. Agar sizda bu tez-tez kuzatilmasa va aniq sabab boʻlsa (masalan, uzun yurish yoki jismoniy mashq), koʻpincha ortiqcha xavotirga asos yoʻq.",
            "Qoʻshimcha tanlashdan oldin birinchi navbatda sabablarni koʻrib chiqing: suyuqlik ichish, ovqatlanish, yuklama va qabul qilayotgan dorilar. Faqat shundan keyin magniy kabi moddalar haqida shifokor bilan gaplashish mantiqiy.",
          ],
          ru: [
            "Внезапное болезненное сокращение мышцы ноги (судорога) встречается у многих, особенно ночью. Причины разные: усталость, обезвоживание, долгое пребывание в одной позе, беременность, некоторые лекарства и другие состояния. По самой судороге нельзя заключить, что «не хватает магния».",
            "Магний способствует нормальной работе мышц (это формулировка, разрешённая EFSA), но нельзя утверждать, что его добавка устраняет судороги: в обзорах исследований, особенно у пожилых, результаты неубедительны. Ниже — возможные причины, практические привычки и признаки, при которых нужно к врачу.",
            "Судорога обычно длится от нескольких секунд до нескольких минут, после чего в мышце может остаться боль. Если это бывает нечасто и есть очевидная причина (например, долгая ходьба или тренировка), обычно нет повода для лишней тревоги.",
            "Перед выбором добавки сначала рассмотрите причины: питьевой режим, питание, нагрузка и принимаемые лекарства. И только после этого имеет смысл обсудить с врачом такие вещества, как магний.",
          ],
        },
      },
      {
        heading: { uz: "Mumkin sabablar", ru: "Возможные причины" },
        paragraphs: {
          uz: [
            "Odatiy sabablar: odatdagidan koʻp yoki notanish jismoniy yuklama, uzoq oʻtirish yoki tik turish, issiqda terlash va suyuqlik yetishmasligi, noqulay poyabzal, uyquda oyoq uchining pastga choʻzilgan holati. Homiladorlikda, ayniqsa keyingi oylarda, tungi tortishish tez-tez uchraydi.",
            "Baʼzi dorilar (masalan, siydik haydovchilar) mushak tortishishi bilan bogʻliq boʻlishi mumkin: bu haqda shifokor yoki farmatsevtdan soʻrang, dorini oʻzingiz toʻxtatmang. Qon aylanishi, nerv va moddalar almashinuvi bilan bogʻliq kasalliklar ham sabab boʻla oladi, ularni faqat shifokor aniqlaydi.",
            "Elektrolitlar ham muhim: EFSA tasdiqlagan formulalarga koʻra, kaliy va kalsiy ham mushaklarning normal ishiga hissa qoʻshadi. Koʻp terlash yoki yetarli ovqat yemaslik bu moddalar balansiga taʼsir qilishi mumkin, shuning uchun faqat magniyga eʼtibor qaratish kam foyda beradi.",
            "Homiladorlikda tungi tortishish koʻp uchraydi; bu haqda akusher-ginekologga ayting va vitamin-mineral qoʻshimchalarni faqat u bilan kelishib iching.",
          ],
          ru: [
            "Обычные причины: непривычная или чрезмерная физическая нагрузка, долгое сидение или стояние, потеря жидкости в жару, неудобная обувь, вытянутое положение стопы во сне. При беременности, особенно в поздние месяцы, ночные судороги встречаются часто.",
            "Некоторые лекарства (например, мочегонные) могут быть связаны с мышечными судорогами: спросите об этом врача или фармацевта и не отменяйте препарат самостоятельно. Причиной могут быть и заболевания, связанные с кровообращением, нервами и обменом веществ, их выявляет только врач.",
            "Электролиты тоже важны: по формулировкам, разрешённым EFSA, калий и кальций также способствуют нормальной работе мышц. Сильное потоотделение или недостаточное питание могут влиять на баланс этих веществ, поэтому сосредоточиться только на магнии мало что даёт.",
            "При беременности ночные судороги встречаются часто; расскажите об этом акушеру-гинекологу и принимайте витаминно-минеральные добавки только по согласованию с ним.",
          ],
        },
      },
      {
        heading: { uz: "Oddiy odatlar", ru: "Простые привычки" },
        paragraphs: {
          uz: [
            "Tortishish boshlanganda mushakni asta choʻzish va oyoqni yurgizib koʻrish koʻpchilikka qulaylik beradi. Kunlik odatlar: yetarli suyuqlik ichish, yuklamadan keyin yengil choʻzilish mashqlari, uyqudan oldin oyoqlarni biroz harakatlantirish, qulay poyabzal.",
            "Bular ishonchli tibbiy usul emas, ammo xavfsiz va qulay odatlar. Agar tortishish tez-tez qaytayotgan boʻlsa, mashqlar va suyuqlik ichish yordam bermasa, sababini aniqlash kerak.",
            "Kechki tartib: yotishdan oldin oyoqlarni 3–5 daqiqa asta harakatlantiring, choʻzish mashqlarini yengil bajaring, ogʻir ovqat va koʻp kofeinni kechga qoldirmang. Poyabzal tovonni qoʻllab-quvvatlasa va ezmasa, kun davomida oyoq kamroq charchaydi.",
            "Odatlarni 1–2 hafta kuzating: tortishish soni kamaymasa yoki kuchaysa, bu shifokorga murojaat qilish uchun asos.",
          ],
          ru: [
            "Когда начинается судорога, многим становится легче, если осторожно растянуть мышцу и походить. Ежедневные привычки: достаточно жидкости, лёгкая растяжка после нагрузки, небольшая разминка ног перед сном, удобная обувь.",
            "Это не надёжный медицинский метод, но безопасные и удобные привычки. Если судороги возвращаются часто, а растяжка и питьевой режим не помогают, нужно выяснить причину.",
            "Вечерний порядок: перед сном 3–5 минут осторожно разомните ноги, сделайте лёгкую растяжку, не откладывайте на вечер тяжёлую еду и много кофеина. Если обувь поддерживает пятку и не жмёт, ноги меньше устают в течение дня.",
            "Понаблюдайте за привычками 1–2 недели: если судорог не становится меньше или они усиливаются, это повод обратиться к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Shifokorga qachon borish kerak", ru: "Когда обратиться к врачу" },
        paragraphs: {
          uz: [
            "Quyidagi holatlarda kutmasdan shifokorga murojaat qiling: tortishish tez-tez va kuchli boʻlsa; aniq sababsiz paydo boʻlsa; faqat bitta oyoqda shish, qizarish, issiqlik yoki ogʻriq birga boʻlsa; mushak zaifligi, uvishish yoki teri rangi oʻzgarishi qoʻshilsa; yangi dori boshlaganingizdan keyin paydo boʻlsa.",
            "Bir oyoqdagi shish va ogʻriq tortishishdan boshqa, jiddiyroq holatni anglatishi mumkin, shuning uchun uni «magniy yetishmayapti» deb oʻzingiz izohlamang.",
          ],
          ru: [
            "Не откладывайте визит к врачу, если судороги частые и сильные; возникают без ясной причины; сопровождаются отёком, покраснением, теплом или болью только в одной ноге; к ним присоединяются слабость мышц, онемение или изменение цвета кожи; появились после начала нового лекарства.",
            "Отёк и боль в одной ноге могут означать иное, более серьёзное состояние, поэтому не объясняйте их сами нехваткой магния.",
          ],
        },
      },
      {
        heading: { uz: "Magniy: meʼyor va yuqori chegara", ru: "Магний: норма и верхний предел" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, kattalar uchun magniyning tavsiya etilgan kunlik miqdori (RDA) erkaklarda 400–420 mg, ayollarda 310–320 mg; homiladorlikda biroz yuqoriroq. Qoʻshimchalardan olinadigan magniy uchun yuqori chegara kattalarda 350 mg; undan oshganda ich ketishi va qorin ogʻrigʻi boʻlishi mumkin. Ovqatdagi magniy bu chegaraga kirmaydi.",
            "Magniyning asosiy oziq manbalari: yongʻoq va urugʻlar (qovoq urugʻi, bodom), dukkaklilar, butun donli mahsulotlar, bargli sabzavotlar. Batafsil roʻyxat — «Magniy qaysi mahsulotlarda koʻp» maqolasida. Buyrak kasalligi boʻlsa, qoʻshimchani faqat shifokor bilan kelishib iching.",
            "Ratsionda magniy yetarli yoki yetarli emasligini aniq bilishning eng yaxshi yoʻli — ovqatlanishni bir necha kun yozib borish va shifokor yoki dietologdan baholash soʻrash. Tahlilda qon zardobidagi magniy organizmdagi umumiy zaxirani har doim aks ettirmaydi, shuning uchun natijani shifokor bilan birga talqin qiling.",
            "Qoʻshimchani boshlaganingizda ich ketishi yoki qorin noqulayligi paydo boʻlsa, bu miqdor yuqori ekanligining belgisi boʻlishi mumkin: miqdorni kamaytiring yoki shifokorga murojaat qiling.",
          ],
          ru: [
            "По данным NIH ODS, рекомендуемая суточная норма магния (RDA) для взрослых — 400–420 мг у мужчин и 310–320 мг у женщин; при беременности чуть выше. Верхний предел для магния из добавок у взрослых — 350 мг; при превышении возможны диарея и боль в животе. Магний из еды в этот предел не входит.",
            "Основные пищевые источники магния: орехи и семена (тыквенные семечки, миндаль), бобовые, цельнозерновые продукты, листовые овощи. Подробный список — в статье «Магний: в каких продуктах больше всего». При заболеваниях почек добавку принимайте только по согласованию с врачом.",
            "Лучший способ понять, хватает ли магния в рационе, — несколько дней записывать питание и попросить врача или диетолога оценить его. В анализе магний сыворотки не всегда отражает общий запас в организме, поэтому интерпретируйте результат вместе с врачом.",
            "Если при начале приёма добавки появились диарея или дискомфорт в животе, это может быть признаком слишком большого количества: уменьшите дозу или обратитесь к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Katalogdagi mahsulot", ru: "Продукт из каталога" },
        paragraphs: {
          uz: [
            "Dr. Frei Antistress Magniy B6 — shipuchi tabletka: 150 mg magniy (karbonat, kunlik qiymatning 40%), 1 mg B6 vitamini, 250 mg C vitamini, 234 mg kaliy va 25 mg taurin. Koʻrsatma: 1 tabletkani 200 ml suvda eritib, kechqurun ovqatdan keyin ichish. Bir tabletkadagi magniy 350 mg chegaradan past, lekin boshqa magniyli qoʻshimchalar bilan birga ichsangiz yigʻindini hisoblang.",
            "Bu mahsulot tortishish uchun yechim sifatida taklif etilmaydi: u umumiy magniy va B6 manbai. Muammo tez-tez qaytsa, avval sababini shifokor bilan aniqlang.",
            "Magniyli mahsulot tanlashda oʻzingizdan soʻrang: magniy shakli (karbonat, sitrat va boshqalar), bir porsiyadagi miqdor va boshqa moddalar (B6, kaliy, C vitamini) kerakmi. Magniy shakllari farqi haqida «Magniy B6 va magniy sitrat farqi» maqolasida yozganmiz.",
            "Qoʻshimchani 2–4 hafta ichib, oʻzingizni kuzating, ammo shikoyat saqlansa, ichishni davom ettirish oʻrniga shifokorga murojaat qiling.",
          ],
          ru: [
            "Dr. Frei Антистресс Магний B6 — шипучие таблетки: 150 мг магния (карбонат, 40% суточной нормы), 1 мг витамина B6, 250 мг витамина C, 234 мг калия и 25 мг таурина. По инструкции: растворить 1 таблетку в 200 мл воды и выпить вечером после еды. Магний в одной таблетке ниже предела 350 мг, но если вы принимаете и другие магниевые добавки, сложите количества.",
            "Этот продукт не предлагается как решение при судорогах: это общий источник магния и B6. Если проблема возвращается часто, сначала выясните причину у врача.",
            "Выбирая продукт с магнием, спросите себя: какая форма магния (карбонат, цитрат и другие), сколько в порции и нужны ли другие вещества (B6, калий, витамин C). О разнице форм магния мы писали в статье «Магний B6 и магний цитрат: в чём разница».",
            "Принимайте добавку 2–4 недели и наблюдайте за самочувствием, но если жалобы сохраняются, вместо продолжения приёма обратитесь к врачу.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Tungi tortishish magniy yetishmasligidan boʻladimi? Har doim emas: sabablari koʻp, belgiga qarab xulosa qilib boʻlmaydi.",
            "Magniy tortishishga yordam beradimi? Tadqiqotlar natijalari bir xil emas, ayniqsa keksalarda; mushaklarning normal ishiga hissa qoʻshishi esa EFSA tomonidan tasdiqlangan.",
            "Qoʻshimchadan magniy chegarasi qancha? Kattalar uchun 350 mg (NIH ODS).",
            "Qachon shifokorga borish kerak? Tortishish tez-tez, kuchli, bir oyoqdagi shish yoki qizarish bilan boʻlsa.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Ночные судороги — это нехватка магния? Не всегда: причин много, по симптому вывод делать нельзя.",
            "Помогает ли магний при судорогах? Результаты исследований неоднозначны, особенно у пожилых; а способствование нормальной работе мышц признано EFSA.",
            "Какой предел магния из добавок? Для взрослых 350 мг (NIH ODS).",
            "Когда идти к врачу? Если судороги частые, сильные или сопровождаются отёком и покраснением одной ноги.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["dr-frei-antistress-magniy-20"],
    relatedArticleSlugs: ["magniy-qaysi-mahsulotlarda-kop", "magniy-qachon-ichiladi-ertalab-yoki-kechqurun", "magniy-b6-va-magniy-sitrat-farqi"],
  },
];
