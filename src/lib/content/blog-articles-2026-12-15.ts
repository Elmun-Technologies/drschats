import type { RawArticle } from "./blog";

/*
  SEO batch, 2026-12-15. General guidance only, no promise of effect (blog.test.ts runs the
  claim checks). Sources: NIH Office of Dietary Supplements fact sheets (folate, iron); figures
  are rounded. The iron sheet gives no rule on taking with or without food and the folate sheet only
  compares bioavailability, so the articles say so instead of inventing a rule. Label amounts are the
  ones on the catalogue product pages. Demand: docs/KEYWORDS-2026-11-19.md (foliy kislota 7 520,
  temir / kamqonlik 4 550). Series: "qachon va qanday ichiladi" (continues 2026-12-14).
  Vitamin A "qachon ichiladi" was skipped on purpose: two articles (nima uchun + qaysi mahsulotlarda)
  already cover its upper limit and pregnancy caution.
*/
const DISCLAIMER_UZ =
  "Biologik faol qoʻshimcha. Dori vositasi emas. Qabul qilishdan oldin mutaxassis bilan maslahatlashing. Bu maqola umumiy maʼlumot; tashxis qoʻymaydi va shifokor tayinlovini almashtirmaydi.";
const DISCLAIMER_RU =
  "Биологически активная добавка. Не является лекарственным средством. Перед приёмом проконсультируйтесь со специалистом. Статья носит общий информационный характер, не ставит диагноз и не заменяет назначения врача.";

export const articlesDec2026i: RawArticle[] = [
  {
    slug: "foliy-kislota-qachon-ichiladi-ovqat-bilan-yoki-bosh-qoringa",
    date: "2026-12-15",
    imageSeed: "bank-folate-spinach",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Foliy kislota qachon ichiladi: ovqat bilan yoki yoʻq",
      ru: "Фолиевая кислота: когда принимать, с едой или без",
    },
    excerpt: {
      uz: "Foliy kislota qoʻshimchasini kunning istalgan vaqtida ichish mumkin. NIH ODS: ovqat bilan ichilganda oʻzlashish kamida 85%, boʻsh qoringa deyarli 100%. Homiladorlikni rejalashtirishda boshlash vaqti, yuqori chegara va dorilar.",
      ru: "Добавку фолиевой кислоты можно принимать в любое время суток. NIH ODS: с едой усваивается не менее 85%, натощак — почти 100%. Когда начинать при планировании беременности, верхняя граница и лекарства.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: foliy kislotani qachon ichish kerak", ru: "Коротко: когда принимать фолиевую кислоту" },
        paragraphs: {
          uz: [
            "Foliy kislota qoʻshimchasini kunning istalgan vaqtida, ovqat bilan ham, boʻsh qoringa ham ichish mumkin. NIH Dietary Supplements ofisi (NIH ODS) maʼlumotnomasi ertalab yoki kechqurun ichish haqida qoida bermaydi. Ovqatga munosabat boʻyicha faqat oʻzlashish koʻrsatkichlari keltirilgan: ovqat bilan ichilgan foliy kislotaning kamida 85% i, boʻsh qoringa ichilganda esa deyarli 100% i oʻzlashadi.",
            "Demak, «boʻsh qoringa ichmasangiz ishlamaydi» degan qoida yoʻq. Koʻngil aynisa, ovqat bilan ichish qulay; asosiysi — har kuni bir vaqtda, yorliqdagi miqdorda ichish. Vaqtdan koʻra boshqa narsa muhimroq: homiladorlikni rejalashtirayotgan boʻlsangiz, qoʻshimchani qachon boshlash.",
            "Quyida kunlik meʼyor, boshlash vaqti, yuqori chegara, dorilar bilan oraliq va yorliqdagi miqdorlar yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan. Foliy kislotaning umumiy tavsifi alohida maqolada: «Foliy kislota: nima uchun kerak va qanday ichiladi».",
          ],
          ru: [
            "Добавку фолиевой кислоты можно принимать в любое время суток, как с едой, так и натощак. Справочник Управления пищевых добавок NIH (NIH ODS) не даёт правила про утро или вечер. О связи с едой приведены только показатели усвоения: фолиевая кислота, принятая с едой, усваивается не менее чем на 85%, натощак — почти на 100%.",
            "Значит, правила «натощак не работает» нет. Если возникает тошнота, удобнее принимать с едой; главное — принимать каждый день в одно время и в дозе с упаковки. Важнее времени суток другое: если вы планируете беременность, когда начинать приём.",
            "Ниже — суточная норма, срок начала, верхняя граница, взаимодействие с лекарствами и количества по этикеткам. Цифры взяты из справочника NIH ODS. Общее описание фолиевой кислоты — в отдельной статье: «Фолиевая кислота: для чего нужна и как принимать».",
          ],
        },
      },
      {
        heading: { uz: "Ovqat bilan va boʻsh qoringa: oʻzlashish farqi", ru: "С едой и натощак: разница в усвоении" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha oziq-ovqatdagi folat (tabiiy shakl) taxminan 50% oʻzlashadi. Sintetik foliy kislota esa ovqat bilan ichilganda kamida 85%, boʻsh qoringa ichilganda deyarli 100% oʻzlashadi. Shu sababli oziq-ovqat va qoʻshimchadagi miqdorlarni solishtirish uchun «DFE» (dietary folate equivalents) birligi qoʻllanadi.",
            "Oʻtkazish koeffitsiyentlari: 1 mkg oziq-ovqat folati = 1 mkg DFE; ovqat bilan ichilgan 0,6 mkg foliy kislota = 1 mkg DFE; boʻsh qoringa ichilgan 0,5 mkg foliy kislota = 1 mkg DFE. Yaʼni qoʻshimchadagi foliy kislota oziq-ovqatdagi folatdan faolroq oʻzlashadi.",
            "Amaliy xulosa: farq bor, lekin u «ovqat bilan ichish zararli» degani emas. Yorliqdagi miqdor bu hisobni oʻzida hisobga olgan, shuning uchun uni oʻzgartirishga hojat yoʻq. Muhimi — doimiylik.",
          ],
          ru: [
            "По NIH ODS фолат из пищи (природная форма) усваивается примерно на 50%. Синтетическая фолиевая кислота при приёме с едой усваивается не менее чем на 85%, натощак — почти на 100%. Поэтому для сравнения количеств из пищи и добавок используется единица «DFE» (диетический эквивалент фолата).",
            "Коэффициенты пересчёта: 1 мкг фолата из пищи = 1 мкг DFE; 0,6 мкг фолиевой кислоты с едой = 1 мкг DFE; 0,5 мкг фолиевой кислоты натощак = 1 мкг DFE. То есть фолиевая кислота из добавки усваивается активнее фолата из продуктов.",
            "Практический вывод: разница есть, но это не значит, что приём с едой вреден. Доза на упаковке уже учитывает этот расчёт, поэтому менять её не нужно. Главное — регулярность.",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va homiladorlikni rejalashtirishda qachon boshlash", ru: "Суточная норма и когда начинать при планировании беременности" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha tavsiya etilgan kunlik miqdor (RDA, DFE hisobida): 14 yosh va undan katta kishilar uchun 400 mkg, homiladorlikda 600 mkg, emizish davrida 500 mkg. Bolalar uchun: 1–3 yosh — 150 mkg, 4–8 yosh — 200 mkg, 9–13 yosh — 300 mkg.",
            "Homilador boʻlishi mumkin boʻlgan ayollarga Oziq-ovqat va ovqatlanish kengashi (FNB) ratsiondagi folatdan tashqari qoʻshimcha yoki boyitilgan mahsulotlar orqali kuniga 400 mkg foliy kislota olishni tavsiya qiladi. Maʼlumotnomada AQShdagi USPSTF ishchi guruhining tavsiyasi ham keltirilgan: 400–800 mkg foliy kislota homiladorlikdan kamida 1 oy oldin boshlanib, homiladorlikning dastlabki 2–3 oyigacha davom etadi.",
            "Sabab oddiy: NIH ODS yozishicha, AQShda homiladorliklarning taxminan yarmi rejalashtirilmagan. Shu bois qoʻshimchani homiladorlik aniqlangandan keyin emas, rejalashtirish bosqichida boshlash haqida gap boradi. Aniq miqdor va muddatni akusher-ginekolog bilan kelishing.",
          ],
          ru: [
            "По NIH ODS рекомендуемая суточная норма (RDA, в DFE): для людей от 14 лет — 400 мкг, при беременности — 600 мкг, при кормлении грудью — 500 мкг. Для детей: 1–3 года — 150 мкг, 4–8 лет — 200 мкг, 9–13 лет — 300 мкг.",
            "Женщинам, которые могут забеременеть, Совет по продовольствию и питанию (FNB) советует получать 400 мкг фолиевой кислоты в сутки из добавок или обогащённых продуктов в дополнение к фолату из рациона. В справочнике приведена и рекомендация американской рабочей группы USPSTF: 400–800 мкг фолиевой кислоты, начиная минимум за 1 месяц до зачатия и продолжая в первые 2–3 месяца беременности.",
            "Причина простая: по данным NIH ODS, примерно половина беременностей в США не планируется. Поэтому речь идёт о начале приёма на этапе планирования, а не после того как беременность обнаружена. Точную дозу и срок согласуйте с акушером-гинекологом.",
          ],
        },
      },
      {
        heading: { uz: "Yuqori chegara va B12 haqida ogohlantirish", ru: "Верхняя граница и предупреждение про B12" },
        paragraphs: {
          uz: [
            "Foliy kislota uchun yuqori chegara (UL) qoʻshimchalar va boyitilgan mahsulotlardagi sintetik shaklga tegishli: 19 yosh va undan katta kishilar uchun 1000 mkg, 14–18 yosh uchun 800 mkg (homiladorlik va emizishda ham), 9–13 yosh uchun 600 mkg, 4–8 yosh uchun 400 mkg, 1–3 yosh uchun 300 mkg. Oziq-ovqatdagi tabiiy folat chegaraga kirmaydi.",
            "NIH ODS yana bir ehtiyot chorasini eslatadi: katta miqdordagi foliy kislota B12 yetishmovchiligining qon belgilarini (megaloblast anemiyani) yashirishi mumkin, lekin asab tizimidagi oʻzgarishlarni tuzatmaydi. Shu sababli B12 holati shubhali boʻlgan kishilar, masalan keksalar, vegetarianlar, oshqozon operatsiyalari oʻtkazganlar, yuqori dozalarni shifokorsiz ichmasligi kerak.",
            "Oddiy kundalik qoʻshimcha yoki multivitamindagi miqdor odatda chegaradan ancha past. Shunga qaramay, bir necha mahsulot ichsangiz, foliy kislota yigʻindisini yorliqlardan hisoblab qoʻying.",
          ],
          ru: [
            "Верхняя граница (UL) для фолиевой кислоты относится к синтетической форме из добавок и обогащённых продуктов: для людей от 19 лет — 1000 мкг, для 14–18 лет — 800 мкг (в том числе при беременности и кормлении), для 9–13 лет — 600 мкг, для 4–8 лет — 400 мкг, для 1–3 лет — 300 мкг. Природный фолат из пищи в границу не входит.",
            "NIH ODS напоминает и о другой мере предосторожности: большие количества фолиевой кислоты могут скрыть признаки дефицита B12 в анализах крови (мегалобластную анемию), но не устраняют неврологические изменения. Поэтому людям с возможным дефицитом B12 (пожилым, вегетарианцам, перенёсшим операции на желудке) высокие дозы без врача принимать не следует.",
            "Количество в обычной ежедневной добавке или мультивитамине, как правило, намного ниже границы. Тем не менее, если вы принимаете несколько продуктов, сложите фолиевую кислоту по этикеткам.",
          ],
        },
      },
      {
        heading: { uz: "Dorilar bilan oraliq", ru: "Взаимодействие с лекарствами" },
        paragraphs: {
          uz: [
            "NIH ODS uch guruh dorini sanab oʻtadi. Metotreksat — foliy kislota antagonisti: onkologik kasalligi bor kishilar foliy kislota ichishdan oldin onkolog bilan maslahatlashishi kerak, chunki u terapiya taʼsiriga xalaqit berishi mumkin. Tutqanoqqa qarshi dorilar (fenitoin, karbamazepin, valproat) qondagi folat darajasini pasaytirishi mumkin, folat esa ularning darajasini kamaytirishi ham mumkin. Sulfasalazin ichakda folat oʻzlashishini toʻsadi va yetishmovchilikka olib kelishi mumkin.",
            "Bu dorilardan birini ichsangiz, foliy kislotani oʻzboshimchalik bilan boshlamang va toʻxtatmang: miqdor va vaqtni shifokor yoki farmatsevt belgilaydi. Maʼlumotnomada aniq soat oraligʻi koʻrsatilmagan.",
          ],
          ru: [
            "NIH ODS называет три группы лекарств. Метотрексат — антагонист фолата: людям с онкологическими заболеваниями перед приёмом фолиевой кислоты нужно проконсультироваться с онкологом, так как она может влиять на действие терапии. Противоэпилептические препараты (фенитоин, карбамазепин, вальпроат) могут снижать уровень фолата в крови, а фолат — в свою очередь снижать их уровень. Сульфасалазин подавляет всасывание фолата в кишечнике и может приводить к дефициту.",
            "Если вы принимаете один из этих препаратов, не начинайте и не прекращайте приём фолиевой кислоты самостоятельно: дозу и время определяет врач или фармацевт. Точный интервал в справочнике не указан.",
          ],
        },
      },
      {
        heading: { uz: "Ovqatdagi manbalar va yorliqdagi miqdorlar", ru: "Пищевые источники и количества на упаковке" },
        paragraphs: {
          uz: [
            "NIH ODS jadvalidan (DFE, 1 porsiyada): dimlangan mol jigari 85 g da 215 mkg, qaynatilgan ismaloq yarim stakanda 131 mkg, qaynatilgan loviya (black-eyed peas) yarim stakanda 105 mkg, qaynatilgan sparja 4 dona 89 mkg, qaynatilgan brussel karamlari yarim stakanda 78 mkg, avokado yarim stakanda 59 mkg. Foliy kislota bilan boyitilgan nonushta donlari ham manba boʻlishi mumkin.",
            "Katalogdagi mahsulotlarda yorliq boʻyicha: Swiss Energy Prenatal Forte tarkibida folat 400 mkg (foliy kislotasi 200 mkg va L-metilfolat 200 mkg; kunlik qiymatning 200%), Dr. Frei Gold shipuchi vitaminlarida vitamin B9 200 mkg (100%), Dr. Frei Multivitamins + Biotin tabletkasida foliy kislotasi 200 mkg (100%). Prenatal Forte homiladorlik va emizish davri uchun moʻljallangan kompleks; boshlash vaqti va miqdorini shifokor bilan kelishing.",
          ],
          ru: [
            "Из таблицы NIH ODS (DFE на порцию): говяжья печень тушёная — 215 мкг на 85 г, варёный шпинат — 131 мкг на полстакана, варёная вигна — 105 мкг на полстакана, варёная спаржа (4 стебля) — 89 мкг, варёная брюссельская капуста — 78 мкг на полстакана, авокадо — 59 мкг на полстакана. Источником могут быть и завтраки, обогащённые фолиевой кислотой.",
            "По этикетке продуктов каталога: в Swiss Energy Prenatal Forte фолат 400 мкг (фолиевая кислота 200 мкг и L-метилфолат 200 мкг; 200% суточной нормы), в шипучих витаминах Dr. Frei Gold витамин B9 — 200 мкг (100%), в таблетке Dr. Frei Multivitamins + Biotin фолиевая кислота — 200 мкг (100%). Prenatal Forte — комплекс для периода беременности и кормления; срок начала и дозу согласуйте с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Foliy kislotani ertalab ichgan yaxshimi? NIH ODS aniq soat koʻrsatmaydi; ertalab ham, kechqurun ham mumkin. Muhimi — har kuni bir vaqtda ichish.",
            "Boʻsh qoringa ichsam boʻladimi? Ha, maʼlumotnomaga koʻra boʻsh qoringa oʻzlashish deyarli 100%. Koʻngil aynisa, ovqat bilan iching.",
            "Homiladorlikdan qancha oldin boshlash kerak? AQSh tavsiyasi: kamida 1 oy oldin. Aniq muddatni akusher-ginekolog bilan kelishing.",
            "Yuqori chegara qancha? 19 yosh va undan kattalar uchun qoʻshimchalardagi foliy kislota boʻyicha 1000 mkg. Yorliqdagi miqdorga amal qiling.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Лучше принимать фолиевую кислоту утром? NIH ODS не называет точного часа; можно и утром, и вечером. Важно принимать каждый день в одно время.",
            "Можно ли натощак? Да, по справочнику усвоение натощак почти 100%. Если возникает тошнота, принимайте с едой.",
            "За сколько до беременности начинать? Американская рекомендация — минимум за 1 месяц. Точный срок согласуйте с акушером-гинекологом.",
            "Какая верхняя граница? Для людей от 19 лет — 1000 мкг фолиевой кислоты из добавок. Придерживайтесь дозы на упаковке.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-prenatal-forte-60", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["foliy-kislota-nima-uchun-kerak", "foliy-kislota-qaysi-mahsulotlarda-bor"],
  },
  {
    slug: "temir-qachon-ichiladi-nojoya-tasirlar-va-ehtiyot-choralari",
    date: "2026-12-15",
    imageSeed: "bank5-iron-food",
    category: { uz: "Vitaminlar", ru: "Витамины" },
    categoryKey: "nutrition",
    title: {
      uz: "Temir qachon ichiladi: ehtiyot choralari va dorilar",
      ru: "Железо: когда принимать, меры предосторожности",
    },
    excerpt: {
      uz: "NIH ODS temir qoʻshimchasini ovqat bilan yoki boʻsh qoringa ichish haqida qoida bermaydi. Meʼyor, yuqori chegara 45 mg, nojoʻya taʼsirlar, levotiroksin bilan 4 soat oraligʻi va bolalardan saqlash.",
      ru: "NIH ODS не даёт правила, принимать ли железо с едой или натощак. Норма, верхняя граница 45 мг, побочные эффекты, интервал 4 часа с левотироксином и хранение от детей.",
    },
    sections: [
      {
        heading: { uz: "Qisqa javob: temirni qachon ichish kerak", ru: "Коротко: когда принимать железо" },
        paragraphs: {
          uz: [
            "NIH Dietary Supplements ofisi (NIH ODS) temir maʼlumotnomasida qoʻshimchani ovqat bilan yoki boʻsh qoringa ichish haqida aniq qoida bermaydi. Shuning uchun «temirni faqat ertalab boʻsh qoringa ichish kerak» degan gap maʼlumotnomaga tayanmaydi. Lekin ikkita fakt muhim: katta miqdordagi temir, ayniqsa ovqatsiz ichilganda, oshqozon noqulayligi va koʻngil aynishiga olib kelishi mumkin; va temirning oʻzlashishi boshqa moddalar va dorilarga bogʻliq.",
            "Amaliy qoida: koʻngil aynisa yoki oshqozon noqulay boʻlsa, temirni ovqat bilan ichib koʻring; temirni sut mahsulotlari, kalsiy qoʻshimchasi va qalqonsimon bez dorisidan alohida ichishga eʼtibor bering. Ayniqsa muhimi — bolalar yetmaydigan joyda saqlash.",
            "Quyida kunlik meʼyor, yuqori chegara, nojoʻya taʼsirlar, dorilar bilan oraliq va yorliqdagi miqdorlar yoritilgan. Raqamlar NIH ODS maʼlumotnomasidan olingan. Temirning oʻzlashishiga nima yordam berishi alohida maqolada: «Temir oʻzlashishi: nima yordam beradi, nima xalaqit».",
          ],
          ru: [
            "Справочник Управления пищевых добавок NIH (NIH ODS) по железу не даёт чёткого правила, принимать ли добавку с едой или натощак. Поэтому утверждение «железо нужно пить только утром натощак» на справочник не опирается. Но важны два факта: большие количества железа, особенно без еды, могут вызывать дискомфорт в желудке и тошноту; и усвоение железа зависит от других веществ и лекарств.",
            "Практическое правило: если возникает тошнота или дискомфорт, попробуйте принимать железо с едой; обращайте внимание, чтобы не принимать его одновременно с молочными продуктами, добавками кальция и препаратами для щитовидной железы. Особенно важно хранить добавку в недоступном для детей месте.",
            "Ниже — суточная норма, верхняя граница, побочные эффекты, взаимодействие с лекарствами и количества по этикеткам. Цифры взяты из справочника NIH ODS. О том, что помогает усвоению железа, — в отдельной статье: «Усвоение железа: что помогает и что мешает».",
          ],
        },
      },
      {
        heading: { uz: "Kunlik meʼyor va yuqori chegara", ru: "Суточная норма и верхняя граница" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha tavsiya etilgan kunlik miqdor (RDA): 19–50 yoshli ayollar uchun 18 mg, shu yoshdagi erkaklar uchun 8 mg; 51 yoshdan keyin ikkala jins uchun 8 mg. Homiladorlikda 27 mg, emizish davrida 9 mg (19–50 yosh). 14–18 yosh: oʻsmir yigitlar uchun 11 mg, qizlar uchun 15 mg. Bolalar uchun: 1–3 yosh — 7 mg, 4–8 yosh — 10 mg, 9–13 yosh — 8 mg. Vegetarianlar uchun meʼyor goʻsht isteʼmol qiluvchilarga nisbatan 1,8 baravar yuqori.",
            "Yuqori chegara (UL): 14 yosh va undan katta kishilar uchun 45 mg (homiladorlik va emizishda ham), 13 yoshgacha boʻlgan bolalar uchun 40 mg. Bu chegara oziq-ovqat va qoʻshimchalardagi temir yigʻindisiga tegishli.",
            "NIH ODS maʼlumotiga koʻra, kuniga 45 mg va undan koʻp qoʻshimcha temir koʻngil aynishi va ich qotishiga olib kelishi mumkin. Shu sababli oddiy kundalik qoʻshimcha uchun yorliqdagi miqdor yetarli; oshirish shifokor tavsiyasi bilan amalga oshiriladi.",
          ],
          ru: [
            "По NIH ODS рекомендуемая суточная норма (RDA): для женщин 19–50 лет — 18 мг, для мужчин того же возраста — 8 мг; после 51 года для обоих полов — 8 мг. При беременности — 27 мг, при кормлении грудью — 9 мг (19–50 лет). В 14–18 лет: юноши — 11 мг, девушки — 15 мг. Для детей: 1–3 года — 7 мг, 4–8 лет — 10 мг, 9–13 лет — 8 мг. Для вегетарианцев норма в 1,8 раза выше, чем для тех, кто ест мясо.",
            "Верхняя граница (UL): для людей от 14 лет — 45 мг (в том числе при беременности и кормлении), для детей до 13 лет — 40 мг. Эта граница относится к сумме железа из пищи и добавок.",
            "По данным NIH ODS, 45 мг и более железа из добавок в сутки могут вызывать тошноту и запор. Поэтому для обычной ежедневной добавки достаточно дозы с упаковки; увеличивать её нужно только по рекомендации врача.",
          ],
        },
      },
      {
        heading: { uz: "Nojoʻya taʼsirlar va ovqat bilan ichish", ru: "Побочные эффекты и приём с едой" },
        paragraphs: {
          uz: [
            "NIH ODS temirning bir martalik katta miqdori (tana vazniga 20 mg/kg dan koʻp) oshqozon noqulayligi, ich qotishi, koʻngil aynishi, qorin ogʻrigʻi, qusish va holsizlikka olib kelishi mumkinligini yozadi; bu belgilar ayniqsa temir ovqatsiz ichilganda koʻproq kuzatiladi. Demak, boʻsh qoringa ichish taqiqlanmagan, lekin noqulaylik sezsangiz, ovqat bilan ichish mantiqiy.",
            "Maʼlumotnomada ayrim mutaxassislar kalsiy va temir qoʻshimchalarini kunning turli vaqtida ichishni maslahat berishi eslatiladi, chunki kalsiy temir oʻzlashishini kamaytirishi mumkin (bu masala qatʼiy aniqlanmagan). Shuningdek, 25 mg va undan koʻp elementar temir sink oʻzlashishini kamaytirishi mumkin.",
            "Agar noqulaylik saqlansa, miqdorni oʻzingiz oshirmang yoki kamaytirmang: sababini va kerakli miqdorni shifokor aniqlaydi. Temir yetishmovchiligi tashxisi faqat tahlil asosida qoʻyiladi, oʻzboshimchalik bilan temir ichish esa ortiqcha yuklanishga olib kelishi mumkin.",
          ],
          ru: [
            "NIH ODS пишет, что разовое большое количество железа (более 20 мг на кг массы тела) может вызывать дискомфорт в желудке, запор, тошноту, боли в животе, рвоту и слабость; эти симптомы чаще возникают, когда железо принято без еды. Значит, приём натощак не запрещён, но если вы чувствуете дискомфорт, логично принимать с едой.",
            "В справочнике упомянуто, что некоторые специалисты советуют принимать добавки кальция и железа в разное время суток, так как кальций может снижать усвоение железа (это окончательно не установлено). Кроме того, 25 мг и более элементарного железа могут снижать усвоение цинка.",
            "Если дискомфорт сохраняется, не увеличивайте и не уменьшайте дозу самостоятельно: причину и необходимую дозу определяет врач. Диагноз «дефицит железа» ставится только по анализам, а самостоятельный приём железа может привести к избытку.",
          ],
        },
      },
      {
        heading: { uz: "Dorilar bilan oraliq", ru: "Взаимодействие с лекарствами" },
        paragraphs: {
          uz: [
            "NIH ODS boʻyicha levotiroksin (qalqonsimon bez dorisi) va temirni 4 soat oraliqda ichish tavsiya etiladi: ularni birga ichmaslik kerak. Levodopa bilan birga ichilganda temir uning oʻzlashishini kamaytirishi mumkin, shu sababli dori yorligida samarasi pasayishi haqida ogohlantirish bor. Proton nasosi ingibitorlari (omeprazol va shunga oʻxshash dorilar) temir oʻzlashishini kamaytiradi.",
            "Levodopa va proton nasosi ingibitorlari uchun maʼlumotnomada aniq soat oraligʻi koʻrsatilmagan. Agar doimiy dori ichsangiz, temir qoʻshimchasini boshlashdan oldin shifokor yoki farmatsevt bilan kelishing.",
          ],
          ru: [
            "По NIH ODS левотироксин (препарат для щитовидной железы) и железо рекомендуется принимать с интервалом 4 часа: их нельзя пить вместе. Железо при совместном приёме с леводопой может снижать её усвоение, поэтому на упаковке препарата есть предупреждение о возможном снижении эффективности. Ингибиторы протонной помпы (омепразол и подобные) снижают усвоение железа.",
            "Для леводопы и ингибиторов протонной помпы точный интервал в справочнике не указан. Если вы постоянно принимаете лекарства, перед началом добавки железа согласуйте её с врачом или фармацевтом.",
          ],
        },
      },
      {
        heading: { uz: "Bolalardan saqlash va kimlarga alohida eʼtibor kerak", ru: "Хранение от детей и кому быть внимательнее" },
        paragraphs: {
          uz: [
            "Temir qoʻshimchalari bilan tasodifiy zaharlanish 6 yoshgacha boʻlgan bolalarda halokatli zaharlanishning yetakchi sabablaridan biri. AQShda temir saqlovchi mahsulot yorligida shu haqda ogohlantirish yozish majburiy. NIH ODS maʼlumotiga koʻra, 1983–2000 yillarda AQShda kamida 43 bola yuqori dozali temirdan vafot etgan. Temir qoʻshimchasini bolalar yetmaydigan, yopiladigan joyda saqlang va shirinlik deb koʻrsatmang.",
            "Alohida eʼtibor kerak boʻlgan guruhlar: homilador ayollar, chaqaloqlar va yosh bolalar, qizlar va hayz koʻradigan ayollar, tez-tez qon topshiradiganlar, seliakiya, yarali kolit yoki Kron kasalligi bor kishilar, ayrim ichak operatsiyalaridan keyin. Boshqa tomondan, irsiy gemoxromatozi bor kishilarda temir ortiqcha toʻplanadi, shu sababli ularga temir qoʻshimchasi ehtiyot bilan, faqat shifokor bilan ichiladi.",
          ],
          ru: [
            "Случайное отравление добавками железа — одна из ведущих причин смертельных отравлений у детей до 6 лет. В США на упаковке продуктов с железом обязательно размещается такое предупреждение. По данным NIH ODS, в 1983–2000 годах в США не менее 43 детей погибли от высоких доз железа. Храните добавку железа в закрытом месте, недоступном для детей, и не называйте её сладостью.",
            "Группы, которым стоит быть внимательнее: беременные женщины, младенцы и маленькие дети, девочки-подростки и женщины с менструациями, частые доноры крови, люди с целиакией, язвенным колитом или болезнью Крона, после некоторых операций на кишечнике. С другой стороны, у людей с наследственным гемохроматозом железо накапливается в избытке, поэтому им добавки железа можно принимать только с осторожностью и по согласованию с врачом.",
          ],
        },
      },
      {
        heading: { uz: "Ovqatdagi manbalar va yorliqdagi miqdorlar", ru: "Пищевые источники и количества на упаковке" },
        paragraphs: {
          uz: [
            "NIH ODS jadvalidan (1 porsiyada): boyitilgan nonushta donlari 18 mg, qaynatilgan ustritsa 85 g da 8 mg, konservalangan oq loviya bir stakanda 8 mg, achchiq shokolad (45–69% kakao) 85 g da 7 mg, qovurilgan mol jigari 85 g da 5 mg, yasmiq, ismaloq yoki qattiq tofu yarim stakanda 3 mg. NIH ODS ayollar uchun multivitaminlarda odatda taxminan 18 mg temir borligini ham yozadi.",
            "Katalogdagi mahsulotlarda yorliq boʻyicha: Swiss Energy Prenatal Forte tarkibida temir 14 mg (kunlik qiymatning 100%), Dr. Frei Gold shipuchi vitaminlarida 10 mg (71%). Bu miqdorlar yuqori chegaradan ancha past. Temir yetarlimi yoki yoʻqligini faqat tahlil va shifokor baholaydi; qoʻshimcha ratsiondagi temirni almashtirmaydi.",
          ],
          ru: [
            "Из таблицы NIH ODS (на порцию): обогащённые завтраки — 18 мг, варёные устрицы — 8 мг на 85 г, консервированная белая фасоль — 8 мг на стакан, горький шоколад (45–69% какао) — 7 мг на 85 г, жареная говяжья печень — 5 мг на 85 г, чечевица, шпинат или твёрдый тофу — по 3 мг на полстакана. NIH ODS также пишет, что в женских мультивитаминах обычно около 18 мг железа.",
            "По этикетке продуктов каталога: в Swiss Energy Prenatal Forte железо — 14 мг (100% суточной нормы), в шипучих витаминах Dr. Frei Gold — 10 мг (71%). Эти количества намного ниже верхней границы. Достаточно ли у вас железа, оценивает только врач по анализам; добавка не заменяет железо из рациона.",
          ],
        },
      },
      {
        heading: { uz: "Koʻp soʻraladigan savollar", ru: "Частые вопросы" },
        paragraphs: {
          uz: [
            "Temirni ertalab ichgan yaxshimi? NIH ODS aniq soat koʻrsatmaydi. Koʻngil aynisa, ovqat bilan iching va har kuni bir vaqtda ichishga harakat qiling.",
            "Boʻsh qoringa ichsam boʻladimi? Maʼlumotnomada taqiq yoʻq, lekin katta miqdorlar ovqatsiz ichilganda oshqozon noqulayligi koʻproq uchraydi.",
            "Qalqonsimon bez dorisi bilan birga ichsam boʻladimi? Yoʻq: levotiroksin va temir orasida 4 soat oraligʻi tavsiya etiladi. Boshqa dorilar uchun shifokordan soʻrang.",
            "Yuqori chegara qancha? 14 yoshdan katta kishilar uchun 45 mg, ovqat va qoʻshimchalar yigʻindisi bilan. Yorliqdagi miqdorga amal qiling va bolalardan saqlang.",
            DISCLAIMER_UZ,
          ],
          ru: [
            "Лучше принимать железо утром? NIH ODS не называет точного часа. Если возникает тошнота, принимайте с едой и старайтесь принимать каждый день в одно время.",
            "Можно ли натощак? Запрета в справочнике нет, но при больших количествах без еды дискомфорт в желудке встречается чаще.",
            "Можно ли вместе с препаратом для щитовидной железы? Нет: между левотироксином и железом рекомендуется интервал 4 часа. По другим лекарствам спросите врача.",
            "Какая верхняя граница? Для людей от 14 лет — 45 мг с учётом пищи и всех добавок. Придерживайтесь дозы на упаковке и храните вдали от детей.",
            DISCLAIMER_RU,
          ],
        },
      },
    ],
    relatedProductSlugs: ["swiss-energy-prenatal-forte-60", "dr-frei-gold-vitamins-20"],
    relatedArticleSlugs: ["temir-nima-uchun-kerak", "temir-qanday-ozlashadi-nima-yordam-beradi"],
  },
];
