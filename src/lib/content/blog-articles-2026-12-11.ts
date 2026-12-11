import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-11. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (vitamin D, iron, calcium);
  figures are rounded. The vitamin D sheet gives no advice on time of day, so the article says so
  instead of inventing a rule. Demand: docs/KEYWORDS-2026-11-19.md (vitamin D 15 140, temir / kamqonlik
  4 550, kalsiy 6 370) and the "qachon / qanday ichiladi" intent that the existing "nima uchun" and
  "qaysi mahsulotlarda" pieces do not answer.
  Series: "qachon va qanday ichiladi" (timing and absorption).
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026f: RawArticle[] = [
  {
    slug: "vitamin-d-qachon-ichiladi-kunning-qaysi-vaqtida",
    date: "2026-12-11",
    imageSeed: "bank-vitamin-d-sun",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin D qachon ichiladi: ertalabmi, kechqurunmi",
      ru: "Когда пить витамин D: утром или вечером",
    },
    excerpt: {
      uz: "Vitamin Dni kunning istalgan vaqtida ichish mumkin, lekin yogʻ saqlovchi ovqat bilan va har kuni bir vaqtda ichish qulay. Meʼyor, yuqori chegara, D2 va D3 farqi va dorilar bilan moslik: NIH maʼlumotlari.",
      ru: "Витамин D можно принимать в любое время суток, но удобнее с едой, содержащей жир, и в одно и то же время. Норма, верхняя граница, разница D2 и D3 и совместимость с лекарствами: данные NIH.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: qachon ichish kerak", ru: "Коротко: когда принимать" },
        paragraphs: {
          uz: [
            "Vitamin Dni kunning istalgan vaqtida ichish mumkin. NIH Dietary Supplements ofisi (NIH ODS) ertalab yoki kechqurun ichish boʻyicha alohida qoida bermaydi. Vitamin D yogʻda eriydi, shuning uchun uni yogʻ saqlovchi ovqat bilan, masalan nonushtada tuxum yoki sut mahsulotlari, tushlikda moyli salat yoki baliq bilan ichish amaliy jihatdan qulay.",
            "Eng muhim narsa — oʻzingizga mos vaqtni tanlab, uni har kuni takrorlash. Qoʻshimcha odatda har kuni qabul qilinadigan boʻlgani uchun «qachon» degan savoldan koʻra «unutmaslik» koʻproq ahamiyatli: tish yuvishdan keyin, nonushta yonida yoki dori qutisini koʻrgan joyda.",
            "Quyida kunlik meʼyor, yuqori chegara, D2 va D3 farqi, qoʻshimcha kimga kerakligi va dorilar bilan moslik yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan va yaxlitlangan.",
          ],
          ru: [
            "Витамин D можно принимать в любое время суток. Управление пищевых добавок NIH (NIH ODS) не даёт отдельного правила про утро или вечер. Витамин D жирорастворим, поэтому практичнее принимать его с едой, содержащей жир: на завтрак с яйцом или молочными продуктами, на обед с салатом с маслом или рыбой.",
            "Главное — выбрать удобное время и повторять его каждый день. Добавку обычно принимают ежедневно, поэтому вопрос «когда» менее важен, чем «не забыть»: после чистки зубов, рядом с завтраком или там, где лежит органайзер.",
            "Ниже — суточная норма, верхняя граница, разница между D2 и D3, кому может понадобиться добавка и совместимость с лекарствами. Цифры взяты из справочника NIH ODS и округлены.",
          ],
        },
      },
      {
        heading: { uz: "Nega yogʻli ovqat bilan", ru: "Почему лучше с жирной едой" },
        paragraphs: {
          uz: [
            "NIH ODS vitamin D yogʻda eriydigan vitamin ekanini va uning oʻzlashishi ichakning ovqat yogʻini soʻrish qobiliyatiga bogʻliqligini taʼkidlaydi. Yogʻni yomon oʻzlashtiradigan odamlarda vitamin D yetishmovchiligi xavfi yuqoriroq boʻlishi mumkin. Shu sabab yogʻsiz, bir stakan suv bilan ichishdan koʻra, kichik boʻlsa ham yogʻ saqlovchi ovqat bilan ichish mantiqan maʼqul.",
            "Muhim aniqlik: ODS maʼlumotnomasida «eng katta ovqat bilan ichish» yoki aniq soatga oid tadqiqot keltirilmagan, shuning uchun bu yerda «ertalab 8:00 da ichish shart» kabi qatʼiy qoida yoʻq. Amaliy tavsiya shunchaki shu: ovqat bilan va muntazam.",
            "Yogʻli ovqat kerak boʻlsa, katta porsiya shart emas: bir osh qoshiq oʻsimlik moyi, bir hovuch yongʻoq, tuxum yoki qaymoq yetarli. Vitamin D tarkibida moy boʻlgan kapsulalarda ham shu tamoyil saqlanadi, lekin aniq yoʻriqnomani qadoqdan oʻqing.",
          ],
          ru: [
            "NIH ODS отмечает, что витамин D жирорастворим и его усвоение зависит от способности кишечника всасывать пищевой жир. У людей с плохим усвоением жиров риск недостатка витамина D может быть выше. Поэтому логичнее принимать его с едой, содержащей хотя бы немного жира, чем без еды, запивая водой.",
            "Важная оговорка: в справочнике ODS нет исследования про приём «с самым плотным приёмом пищи» или в определённый час, поэтому жёсткого правила вроде «обязательно в 8:00» здесь нет. Практичный совет простой: с едой и регулярно.",
            "Жирная еда не требует больших порций: достаточно столовой ложки растительного масла, горсти орехов, яйца или сметаны. Тот же принцип остаётся и для капсул с масляной основой, но точную инструкцию читайте на упаковке.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va yuqori chegara", ru: "Суточная норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha tavsiya etilgan kunlik miqdor (RDA): 1 yoshdan 70 yoshgacha, shu jumladan homiladorlik va emizish davrida, 15 mkg (600 XB); 70 yoshdan katta kishilar uchun 20 mkg (800 XB). Bir yoshgacha chaqaloqlar uchun yetarli miqdor (AI) 10 mkg (400 XB). 1 mkg = 40 XB (xalqaro birlik).",
            "Yuqori chegara (UL): 9 yoshdan katta kishilar uchun 100 mkg (4000 XB), 4–8 yosh uchun 75 mkg, 1–3 yosh uchun 63 mkg. Bu chegaradan oshish «koʻproq — yaxshiroq» emasligini bildiradi. ODS maʼlumotiga koʻra, ortiqcha qabul qilishdagi jiddiy muammolar asosan yuqori dozali qoʻshimchalardan kelib chiqadi, oziq-ovqat yoki quyoshdan emas.",
            "Ortiqcha qabul qilishning dastlabki belgilari notekis: ishtaha pasayishi, siydik koʻpayishi, yurak ritmining oʻzgarishi. Qondagi kalsiy darajasi oshib ketsa, yurak, qon tomirlari va buyrakka taʼsir qilishi mumkin. Shu sababli yorliqdagi miqdorni oshirmang va bir necha mahsulotda D3 borligini hisobga oling: multivitamin, kalsiy va alohida D3 birga ichilsa, yigʻindi chegaradan oshib ketishi mumkin.",
          ],
          ru: [
            "По NIH ODS рекомендуемая суточная норма (RDA): от 1 до 70 лет, включая беременность и кормление, — 15 мкг (600 МЕ); для людей старше 70 лет — 20 мкг (800 МЕ). Для детей до года адекватное потребление (AI) — 10 мкг (400 МЕ). 1 мкг = 40 МЕ (международных единиц).",
            "Верхний допустимый уровень (UL): для людей от 9 лет — 100 мкг (4000 МЕ), для 4–8 лет — 75 мкг, для 1–3 лет — 63 мкг. Превышение этого уровня означает, что «больше — не значит лучше». По данным ODS, серьёзные проблемы при избытке чаще связаны с высокодозными добавками, а не с едой или солнцем.",
            "Ранние признаки избытка неспецифичны: снижение аппетита, учащённое мочеиспускание, изменение сердечного ритма. Если уровень кальция в крови поднимается слишком высоко, это может влиять на сердце, сосуды и почки. Поэтому не повышайте указанное на этикетке количество и учитывайте, что D3 может быть в нескольких продуктах: если принимать мультивитамин, кальций и отдельный D3 вместе, сумма может превысить верхнюю границу.",
          ],
        },
      },
      {
        heading: { uz: "D2 va D3: farqi nimada", ru: "D2 и D3: в чём разница" },
        paragraphs: {
          uz: [
            "Vitamin D ikki asosiy shaklda uchraydi. D2 (ergokalsiferol) xamirturush ergosterolini ultrabinafsha nur bilan nurlantirish orqali olinadi. D3 (xolekalsiferol) hayvon manbalaridan, masalan jun yogʻi (lanolin) tarkibidagi 7-degidroxolesteroldan olinadi. Ikkala shakl faqat yon zanjiri bilan farq qiladi.",
            "NIH ODS fikricha, oziqaviy dozalarda D2 va D3 oʻzaro teng deb hisoblanadi; yuqori dozalarda D2 kuchsizroq koʻrinadi. Ikkalasi ham qondagi 25(OH)D darajasini oshiradi, lekin boshqa farqlar haqida qatʼiy xulosa chiqarish mumkin emas. Koʻpchilik qoʻshimcha D3 shaklida chiqariladi; yorliqdagi shaklni oʻqing.",
            "Qoʻshimcha tarkibida vitamin D baʼzan kalsiy va vitamin K2 bilan birga keladi. Masalan, Swiss Energy Calcivit shunday kompleks; bu uchlik haqida alohida maqolamiz bor. Kompleks ichganda alohida D3 qoʻshishdan oldin umumiy miqdorni hisoblab koʻring.",
          ],
          ru: [
            "Витамин D встречается в двух основных формах. D2 (эргокальциферол) получают облучением эргостерола дрожжей ультрафиолетом. D3 (холекальциферол) — из животных источников, например из 7-дегидрохолестерина ланолина. Формы различаются только строением боковой цепи.",
            "По мнению NIH ODS, в питательных дозах D2 и D3 считаются равноценными; в высоких дозах D2, по-видимому, слабее. Обе формы повышают уровень 25(OH)D в крови, но делать твёрдые выводы о других различиях нельзя. Большинство добавок выпускают в форме D3; читайте форму на этикетке.",
            "В составе добавок витамин D иногда сочетают с кальцием и витамином K2. Например, Swiss Energy Calcivit — такой комплекс; об этом сочетании у нас есть отдельная статья. Если вы принимаете комплекс, перед добавлением отдельного D3 посчитайте суммарное количество.",
          ],
        },
      },
      {
        heading: { uz: "Kimga qoʻshimcha kerak boʻlishi mumkin", ru: "Кому может понадобиться добавка" },
        paragraphs: {
          uz: [
            "NIH ODS fikricha, quyosh nuri kam tushadigan odamlar vitamin D ning yaxshi oziq-ovqat manbalarini ratsionga kiritishi yoki qoʻshimcha ichishi mumkin. Oziq-ovqatdan vitamin D juda oz keladi: bir osh qoshiq treska jigari moyida taxminan 1360 XB, 85 gramm pishirilgan losos baliqda taxminan 450 XB, bir dona tuxumda taxminan 40 XB, bir stakan boyitilgan sutda taxminan 120 XB boʻladi.",
            "Semizlikda ODS maʼlumotiga koʻra, normal vazndagi odamlar bilan bir xil qon darajasiga yetish uchun koʻproq miqdor kerak boʻlishi mumkin; oshqozonni aylanib oʻtuvchi (gastroshuntlash) operatsiyasidan keyin ham vaqt oʻtishi bilan yetishmovchilik paydo boʻlishi mumkin. Bu holatlarda miqdorni shifokor belgilaydi, oʻzboshimchalik bilan oshirmang.",
            "Chaqaloqlar uchun Amerika pediatriya akademiyasi (AAP) koʻkrak suti bilan oziqlanuvchi bolalarga kuniga 400 XB berishni tavsiya qiladi; bola uchun miqdor va shaklni pediatr belgilaydi. Qishda quyosh kam boʻladigan hududda yashovchilar uchun alohida maqolamiz bor: qishda vitamin D.",
          ],
          ru: [
            "По мнению NIH ODS, людям с ограниченным пребыванием на солнце стоит включить в рацион хорошие пищевые источники витамина D или принимать добавку. С едой витамина D поступает немного: в столовой ложке жира печени трески около 1360 МЕ, в 85 граммах варёного лосося около 450 МЕ, в одном яйце около 40 МЕ, в стакане обогащённого молока около 120 МЕ.",
            "При ожирении, по данным ODS, для достижения такого же уровня в крови, как у людей с нормальным весом, может потребоваться больше; после операции шунтирования желудка со временем тоже может развиться дефицит. В таких случаях количество определяет врач, не повышайте его самостоятельно.",
            "Для младенцев Американская академия педиатрии (AAP) рекомендует 400 МЕ в день детям на грудном вскармливании; количество и форму для ребёнка определяет педиатр. Для тех, кто живёт там, где зимой мало солнца, у нас есть отдельная статья: витамин D зимой.",
          ],
        },
      },
      {
        heading: { uz: "Dorilar bilan moslik", ru: "Совместимость с лекарствами" },
        paragraphs: {
          uz: [
            "Ayrim dorilar vitamin D almashinuviga taʼsir qiladi. NIH ODS boʻyicha: kortikosteroidlar (prednizolon) kalsiy oʻzlashishini kamaytiradi va vitamin D almashinuvini buzadi; orlistat va xolestiramin vitamin D hamda boshqa yogʻda eruvchi vitaminlarning soʻrilishini kamaytiradi; fenobarbital va fenitoin vitamin Dning jigarda faolsiz shaklga oʻtishini tezlashtiradi.",
            "Agar doimiy dori ichsangiz, qoʻshimchani boshlashdan oldin shifokor yoki farmatsevt bilan kelishing. Dori va vitamin D ni qabul qilish vaqtini ajratish kerakmi — buni ham mutaxassis koʻrsatadi, chunki barcha dorilar uchun umumiy qoida yoʻq.",
          ],
          ru: [
            "Некоторые лекарства влияют на обмен витамина D. По NIH ODS: кортикостероиды (преднизолон) снижают усвоение кальция и нарушают обмен витамина D; орлистат и холестирамин уменьшают всасывание витамина D и других жирорастворимых витаминов; фенобарбитал и фенитоин ускоряют превращение витамина D в неактивные формы в печени.",
            "Если вы постоянно принимаете лекарства, до начала приёма добавки согласуйте её с врачом или фармацевтом. Нужно ли разносить по времени приём лекарства и витамина D, тоже скажет специалист: общего правила для всех препаратов нет.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin D ni ertalab ichgan yaxshimi yoki kechqurun? NIH ODS aniq soat koʻrsatmaydi; ovqat bilan va har kuni bir vaqtda ichish qulay.",
            "Boʻsh qoringa ichsam boʻladimi? Vitamin D yogʻda eriydi, shuning uchun yogʻ saqlovchi ovqat bilan ichish maʼqulroq; boʻsh qoringa ichish xavfli emas, lekin soʻrilish ovqatsiz kamroq boʻlishi mumkin.",
            "Bir kunda qancha ichish mumkin? Yuqori chegara 9 yoshdan katta kishilar uchun 100 mkg (4000 XB), shu jumladan ovqat va boshqa qoʻshimchalardan keladigan miqdor. Yorliqdagi miqdorga amal qiling.",
            "Quyoshda boʻlsam, qoʻshimcha kerakmi? ODS maʼlumotiga koʻra, quyosh nuri organizmda vitamin D hosil qiladi va uning ortiqchasi zaharlanish keltirib chiqarmaydi; qoʻshimcha kerakligini yil faslingiz, hududingiz va ratsioningiz bilan shifokor baholaydi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Когда лучше пить витамин D, утром или вечером? NIH ODS не указывает конкретный час; удобно принимать с едой и ежедневно в одно и то же время.",
            "Можно ли принимать натощак? Витамин D жирорастворим, поэтому лучше с едой, содержащей жир; приём натощак не опасен, но усвоение без еды может быть ниже.",
            "Сколько можно в сутки? Верхняя граница для людей от 9 лет — 100 мкг (4000 МЕ) с учётом еды и всех добавок. Следуйте количеству на этикетке.",
            "Если я бываю на солнце, нужна ли добавка? По данным ODS, на солнце витамин D образуется в коже, а избыток от солнца не вызывает интоксикации; нужна ли добавка, с учётом сезона, региона и рациона оценивает врач.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-calcivit-30", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["qishda-vitamin-d", "kalsiy-va-vitamin-d3-birga", "vitamin-d-qaysi-mahsulotlarda-bor"],
  },
  {
    slug: "temir-qanday-ozlashadi-nima-yordam-beradi",
    date: "2026-12-11",
    imageSeed: "bank5-iron-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Temir oʻzlashishi: nima yordam beradi, nima xalaqit",
      ru: "Усвоение железа: что помогает и что мешает",
    },
    excerpt: {
      uz: "Temir hayvon mahsulotlaridan (gem) yaxshiroq, oʻsimlikdan (gemsiz) kamroq oʻzlashadi. Vitamin C va goʻsht yordam beradi; fitat, polifenol va kalsiy xalaqit berishi mumkin. Meʼyor, ehtiyot choralari: NIH.",
      ru: "Железо из животных продуктов (гемовое) усваивается лучше, чем из растений (негемовое). Витамин C и мясо помогают; фитаты, полифенолы и кальций могут мешать. Норма и меры предосторожности: NIH.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: temir qanday oʻzlashadi", ru: "Коротко: как усваивается железо" },
        paragraphs: {
          uz: [
            "Temir ikki shaklda keladi: gem temir (goʻsht, baliq, parranda) va gemsiz temir (oʻsimliklar, boyitilgan mahsulotlar, koʻpchilik qoʻshimchalar). Gem temir yaxshiroq oʻzlashadi. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, goʻsht, dengiz mahsulotlari va vitamin C boʻlgan aralash ratsionda temirning taxminan 14–18 foizi oʻzlashadi, vegetarian ratsionida esa taxminan 5–12 foizi.",
            "Gemsiz temirning oʻzlashishini vitamin C va goʻsht, parranda hamda dengiz mahsulotlari oshiradi. Donlar va dukkaklilardagi fitat, ayrim polifenollar (ular choy va qahvada ham uchraydi) esa kamaytiradi. Yaʼni bir ovqatning tarkibi temirning haqiqiy miqdoridan kam ahamiyatli emas.",
            "Quyida kunlik meʼyor, oʻzlashishni yaxshilovchi va xalaqit beruvchi omillar, qoʻshimchalar haqida ehtiyot choralari va dorilar bilan moslik keltirilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan va yaxlitlangan.",
          ],
          ru: [
            "Железо бывает двух видов: гемовое (мясо, рыба, птица) и негемовое (растения, обогащённые продукты, большинство добавок). Гемовое усваивается лучше. По данным NIH ODS, при смешанном рационе с мясом, морепродуктами и витамином C усваивается примерно 14–18% железа, при вегетарианском — около 5–12%.",
            "Усвоение негемового железа усиливают витамин C, а также мясо, птица и морепродукты. Фитаты зерновых и бобовых и некоторые полифенолы (они есть и в чае, и в кофе) его снижают. То есть состав блюда влияет не меньше, чем само количество железа.",
            "Ниже — суточная норма, факторы, улучшающие и ухудшающие усвоение, меры предосторожности при приёме добавок и совместимость с лекарствами. Цифры взяты из справочника NIH ODS и округлены.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA (mg): 1–3 yosh 7, 4–8 yosh 10, 9–13 yosh 8; 14–18 yoshda oʻgʻil bolalar 11, qizlar 15; 19–50 yoshda erkaklar 8, ayollar 18; 51 yoshdan keyin hamma uchun 8. Homiladorlikda 27, emizish davrida 18 yoshgacha 10, kattalarda 9 mg. Vegetarianlar uchun ODS taxminan 1,8 barobar koʻproq miqdorni koʻrsatadi, chunki gemsiz temir kamroq oʻzlashadi.",
            "Yuqori chegara (UL): 13 yoshgacha 40 mg, 14 yoshdan katta kishilar, shu jumladan homilador va emizikli ayollar uchun 45 mg. Shifokor kamqonlikda bu chegaradan yuqori miqdorni tayinlashi mumkin, lekin bu faqat tashxis va nazorat ostida; oʻzboshimchalik bilan oshirmang.",
            "Ayollar uchun yaratilgan multivitaminlarda odatda 18 mg temir (kunlik qiymatning 100 foizi) boʻladi, erkaklar va keksalar uchun moʻljallanganlarda esa kam yoki umuman yoʻq. Yorliqdagi miqdorni oʻqing.",
          ],
          ru: [
            "RDA по NIH ODS (мг): 1–3 года — 7, 4–8 лет — 10, 9–13 лет — 8; в 14–18 лет юноши — 11, девушки — 15; в 19–50 лет мужчины — 8, женщины — 18; после 51 года для всех — 8. При беременности — 27, при кормлении грудью до 18 лет — 10, у взрослых — 9 мг. Для вегетарианцев ODS указывает примерно в 1,8 раза больше, так как негемовое железо усваивается хуже.",
            "Верхний допустимый уровень (UL): до 13 лет — 40 мг, для людей от 14 лет, включая беременных и кормящих, — 45 мг. Врач может назначить больше при анемии, но только по диагнозу и под контролем; не повышайте самостоятельно.",
            "В мультивитаминах для женщин обычно 18 мг железа (100% суточной нормы), в продуктах для мужчин и пожилых — меньше или нет вовсе. Читайте количество на этикетке.",
          ],
        },
      },
      {
        heading: { uz: "Nima yordam beradi", ru: "Что помогает усвоению" },
        paragraphs: {
          uz: [
            "Birinchisi — vitamin C. Dukkaklilar, ismaloq yoki yormali boʻtqa yonida limon, bolgar qalampiri, pomidor yoki apelsin yeyish gemsiz temirning oʻzlashishiga yordam beradi. ODS vitamin C ni gemsiz temir oʻzlashishini oshiruvchi omil sifatida koʻrsatadi.",
            "Ikkinchisi — goʻsht, parranda va dengiz mahsulotlari. Bu mahsulotlar oʻzi gem temir beradi va oʻsimlik temirini ham oʻzlashishini yaxshilaydi: masalan, goʻshtli palovda nohat yoki loviya temirini yaxshiroq oladi. NIH jadvaliga koʻra, 85 gramm qovurilgan mol jigarida taxminan 5 mg, bir piyola konservalangan oq loviyada taxminan 8 mg, yarim piyola qaynatilgan yasmiqda taxminan 3 mg temir bor.",
            "Uchinchisi — temir qoʻshimchasini ovqat bilan ichish. ODS fikricha, 45 mg va undan koʻp miqdorda meʼda-ichak noqulayliklari paydo boʻlishi mumkin, ovqat bilan ichish ularni kamaytiradi. Bu temirning ayrim shakllari (fumarat, sulfat, glyukonat) orasida elementar temir ulushi farq qilishini ham hisobga olish kerak: fumaratda taxminan 33 foiz, sulfatda 20 foiz, glyukonatda 12 foiz.",
          ],
          ru: [
            "Первое — витамин C. Лимон, болгарский перец, помидоры или апельсин рядом с бобовыми, шпинатом или кашей помогают усвоению негемового железа. ODS указывает витамин C как фактор, усиливающий усвоение негемового железа.",
            "Второе — мясо, птица и морепродукты. Они дают гемовое железо и улучшают усвоение растительного: например, в плове с мясом нут или фасоль отдают железо лучше. По таблице NIH, в 85 граммах жареной говяжьей печени около 5 мг, в чашке консервированной белой фасоли около 8 мг, в половине стакана варёной чечевицы около 3 мг железа.",
            "Третье — принимать добавку железа с едой. По ODS, при 45 мг и более возможны неприятные ощущения в желудке и кишечнике, а приём с едой их уменьшает. Нужно учитывать и то, что в разных солях железа разная доля элементарного железа: в фумарате около 33%, в сульфате 20%, в глюконате 12%.",
          ],
        },
      },
      {
        heading: { uz: "Nima xalaqit beradi", ru: "Что мешает усвоению" },
        paragraphs: {
          uz: [
            "ODS xalaqit beruvchi omillar sifatida fitat (donlar, dukkaklilar) va ayrim polifenollarni (donlar, dukkaklilar, ismaloq kabi baʼzi sabzavotlar) koʻrsatadi. Kalsiy ham gem va gemsiz temir oʻzlashishini kamaytirishi mumkin, ammo bu qatʼiy tasdiqlanmagan. Odatiy ratsionda bu taʼsirlar koʻpchilik odamning temir holatiga sezilarli taʼsir qilmaydi.",
            "Amaliy xulosa: temirga boy ovqatni choy yoki qahva bilan bir vaqtda ichmaslik, kalsiy va temir qoʻshimchalarini kun davomida turli vaqtlarga ajratish mantiqan maʼqul. Mutaxassislar ham kalsiy va temir qoʻshimchalarini alohida vaqtlarda ichishni tavsiya etadi. 25 mg va undan koʻp temir saqlovchi qoʻshimchalar sink oʻzlashishini ham kamaytirishi mumkin.",
          ],
          ru: [
            "ODS называет мешающими факторами фитаты (злаки, бобовые) и некоторые полифенолы (злаки, бобовые, а также ряд овощей, например шпинат). Кальций тоже может снижать усвоение и гемового, и негемового железа, но это окончательно не установлено. При обычном рационе эти эффекты мало влияют на статус железа у большинства людей.",
            "Практический вывод: блюда, богатые железом, лучше не запивать чаем или кофе, а добавки кальция и железа разнести по времени суток. Специалисты также советуют принимать добавки кальция и железа в разное время. Добавки с 25 мг железа и более могут снижать усвоение цинка.",
          ],
        },
      },
      {
        heading: { uz: "Ehtiyot choralari va dorilar", ru: "Меры предосторожности и лекарства" },
        paragraphs: {
          uz: [
            "Temir qoʻshimchasi bolalarning qoʻli yetmaydigan joyda saqlanishi shart: ODS maʼlumotiga koʻra, katta miqdor ichak shikastlanishiga va oʻta jiddiy zaharlanishga olib kelishi mumkin. Temir tanqisligi shubhasi boʻlsa, avval qon tahlili va shifokor kerak: alomatlar boshqa sabablardan ham boʻlishi mumkin.",
            "Dorilar: ODS boʻyicha temir levodopa taʼsirini kamaytirishi mumkin; levotiroksin yorligʻida temirdan kamida 4 soat ajratish tavsiya etiladi; proton nasosi ingibitorlari gemsiz temir oʻzlashishini kamaytirishi mumkin. Ushbu dorilardan birini ichsangiz, temir qoʻshimchasini shifokor bilan kelishing.",
            "Homiladorlikda temir ehtiyoji ancha oshadi, lekin qoʻshimchani ham shifokor tayinlaydi. Swiss Energy Prenatal Forte tarkibida temir bor; Dr.Frei Gold Vitamins yorligʻida ham temir koʻrsatilgan. Qoʻshimcha tanlashda yorliqdagi miqdorni va umumiy yigʻindini hisoblang.",
          ],
          ru: [
            "Добавки железа нужно хранить в недоступном для детей месте: по данным ODS, большое количество может вызвать повреждение кишечника и крайне тяжёлое отравление. При подозрении на дефицит железа сначала нужны анализ крови и врач: схожие симптомы бывают и по другим причинам.",
            "Лекарства: по ODS, железо может снижать эффект леводопы; в инструкции к левотироксину советуют разносить его с железом минимум на 4 часа; ингибиторы протонной помпы могут снижать усвоение негемового железа. Если вы принимаете что-то из этого, согласуйте добавку железа с врачом.",
            "При беременности потребность в железе заметно растёт, но добавку тоже назначает врач. В составе Swiss Energy Prenatal Forte есть железо; на этикетке Dr.Frei Gold Vitamins железо также указано. При выборе добавки считайте количество на этикетке и общую сумму.",
          ],
        },
      },
      {
        heading: { uz: "Kimlar ratsionga alohida eʼtibor berishi kerak", ru: "Кому стоит особенно следить за рационом" },
        paragraphs: {
          uz: [
            "Temirga ehtiyoj hammada bir xil emas. NIH ODS maʼlumotiga koʻra, 19–50 yoshdagi ayollar uchun meʼyor 18 mg, erkaklar uchun 8 mg; homiladorlikda 27 mg. Vegetarian ratsionda gemsiz temir ustun boʻlgani uchun kerakli miqdor taxminan 1,8 barobar katta. Shu sababli bir xil taom ikki odamga turlicha taʼsir qilishi mumkin.",
            "Ratsionni koʻrib chiqishda ikki narsaga qarang: temirga boy mahsulotlar haftada necha marta stolda boʻladi va ular yonida vitamin C manbasi bormi. Bir kunlik jadval emas, bir necha kunlik oʻrtacha muhim. Agar sizda charchoq, rangpar teri yoki boshqa shikoyatlar boʻlsa, ularning sababi temir boʻlishi shart emas: qon tahlili va shifokor koʻrigi sabab aniqlaydi, oʻzboshimchalik bilan qoʻshimcha boshlamang.",
          ],
          ru: [
            "Потребность в железе у всех разная. По данным NIH ODS, норма для женщин 19–50 лет — 18 мг, для мужчин — 8 мг; при беременности — 27 мг. При вегетарианском рационе преобладает негемовое железо, поэтому нужное количество примерно в 1,8 раза больше. Поэтому одно и то же блюдо может по-разному работать для двух людей.",
            "Оценивая рацион, посмотрите на две вещи: как часто в неделю на столе продукты, богатые железом, и есть ли рядом источник витамина C. Важно среднее за несколько дней, а не одна дневная таблица. Если вы чувствуете усталость, бледность кожи или другие жалобы, причина необязательно в железе: ответ даст анализ крови и осмотр врача; не начинайте добавку самостоятельно.",
          ],
        },
      },
      {
        heading: { uz: "Oddiy kunlik reja: ovqat orqali oʻzlashishni yaxshilash", ru: "Простой план на день: как улучшить усвоение с едой" },
        paragraphs: {
          uz: [
            "Nonushta: boyitilgan donli mahsulot yoki tuxum, yonida apelsin yoki bir bosh bolgar qalampiri; choy yoki qahvani bir soat keyinga qoldiring. Tushlik: loviya yoki yasmiq shoʻrvasi, ustiga limon sharbati va ozgina goʻsht. Kechki ovqat: jigar yoki goʻsht pishirilgan taom, yonida pomidor-bodring salati.",
            "Kalsiyga boy sut mahsulotlarini (qatiq, pishloq) temirga boy asosiy taomdan boshqa vaqtga surish ham mumkin: masalan, kechki ovqatda goʻsht, tushdan keyin esa qatiq. Bu qoidalar qatʼiy talab emas, balki ratsionni biroz sozlash usuli.",
          ],
          ru: [
            "Завтрак: обогащённые хлопья или яйцо, рядом апельсин или болгарский перец; чай или кофе отложите на час. Обед: суп из фасоли или чечевицы с лимонным соком и небольшим количеством мяса. Ужин: блюдо из печени или мяса, рядом салат из помидоров и огурцов.",
            "Молочные продукты, богатые кальцием (кефир, сыр), можно сдвинуть по времени от основного блюда с железом: например, мясо на ужин, а кефир — после обеда. Это не строгие требования, а способ немного скорректировать рацион.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Temirni qachon ichgan yaxshi? Ovqat bilan ichish noqulayliklarni kamaytiradi; kalsiy qoʻshimchasi bilan bir vaqtda ichmang. Aniq tartib uchun yorliq va shifokorni koʻring.",
            "Vitamin C temirga yordam beradimi? Ha, ODS vitamin C ni gemsiz temir oʻzlashishini oshiruvchi omil deb koʻrsatadi.",
            "Choy temirga xalaqit beradimi? Polifenollar oʻzlashishni kamaytirishi mumkin, shuning uchun temirga boy ovqat bilan bir vaqtda choy yoki qahva ichmaslik maʼqul.",
            "Vegetarian temir yetishmovchiligiga tushadimi? Ular ratsionda 1,8 barobar koʻproq temir olishi kerak, chunki oʻsimlik temiri kam oʻzlashadi; baholashni shifokor yoki dietolog bajaradi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Когда лучше принимать железо? С едой — меньше неприятных ощущений; не принимайте одновременно с добавкой кальция. Точный порядок смотрите на этикетке и у врача.",
            "Помогает ли витамин C усвоению железа? Да, ODS указывает витамин C как фактор, усиливающий усвоение негемового железа.",
            "Мешает ли чай усвоению железа? Полифенолы могут снижать усвоение, поэтому блюда, богатые железом, лучше не запивать чаем или кофе.",
            "Бывает ли у вегетарианцев дефицит железа? Им нужно получать примерно в 1,8 раза больше железа, так как растительное усваивается хуже; оценку проводит врач или диетолог.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-prenatal-forte-60", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["temir-nima-uchun-kerak", "temir-qaysi-mahsulotlarda-kop", "vitamin-c-qancha-kerak"],
  },
  {
    slug: "kalsiy-qachon-va-qanday-ichiladi",
    date: "2026-12-11",
    imageSeed: "bank5-calcium-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Kalsiy qachon va qanday ichiladi: karbonat va sitrat",
      ru: "Как и когда принимать кальций: карбонат и цитрат",
    },
    excerpt: {
      uz: "Kalsiy qoʻshimchasi ovqat bilan ichilganda yaxshiroq oʻzlashadi; bir martalik miqdor 500 mg gacha boʻlsa soʻrilish yuqori. Karbonat va sitrat farqi, meʼyor, yuqori chegara va dorilar: NIH.",
      ru: "Добавку кальция лучше принимать с едой; при разовой дозе до 500 мг усвоение выше. Разница карбоната и цитрата, норма, верхняя граница и лекарства: NIH.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: qachon va qanday", ru: "Коротко: когда и как" },
        paragraphs: {
          uz: [
            "Kalsiy qoʻshimchasini ovqat bilan ichish maʼqul, bir martalik miqdorni 500 mg dan oshirmaslik va kerak boʻlsa kun davomida ikkiga boʻlib ichish qulay. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, har qanday qoʻshimchadan kalsiy ovqat bilan birga ichilganda koʻproq oʻzlashadi; bir martalik doza oshgan sari oʻzlashgan foiz kamayadi.",
            "Misol: 300 mg dozaning taxminan 36 foizi, 1000 mg dozaning esa taxminan 28 foizi oʻzlashadi. Shuning uchun kunlik miqdorni bir martada emas, kichik porsiyalarga boʻlib ichish mantiqan maʼqul. Qoʻshimcha tanlashda uning shakliga (karbonat yoki sitrat) eʼtibor bering: ular orasida ichish tartibi farq qiladi.",
            "Quyida kunlik meʼyor, yuqori chegara, karbonat va sitrat farqi, noqulayliklar va dorilar bilan moslik yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan.",
          ],
          ru: [
            "Добавку кальция лучше принимать с едой, не превышать разовую дозу 500 мг и при необходимости разделять приём на два в течение дня. По данным NIH ODS, кальций из любой добавки усваивается лучше с едой; чем больше разовая доза, тем ниже процент усвоения.",
            "Пример: из дозы 300 мг усваивается около 36%, из дозы 1000 мг — около 28%. Поэтому суточное количество логичнее делить на небольшие порции, а не принимать за один раз. При выборе добавки смотрите на форму (карбонат или цитрат): порядок приёма у них различается.",
            "Ниже — суточная норма, верхняя граница, разница между карбонатом и цитратом, возможный дискомфорт и совместимость с лекарствами. Цифры взяты из справочника NIH ODS.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va yuqori chegara", ru: "Суточная норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA (mg): 1–3 yosh 700, 4–8 yosh 1000, 9–18 yosh 1300; 19–50 yoshda 1000 (homilador va emizikli ayollarda ham 1000); 51–70 yoshda erkaklar 1000, ayollar 1200; 70 yoshdan keyin hamma uchun 1200. Bu miqdorga ovqatdan keladigan kalsiy ham kiradi: sut, qatiq, pishloq, yashil bargli sabzavot va boyitilgan mahsulotlar.",
            "Yuqori chegara (UL): 1–8 yosh 2500, 9–18 yosh 3000, 19–50 yosh 2500, 51 yoshdan keyin 2000 mg. Bu miqdorga ovqat va qoʻshimchalar birga kiradi, shuning uchun alohida kalsiy, multivitamin va kalsiy bor boʻlgan antatsid (oshqozon kislotasini kamaytiruvchi chaynaladigan tabletka) birga ichilsa, yigʻindini hisoblang.",
            "Odatdagi mahsulotlarda: multivitamin va mineral qoʻshimchalarda taxminan 200–300 mg, faqat kalsiy yoki kalsiy bilan vitamin D saqlovchilarda 500 yoki 600 mg, chaynaladigan antatsid tabletkada taxminan 270–400 mg kalsiy boʻladi. Aniq miqdor uchun yorliqdagi «elementar kalsiy» qatoriga qarang.",
          ],
          ru: [
            "RDA по NIH ODS (мг): 1–3 года — 700, 4–8 лет — 1000, 9–18 лет — 1300; 19–50 лет — 1000 (у беременных и кормящих тоже 1000); 51–70 лет мужчины — 1000, женщины — 1200; после 70 лет для всех — 1200. В это количество входит и кальций из еды: молоко, кефир, сыр, зелёные листовые овощи и обогащённые продукты.",
            "Верхний допустимый уровень (UL): 1–8 лет — 2500, 9–18 лет — 3000, 19–50 лет — 2500, после 51 года — 2000 мг. Сюда входят еда и добавки вместе, поэтому если отдельно принимать кальций, мультивитамин и антацид с кальцием (жевательные таблетки от изжоги), сумму нужно считать.",
            "В привычных продуктах: в мультивитаминах и минеральных добавках около 200–300 мг, в добавках только с кальцием или с кальцием и витамином D — 500 или 600 мг, в жевательной таблетке антацида около 270–400 мг кальция. Точное количество смотрите в строке «элементарный кальций» на этикетке.",
          ],
        },
      },
      {
        heading: { uz: "Karbonat va sitrat: farqi nimada", ru: "Карбонат и цитрат: в чём разница" },
        paragraphs: {
          uz: [
            "Kalsiy karbonatda elementar kalsiy ulushi taxminan 40 foiz, kalsiy sitratda taxminan 21 foiz. Demak, bir xil mg elementar kalsiy olish uchun sitrat tabletkasi kattaroq yoki koʻproq boʻlishi mumkin. Yorliqdagi «elementar kalsiy» miqdori bu hisobni tayyor beradi.",
            "Karbonatning oʻzlashishi meʼda kislotasiga bogʻliq, shuning uchun uni ovqat bilan ichish kerak, ayniqsa meʼda kislotasi kam odamlarda. Sitrat kislotaga kamroq bogʻliq va ovqatsiz ham ichilishi mumkin. Karbonat sitratga qaraganda koʻproq gaz, qorin dam boʻlishi va ich qotishini keltirib chiqarishi mumkin, ayniqsa kislotasi kam keksalarda.",
            "Shu sababli karbonat shaklidagi qoʻshimchani ovqat paytida ichish, sitratni esa qulay vaqtda ichish mumkin. Qaysi shakl sizga mosligini farmatsevt yoki shifokor aytadi; yorliqda shakl albatta koʻrsatilgan boʻladi.",
          ],
          ru: [
            "В карбонате кальция доля элементарного кальция около 40%, в цитрате кальция около 21%. Значит, чтобы получить столько же мг элементарного кальция, таблетка цитрата может быть крупнее или их может быть больше. Строка «элементарный кальций» на этикетке даёт готовый расчёт.",
            "Усвоение карбоната зависит от кислотности желудка, поэтому его нужно принимать с едой, особенно при пониженной кислотности. Цитрат меньше зависит от кислоты и может приниматься без еды. Карбонат чаще вызывает газообразование, вздутие и запоры, чем цитрат, особенно у пожилых с пониженной кислотностью.",
            "Поэтому карбонат принимают во время еды, а цитрат — в удобное время. Какая форма подходит именно вам, подскажет фармацевт или врач; форма всегда указана на этикетке.",
          ],
        },
      },
      {
        heading: { uz: "Noqulayliklar boʻlsa nima qilish mumkin", ru: "Что делать при дискомфорте" },
        paragraphs: {
          uz: [
            "Kalsiy qoʻshimchasining odatiy noqulayliklari: gaz, qorin dam boʻlishi, ich qotishi yoki ularning birgalikda boʻlishi. NIH ODS quyidagi usullarni koʻrsatadi: sitrat shakliga oʻtish, kichik miqdorni tez-tez ichish yoki qoʻshimchani ovqat bilan ichish.",
            "Ich qotishi bilan kurashishda suyuqlikni yetarli ichish va ratsionda tola (sabzavot, don mahsulotlari) boʻlishi ham qulay. Agar noqulaylik davom etsa, qoʻshimchani oʻzgartirish yoki miqdorini kamaytirish haqida shifokor bilan gaplashing.",
          ],
          ru: [
            "Обычный дискомфорт от добавок кальция: газообразование, вздутие, запор или их сочетание. NIH ODS называет такие способы: перейти на цитрат, принимать меньшие дозы чаще или принимать добавку с едой.",
            "При запоре удобно пить достаточно жидкости и включать в рацион клетчатку (овощи, цельнозерновые продукты). Если дискомфорт не проходит, обсудите с врачом замену добавки или уменьшение количества.",
          ],
        },
      },
      {
        heading: { uz: "Dorilar bilan moslik va buyrak toshlari", ru: "Совместимость с лекарствами и камни в почках" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha: levotiroksin ichadiganlar kalsiy karbonat qoʻshimchasidan kamida 4 soat ajratishi kerak; xinolon guruhidagi antibiotiklar (siprofloksatsin, moksifloksatsin va boshqalar) kalsiydan 2 soat oldin yoki 2 soat keyin ichiladi; dolutegravir kalsiydan 2 soat oldin yoki 6 soat keyin ichiladi; litiy bilan uzoq muddatli kalsiy qonda kalsiy oshib ketish xavfini oshirishi mumkin.",
            "Buyrak toshlari haqida: Ayollar salomatligi tashabbusi (WHI) kuzatuvida yetti yil davomida kuniga 1000 mg qoʻshimcha kalsiy buyrak toshlarining koʻpayishi bilan bogʻliq edi va UL qisman shunga asoslangan; keyingi ikki tizimli sharh bunday bogʻliqlikni topmadi. Toshlar tarixi boʻlsa, miqdorni shifokor bilan kelishing.",
          ],
          ru: [
            "По NIH ODS: принимающим левотироксин нужно разносить его с добавкой карбоната кальция минимум на 4 часа; антибиотики группы хинолонов (ципрофлоксацин, моксифлоксацин и другие) принимают за 2 часа до или через 2 часа после кальция; долутегравир — за 2 часа до или через 6 часов после кальция; длительный приём кальция с литием может повышать риск избытка кальция в крови.",
            "О камнях в почках: в наблюдении Инициативы по здоровью женщин (WHI) приём 1000 мг добавочного кальция в день в течение семи лет был связан с большим числом камней в почках, и UL отчасти опирается на это; два более поздних систематических обзора такой связи не нашли. При камнях в анамнезе согласуйте количество с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Ratsiondagi kalsiy: qoʻshimchadan oldin nimani koʻrish kerak", ru: "Кальций в рационе: что проверить до добавки" },
        paragraphs: {
          uz: [
            "Qoʻshimcha tanlashdan oldin ratsiondagi kalsiyni baholash maʼqul, chunki NIH ODS meʼyor va yuqori chegara ovqat va qoʻshimchani birga hisoblaydi. Asosiy manbalar: sut, qatiq, ayron, pishloq, yashil bargli sabzavotlar va kalsiy bilan boyitilgan mahsulotlar. Ratsiondagi aniq ulushni dietolog hisoblab beradi.",
            "Agar ratsion yetarli boʻlsa, qoʻshimcha miqdori kichik boʻlishi mumkin yoki umuman kerak boʻlmasligi mumkin; agar sut mahsulotlari kam yeyilsa, qoʻshimcha ratsionni toʻldiradi, lekin uning oʻrnini bosmaydi. Mahsulotlar jadvali va kunlik miqdorlar uchun alohida maqolamizga qarang: kalsiy qaysi mahsulotlarda bor.",
          ],
          ru: [
            "Перед выбором добавки разумно оценить кальций в рационе, потому что норма и верхняя граница по NIH ODS считаются вместе по еде и добавкам. Основные источники: молоко, кефир, айран, сыр, зелёные листовые овощи и продукты, обогащённые кальцием. Точную долю в рационе посчитает диетолог.",
            "Если рацион достаточный, количество в добавке может быть небольшим или она вообще не понадобится; если молочных продуктов мало, добавка дополнит рацион, но не заменит его. Таблицу продуктов и суточные количества смотрите в нашей отдельной статье: в каких продуктах есть кальций.",
          ],
        },
      },
      {
        heading: { uz: "Vitamin D va boshqa qoʻshimchalar bilan birga", ru: "Вместе с витамином D и другими добавками" },
        paragraphs: {
          uz: [
            "Kalsiy qoʻshimchalari koʻpincha vitamin D bilan birga chiqariladi (500 yoki 600 mg kalsiy va vitamin D). Masalan, Swiss Energy Calcivit tarkibida kalsiy, vitamin D3 va K2 bor; uchlikning birga ishlatilishi haqida alohida maqolamiz bor. Dr.Frei Gold Vitamins yorligʻida ham kalsiy koʻrsatilgan.",
            "Kalsiy va temirni birga ichish masalasida NIH temir maʼlumotnomasi mutaxassislar ularni kunning turli vaqtlarida ichishni tavsiya etishini aytadi. Agar siz ikkalasini ham ichsangiz, bittasini nonushtada, ikkinchisini kechki ovqatda ichish qulay boʻlishi mumkin. Qoʻshimchalar kombinatsiyasini shifokor bilan kelishing.",
          ],
          ru: [
            "Добавки кальция часто выпускают вместе с витамином D (500 или 600 мг кальция и витамин D). Например, в составе Swiss Energy Calcivit есть кальций, витамин D3 и K2; об этом сочетании у нас есть отдельная статья. На этикетке Dr.Frei Gold Vitamins кальций тоже указан.",
            "О совместном приёме кальция и железа: справочник NIH по железу сообщает, что специалисты советуют принимать их в разное время суток. Если вы принимаете и то и другое, одну добавку можно пить на завтрак, а вторую на ужин. Сочетание добавок согласуйте с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Kalsiyni ertalab ichgan yaxshimi, kechqurunmi? NIH ODS aniq soat koʻrsatmaydi; muhimi — ovqat bilan va 500 mg dan oshmagan miqdorlarda.",
            "Kalsiyni boʻsh qoringa ichsam boʻladimi? Sitrat shaklini ovqatsiz ichish mumkin, karbonatni esa ovqat bilan ichish kerak.",
            "Kunlik miqdorni bir martada ichsam-chi? Miqdor qancha katta boʻlsa, oʻzlashgan foiz shuncha kam; kichik porsiyalarga boʻlib ichish qulayroq.",
            "Sut ichsam, qoʻshimcha kerakmi? Kerak yoki kerak emasligini ratsion, yosh va jins bilan shifokor baholaydi; meʼyorga ovqatdan keladigan kalsiy ham kiradi.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Когда лучше принимать кальций: утром или вечером? NIH ODS не указывает конкретный час; важно принимать с едой и в дозах не более 500 мг.",
            "Можно ли принимать кальций натощак? Цитрат можно без еды, а карбонат нужно принимать с едой.",
            "А если выпить суточную норму за один раз? Чем больше доза, тем ниже процент усвоения; удобнее делить на небольшие порции.",
            "Если я пью молоко, нужна ли добавка? Нужна или нет — оценивает врач с учётом рациона, возраста и пола; в норму входит и кальций из еды.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-calcivit-30"],
    relatedArticleSlugs: ["kalsiy-qaysi-mahsulotlarda-bor-kunlik-meyor", "kalsiy-va-vitamin-d3-birga", "temir-qanday-ozlashadi-nima-yordam-beradi"],
  },
];
