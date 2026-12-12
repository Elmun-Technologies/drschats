import type { RawArticle } from "./blog";

/*
  Infant formula batch, 2026-12-12 (Picot, docs/PICOT.md). The "детское питание / детская смесь"
  search cluster: choosing, preparing, spitting up, cow's milk protein allergy.

  Formula is not a supplement, so the closing line is the breastfeeding notice, not the BAD one,
  and the article page shows the formula disclaimer (any related product is a formula). Sources:
  WHO/FAO "Safe preparation, storage and handling of powdered infant formula" (2007); WHO —
  exclusive breastfeeding for six months; NASPGHAN/ESPGHAN infant reflux guideline (2018);
  ESPGHAN cow's milk protein allergy guideline (2012). Product facts are the Picot labels only.
*/
const NOTE_UZ =
  "Ona suti — chaqaloq uchun eng yaxshi ozuqa. Sut aralashmasini tanlash, boshlash yoki almashtirishdan oldin pediatr bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tavsiyasini almashtirmaydi.";
const NOTE_RU =
  "Грудное молоко — лучшее питание для ребёнка. Перед выбором, началом или сменой смеси проконсультируйтесь с педиатром. Статья носит общий информационный характер, не ставит диагноз и не заменяет рекомендаций врача.";

const RELATED = [
  "bolalar-sut-aralashmasini-qanday-tanlash",
  "sut-aralashmasini-qanday-tayyorlash",
  "chaqaloq-qayt-qilishi-ar-aralashma",
  "sigir-suti-oqsiliga-allergiya-aralashma",
];
const others = (slug: string) => RELATED.filter((s) => s !== slug);

export const articlesDec2026formula: RawArticle[] = [
  {
    slug: "bolalar-sut-aralashmasini-qanday-tanlash",
    date: "2026-12-12",
    imageSeed: "bank-newborn-finger",
    category: { uz: "Bolalar", ru: "Дети" },
    categoryKey: "kids",
    title: {
      uz: "Bolalar ovqati: qaysi sut aralashmasini tanlash",
      ru: "Детское питание: как выбрать смесь для малыша",
    },
    excerpt: {
      uz: "Sut aralashmasi bolaning yoshiga qarab bosqichlarga boʻlinadi: 0–6 oy, 6–12 oy va 1 yoshdan keyin. Oddiy aralashma qachon yetadi, maxsus aralashmalar (AR, hazm qilish qulayligi, gidrolizat) kimga kerak va qadoqda nimani oʻqish kerak.",
      ru: "Детские смеси делятся по возрасту: 0–6 месяцев, 6–12 месяцев и после года. Когда достаточно обычной смеси, кому нужны специальные (AR, для комфортного пищеварения, на гидролизате) и что читать на банке.",
    },
    sections: [
      {
        heading: { uz: "Avval — ona suti", ru: "Сначала — грудное молоко" },
        paragraphs: {
          uz: [
            "Jahon sogʻliqni saqlash tashkiloti (JSST) birinchi olti oyda chaqaloqni faqat ona suti bilan boqishni, keyin qoʻshimcha ovqat bilan birga emizishni davom ettirishni tavsiya qiladi. Sut aralashmasi ona suti yetmaganda, emizish imkoni boʻlmaganda yoki shifokor tavsiya qilganda kerak boʻladi.",
            "Aralashma — chaqaloq uchun maxsus tarkibli toʻliq ovqat, uni oddiy sut yoki «kattalar» mahsulotlari bilan almashtirib boʻlmaydi. Shuning uchun tanlov bolaning yoshi va ehtiyojiga qarab, pediatr bilan birga qilinadi.",
          ],
          ru: [
            "Всемирная организация здравоохранения (ВОЗ) рекомендует первые шесть месяцев кормить ребёнка только грудным молоком, а затем продолжать грудное вскармливание вместе с прикормом. Смесь нужна, когда молока не хватает, кормить грудью невозможно или её рекомендовал врач.",
            "Смесь — это полноценное питание специального состава для младенца, её нельзя заменить обычным молоком или «взрослыми» продуктами. Поэтому выбирают её по возрасту и потребностям ребёнка вместе с педиатром.",
          ],
        },
      },
      {
        heading: { uz: "Bosqichlar: qutidagi raqam nimani bildiradi", ru: "Ступени: что значит цифра на банке" },
        paragraphs: {
          uz: [
            "1-bosqich — boshlangʻich aralashma, tugʻilgandan 6 oygacha. Bu davrda u chaqaloqning yagona ovqati boʻlishi mumkin, shuning uchun tarkibi shunga moslangan.",
            "2-bosqich — keyingi aralashma, 6 oydan 12 oygacha. Bu yoshda bola qoʻshimcha ovqat ham oladi, aralashma ratsionning bir qismi boʻladi.",
            "3-bosqich — oʻsish suti (masalan, Picot Croissance — 10 oydan 3 yoshgacha). Bu sutning oʻrnini bosadigan ichimlik; ratsionning asosi oddiy ovqat boʻladi.",
            "Bosqichni bolaning yoshiga qarab tanlang va keyingisiga oʻtishni pediatr bilan kelishing. Qutidagi yosh — ishlab chiqaruvchining koʻrsatmasi.",
          ],
          ru: [
            "Ступень 1 — начальная смесь, с рождения до 6 месяцев. В этом возрасте она может быть единственной едой ребёнка, и состав рассчитан на это.",
            "Ступень 2 — последующая смесь, с 6 до 12 месяцев. Ребёнок уже получает прикорм, и смесь становится частью рациона.",
            "Ступень 3 — детское молочко (например, Picot Croissance — с 10 месяцев до 3 лет). Это напиток вместо молока; основа рациона — обычная еда.",
            "Ступень выбирайте по возрасту, а переход на следующую согласуйте с педиатром. Возраст на банке — указание производителя.",
          ],
        },
      },
      {
        heading: { uz: "Maxsus aralashmalar kimga kerak", ru: "Кому нужны специальные смеси" },
        paragraphs: {
          uz: [
            "Koʻp chaqaloqqa oddiy aralashma yetadi. Maxsus aralashmalar aniq vaziyat uchun moʻljallangan va odatda pediatr tavsiyasi bilan beriladi.",
            "AR (anti-regurgitation) — quyultirilgan aralashma, koʻp qayt qiladigan chaqaloqlar uchun. Picot AR karob (chigirtka daraxti dukkagi) kleykovinasi bilan quyultirilgan.",
            "Hazm qilish qulayligi uchun aralashmalar (masalan, Picogest) — ich qotishi yoki sanchiq haqida shikoyat boʻlganda pediatr taklif qilishi mumkin.",
            "Gidrolizat aralashmalar (masalan, Pepti-Junior) — oqsili mayda boʻlaklarga parchalangan. Ular sigir suti oqsiliga allergiya tashxisi qoʻyilganda shifokor tayinlovi bilan ishlatiladi.",
          ],
          ru: [
            "Большинству детей подходит обычная смесь. Специальные смеси рассчитаны на конкретную ситуацию и обычно даются по рекомендации педиатра.",
            "AR (anti-regurgitation) — загущённая смесь для детей, которые часто срыгивают. Picot AR загущена камедью рожкового дерева.",
            "Смеси для комфортного пищеварения (например, Picogest) педиатр может предложить при жалобах на запоры или колики.",
            "Смеси на гидролизате (например, Pepti-Junior) — с белком, расщеплённым на мелкие фрагменты. Их применяют по назначению врача, когда поставлен диагноз «аллергия на белок коровьего молока».",
          ],
        },
      },
      {
        heading: { uz: "Qadoqda nimani tekshirish kerak", ru: "Что проверить на банке" },
        paragraphs: {
          uz: [
            "Yosh yoki bosqich, yaroqlilik muddati, qadoq butunligi va ochilgandan keyin qancha vaqt ishlatish mumkinligi. Tayyorlash jadvali (necha oʻlchov qoshiq — necha ml suv) ham qutida yoziladi.",
            "Aralashmani tez-tez almashtirmang: yangi aralashmaga oʻtish kerak boʻlsa, buni pediatr bilan kelishib, bolaning holatini kuzating.",
          ],
          ru: [
            "Возраст или ступень, срок годности, целостность упаковки и сколько можно использовать банку после вскрытия. Таблица приготовления (сколько мерных ложек на сколько мл воды) тоже указана на банке.",
            "Не меняйте смесь часто: если переход нужен, согласуйте его с педиатром и наблюдайте за самочувствием ребёнка.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Qaysi aralashma eng yaxshi? Hammaga mos «eng yaxshi» aralashma yoʻq: bolaning yoshi va ehtiyojiga mosi yaxshi. Uni pediatr bilan tanlang.",
            "Aralashmani boshqa brendga almashtirsam boʻladimi? Mumkin, lekin buni shifokor bilan kelishing va bir necha kun bolani kuzating.",
            "Sut aralashmasi qayerda sotiladi? govita — Picotʼning Oʻzbekistondagi rasmiy dileri: Toshkent boʻylab kuryer, viloyatlarga BTS orqali yetkazamiz.",
            NOTE_UZ,
          ],
          ru: [
            "Какая смесь лучшая? Универсально «лучшей» нет: лучшая та, что подходит по возрасту и потребностям ребёнка. Выбирайте с педиатром.",
            "Можно ли перейти на другой бренд? Можно, но согласуйте это с врачом и несколько дней наблюдайте за ребёнком.",
            "Где купить детскую смесь? govita — официальный дилер Picot в Узбекистане: курьер по Ташкенту, в регионы доставляем через BTS.",
            NOTE_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["picot-trilacta-1-800g", "picot-trilacta-2-800g", "picot-croissance-3-800g"],
    relatedArticleSlugs: others("bolalar-sut-aralashmasini-qanday-tanlash"),
  },
  {
    slug: "sut-aralashmasini-qanday-tayyorlash",
    date: "2026-12-12",
    imageSeed: "bank-dad-baby",
    category: { uz: "Bolalar", ru: "Дети" },
    categoryKey: "kids",
    title: {
      uz: "Sut aralashmasini qanday tayyorlash: qadamlar",
      ru: "Как приготовить детскую смесь: пошагово",
    },
    excerpt: {
      uz: "Quruq sut aralashmasi steril emas, shuning uchun gigiyena va toʻgʻri nisbat muhim. JSST tavsiyalari: qoʻl va idish tozaligi, qaynatilgan suv, oʻlchov qoshigʻi, tayyor aralashmani qancha saqlash mumkin.",
      ru: "Сухая смесь не стерильна, поэтому важны гигиена и точная пропорция. Рекомендации ВОЗ: чистые руки и посуда, кипячёная вода, мерная ложка и сколько можно хранить готовую смесь.",
    },
    sections: [
      {
        heading: { uz: "Nega tayyorlash qoidasi muhim", ru: "Почему важны правила приготовления" },
        paragraphs: {
          uz: [
            "JSST va FAO qoʻllanmasiga koʻra, quruq sut aralashmasi steril mahsulot emas: unda kam miqdorda bakteriya boʻlishi mumkin. Toʻgʻri tayyorlash va saqlash bu xavfni kamaytiradi.",
            "Ikkinchi qoida — nisbat. Juda koʻp kukun aralashmani quyuq qiladi, juda kam — bola yetarli ovqat olmaydi. Shuning uchun faqat qutidagi oʻlchov qoshigʻi va qutidagi jadval ishlatiladi.",
          ],
          ru: [
            "Согласно руководству ВОЗ и ФАО, сухая детская смесь не стерильна: в ней может быть небольшое количество бактерий. Правильное приготовление и хранение снижают этот риск.",
            "Второе правило — пропорция. Слишком много порошка делает смесь концентрированной, слишком мало — ребёнок недополучает питание. Поэтому используют только мерную ложку и таблицу с банки.",
          ],
        },
      },
      {
        heading: { uz: "Qadamma-qadam", ru: "Пошагово" },
        paragraphs: {
          uz: [
            "1. Qoʻlni sovun bilan yuving, stol yuzasini tozalang. Butilka, soʻrgʻich va qopqoqni yuvib, sterillang (qaynatish yoki sterilizator).",
            "2. Toza ichimlik suvini qaynating. JSST quruq aralashmani 70 °C dan sovumagan suvda aralashtirishni tavsiya qiladi; qadoqdagi koʻrsatma boshqacha boʻlsa, qaysi biriga amal qilishni pediatr bilan aniqlang.",
            "3. Butilkaga avval kerakli miqdordagi suvni quying, keyin qutidagi jadval boʻyicha oʻlchov qoshigʻida tekis (choʻqqisiz) kukun soling.",
            "4. Butilkani yoping va kukun toʻliq eriguncha chayqating.",
            "5. Ichish haroratigacha sovuting (oqar sovuq suv ostida). Bilagingizga bir necha tomchi tomizib tekshiring — iliq boʻlishi kerak, issiq emas.",
          ],
          ru: [
            "1. Вымойте руки с мылом, протрите поверхность. Бутылочку, соску и колпачок вымойте и простерилизуйте (кипячением или в стерилизаторе).",
            "2. Вскипятите чистую питьевую воду. ВОЗ рекомендует разводить сухую смесь водой не холоднее 70 °C; если инструкция на банке отличается, уточните у педиатра, чему следовать.",
            "3. Сначала налейте в бутылочку нужный объём воды, затем добавьте порошок ровными (без горки) мерными ложками по таблице на банке.",
            "4. Закройте бутылочку и встряхивайте, пока порошок полностью не растворится.",
            "5. Остудите до температуры питья (под проточной холодной водой). Капните несколько капель на запястье — должно быть тепло, не горячо.",
          ],
        },
      },
      {
        heading: { uz: "Saqlash va qoldiq", ru: "Хранение и остатки" },
        paragraphs: {
          uz: [
            "JSST tavsiyasi: aralashmani har safar yangi tayyorlang. Tayyor aralashmani 2 soat ichida ichiring; bola ichmay qoldirgan qoldiqni toʻkib tashlang — keyingi ovqatga qoldirmang.",
            "Ochilgan qutini qopqogʻini mahkam yopib, quruq va salqin joyda saqlang (muzlatgichda emas). Ochilgandan keyin qancha ishlatish mumkinligi qutida yozilgan.",
            "Aralashmani mikrotoʻlqinli pechda isitmang: suyuqlik notekis isiydi va ichida issiq joylar qoladi.",
          ],
          ru: [
            "Рекомендация ВОЗ: готовьте смесь каждый раз заново. Готовую смесь используйте в течение 2 часов; то, что ребёнок не допил, вылейте — не оставляйте на следующее кормление.",
            "Открытую банку храните плотно закрытой, в сухом прохладном месте (не в холодильнике). Сколько её можно использовать после вскрытия, указано на банке.",
            "Не разогревайте смесь в микроволновке: жидкость греется неравномерно, и внутри остаются горячие участки.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Kechasi uchun oldindan tayyorlab qoʻysam boʻladimi? JSST har safar yangi tayyorlashni maslahat beradi. Oldindan tayyorlash zarur boʻlsa, qoʻllanma tayyor aralashmani tezda sovutib, muzlatgichda 5 °C dan past haroratda 24 soatgacha saqlashga ruxsat beradi.",
            "Mineral suv ishlatsam boʻladimi? Gazli va minerallashgan suv mos emas; toza ichimlik suvini qaynatib ishlating.",
            "Aralashmani quyuqroq qilsam, bola koʻproq toʻyadimi? Yoʻq — nisbatni oʻzgartirmang. Agar bola toʻymayotgandek tuyulsa, pediatr bilan gaplashing.",
            NOTE_UZ,
          ],
          ru: [
            "Можно ли приготовить заранее на ночь? ВОЗ советует готовить каждый раз заново. Если без этого не обойтись, руководство допускает быстро остудить готовую смесь и хранить в холодильнике при температуре ниже 5 °C до 24 часов.",
            "Можно ли разводить минеральной водой? Газированная и минерализованная вода не подходит; используйте кипячёную чистую питьевую воду.",
            "Если сделать смесь гуще, ребёнок будет сытее? Нет — не меняйте пропорцию. Если кажется, что ребёнок не наедается, обсудите это с педиатром.",
            NOTE_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["picot-trilacta-1-400g", "picot-trilacta-1-800g", "picot-trilacta-2-800g"],
    relatedArticleSlugs: others("sut-aralashmasini-qanday-tayyorlash"),
  },
  {
    slug: "chaqaloq-qayt-qilishi-ar-aralashma",
    date: "2026-12-12",
    imageSeed: "bank-baby-sleeping",
    category: { uz: "Bolalar", ru: "Дети" },
    categoryKey: "kids",
    title: {
      uz: "Chaqaloq koʻp qayt qilsa: AR aralashma nima",
      ru: "Ребёнок часто срыгивает: что такое смесь AR",
    },
    excerpt: {
      uz: "Ovqatdan keyin ozgina qayt qilish koʻp chaqaloqda uchraydi va odatda yoshi bilan oʻtib ketadi. Qachon bu oddiy holat, qachon shifokorga borish kerak va quyultirilgan (AR) aralashma nima.",
      ru: "Срыгивание после кормления бывает у многих младенцев и обычно проходит с возрастом. Когда это норма, когда идти к врачу и что такое загущённая смесь (AR).",
    },
    sections: [
      {
        heading: { uz: "Qayt qilish — koʻp uchraydigan holat", ru: "Срыгивание — частое явление" },
        paragraphs: {
          uz: [
            "NASPGHAN va ESPGHAN qoʻllanmasiga koʻra, ovqatdan keyin ozgina sut qaytarish koʻp sogʻlom chaqaloqlarda uchraydi. U koʻpincha 4 oy atrofida eng koʻp boʻladi va aksariyat bolalarda bir yoshgacha oʻz-oʻzidan kamayadi.",
            "Agar bola yaxshi ovqatlansa, vazni oʻsib borsa va kayfiyati yaxshi boʻlsa, bu odatda xavotirli emas. Shunda ham holatni pediatrga aytib qoʻyish kerak.",
          ],
          ru: [
            "По руководству NASPGHAN и ESPGHAN, срыгивание небольшого количества молока после кормления бывает у многих здоровых младенцев. Чаще всего оно максимально около 4 месяцев и у большинства детей само уменьшается к году.",
            "Если ребёнок хорошо ест, прибавляет в весе и в хорошем настроении, это обычно не повод для тревоги. Но рассказать о срыгиваниях педиатру всё равно стоит.",
          ],
        },
      },
      {
        heading: { uz: "Qachon darhol shifokorga borish kerak", ru: "Когда сразу к врачу" },
        paragraphs: {
          uz: [
            "Favvoradek kuchli qayt qilish, qusuqda qon yoki yashil (oʻt) rang, bola vazn olmasligi yoki vazn yoʻqotishi, ovqatdan bosh tortishi, isitma, holsizlik, nafas olish qiyinlashishi — bularning har biri pediatrga zudlik bilan murojaat qilish uchun sabab.",
            "Bunday belgilar boʻlsa, aralashmani oʻzingiz almashtirmang: avval sababni shifokor aniqlaydi.",
          ],
          ru: [
            "Сильная рвота фонтаном, кровь или зелёный (желчный) цвет в рвотных массах, ребёнок не прибавляет или теряет вес, отказывается от еды, температура, вялость, затруднённое дыхание — каждый из этих признаков повод срочно обратиться к педиатру.",
            "При таких признаках не меняйте смесь самостоятельно: сначала причину выясняет врач.",
          ],
        },
      },
      {
        heading: { uz: "Kundalik maslahatlar", ru: "Что помогает в быту" },
        paragraphs: {
          uz: [
            "Bolani ortiqcha boqmaslik, ovqat paytida va undan keyin biroz tik ushlab turish, ovqat orasida havoni chiqarib olish (siltatish) — qoʻllanmalarda birinchi navbatda tavsiya qilinadigan oddiy choralar.",
            "Butilka soʻrgʻichining teshigi bolaning yoshiga mos boʻlishi kerak: juda katta teshikdan sut tez oqadi va bola koʻp havo yutadi.",
          ],
          ru: [
            "Не перекармливать, держать ребёнка вертикально во время и некоторое время после кормления, давать срыгнуть воздух — простые меры, которые руководства советуют в первую очередь.",
            "Отверстие соски должно соответствовать возрасту: из слишком большого молоко течёт быстро, и ребёнок заглатывает много воздуха.",
          ],
        },
      },
      {
        heading: { uz: "AR aralashma nima", ru: "Что такое смесь AR" },
        paragraphs: {
          uz: [
            "AR (anti-regurgitation) — quyultirilgan aralashma. Qoʻllanmaga koʻra, quyultirilgan aralashma koʻrinadigan qayt qilishni kamaytirishi mumkin. Picot AR karob (chigirtka daraxti dukkagi) kleykovinasi bilan quyultirilgan, 400 g va 800 g qadoqda.",
            "AR aralashmani pediatr tavsiyasi bilan boshlang va tayyorlash koʻrsatmasiga aniq amal qiling: quyuq aralashma uchun soʻrgʻich ham mos boʻlishi kerak.",
          ],
          ru: [
            "AR (anti-regurgitation) — загущённая смесь. По руководству, загущённая смесь может уменьшать видимые срыгивания. Picot AR загущена камедью рожкового дерева, упаковки 400 г и 800 г.",
            "Начинайте смесь AR по рекомендации педиатра и точно следуйте инструкции по приготовлению: для густой смеси нужна и подходящая соска.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "AR aralashmani oʻzim boshlasam boʻladimi? Maxsus aralashmani pediatr bilan kelishib boshlash kerak — qayt qilish sababini u baholaydi.",
            "Oddiy aralashmaga guruch boʻtqasini qoʻshsam boʻladimi? Yoʻq: bu nisbatni buzadi. Quyultirish kerak boʻlsa, tayyor AR aralashma ishlatiladi.",
            "Qayt qilish qachon oʻtadi? Koʻp bolalarda bir yoshgacha kamayadi; uzoq davom etsa yoki xavotirli belgi boʻlsa, shifokorga boring.",
            NOTE_UZ,
          ],
          ru: [
            "Можно ли начать смесь AR самостоятельно? Специальную смесь начинают по согласованию с педиатром — причину срыгиваний оценивает он.",
            "Можно ли добавить в обычную смесь рисовую кашу? Нет: это нарушает пропорцию. Если нужно загущение, используют готовую смесь AR.",
            "Когда проходят срыгивания? У большинства детей уменьшаются к году; если они затягиваются или есть тревожные признаки, обратитесь к врачу.",
            NOTE_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["picot-ar-1-400g", "picot-ar-1-800g"],
    relatedArticleSlugs: others("chaqaloq-qayt-qilishi-ar-aralashma"),
  },
  {
    slug: "sigir-suti-oqsiliga-allergiya-aralashma",
    date: "2026-12-12",
    imageSeed: "bank-pediatrician-baby",
    category: { uz: "Bolalar", ru: "Дети" },
    categoryKey: "kids",
    title: {
      uz: "Sigir suti oqsiliga allergiya: qaysi aralashma",
      ru: "Аллергия на белок коровьего молока: смеси",
    },
    excerpt: {
      uz: "Sigir suti oqsiliga allergiyani faqat shifokor aniqlaydi. Tashxis qoʻyilganda odatda chuqur gidrolizat aralashma tavsiya qilinadi. Laktozasiz, echki suti va soya aralashmalari nega bu yerda yechim emas.",
      ru: "Аллергию на белок коровьего молока подтверждает только врач. При диагнозе обычно рекомендуют смесь на глубоком гидролизате. Почему безлактозные, козьи и соевые смеси здесь не решение.",
    },
    sections: [
      {
        heading: { uz: "Allergiya va laktoza: farqi", ru: "Аллергия и лактоза: в чём разница" },
        paragraphs: {
          uz: [
            "Sigir suti oqsiliga allergiya — immun tizimining sut oqsiliga javobi. Laktoza yetishmovchiligi esa sut shakarini hazm qilish bilan bogʻliq boshqa holat. Shuning uchun «laktozasiz» aralashma allergiyada yechim emas: unda sigir suti oqsili qoladi.",
            "Belgilar turlicha boʻlishi mumkin: teri toshmasi, qayt qilish, ich ketishi yoki axlatda qon, bezovtalik. Bu belgilar boshqa sabablardan ham boʻladi, shuning uchun tashxisni faqat pediatr yoki allergolog qoʻyadi.",
          ],
          ru: [
            "Аллергия на белок коровьего молока — реакция иммунной системы на молочный белок. Лактазная недостаточность — другое состояние, связанное с перевариванием молочного сахара. Поэтому «безлактозная» смесь при аллергии не решение: белок коровьего молока в ней остаётся.",
            "Признаки бывают разными: сыпь, срыгивания, жидкий стул или кровь в стуле, беспокойство. Те же признаки бывают и по другим причинам, поэтому диагноз ставит только педиатр или аллерголог.",
          ],
        },
      },
      {
        heading: { uz: "Shifokor nima tavsiya qiladi", ru: "Что рекомендует врач" },
        paragraphs: {
          uz: [
            "Emizikli bolada ESPGHAN qoʻllanmasi emizishni davom ettirishni va kerak boʻlsa onaning ratsionidan sut mahsulotlarini olib tashlashni koʻrib chiqishni tavsiya qiladi — bu shifokor nazoratida qilinadi.",
            "Aralashma bilan oziqlanadigan bolaga odatda chuqur gidrolizat aralashma tavsiya qilinadi: unda oqsil shunchalik mayda boʻlaklarga parchalanganki, koʻp bolalar uni yaxshi koʻtaradi. Ayrim hollarda shifokor aminokislotali aralashma tayinlaydi.",
          ],
          ru: [
            "Если ребёнок на грудном вскармливании, руководство ESPGHAN рекомендует его продолжать и при необходимости рассмотреть исключение молочных продуктов из рациона мамы — под контролем врача.",
            "Ребёнку на смеси обычно рекомендуют смесь на глубоком гидролизате: белок в ней расщеплён на настолько мелкие фрагменты, что большинство детей её хорошо переносят. В отдельных случаях врач назначает аминокислотную смесь.",
          ],
        },
      },
      {
        heading: { uz: "Echki suti va soya haqida", ru: "Про козье молоко и сою" },
        paragraphs: {
          uz: [
            "Echki va qoʻy suti oqsillari sigir suti oqsiliga juda oʻxshash, shuning uchun ESPGHAN ularni sigir suti oqsiliga allergiyada mos deb hisoblamaydi.",
            "Soya aralashmasi 6 oydan kichik bolalarga bu holatda tavsiya qilinmaydi; kattaroq bolada uni faqat shifokor koʻrib chiqishi mumkin.",
          ],
          ru: [
            "Белки козьего и овечьего молока очень похожи на белок коровьего, поэтому ESPGHAN не считает их подходящими при аллергии на белок коровьего молока.",
            "Соевую смесь в этой ситуации не рекомендуют детям младше 6 месяцев; для детей постарше её может рассмотреть только врач.",
          ],
        },
      },
      {
        heading: { uz: "Picot Pepti-Junior", ru: "Picot Pepti-Junior" },
        paragraphs: {
          uz: [
            "Pepti-Junior — gidrolizat asosidagi Picot aralashmalari: Pepti-Junior Caseine (kazein gidrolizati, 400 g) va Pepti-Junior Riz (guruch oqsili gidrolizati, 800 g). Ikkalasi ham shifokor tavsiyasi bilan ishlatiladi.",
            "Gidrolizat aralashmaning taʼmi oddiy aralashmadan farq qiladi — bu normal holat. Oʻtishni shifokor bilan rejalashtiring va bolaning holatini kuzatib boring.",
          ],
          ru: [
            "Pepti-Junior — смеси Picot на основе гидролизата: Pepti-Junior Caseine (гидролизат казеина, 400 г) и Pepti-Junior Riz (гидролизат рисового белка, 800 г). Обе применяются по рекомендации врача.",
            "Вкус смеси на гидролизате отличается от обычной — это нормально. Переход планируйте вместе с врачом и наблюдайте за самочувствием ребёнка.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "«Gipoallergen» (HA) aralashma allergiyada yetadimi? Qisman gidrolizlangan HA aralashmalar tashxis qoʻyilgan allergiya uchun moʻljallanmagan; bunday holatda shifokor chuqur gidrolizat yoki aminokislotali aralashma tayinlaydi.",
            "Allergiya umrbod qoladimi? Koʻp bolalarda sigir suti oqsiliga allergiya vaqt oʻtishi bilan oʻtib ketadi; sutni qachon qayta sinab koʻrishni shifokor belgilaydi.",
            "Gidrolizat aralashmani retseptsiz olsa boʻladimi? Sotuvda bor, lekin uni shifokor tavsiyasisiz boshlamang.",
            NOTE_UZ,
          ],
          ru: [
            "Хватит ли «гипоаллергенной» (ГА) смеси при аллергии? Частично гидролизованные ГА-смеси не предназначены для подтверждённой аллергии; в этом случае врач назначает смесь на глубоком гидролизате или аминокислотную.",
            "Аллергия остаётся на всю жизнь? У многих детей аллергия на белок коровьего молока со временем проходит; когда снова пробовать молоко, решает врач.",
            "Можно ли купить смесь на гидролизате без рецепта? Она есть в продаже, но не начинайте её без рекомендации врача.",
            NOTE_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["picot-pepti-junior-caseine-400g", "picot-pepti-junior-riz-800g"],
    relatedArticleSlugs: others("sigir-suti-oqsiliga-allergiya-aralashma"),
  },
];
