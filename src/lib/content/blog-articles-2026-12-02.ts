import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-02. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (vitamin C, vitamin D, zinc),
  EFSA authorised health claims and tolerable upper intake levels.
  Demand: docs/KEYWORDS-2026-11-19.md (vitamin C, vitamin D, sink: ovqat manbalari). Photos: Adobe Stock bank, docs/IMAGE-BANK.md.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026b: RawArticle[] = [
  {
    slug: "vitamin-c-qaysi-mahsulotlarda-kop",
    date: "2026-12-02",
    imageSeed: "bank-citrus-halves",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin C qaysi mahsulotlarda koʻp: roʻyxat va meʼyor",
      ru: "В каких продуктах много витамина C: список и норма",
    },
    excerpt: {
      uz: "Vitamin C eng koʻp qizil bolgar qalampiri, kivi, sitrus, brokkoli va qulupnayda. Kunlik meʼyor, pishirishda yoʻqolishi va qoʻshimcha qachon kerak boʻlishi: NIH va EFSA maʼlumotlari.",
      ru: "Больше всего витамина C в красном болгарском перце, киви, цитрусовых, брокколи и клубнике. Суточная норма, потери при готовке и когда нужна добавка: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: vitamin C eng koʻp qayerda", ru: "Коротко: где больше всего витамина C" },
        paragraphs: {
          uz: [
            "Vitamin C (askorbin kislota) eng koʻp xom qizil bolgar qalampirida, kivida, sitrus mevalarida (apelsin, greypfrut, limon), brokkoli va Bryussel karamida, qulupnay va pomidorda bor. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotiga koʻra, kattalar uchun tavsiya etilgan kunlik meʼyor (RDA) erkaklar uchun 90 mg, ayollar uchun 75 mg. Bu miqdorni bir-ikki porsiya meva va sabzavot bilan olish mumkin.",
            "Muhim jihat: inson tanasi vitamin C ni oʻzi hosil qilmaydi va zaxira qilmaydi, shuning uchun u ratsiondan muntazam kelib turishi kerak. Qishda yangi meva-sabzavot kamaygan paytda ratsionning bu qismi birinchi navbatda oʻzgaradi. Shu sababli savol koʻpincha «limon ichish kerakmi» emas, balki «ratsionda har kuni xom sabzavot va meva bormi» deb qoʻyilishi toʻgʻriroq.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, pishirish va saqlashning taʼsiri, yuqori chegara va qoʻshimcha qachon oʻylab koʻrilishi mumkinligi tushuntirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; aniq miqdor navga, pishish darajasiga va saqlash muddatiga qarab farq qiladi.",
          ],
          ru: [
            "Витамин C (аскорбиновая кислота) больше всего содержится в сыром красном болгарском перце, киви, цитрусовых (апельсин, грейпфрут, лимон), брокколи и брюссельской капусте, клубнике и помидорах. По данным Управления пищевых добавок NIH (NIH ODS), рекомендуемая суточная норма (RDA) для взрослых — 90 мг для мужчин и 75 мг для женщин. Это количество можно получить из одной-двух порций фруктов и овощей.",
            "Важный момент: организм человека не вырабатывает витамин C и не запасает его впрок, поэтому он должен поступать с рационом регулярно. Зимой, когда свежих фруктов и овощей становится меньше, меняется в первую очередь именно эта часть рациона. Поэтому вопрос правильнее ставить не «нужно ли пить лимон», а «есть ли в рационе каждый день сырые овощи и фрукты».",
            "Ниже — примерное содержание по продуктам, влияние готовки и хранения, верхняя граница и случаи, когда можно рассмотреть добавку. Цифры взяты из таблиц NIH ODS и округлены; точное количество зависит от сорта, спелости и срока хранения.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha kattalar uchun RDA: erkaklar 90 mg, ayollar 75 mg. Homiladorlikda meʼyor 85 mg, emizish davrida 120 mg. Chekuvchilarga, NIH ODS yozishicha, yana kuniga taxminan 35 mg qoʻshish tavsiya etiladi, chunki tamaki tutuni vitamin C sarfini oshiradi. Bolalar uchun: 1–3 yoshda 15 mg, 4–8 yoshda 25 mg, 9–13 yoshda 45 mg.",
            "EFSA vitamin C uchun quyidagi umumiy tasdiqlangan bayonotlarni tan oladi: vitamin C immun tizimning normal faoliyatiga, normal kollagen hosil boʻlishiga (qon tomirlari, tuxum, suyak, xaftaga, tish va teri uchun), asab tizimining normal ishlashiga, normal energiya almashinuviga va charchoq hissini kamaytirishga hissa qoʻshadi. Shuningdek, u temirning oʻzlashtirilishini oshirishga hissa qoʻshadi. Bu bayonotlar vitaminning normal funksiyalari haqida, kasallik haqida emas.",
            "Meʼyor har kuni bir xil raqam emas, balki oʻrtacha koʻrsatkich. Aniq miqdor sizning yoshingiz, ovqatlanishingiz va sogʻligʻingizga bogʻliq; buni shifokor yoki dietolog aytadi.",
          ],
          ru: [
            "RDA для взрослых по NIH ODS: мужчины — 90 мг, женщины — 75 мг. При беременности норма 85 мг, при кормлении грудью 120 мг. Курильщикам, как пишет NIH ODS, рекомендуют добавлять ещё около 35 мг в день, поскольку табачный дым увеличивает расход витамина C. Для детей: 1–3 года — 15 мг, 4–8 лет — 25 мг, 9–13 лет — 45 мг.",
            "EFSA признаёт для витамина C следующие общие формулировки: витамин C способствует нормальной работе иммунной системы, нормальному образованию коллагена (для сосудов, костей, хрящей, дёсен, кожи и зубов), нормальной работе нервной системы, нормальному энергетическому обмену и снижению чувства усталости. Он также способствует усвоению железа. Эти формулировки описывают нормальные функции витамина, а не заболевания.",
            "Норма — не одно и то же число каждый день, а среднее значение. Точное количество зависит от вашего возраста, питания и состояния здоровья; это определяет врач или диетолог.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, xom qizil bolgar qalampirining yarim piyolasida taxminan 95 mg vitamin C bor, yaʼni kunlik meʼyorning katta qismi. Bitta oʻrtacha apelsinda taxminan 70 mg, bitta kivida taxminan 64 mg, yarim piyola xom yashil bolgar qalampirida taxminan 60 mg. Apelsin sharbatining 3/4 stakanida taxminan 93 mg bor, biroq sharbatda tolalar kam va shakar koʻp, shuning uchun butun mevaga ustunlik berish maʼqul.",
            "Sabzavotlar orasida pishirilgan brokkolining yarim piyolasida taxminan 51 mg, pishirilgan Bryussel karamining yarim piyolasida taxminan 48 mg, xom brokkolida taxminan 39 mg bor. Qulupnayning yarim piyolasida (tilimlangan) taxminan 49 mg, yarim greypfrutda taxminan 39 mg, yarim piyola xom gulkaramda taxminan 26 mg, bitta pomidorda taxminan 17 mg, bitta pishirilgan kartoshkada taxminan 17 mg.",
            "Oʻzbekiston sharoitida qishgi manbalar: bolgar qalampiri, karam (shu jumladan achitilgan karam), sitrus mevalari va anor. Achitilgan karamda vitamin C bir qismi saqlanadi, biroq tuz miqdori yuqori boʻlishi mumkin, bu qon bosimini nazorat qilayotganlar uchun eʼtiborga loyiq.",
          ],
          ru: [
            "По таблице NIH ODS, в половине стакана сырого красного болгарского перца около 95 мг витамина C — это большая часть суточной нормы. В одном среднем апельсине около 70 мг, в одном киви около 64 мг, в половине стакана сырого зелёного болгарского перца около 60 мг. В ¾ стакана апельсинового сока около 93 мг, но в соке мало клетчатки и много сахара, поэтому целым плодам лучше отдавать предпочтение.",
            "Среди овощей: в половине стакана варёной брокколи около 51 мг, варёной брюссельской капусты около 48 мг, сырой брокколи около 39 мг. В половине стакана нарезанной клубники около 49 мг, в половине грейпфрута около 39 мг, в половине стакана сырой цветной капусты около 26 мг, в одном помидоре около 17 мг, в одной запечённой картофелине около 17 мг.",
            "Зимние источники в наших условиях: болгарский перец, капуста (в том числе квашеная), цитрусовые. В квашеной капусте часть витамина C сохраняется, но соли в ней может быть много, что стоит учитывать тем, кто следит за давлением.",
          ],
        },
      },
      {
        heading: { uz: "Pishirish va saqlash vitamin C ni qanday oʻzgartiradi", ru: "Как готовка и хранение влияют на витамин C" },
        paragraphs: {
          uz: [
            "Vitamin C suvda eriydi va issiqlikka sezgir. NIH ODS maʼlumotiga koʻra, uzoq qaynatish va ovqatni uzoq vaqt issiq saqlash uning miqdorini kamaytiradi; suvga oʻtgan qismi esa qaynatma bilan birga toʻkib tashlansa yoʻqoladi. Bugʻda pishirish, qisqa vaqt qovurish yoki mikrotoʻlqinli pechda pishirish odatda qaynatishdan koʻra koʻproq saqlaydi.",
            "Amaliy qoidalar: bolgar qalampiri va karamni iloji boricha xom yoki qisqa pishirilgan holda isteʼmol qiling; sabzavotni mayda-mayda qilib kesib, soatlab oldin tayyorlab qoʻymang; sharbatni ochiq idishda uzoq saqlamang. Muzlatilgan meva va sabzavotlar odatda tez muzlatilgani uchun vitaminning katta qismini saqlaydi, shu sababli qishda ular yaxshi variant.",
            "Bu raqamlar va qoidalar umumiy; ular muayyan mahsulotning aniq tarkibini bermaydi. Qadoqdagi maʼlumot va ratsionning umumiy manzarasi muhimroq.",
          ],
          ru: [
            "Витамин C растворяется в воде и чувствителен к нагреву. По данным NIH ODS, длительная варка и долгое поддержание блюда горячим снижают его содержание, а часть, перешедшая в воду, теряется, если отвар выливают. Приготовление на пару, короткая обжарка или микроволновая печь обычно сохраняют больше, чем долгая варка.",
            "Практические правила: болгарский перец и капусту по возможности ешьте сырыми или после короткой готовки; не нарезайте овощи мелко за несколько часов до подачи; не оставляйте сок надолго в открытой посуде. Замороженные фрукты и овощи, как правило, замораживают быстро после сбора, и они сохраняют значительную часть витамина, поэтому зимой это хороший вариант.",
            "Эти цифры и правила общие; они не дают точного состава конкретного продукта. Важнее информация на упаковке и общая картина рациона.",
          ],
        },
      },
      {
        heading: { uz: "Ovqatdan olish yoki qoʻshimcha: qachon oʻylab koʻrish mumkin", ru: "Еда или добавка: когда можно подумать о добавке" },
        paragraphs: {
          uz: [
            "Koʻpchilik sogʻlom odam uchun asosiy yoʻl — ratsion. Qoʻshimcha, masalan, qishda yangi sabzavot-meva juda kam boʻlsa, ovqatlanish cheklangan boʻlsa yoki shifokor tavsiya qilsa oʻylab koʻrilishi mumkin. NIH ODS boʻyicha vitamin C ning yuqori ruxsat etilgan chegarasi (UL) kattalar uchun kuniga 2000 mg; undan koʻp miqdor oshqozon-ichak noqulayligi (ich ketishi, qorin ogʻrigʻi) berishi mumkin. Buyrak toshi tarixi borlar katta dozalarni faqat shifokor bilan kelishib ishlatishi kerak.",
            "Yorliqda dozaga qarang: shipuchi tabletkada 500–1000 mg boʻlishi mumkin, bu kunlik meʼyordan bir necha baravar koʻp. Agar ratsiondan ham olayotgan boʻlsangiz, qoʻshimchaning dozasi kerak boʻlgandan oshib ketishi oson. Boshqa kompleks vitaminlarda ham vitamin C bor, shu sababli umumiy miqdorni hisoblang; bu haqda «Vitaminlarni ortiqcha ichish: yuqori chegaralar» maqolasida yozilgan.",
            "govita katalogida vitamin C 550 mg shipuchi tabletka, sink bilan birga ImmunoVit kapsulalari va vitamin C hamda boshqa vitaminlar kiruvchi Dr. Frei Gold kompleksi bor. Qaysi biri sizga mos kelishini yorliq va shifokor maslahati belgilaydi; bu maqola tavsiya emas, umumiy maʼlumot.",
          ],
          ru: [
            "Для большинства здоровых людей основной путь — рацион. Добавку можно рассмотреть, например, если зимой свежих овощей и фруктов очень мало, питание ограничено или это рекомендовал врач. По данным NIH ODS, верхний допустимый уровень (UL) витамина C для взрослых — 2000 мг в сутки; большее количество может вызывать дискомфорт в желудочно-кишечном тракте (диарея, боль в животе). Тем, у кого в анамнезе камни в почках, большие дозы можно использовать только по согласованию с врачом.",
            "Смотрите на дозу на этикетке: в шипучей таблетке может быть 500–1000 мг, то есть в несколько раз больше суточной нормы. Если вы получаете витамин и с едой, суммарно легко превысить нужное количество. Витамин C входит и в другие комплексы, поэтому считайте общее количество; об этом написано в статье «Передозировка витаминов: верхние границы».",
            "В каталоге govita есть шипучий витамин C 550 мг, капсулы ImmunoVit вместе с цинком и комплекс Dr. Frei Gold, в который входит витамин C и другие витамины. Что подходит именно вам, определяют этикетка и совет врача; эта статья — общая информация, а не рекомендация.",
          ],
        },
      },
      {
        heading: { uz: "Kim ayniqsa eʼtibor berishi kerak", ru: "Кому стоит быть особенно внимательным" },
        paragraphs: {
          uz: [
            "Chekuvchilar (sarf koʻproq), ratsioni juda cheklangan odamlar, kam meva-sabzavot isteʼmol qiladiganlar va homilador yoki emizikli ayollar vitamin C meʼyoriga koʻproq eʼtibor berishi mumkin. Temir tanqisligi bilan shifokor kuzatuvida boʻlganlarda vitamin C va temirning birga qabul qilinishi haqida shifokor aniq maslahat beradi.",
            "Bolalar uchun alohida meʼyorlar bor va bolalarga mustaqil ravishda yuqori dozali qoʻshimcha berilmaydi; bolalarning oziqlanishi haqida «Bolalar uchun vitaminlar: yoshga qarab» maqolasiga qarang. Dori ichayotgan yoki surunkali kasalligi bor odamlar qoʻshimchani shifokor bilan kelishishi kerak.",
          ],
          ru: [
            "Курильщики (расход больше), люди с очень ограниченным рационом, те, кто мало ест фруктов и овощей, а также беременные и кормящие женщины могут уделять норме витамина C больше внимания. Если вы наблюдаетесь у врача по поводу дефицита железа, сочетание витамина C и железа он подскажет конкретно.",
            "Для детей существуют отдельные нормы, и высокодозные добавки детям самостоятельно не дают; о питании детей см. статью «Витамины для детей по возрасту». Тем, кто принимает лекарства или имеет хроническое заболевание, добавку нужно согласовать с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Limonda vitamin C koʻpmi? Limon yaxshi manba, lekin bir porsiyada bolgar qalampiri, kivi va apelsin undan koʻp berishi mumkin. Limonni odatda oz miqdorda isteʼmol qilamiz.",
            "Vitamin C ni kechqurun ichish mumkinmi? Vitamin C suvda eriydi, uni qabul qilish vaqti uchun qatʼiy qoida yoʻq; yorliqdagi yoʻriqnomaga amal qiling.",
            "Shipuchi tabletka mevadan yaxshimi? Yaxshi emas, boshqacha: meva vitamin C bilan birga tola va boshqa moddalar beradi. Tabletka faqat ratsion yetarli boʻlmaganda qoʻshimcha sifatida koʻrib chiqiladi.",
            "Kuniga qancha vitamin C ortiqcha? NIH ODS boʻyicha kattalar uchun yuqori chegara 2000 mg; dozani yorliqdan tekshiring.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "В лимоне много витамина C? Лимон — хороший источник, но в одной порции болгарский перец, киви и апельсин могут дать больше. Лимон мы обычно едим в небольшом количестве.",
            "Можно ли принимать витамин C вечером? Витамин C растворим в воде, строгого правила о времени приёма нет; следуйте инструкции на этикетке.",
            "Шипучая таблетка лучше фрукта? Не лучше, а по-другому: фрукт даёт витамин C вместе с клетчаткой и другими веществами. Таблетку рассматривают как добавку, когда рациона недостаточно.",
            "Сколько витамина C в день — это слишком много? По данным NIH ODS, верхняя граница для взрослых — 2000 мг; проверяйте дозу на этикетке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-vitamin-c-20", "swiss-energy-immunovit-30", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["vitamin-c-qancha-kerak", "immunitet-uchun-vitaminlar-sink-va-c", "vitaminlarni-ortiqcha-ichish-yuqori-chegaralar"],
  },
  {
    slug: "vitamin-d-qaysi-mahsulotlarda-bor",
    date: "2026-12-02",
    imageSeed: "bank-vitamin-d-sun",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Vitamin D qaysi mahsulotlarda bor: roʻyxat va meʼyor",
      ru: "В каких продуктах есть витамин D: список и норма",
    },
    excerpt: {
      uz: "Vitamin D baliq moyi, yogʻli baliq, tuxum sarigʻi va boyitilgan sut mahsulotlarida bor. Kunlik meʼyor, quyosh va ovqatning ulushi, yuqori chegara: NIH va EFSA maʼlumotlari.",
      ru: "Витамин D есть в рыбьем жире, жирной рыбе, яичном желтке и обогащённых молочных продуктах. Суточная норма, роль солнца и еды, верхняя граница: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: vitamin D qayerda bor", ru: "Коротко: где есть витамин D" },
        paragraphs: {
          uz: [
            "Vitamin D tabiiy ravishda kam mahsulotda uchraydi: eng koʻp treska jigari moyi va yogʻli baliqda (losos, alabalik, sardina), oz miqdorda tuxum sarigʻi va mol jigarida bor; UV nurida oʻstirilgan qoʻziqorinlarda ham mavjud. Baʼzi mamlakatlarda sut, yogurt va don mahsulotlari vitamin D bilan boyitiladi. NIH Dietary Supplements ofisi (NIH ODS) boʻyicha kattalar uchun RDA 15 mkg (600 XB), 70 yoshdan keyin 20 mkg (800 XB).",
            "Boshqa vitaminlardan farqli, vitamin D ning asosiy qismi ovqatdan emas, teri quyosh ultrabinafsha nuri taʼsirida hosil qilishidan keladi. Shu sababli savolning javobi ikki qismdan iborat: ovqat manbalari va quyosh nuriga chiqish. Kunning qaysi vaqtida va qancha quyoshda boʻlish, teri turi, kiyim, kenglik va fasl bunga taʼsir qiladi; qish oylarida Oʻzbekistonning shimoliy hududlarida teri hosil qilishi cheklangan boʻlishi mumkin.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, yuqori chegara va qoʻshimcha qachon oʻylab koʻrilishi mumkinligi keltirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan; aniq miqdor mahsulotga va qayerda tayyorlanganiga qarab farq qiladi. Vitamin D ni tahlil bilan tekshirish haqida «Vitamin D tahlili: 25-OH normasi» maqolasida yozilgan.",
          ],
          ru: [
            "Витамин D в природных продуктах встречается редко: больше всего его в жире печени трески и жирной рыбе (лосось, форель, сардины), немного — в яичном желтке и говяжьей печени; есть он и в грибах, выращенных под УФ-светом. В некоторых странах молоко, йогурт и злаковые продукты обогащают витамином D. По данным Управления пищевых добавок NIH (NIH ODS), RDA для взрослых — 15 мкг (600 МЕ), после 70 лет — 20 мкг (800 МЕ).",
            "В отличие от других витаминов, основная часть витамина D поступает не с едой, а образуется в коже под действием ультрафиолета. Поэтому ответ состоит из двух частей: пищевые источники и пребывание на солнце. На это влияют время суток, тип кожи, одежда, широта и сезон; в зимние месяцы образование в коже может быть ограничено.",
            "Ниже — примерное содержание по продуктам, верхняя граница и случаи, когда можно рассмотреть добавку. Цифры взяты из таблиц NIH ODS и округлены; точное количество зависит от продукта и способа приготовления. О проверке уровня витамина D анализом написано в статье «Анализ на витамин D: норма 25-OH».",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: yosh boʻyicha", ru: "Суточная норма: по возрасту" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha: 0–12 oylik chaqaloqlar uchun yetarli miqdor (AI) 10 mkg (400 XB); 1–70 yoshda RDA 15 mkg (600 XB), 71 yoshdan keyin 20 mkg (800 XB). Homiladorlik va emizish davrida ham 15 mkg. Yuqori ruxsat etilgan chegara (UL) kattalar uchun kuniga 100 mkg (4000 XB); EFSA ham kattalar uchun 100 mkg ni belgilagan. 1 mkg 40 XB ga teng.",
            "EFSA vitamin D uchun quyidagi umumiy bayonotlarni tan oladi: vitamin D kalsiy va fosforning normal oʻzlashtirilishi va almashinuviga, qondagi kalsiy darajasining normal boʻlishiga, suyak, tish va mushaklarning normal holatiga hamda immun tizimning normal faoliyatiga hissa qoʻshadi. Bu bayonotlar vitaminning normal funksiyalari haqida.",
            "Meʼyor har kuni bir xil son emas, oʻrtacha. Sizga qancha kerakligini, ayniqsa qoʻshimcha masalasida, shifokor aytadi.",
          ],
          ru: [
            "По данным NIH ODS: для детей 0–12 месяцев достаточное потребление (AI) — 10 мкг (400 МЕ); для возраста 1–70 лет RDA — 15 мкг (600 МЕ), после 71 года — 20 мкг (800 МЕ). При беременности и кормлении тоже 15 мкг. Верхний допустимый уровень (UL) для взрослых — 100 мкг (4000 МЕ) в сутки; EFSA также определила 100 мкг для взрослых. 1 мкг равен 40 МЕ.",
            "EFSA признаёт для витамина D следующие общие формулировки: витамин D способствует нормальному усвоению и обмену кальция и фосфора, нормальному уровню кальция в крови, нормальному состоянию костей, зубов и мышц, а также нормальной работе иммунной системы. Эти формулировки описывают нормальные функции витамина.",
            "Норма — не одно число на каждый день, а среднее значение. Сколько нужно именно вам, особенно в вопросе добавки, скажет врач.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, bir osh qoshiq treska jigari moyida taxminan 34 mkg (1360 XB) vitamin D bor, bu kunlik meʼyordan bir necha baravar koʻp. 85 g (3 untsiya) pishirilgan fermada oʻstirilgan alabalikda taxminan 16 mkg, 85 g pishirilgan lososda taxminan 14 mkg bor. UV nurida oʻstirilgan oq qoʻziqorinning yarim piyolasida taxminan 9 mkg.",
            "Boshqa manbalar ancha kam: bitta yirik tuxum (sarigʻida) taxminan 1,1 mkg, konservalangan sardinaning ikkita donasi taxminan 1,2 mkg, 85 g mol jigari taxminan 1 mkg. Boyitilgan sutning bir stakanida taxminan 3 mkg, boyitilgan yogurt porsiyasida taxminan 2 mkg, lekin bu boyitish har mamlakatda va har mahsulotda boʻlmaydi: yorliqda vitamin D qoʻshilganini tekshiring.",
            "Xulosa: ovqat orqali meʼyorni toʻldirish uchun haftada bir necha marta yogʻli baliq kerak boʻladi; tuxum, jigar va boyitilmagan sut mahsulotlari esa oz beradi. Shu sababli koʻp odam uchun vitamin D ning asosiy manbai quyosh va (kerak boʻlsa) qoʻshimcha.",
          ],
          ru: [
            "По таблице NIH ODS, в одной столовой ложке жира печени трески около 34 мкг (1360 МЕ) витамина D — это в несколько раз больше суточной нормы. В 85 г (3 унции) варёной фермерской форели около 16 мкг, в 85 г варёного лосося около 14 мкг. В половине стакана белых грибов, выращенных под УФ, около 9 мкг.",
            "Другие источники заметно беднее: одно крупное яйцо (в желтке) около 1,1 мкг, две консервированные сардины около 1,2 мкг, 85 г говяжьей печени около 1 мкг. В стакане обогащённого молока около 3 мкг, в порции обогащённого йогурта около 2 мкг, но обогащение есть не в каждой стране и не в каждом продукте: проверяйте на этикетке, добавлен ли витамин D.",
            "Вывод: чтобы закрыть норму с едой, нужна жирная рыба несколько раз в неделю; яйца, печень и необогащённые молочные продукты дают немного. Поэтому для многих людей основной источник витамина D — солнце и (при необходимости) добавка.",
          ],
        },
      },
      {
        heading: { uz: "Quyosh va fasl: nima uchun ovqat yetarli boʻlmasligi mumkin", ru: "Солнце и сезон: почему одной еды может быть недостаточно" },
        paragraphs: {
          uz: [
            "Teri vitamin D ni quyoshning UVB nuri taʼsirida hosil qiladi. NIH ODS yozishicha, bu hosil boʻlish bulutli havo, kuchli soyada boʻlish, quyosh kremi, kiyim, yoshning oshishi va toʻq teri rangi bilan kamayadi; derazadan oʻtgan nur esa UVB ni deyarli oʻtkazmaydi. Qish oylarida kunning qisqaligi va quyoshning past turishi ham taʼsir qiladi.",
            "Ovqat va quyoshdan tashqari, vitamin D ning oʻzlashtirilishiga yogʻ miqdori ham taʼsir qiladi: u yogʻda eriydi, shuning uchun yogʻli ovqat bilan birga yaxshiroq soʻriladi. Ichak va jigar faoliyati bilan bogʻliq holatlarda, shuningdek ortiqcha vazn bilan vitamin D darajasi boshqacha boʻlishi mumkin; shu sababli aniq xulosa faqat shifokor va tahlil bilan qilinadi.",
            "Shu bilan birga, quyoshda uzoq qolish teri uchun xavfli: UV nuri kuyish va teri shikastlanishi bilan bogʻliq. Shu sababli oʻrtacha va xavfsiz tartibni dermatolog yoki shifokor bilan kelishish maʼqul. Quyosh nuri va ovqat yetarli boʻlmasa, qoʻshimcha masalasi koʻrib chiqiladi; qishdagi holat haqida «Qishda vitamin D» maqolasida yozilgan.",
          ],
          ru: [
            "Кожа вырабатывает витамин D под действием UVB-излучения солнца. По данным NIH ODS, это образование снижается при облачности, нахождении в сильной тени, использовании солнцезащитного крема, закрытой одежде, с возрастом и при тёмной коже; свет через оконное стекло почти не пропускает UVB. Зимой влияют короткий день и низкое положение солнца.",
            "Помимо еды и солнца, на усвоение витамина D влияет количество жира: он жирорастворим, поэтому лучше всасывается вместе с жирной едой. При заболеваниях кишечника и печени, а также при избыточном весе уровень витамина D может отличаться; поэтому точные выводы делает только врач на основании анализа.",
            "При этом долгое пребывание на солнце вредно для кожи: УФ-излучение связано с ожогами и повреждением кожи. Поэтому умеренный и безопасный режим лучше согласовать с дерматологом или врачом. Если солнца и еды недостаточно, рассматривают вопрос о добавке; о ситуации зимой написано в статье «Витамин D зимой».",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha: qachon va nimaga eʼtibor berish kerak", ru: "Добавка: когда и на что смотреть" },
        paragraphs: {
          uz: [
            "Qoʻshimcha masalasi odatda quyosh kam tushadigan, ratsionda yogʻli baliq yoʻq, yoshi katta yoki shifokor tavsiya qilgan holatlarda koʻrib chiqiladi. Vitamin D yogʻda eriydi va organizmda toʻplanishi mumkin, shuning uchun yuqori dozalarni mustaqil ravishda uzoq vaqt ichish tavsiya etilmaydi. NIH ODS boʻyicha haddan tashqari katta dozalar qondagi kalsiy miqdorini oshirib, koʻngil aynishi, qusish, zaiflik va buyrak muammolariga olib kelishi mumkin.",
            "Yorliqda vitamin D qaysi shaklda (D3 yoki D2) va qancha mkg yoki XB ekanini tekshiring, boshqa kompleks vitaminlardagi vitamin D ni ham hisoblang. Kalsiy bilan birga ichiladigan vitamin D va K2 haqida «Kalsiy va vitamin D3 birga» hamda «Vitamin K2 nima uchun kerak» maqolalariga qarang.",
            "govita katalogida vitamin D3 va K2 bilan kalsiy kiruvchi Swiss Energy Calcivit bor. Qaysi mahsulot va qancha doza sizga mos ekanini shifokor aniqlaydi; bu maqola tavsiya emas.",
          ],
          ru: [
            "Вопрос о добавке обычно рассматривают, когда солнца мало, в рационе нет жирной рыбы, возраст старше или это рекомендовал врач. Витамин D жирорастворим и может накапливаться в организме, поэтому высокие дозы самостоятельно и долго принимать не рекомендуется. По данным NIH ODS, чрезмерно большие дозы могут повышать уровень кальция в крови и вызывать тошноту, рвоту, слабость и проблемы с почками.",
            "Проверьте на этикетке, в какой форме витамин D (D3 или D2) и сколько в мкг или МЕ, а также учитывайте витамин D из других комплексов. О витамине D в сочетании с кальцием и K2 см. статьи «Кальций и витамин D3 вместе» и «Витамин K2: зачем нужен».",
            "В каталоге govita есть Swiss Energy Calcivit — кальций с витаминами D3 и K2. Какой продукт и какая доза подходят именно вам, определяет врач; эта статья — не рекомендация.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Vitamin D ni faqat ovqatdan olish mumkinmi? Nazariy jihatdan mumkin, lekin yogʻli baliqni muntazam isteʼmol qilish kerak; koʻp odam uchun quyosh va qoʻshimcha ham muhim ulush beradi.",
            "Vitamin D ni qachon ichish yaxshi? U yogʻda eriydi, shu sababli odatda yogʻ bor ovqat bilan birga qabul qilinadi; yorliqdagi yoʻriqnomaga amal qiling.",
            "Bolalarga vitamin D qancha? Chaqaloqlar uchun NIH ODS 10 mkg (400 XB) AI ni koʻrsatadi, lekin aniq tavsiyani pediatr beradi: «Vitamin D bolalarga: qancha va qachon» maqolasiga qarang.",
            "Vitamin D ni ortiqcha ichish mumkinmi? Ha, yuqori dozalar xavfli boʻlishi mumkin; kattalar uchun yuqori chegara 100 mkg (4000 XB).",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Можно ли получать витамин D только с едой? Теоретически можно, но для этого нужно регулярно есть жирную рыбу; для многих людей существенную долю дают солнце и добавка.",
            "Когда лучше принимать витамин D? Он жирорастворим, поэтому его обычно принимают с едой, содержащей жир; следуйте инструкции на этикетке.",
            "Сколько витамина D детям? Для младенцев NIH ODS указывает AI 10 мкг (400 МЕ), но точную рекомендацию даёт педиатр: см. статью «Витамин D детям: сколько и когда».",
            "Можно ли принять витамина D слишком много? Да, высокие дозы могут быть опасны; верхняя граница для взрослых — 100 мкг (4000 МЕ).",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-calcivit-30"],
    relatedArticleSlugs: ["qishda-vitamin-d", "vitamin-d-tahlili-25-oh-normasi", "kalsiy-va-vitamin-d3-birga"],
  },
  {
    slug: "sink-qaysi-mahsulotlarda-kop",
    date: "2026-12-02",
    imageSeed: "bank4-healthy-food",
    category: { uz: "Mineral moddalar", ru: "Минералы" },
    categoryKey: "nutrition",
    title: {
      uz: "Sink qaysi mahsulotlarda koʻp: roʻyxat va meʼyor",
      ru: "В каких продуктах много цинка: список и норма",
    },
    excerpt: {
      uz: "Sink eng koʻp mol goʻshti, dengiz mahsulotlari, dukkaklilar, yongʻoq va urugʻlarda. Kunlik meʼyor, oʻsimlik ovqatida oʻzlashtirilishi va yuqori chegara: NIH va EFSA maʼlumotlari.",
      ru: "Больше всего цинка в говядине, морепродуктах, бобовых, орехах и семенах. Суточная норма, усвоение из растительной пищи и верхняя граница: данные NIH и EFSA.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: sink eng koʻp qayerda", ru: "Коротко: где больше всего цинка" },
        paragraphs: {
          uz: [
            "Sink eng koʻp ustritsa va boshqa dengiz mahsulotlarida, mol goʻshtida, qoʻy va choʻchqa goʻshtida bor; oʻsimlik manbalaridan dukkaklilar (loviya, nuxat, yasmiq), yongʻoq (kajutu, bodom), urugʻlar (qovoq urugʻi) va toʻliq donli mahsulotlar muhim. NIH Dietary Supplements ofisi (NIH ODS) boʻyicha kattalar uchun RDA erkaklar uchun 11 mg, ayollar uchun 8 mg.",
            "Sinkning oʻziga xos jihati: uni tana zaxira qilmaydi, shuning uchun ratsiondan muntazam kelishi kerak. Ikkinchi jihat: oʻsimlik mahsulotlaridagi sink fitatlar (don va dukkaklilarda) tufayli yomonroq oʻzlashtiriladi, shu sababli goʻsht yemaydiganlar uchun manbalar va tayyorlash usullari muhimroq.",
            "Amaliy tomoni: bir kunda hamma manbani yeyish shart emas. Goʻsht, dukkakli, yongʻoq yoki urugʻ va sut mahsulotlaridan har kuni kamida bittasi boʻlsa, oʻrtacha kunlik miqdor odatda yaxshi shakllanadi. Oʻsimlik ovqatiga tayanadiganlar esa dukkaklilarni ivitib pishirish va urugʻ-yongʻoqni muntazam qoʻshishga eʼtibor berishi mumkin.",
            "Quyida mahsulotlar boʻyicha taxminiy miqdorlar, oʻsimlik ovqatida sinkni yaxshiroq oʻzlashtirish yoʻllari va yuqori chegara tushuntirilgan. Raqamlar NIH ODS jadvallaridan olingan va yaxlitlangan. Sinkning teri va soch uchun roli haqida «Sink nima uchun kerak: teri va soch» maqolasiga qarang.",
          ],
          ru: [
            "Больше всего цинка в устрицах и других морепродуктах, говядине, баранине и свинине; из растительных источников важны бобовые (фасоль, нут, чечевица), орехи (кешью, миндаль), семена (тыквенные) и цельнозерновые продукты. По данным Управления пищевых добавок NIH (NIH ODS), RDA для взрослых — 11 мг для мужчин и 8 мг для женщин.",
            "Особенность цинка: организм не делает его запасов, поэтому он должен поступать с рационом регулярно. Вторая особенность: цинк из растительных продуктов хуже усваивается из-за фитатов (в зерне и бобовых), поэтому тем, кто не ест мясо, источники и способы приготовления важнее.",
            "Ниже — примерное содержание по продуктам, способы улучшить усвоение цинка из растительной пищи и верхняя граница. Цифры взяты из таблиц NIH ODS и округлены. О роли цинка для кожи и волос см. статью «Цинк: зачем нужен для кожи и волос».",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor: kim uchun qancha", ru: "Суточная норма: кому сколько" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha RDA: erkaklar 11 mg, ayollar 8 mg; homiladorlikda 11 mg, emizish davrida 12 mg. Bolalar uchun: 1–3 yoshda 3 mg, 4–8 yoshda 5 mg, 9–13 yoshda 8 mg. Goʻsht yemaydiganlar uchun, NIH ODS yozishicha, oʻzlashtirilish pastligi sababli meʼyor taxminan 50% ga yuqoriroq boʻlishi mumkin.",
            "EFSA sink uchun quyidagi umumiy bayonotlarni tan oladi: sink immun tizimning normal faoliyatiga, DNK sintezi va hujayra boʻlinishiga, oqsil sintezi va A vitamini almashinuviga, normal bilish funksiyasiga, soch, tirnoq va terining normal holatiga, normal koʻrishga, normal reproduktiv funksiyaga va qondagi testosteronning normal darajasiga hissa qoʻshadi. Bu bayonotlar normal funksiyalar haqida, kasallik haqida emas.",
            "Meʼyor har kuni bir xil son emas, oʻrtacha. Sizga qancha kerakligini shifokor yoki dietolog aytadi.",
          ],
          ru: [
            "RDA по NIH ODS: мужчины — 11 мг, женщины — 8 мг; при беременности 11 мг, при кормлении 12 мг. Для детей: 1–3 года — 3 мг, 4–8 лет — 5 мг, 9–13 лет — 8 мг. Тем, кто не ест мясо, как пишет NIH ODS, из-за сниженного усвоения норма может быть примерно на 50% выше.",
            "EFSA признаёт для цинка следующие общие формулировки: цинк способствует нормальной работе иммунной системы, синтезу ДНК и делению клеток, синтезу белка и обмену витамина A, нормальной когнитивной функции, нормальному состоянию волос, ногтей и кожи, нормальному зрению, нормальной репродуктивной функции и нормальному уровню тестостерона в крови. Эти формулировки описывают нормальные функции, а не заболевания.",
            "Норма — не одно число на каждый день, а среднее значение. Сколько нужно именно вам, скажет врач или диетолог.",
          ],
        },
      },
      {
        heading: { uz: "Mahsulotlar boʻyicha taxminiy miqdorlar", ru: "Примерное содержание по продуктам" },
        paragraphs: {
          uz: [
            "NIH ODS jadvaliga koʻra, 85 g pishirilgan ustritsada taxminan 32 mg sink bor, bu kunlik meʼyordan bir necha baravar koʻp. 85 g pishirilgan mol goʻshti (yelka qismi) taxminan 7 mg, 85 g qirol qisqichbaqasi taxminan 6,5 mg, 85 g mol goʻshti kotleti taxminan 5 mg, 85 g omar taxminan 3,4 mg, 85 g choʻchqa kotleti taxminan 2,9 mg beradi.",
            "Oʻsimlik va sut mahsulotlaridan: yarim piyola pishirilgan loviya taxminan 2,9 mg, 28 g kajutu taxminan 1,6 mg, yarim piyola nuxat taxminan 1,3 mg, 1 stakan sut taxminan 1 mg, 28 g bodom taxminan 0,9 mg, 85 g tovuq koʻkragi taxminan 0,9 mg. Koʻrinib turibdiki, bitta mahsulot meʼyorni yopmaydi; farq ratsionning umumiy manzarasida.",
            "Oʻzbek oshxonasida goʻsht, mosh, nuxat, loviya, qovoq urugʻi va yongʻoq tabiiy manbalar. Haftada bir necha marta dukkakli va goʻsht porsiyalari bilan meʼyorning katta qismi yopilishi mumkin.",
          ],
          ru: [
            "По таблице NIH ODS, в 85 г варёных устриц около 32 мг цинка — это в несколько раз больше суточной нормы. В 85 г варёной говядины (лопаточная часть) около 7 мг, в 85 г камчатского краба около 6,5 мг, в 85 г говяжьей котлеты около 5 мг, в 85 г лобстера около 3,4 мг, в 85 г свиной отбивной около 2,9 мг.",
            "Из растительных и молочных продуктов: в половине стакана варёной фасоли около 2,9 мг, в 28 г кешью около 1,6 мг, в половине стакана нута около 1,3 мг, в стакане молока около 1 мг, в 28 г миндаля около 0,9 мг, в 85 г куриной грудки около 0,9 мг. Видно, что один продукт норму не закрывает; разница — в общей картине рациона.",
            "В узбекской кухне естественные источники — мясо, маш, нут, фасоль, тыквенные семечки и орехи. Несколько раз в неделю порции бобовых и мяса могут закрыть значительную часть нормы.",
          ],
        },
      },
      {
        heading: { uz: "Oʻsimlik ovqatida sinkni yaxshiroq oʻzlashtirish", ru: "Как лучше усваивать цинк из растительной пищи" },
        paragraphs: {
          uz: [
            "Don va dukkaklilardagi fitatlar sinkni bogʻlab, uning oʻzlashtirilishini kamaytiradi. NIH ODS boʻyicha fitat miqdorini kamaytirish yoʻllari: dukkaklilarni suvda ivitish, urugʻlantirish (undirish), xamirturush bilan achitilgan non. Bu jarayonlar fitatning bir qismini parchalaydi.",
            "Oqsil manbalari (dukkakli va sut mahsulotlari, tuxum) sink bilan birga olinsa, oʻzlashtirilish yaxshiroq boʻlishi mumkin. Goʻsht yemaydiganlar uchun umumiy tavsiyalar «Vegetarianlar uchun vitaminlar: B12, temir, sink» maqolasida yozilgan.",
          ],
          ru: [
            "Фитаты в зерне и бобовых связывают цинк и снижают его усвоение. По данным NIH ODS, снизить содержание фитатов помогают замачивание бобовых, проращивание и хлеб на закваске или дрожжах. Эти процессы разрушают часть фитатов.",
            "Если белковые продукты (бобовые, молочные, яйца) употребляются вместе с цинком, усвоение может быть лучше. Общие рекомендации для тех, кто не ест мясо, есть в статье «Витамины для вегетарианцев: B12, железо, цинк».",
          ],
        },
      },
      {
        heading: { uz: "Kim ratsiondagi sinkka ayniqsa eʼtibor berishi kerak", ru: "Кому стоит особенно следить за цинком в рационе" },
        paragraphs: {
          uz: [
            "NIH ODS maʼlumotiga koʻra, sink yetishmasligi xavfi yuqoriroq guruhlar: goʻsht va baliq yemaydigan vegetarianlar va veganlar, homilador va emizikli ayollar, keksalar, ovqat hazm qilish bilan bogʻliq holati bor yoki cheklangan ovqatlanayotgan odamlar. Bu guruhlarda ratsionni koʻrib chiqish va kerak boʻlsa shifokor bilan gaplashish mantiqli.",
            "Bolalarda ham sinkka ehtiyoj yuqori, chunki ular oʻsadi. Bolalar ovqatida goʻsht, tuxum, sut mahsulotlari va dukkaklilar boʻlishi muhim; bolalar uchun vitaminlar haqida «Bolalar uchun vitaminlar: yoshga qarab» maqolasida yozilgan. Bolaga mustaqil ravishda sink qoʻshimchasi berilmaydi: doza va zarurligini pediatr belgilaydi.",
            "Muhim eslatma: sinkning koʻp qismi goʻsht va dengiz mahsulotlarida jamlangan, shuning uchun ratsionda ular kam boʻlsa, dukkakli, yongʻoq va urugʻdan olinadigan ulush kattaroq ahamiyat kasb etadi. Shu sababli bir xil ovqatga tayanib qolmasdan, haftalik ratsionni xilma-xil qilish maʼqul; qiyin boʻlsa dietolog bilan maslahatlashing.",
            "Oʻz ovqatlanishingizni baholash uchun bir hafta davomida nima yeganingizni yozib borish foydali: goʻsht, dukkakli, yongʻoq va urugʻ necha marta boʻlganini koʻrasiz. Bu oddiy usul koʻpincha qoʻshimchadan oldin ratsionni tuzatish mumkinligini koʻrsatadi.",
          ],
          ru: [
            "По данным NIH ODS, к группам с повышенным риском низкого поступления цинка относятся вегетарианцы и веганы, не евшие мясо и рыбу, беременные и кормящие женщины, пожилые люди, люди с нарушениями пищеварения или ограниченным питанием. В этих группах разумно пересмотреть рацион и при необходимости поговорить с врачом.",
            "У детей потребность в цинке тоже высока, потому что они растут. Важно, чтобы в детском рационе были мясо, яйца, молочные продукты и бобовые; о витаминах для детей см. статью «Витамины для детей по возрасту». Детям добавку цинка самостоятельно не дают: дозу и необходимость определяет педиатр.",
            "Чтобы оценить своё питание, полезно неделю записывать, что вы едите: вы увидите, сколько раз в неделю были мясо, бобовые, орехи и семена. Этот простой способ часто показывает, что рацион можно скорректировать до того, как думать о добавке.",
          ],
        },
      },
      {
        heading: { uz: "Qoʻshimcha va yuqori chegara", ru: "Добавки и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha sinkning yuqori ruxsat etilgan chegarasi (UL) kattalar uchun kuniga 40 mg (barcha manbalardan, ovqat va qoʻshimcha). EFSA kattalar uchun UL ni 25 mg deb belgilagan. Uzoq vaqt yuqori dozalar misning oʻzlashtirilishini kamaytirishi, shuningdek koʻngil aynishi va qusish berishi mumkin. Shu sababli sink qoʻshimchasini ichishda yorliqdagi dozani tekshiring va boshqa komplekslardagi sinkni ham hisoblang.",
            "Qoʻshimcha ratsion yetarli boʻlmaganda, masalan cheklangan ovqatlanishda yoki shifokor tavsiyasida koʻrib chiqiladi. govita katalogida sink bilan vitamin C va ekinaseya kiruvchi ImmunoVit hamda sink va boshqa vitaminlar kiruvchi Dr. Frei Gold kompleksi bor. Qaysi biri sizga mos ekanini yorliq va shifokor maslahati belgilaydi; bu maqola tavsiya emas.",
          ],
          ru: [
            "По данным NIH ODS, верхний допустимый уровень (UL) цинка для взрослых — 40 мг в сутки (из всех источников, еда и добавки). EFSA определила UL для взрослых в 25 мг. Длительное превышение может снижать усвоение меди, а также вызывать тошноту и рвоту. Поэтому при приёме цинка проверяйте дозу на этикетке и учитывайте цинк из других комплексов.",
            "Добавку рассматривают, когда рациона недостаточно, например при ограниченном питании или по рекомендации врача. В каталоге govita есть ImmunoVit — цинк вместе с витамином C и эхинацеей, а также комплекс Dr. Frei Gold, в который входит цинк и другие витамины. Что подходит именно вам, определяют этикетка и совет врача; эта статья — не рекомендация.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Sinkni goʻshtsiz olish mumkinmi? Ha: dukkaklilar, yongʻoq, urugʻlar va toʻliq donli mahsulotlar sink beradi, lekin oʻzlashtirilish pastroq; ivitish va undirish yordam beradi.",
            "Sinkni qachon ichish yaxshi? Ayrim odamlarda boʻsh oshqozonda koʻngil aynishi boʻlishi mumkin; yorliqdagi yoʻriqnomaga amal qiling.",
            "Sink bilan temir birga ichilsa boʻladimi? Katta dozalarda ular bir-birining oʻzlashtirilishiga taʼsir qilishi mumkin; shifokor bilan kelishing.",
            "Sink kuniga qancha ortiqcha? NIH ODS boʻyicha kattalar uchun chegara 40 mg, EFSA boʻyicha 25 mg.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Можно ли получать цинк без мяса? Да: бобовые, орехи, семена и цельнозерновые дают цинк, но он усваивается хуже; замачивание и проращивание помогают.",
            "Когда лучше принимать цинк? У некоторых людей на голодный желудок возможна тошнота; следуйте инструкции на этикетке.",
            "Можно ли принимать цинк и железо вместе? В больших дозах они могут влиять на усвоение друг друга; согласуйте с врачом.",
            "Сколько цинка в день — слишком много? По NIH ODS граница для взрослых — 40 мг, по EFSA — 25 мг.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-immunovit-30", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["sink-nima-uchun-kerak-teri-soch", "vegetarianlar-uchun-vitaminlar-b12-temir-sink", "immunitet-uchun-vitaminlar-sink-va-c"],
  },
];
