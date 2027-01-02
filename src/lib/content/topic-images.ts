import type { Locale } from "@/lib/i18n/routing";
import type { HealthTopicKind } from "./health-topics";

/**
 * Hero photo for each goal, symptom and vitamin page — licensed Adobe Stock
 * shots from the image bank (`public/images/bank/`, `docs/IMAGE-BANK.md`).
 * Real photography only: no packshots, no text baked into the frame, no
 * other brand. A topic without an entry simply renders without a photo.
 */
export interface TopicImage {
  file: string;
  alt: Record<Locale, string>;
  /** CSS object-position when the subject is off-centre. */
  position?: string;
}

const TOPIC_IMAGES: Record<`${HealthTopicKind}/${string}`, TopicImage> = {
  "goal/kids": { file: "baby-laughing-ball", alt: { uz: "Chaqaloq koptok bilan oʻynab kulmoqda, yonida ota-onasi", ru: "Малыш смеётся и играет с мячом, рядом родители" } },
  "goal/pregnancy": { file: "pregnant-kitchen-phone-smile", alt: { uz: "Homilador ayol yorugʻ oshxonada tabassum qilib telefonda gaplashmoqda", ru: "Беременная женщина улыбается и говорит по телефону на светлой кухне" } },
  "goal/men": { file: "man-middle-age", alt: { uz: "Tabassum qilayotgan oʻrta yoshli erkak", ru: "Улыбающийся мужчина средних лет" }, position: "50% 30%" },
  "goal/women": { file: "mother-daughter-pink-hug", alt: { uz: "Ona va qizi quchoqlashib tabassum qilmoqda", ru: "Мама и дочка обнимаются и улыбаются" }, position: "50% 15%" },
  "goal/eyes": { file: "woman-glasses-tablet", alt: { uz: "Koʻzoynakli ayol planshet bilan tabassum qilmoqda", ru: "Улыбающаяся женщина в очках с планшетом" }, position: "50% 30%" },
  "goal/teens": { file: "teen-girl-backpack-smile", alt: { uz: "Ryukzakli oʻsmir qiz maktab oldida tabassum qilmoqda", ru: "Девочка-подросток с рюкзаком улыбается у школы" }, position: "60% 25%" },
  "goal/seniors": { file: "grandfather-grandson-ball", alt: { uz: "Bobo va nevara bir-biriga qarab kulmoqda, qoʻlida koptok", ru: "Дедушка с мячом и внук смеются, глядя друг на друга" }, position: "50% 30%" },
  "goal/sport": { file: "man-running-river-smile", alt: { uz: "Erkak daryo boʻyida tabassum bilan yugurmoqda", ru: "Мужчина с улыбкой бежит вдоль реки" }, position: "50% 25%" },
  "goal/immunity": { file: "season-winter-family", alt: { uz: "Ota oʻgʻli bilan qishda qorli koʻchada oʻynamoqda", ru: "Отец с сыном играют на улице зимой" } },
  "goal/sleep": { file: "woman-wakes-laughing", alt: { uz: "Ayol ertalab toʻshakda kulib uygʻonmoqda", ru: "Женщина просыпается утром и смеётся" } },
  "goal/energy": { file: "woman-sweater-arms-sun", alt: { uz: "Ayol quyoshli bogʻda qoʻllarini koʻtarib quvonmoqda", ru: "Женщина радуется солнцу в парке, подняв руки" }, position: "50% 60%" },
  "goal/beauty": { file: "woman-cream-cheeks", alt: { uz: "Ayol yuziga krem surtib tabassum qilmoqda", ru: "Улыбающаяся женщина наносит крем на лицо" }, position: "50% 35%" },
  "goal/stress": { file: "woman-tea-eyes-closed", alt: { uz: "Ayol qoʻlida choy bilan koʻzini yumib xotirjam oʻtiribdi", ru: "Женщина спокойно отдыхает с чашкой чая, закрыв глаза" }, position: "50% 35%" },
  "goal/digestion": { file: "food-dried-fruits", alt: { uz: "Kosada quruq oʻrik, mayiz va boshqa quruq mevalar", ru: "Курага, изюм и другие сухофрукты в миске" } },
  "goal/heart": { file: "mature-couple-street-laugh", alt: { uz: "Oʻrta yoshli juftlik koʻchada quchoqlashib kulmoqda", ru: "Пара средних лет обнимается и смеётся на улице" }, position: "55% 25%" },
  "goal/joints": { file: "senior-woman-stretching", alt: { uz: "Keksa ayol uyda gilamchada mashq qilmoqda", ru: "Пожилая женщина делает растяжку на коврике дома" } },
  "goal/brain": { file: "food-walnuts", alt: { uz: "Yogʻoch kosada yongʻoq magʻizlari", ru: "Ядра грецких орехов в деревянной миске" } },
  "goal/weight": { file: "breakfast-power-plate", alt: { uz: "Tovuq, avokado, sabzavot va yormali likopcha", ru: "Тарелка с курицей, авокадо, овощами и крупой" } },
  "symptom/dry-skin": { file: "hand-cream-winter", alt: { uz: "Ayol qishda qoʻliga krem surtmoqda", ru: "Женщина наносит крем на руки зимой" } },
  "symptom/eye-strain": { file: "woman-hijab-glasses-laptop", alt: { uz: "Roʻmol va koʻzoynakdagi ayol noutbuk yonida tabassum qilmoqda", ru: "Женщина в платке и очках улыбается за ноутбуком" }, position: "45% 35%" },
  "symptom/fever": { file: "mother-sick-boy-care", alt: { uz: "Ona kasal oʻgʻlining peshonasiga qoʻlini qoʻyib turibdi", ru: "Мама трогает лоб заболевшего сына" } },
  "goal/blood-pressure": { file: "bp-cuff-self-home", alt: { uz: "Odam uyda tonometr manjetini qoʻliga taqmoqda", ru: "Человек дома надевает на руку манжету тонометра" }, position: "40% 55%" },
  "goal/menopause": { file: "woman-middle-age", alt: { uz: "Uyda tabassum qilayotgan oʻrta yoshli ayol", ru: "Улыбающаяся женщина средних лет дома" } },
  "symptom/numbness": { file: "hands-holding-support", alt: { uz: "Yosh va keksa ayolning bir-birini ushlab turgan qoʻllari", ru: "Руки молодой и пожилой женщины, поддерживающие друг друга" } },
  "symptom/bleeding-gums": { file: "woman-brushing-teeth-laughing", alt: { uz: "Ayol kulib tishini yuvmoqda", ru: "Смеющаяся женщина чистит зубы" }, position: "40% 30%" },
  "symptom/period-pain": { file: "woman-warm-bottle-sofa", alt: { uz: "Ayol divanda isitgichni quchoqlab oʻtiribdi", ru: "Женщина на диване обнимает грелку" }, position: "50% 35%" },
  "symptom/cracked-lips": { file: "lips-balm", alt: { uz: "Ayol lablariga balzam surtmoqda", ru: "Женщина наносит бальзам на губы" } },
  "goal/vegetarian": { file: "vegetarian-bowl", alt: { uz: "Noʻxat, kinoa va sabzavotli vegetarian kosa", ru: "Вегетарианская миска с нутом, киноа и овощами" } },
  "goal/pregnancy-planning": { file: "couple-pregnancy-test-joy", alt: { uz: "Juftlik divanda homiladorlik testiga qarab quvonmoqda", ru: "Пара на диване радуется тесту на беременность" } },
  "goal/breastfeeding": { file: "mother-hugging-baby-sunny", alt: { uz: "Ona quyoshli xonada chaqalogʻini bagʻriga bosib turibdi", ru: "Мама обнимает малыша в солнечной комнате" }, position: "60% 30%" },
  "goal/pregnancy-trimesters": { file: "pregnant-dreaming-window", alt: { uz: "Homilador ayol quyoshli xonada qornini silab tabassum qilmoqda", ru: "Беременная женщина мечтательно улыбается в солнечной комнате" }, position: "60% 30%" },
  "goal/school-kids": { file: "schoolgirl-books-yellow", alt: { uz: "Ryukzak va kitoblar bilan turgan maktab oʻquvchisi", ru: "Школьница с рюкзаком и книгами" }, position: "50% 30%" },
  "goal/baby-first-aid": { file: "first-aid-kit", alt: { uz: "Qizil aptechka, termometr, plastir va bintlar", ru: "Красная аптечка, термометр, пластыри и бинты" } },
  "symptom/brittle-nails": { file: "nails-manicure", alt: { uz: "Ayolning parvarishlangan tirnoqlari", ru: "Ухоженные ногти на женской руке" } },
  "symptom/muscle-cramps": { file: "woman-yoga-mat-home", alt: { uz: "Ayol uyda mashq uchun gilamcha yozmoqda", ru: "Женщина расстилает коврик для растяжки дома" } },
  "symptom/fatigue": { file: "woman-knit-sweater-window", alt: { uz: "Toʻqima sviterdagi ayol deraza yonida choy ichib dam olmoqda", ru: "Женщина в вязаном свитере отдыхает с чашкой у окна" }, position: "40% 30%" },
  "symptom/hair-loss": { file: "woman-hair-mirror-smile", alt: { uz: "Ayol oyna oldida uzun sochini tarab tabassum qilmoqda", ru: "Женщина улыбается и расчёсывает длинные волосы у зеркала" } },
  "symptom/insomnia": { file: "woman-stretching-bright-bed", alt: { uz: "Ayol yorugʻ tongda toʻshakda kerishmoqda", ru: "Женщина потягивается в постели светлым утром" } },
  "symptom/frequent-colds": { file: "woman-blanket-sofa-tea", alt: { uz: "Ayol divanda adyolga oʻranib issiq choy ichmoqda", ru: "Женщина под пледом на диване пьёт горячий чай" } },
  "symptom/stress-anxiety": { file: "woman-hands-heart-calm", alt: { uz: "Ayol qoʻlini yuragiga qoʻyib yengil nafas olib kulmoqda", ru: "Женщина прижала руки к груди и радостно улыбается" }, position: "50% 35%" },
  "symptom/digestive-bloat": { file: "woman-water-white-kitchen", alt: { uz: "Ayol yorugʻ oshxonada suv ichmoqda", ru: "Женщина пьёт воду на светлой кухне" }, position: "50% 25%" },
  "symptom/joint-pain": { file: "walking-shoes-park", alt: { uz: "Krossovkadagi oyoqlar ertalabki bogʻda", ru: "Ноги в кроссовках в утреннем парке" }, position: "60% 70%" },
  "vitamin/folic-acid": { file: "pregnant-couple-window-light", alt: { uz: "Er homilador ayolini quchoqlab turibdi", ru: "Муж обнимает беременную жену" }, position: "60% 30%" },
  "vitamin/vitamin-a": { file: "food-carrots", alt: { uz: "Bir bogʻ yangi sabzi", ru: "Пучок свежей моркови" } },
  "vitamin/vitamin-e": { file: "food-avocado", alt: { uz: "Ikki boʻlakka kesilgan avokado", ru: "Авокадо, разрезанное пополам" } },
  "vitamin/vitamin-a-e": { file: "vegetables-assorted", alt: { uz: "Sabzi, qalampir, karam va koʻkatlar", ru: "Морковь, перец, капуста и зелень" } },
  "vitamin/biotin": { file: "food-egg-avocado", alt: { uz: "Tuxum va avokadoli boʻtqa", ru: "Каша с яйцом и авокадо" } },
  "vitamin/selenium": { file: "food-brazil-nuts", alt: { uz: "Yogʻoch kosada braziliya yongʻogʻi", ru: "Бразильские орехи в деревянной миске" } },
  "vitamin/vitamin-k2": { file: "food-egg-yolk", alt: { uz: "Tuxum sarigʻi yaqindan", ru: "Яичные желтки крупным планом" } },
  "vitamin/multivitamins": { file: "supplements-white", alt: { uz: "Oq fonda turli kapsula va tabletkalar", ru: "Разные капсулы и таблетки на белом фоне" } },
  "vitamin/vitamin-b-complex": { file: "food-whole-grains", alt: { uz: "Butun donli non va yormalar", ru: "Цельнозерновой хлеб и крупы" } },
  "vitamin/vitamin-b6": { file: "food-bananas", alt: { uz: "Bir bogʻ banan", ru: "Связка бананов" } },
  "vitamin/vitamin-b1": { file: "oatmeal-berries", alt: { uz: "Rezavor mevali suli boʻtqasi", ru: "Овсяная каша с ягодами" } },
  "vitamin/iodine": { file: "seaweed-bowl", alt: { uz: "Tayoqchalarda kosadan olinayotgan dengiz suvoʻtlari", ru: "Морские водоросли в миске, палочки для еды" } },
  "vitamin/potassium": { file: "food-magnesium-3", alt: { uz: "Banan, quruq oʻrik, avokado, noʻxat va yogurt stolda", ru: "Бананы, курага, авокадо, нут и йогурт на столе" } },
  "vitamin/lutein": { file: "food-spinach", alt: { uz: "Kosada yangi ismaloq barglari", ru: "Свежие листья шпината в миске" } },
  "vitamin/vitamin-d3": { file: "capsules-vitamin-d", alt: { uz: "Quyosh nurida qoʻldagi sariq kapsula", ru: "Жёлтая капсула в руке на солнце" } },
  "vitamin/vitamin-c": { file: "food-citrus", alt: { uz: "Apelsin, limon, greypfrut va laym boʻlaklari", ru: "Дольки апельсина, лимона, грейпфрута и лайма" } },
  "vitamin/magnesium": { file: "food-magnesium", alt: { uz: "Magniyga boy mahsulotlar: yongʻoq, avokado, urugʻlar, ismaloq", ru: "Продукты с магнием: орехи, авокадо, семена, шпинат" } },
  "vitamin/zinc": { file: "food-legumes", alt: { uz: "Noʻxat, yasmiq, mosh va loviya", ru: "Нут, чечевица, маш и фасоль" } },
  "vitamin/omega-3": { file: "food-salmon", alt: { uz: "Rozmarinli qizil baliq boʻlaklari", ru: "Филе лосося с розмарином" } },
  "vitamin/collagen": { file: "collagen-drink", alt: { uz: "Kukunni bir stakan suvga solish", ru: "Порошок насыпают в стакан воды" } },
  "vitamin/vitamin-b12": { file: "food-beef-liver", alt: { uz: "Xom mol jigari", ru: "Сырая говяжья печень" } },
  "vitamin/iron": { file: "food-iron-rich", alt: { uz: "Temirga boy mahsulotlar: baliq, jigar, dukkaklilar, koʻkatlar", ru: "Продукты с железом: рыба, печень, бобовые, зелень" } },
  "vitamin/calcium": { file: "food-dairy-calcium", alt: { uz: "Sut, tvorog, pishloq va boshqa sut mahsulotlari", ru: "Молоко, творог, сыр и другие молочные продукты" } },
  "vitamin/probiotics": { file: "ayran-drink", alt: { uz: "Yalpizli ayron solingan ikki stakan", ru: "Два стакана айрана с мятой" } },
};

export function topicImage(kind: HealthTopicKind, slug: string): TopicImage | null {
  return TOPIC_IMAGES[`${kind}/${slug}`] ?? null;
}

export function topicImageSrc(image: TopicImage): string {
  return `/images/bank/${image.file}.webp`;
}

export const TOPIC_IMAGE_KEYS = Object.keys(TOPIC_IMAGES);
