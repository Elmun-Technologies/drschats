import type { TopicImage } from "./topic-images";

/**
 * Photos for the 30-day programme pages and the ingredient cards — licensed
 * Adobe Stock shots from the image bank (`docs/IMAGE-BANK.md`). Bold,
 * high-contrast frames chosen to stop the scroll; real photography only, no
 * packshots and no text in the frame. A slug without an entry renders without
 * a photo.
 */
const PROGRAM_IMAGES: Record<string, TopicImage> = {
  "immunity-30": { file: "season-winter-family", alt: { uz: "Ota bolasini yelkasida koʻtarib qorda oʻynamoqda", ru: "Папа играет с ребёнком на снегу" }, position: "50% 25%" },
  "stress-recovery": { file: "woman-reading-yellow-mug", alt: { uz: "Ayol deraza yonida choy bilan kitob oʻqimoqda", ru: "Женщина читает книгу с чашкой чая у окна" } },
  "healthy-skin": { file: "woman-face-cream-mirror", alt: { uz: "Ayol oyna oldida yuziga krem surtmoqda", ru: "Женщина наносит крем на лицо перед зеркалом" }, position: "40% 30%" },
  "office-worker": { file: "woman-relaxed-laptop-sofa", alt: { uz: "Ayol noutbuk bilan divanda choʻzilib dam olmoqda", ru: "Женщина с ноутбуком потягивается и отдыхает на диване" } },
  "womens-health": { file: "three-generations-women", alt: { uz: "Buvi, ona va qizcha yonma-yon tabassum qilmoqda", ru: "Бабушка, мама и дочка улыбаются вместе" }, position: "50% 25%" },
  "kids-growth": { file: "family-breakfast-kitchen-kids", alt: { uz: "Ota-ona va uch farzand oshxonada nonushta qilmoqda", ru: "Родители и трое детей завтракают на кухне" } },
  "senior-health": { file: "senior-couple-green-park", alt: { uz: "Keksa juftlik yashil bogʻda quchoqlashib turibdi", ru: "Пожилая пара обнимается в зелёном парке" }, position: "50% 40%" },
};

const INGREDIENT_IMAGES: Record<string, TopicImage> = {
  "epa-dha": { file: "omega-bowl-white", alt: { uz: "Oq kosadagi omega-3 kapsulalari", ru: "Капсулы омега-3 в белой чаше" } },
  "vitamin-d3": { file: "woman-sun-hat-laughing", alt: { uz: "Somon shlyapali ayol quyoshda kulmoqda", ru: "Смеющаяся женщина в соломенной шляпе на солнце" } },
  "vitamin-k2": { file: "eggs-yolk-blue", alt: { uz: "Koʻk fonda tuxum va tuxum sarigʻi", ru: "Яйца и желток на синем фоне" } },
  magnesium: { file: "food-magnesium-2", alt: { uz: "Kosadagi qovoq urugʻlari", ru: "Тыквенные семечки в миске" } },
  "vitamin-c": { file: "mandarins-turquoise", alt: { uz: "Feruza fonda mandarin boʻlaklari", ru: "Дольки мандаринов на бирюзовом фоне" } },
  zinc: { file: "chickpea-seeds-bowl", alt: { uz: "Noʻxat, urugʻlar va sabzavotli kosa", ru: "Миска с нутом, семенами и овощами" } },
  collagen: { file: "woman-glowing-skin", alt: { uz: "Yuz terisiga qoʻl tekkizib turgan ayol", ru: "Женщина касается кожи лица" } },
  biotin: { file: "woman-brushing-hair-smile", alt: { uz: "Ayol uzun sochini tarab tabassum qilmoqda", ru: "Улыбающаяся женщина расчёсывает длинные волосы" }, position: "50% 30%" },
  "vitamin-b12": { file: "b12-animal-foods", alt: { uz: "Baliq, goʻsht, tuxum va pishloq", ru: "Рыба, мясо, яйца и сыр" } },
  iron: { file: "iron-foods-bowls", alt: { uz: "Kosalardagi jigar, dukkaklilar, yongʻoq va koʻkatlar", ru: "Печень, бобовые, орехи и зелень в мисках" } },
  calcium: { file: "milk-splash-color", alt: { uz: "Rangli fonda sut sachrayotgan stakan", ru: "Стакан молока с брызгами на цветном фоне" } },
  probiotics: { file: "buttermilk-glass", alt: { uz: "Stakandagi qatiq ichimligi", ru: "Кисломолочный напиток в стакане" } },
};

export function programImage(slug: string): TopicImage | null {
  return PROGRAM_IMAGES[slug] ?? null;
}

export function ingredientImage(slug: string): TopicImage | null {
  return INGREDIENT_IMAGES[slug] ?? null;
}

export const PAGE_IMAGE_FILES = [...Object.values(PROGRAM_IMAGES), ...Object.values(INGREDIENT_IMAGES)].map((i) => i.file);
