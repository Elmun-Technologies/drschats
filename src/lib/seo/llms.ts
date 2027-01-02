import { getArticles } from "@/lib/content/blog.sanity";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { AUDIENCE_GOAL_SLUGS } from "@/lib/content/audience-topics";
import { SITE_URL } from "@/lib/config/site";
import { brandOf } from "@/lib/catalog/product-facts";
import { shopflow } from "@/lib/shopflow";
import type { Product } from "@/lib/shopflow/types";
import { getCommerceSettings } from "@/lib/commerce/server";
import { DEFAULT_COMMERCE_SETTINGS, type CommerceSettings } from "@/lib/commerce/settings";
import { getOnlineProviders } from "@/lib/payments/availability";
import { formatNumber } from "@/lib/utils";
import { FORMULA_STAGES, formulaStagePath } from "@/lib/content/formula-stages";

const MAX_ARTICLES = 30;
const MAX_PRODUCTS = 120;

const PROVIDER_NAMES: Record<string, string> = { payme: "Payme", click: "Click", octo: "Octobank (Visa, Mastercard)" };

/** An audience page (content/audience-topics.ts) — named in both languages, the way people search it. */
export interface LlmsAudience {
  path: string;
  uz: string;
  ru: string;
}

export interface LlmsData {
  articles: { slug: string; title: string; date: string }[];
  products: Pick<Product, "slug" | "name" | "price" | "inStock" | "keyword" | "brand">[];
  delivery: CommerceSettings["delivery"];
  onlineProviders: string[];
  /** «Kim uchun / Для кого»: audience pages, in order. Empty — the section is left out. */
  audiences?: LlmsAudience[];
  /** Infant formula by age and need (content/formula-stages.ts), with the products each lists. Empty — left out. */
  formula?: (LlmsAudience & { products: string[] })[];
}

const FORMULA_NOTE_UZ = "Ona suti — chaqaloq uchun eng yaxshi ozuqa. AR, Picogest va Pepti-Junior — maxsus aralashmalar, faqat pediatr tavsiyasi bilan.";
const FORMULA_NOTE_RU = "Грудное молоко — лучшее питание для младенца. AR, Picogest и Pepti-Junior — специальные смеси, только по рекомендации педиатра.";

const som = (n: number) => `${formatNumber(n)} soʻm`;

/** Pure: everything it prints comes from the arguments — the catalogue, panel settings and real articles. */
export function renderLlmsTxt(siteUrl: string, data: LlmsData): string {
  const articles = [...data.articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, MAX_ARTICLES);
  const products = data.products.filter((p) => p.inStock).slice(0, MAX_PRODUCTS);
  const brands = [...new Set(products.map((p) => brandOf(p)?.name).filter((b): b is string => Boolean(b)))];
  const prices = products.map((p) => p.price).filter((n) => n > 0);
  const { freeShippingOver, courierFee, tashkentHours } = data.delivery;
  const online = data.onlineProviders.map((id) => PROVIDER_NAMES[id] ?? id);
  const audiences = data.audiences ?? [];
  const formula = data.formula ?? [];

  const shipping =
    freeShippingOver > 0
      ? `kuryer ${som(courierFee)}, ${som(freeShippingOver)}dan bepul`
      : "kuryer bepul";
  const shippingRu =
    freeShippingOver > 0
      ? `курьер ${formatNumber(courierFee)} сум, бесплатно от ${formatNumber(freeShippingOver)} сум`
      : "курьер бесплатно";

  return [
    "# govita",
    "",
    "> govita.uz — O'zbekistondagi onlayn do'kon: vitaminlar, biologik faol qo'shimchalar (BAD), med-kosmetika va bolalar sut aralashmalari. Toshkentda va viloyatlarga yetkazib berish. Saytda uz va ru tillari bor.",
    "",
    "BAD — dori vositasi emas. Maqolalar umumiy ma'lumot uchun; qabul qilishdan oldin mutaxassis bilan maslahatlashing.",
    "",
    "## Xarid shartlari",
    `- Yetkazish: Toshkent bo'ylab ${tashkentHours} soatgacha, viloyatlarga BTS Express orqali; ${shipping}. O'zi olib ketish ham bor.`,
    `- To'lov: yetkazganda naqd pul${online.length ? `; onlayn — ${online.join(", ")}` : ""}.`,
    ...(prices.length
      ? [`- Narxlar: ${som(Math.min(...prices))} dan ${som(Math.max(...prices))} gacha, sotuvda ${products.length} ta mahsulot.`]
      : []),
    ...(brands.length ? [`- Brendlar: ${brands.join(", ")}.`] : []),
    "",
    "## Asosiy bo'limlar",
    `- [Mahsulotlar](${siteUrl}/uz/products): to'liq katalog, narxlar va mavjudlik`,
    `- [Vitaminlar](${siteUrl}/uz/vitamins): vitaminlar bo'yicha qo'llanmalar`,
    `- [Maqsadlar](${siteUrl}/uz/goals): sog'liq maqsadi bo'yicha tanlash`,
    `- [Belgilar](${siteUrl}/uz/symptoms): bezovta qilayotgan belgi bo'yicha tanlash`,
    `- [Test](${siteUrl}/uz/quiz): qisqa savollar orqali tavsiya`,
    `- [Brendlar](${siteUrl}/uz/brands): rasmiy brendlar`,
    `- [Blog](${siteUrl}/uz/blog): maqolalar`,
    `- [Yetkazib berish](${siteUrl}/uz/delivery): shartlar va muddatlar`,
    `- [To'lov](${siteUrl}/uz/payment): to'lov usullari`,
    `- [Qayerdan sotib olish](${siteUrl}/uz/where-to-buy): dorixonalar`,
    "",
    ...(audiences.length
      ? [
          "## Kim uchun",
          ...audiences.map((a) => `- [${a.uz}](${siteUrl}/uz${a.path})`),
          "",
        ]
      : []),
    ...(formula.length
      ? [
          "## Bolalar smeslari (sut aralashmalari) yosh boʻyicha — Picot, rasmiy diler",
          FORMULA_NOTE_UZ,
          ...formula.map((f) => `- [${f.uz}](${siteUrl}/uz${f.path}): ${f.products.join(", ")}`),
          "",
        ]
      : []),
    ...(products.length
      ? [
          "## Mahsulotlar va narxlar",
          ...products.map(
            (p) => `- [${p.name}](${siteUrl}/uz/product/${p.slug}): ${som(p.price)}${p.keyword ? ` — ${p.keyword}` : ""}`,
          ),
          "",
        ]
      : []),
    "## Русская версия",
    "",
    "> govita.uz — интернет-магазин в Узбекистане: витамины, БАДы, медицинская косметика и детские молочные смеси. Доставка по Ташкенту и в регионы.",
    "",
    `- Доставка: по Ташкенту до ${tashkentHours} часов, в регионы — BTS Express; ${shippingRu}. Есть самовывоз.`,
    `- Оплата: наличными при получении${online.length ? `; онлайн — ${online.join(", ")}` : ""}.`,
    `- [Каталог](${siteUrl}/ru/products)`,
    `- [Витамины](${siteUrl}/ru/vitamins)`,
    `- [Подбор по цели](${siteUrl}/ru/goals)`,
    `- [Тест](${siteUrl}/ru/quiz)`,
    `- [Блог](${siteUrl}/ru/blog)`,
    `- [Доставка](${siteUrl}/ru/delivery)`,
    "",
    ...(audiences.length
      ? ["### Для кого", ...audiences.map((a) => `- [${a.ru}](${siteUrl}/ru${a.path})`), ""]
      : []),
    ...(formula.length
      ? [
          "### Детские смеси по возрасту (Picot, официальный дилер)",
          FORMULA_NOTE_RU,
          ...formula.map((f) => `- [${f.ru}](${siteUrl}/ru${f.path}): ${f.products.join(", ")}`),
          "",
        ]
      : []),
    "## Til versiyalari",
    `- O'zbekcha: ${siteUrl}/uz`,
    `- Ruscha: ${siteUrl}/ru`,
    "",
    "## So'nggi maqolalar",
    ...articles.map((a) => `- [${a.title}](${siteUrl}/uz/blog/${a.slug})`),
    "",
    "## Texnik",
    `- [Sitemap](${siteUrl}/sitemap.xml)`,
    "",
  ].join("\n");
}

export async function llmsTxt(siteUrl: string = SITE_URL): Promise<string> {
  const [articles, products, settings, onlineProviders] = await Promise.all([
    getArticles("uz"),
    shopflow
      .getProducts({ locale: "uz", sort: "popular", pageSize: MAX_PRODUCTS })
      .then((r) => r.items)
      .catch(() => [] as Product[]),
    getCommerceSettings().catch(() => DEFAULT_COMMERCE_SETTINGS),
    getOnlineProviders().catch(() => [] as string[]),
  ]);
  return renderLlmsTxt(siteUrl, {
    articles,
    products,
    delivery: settings.delivery,
    onlineProviders,
    audiences: await audienceIndex(),
    formula: formulaIndex(products),
  });
}

/** The stage pages that have a product on sale, each with the names it lists. */
export function formulaIndex(products: Pick<Product, "slug" | "name" | "inStock">[]): (LlmsAudience & { products: string[] })[] {
  return FORMULA_STAGES.flatMap((stage) => {
    const names = stage.productSlugs
      .map((slug) => products.find((p) => p.slug === slug && p.inStock)?.name)
      .filter((n): n is string => Boolean(n));
    return names.length ? [{ path: formulaStagePath(stage.slug), uz: stage.name.uz, ru: stage.name.ru, products: names }] : [];
  });
}

/*
  The audience pages plus the two mother-and-baby hubs and the infant formula
  brand page: what someone asking an assistant «витамины для беременных» or
  «bolalar sut aralashmasi» is looking for. Topic names come from the topics
  themselves, so a renamed page is never listed under its old name.
*/
const CARE_AND_FORMULA: LlmsAudience[] = [
  { path: "/care/mom", uz: "Homiladorlik haftalik kuzatuvi", ru: "Календарь беременности по неделям" },
  { path: "/care/baby", uz: "Bola 0–3 yosh: kuzatuv va uy aptechkasi", ru: "Малыш 0–3 года: календарь и домашняя аптечка" },
  { path: "/brands/picot", uz: "Picot bolalar sut aralashmalari", ru: "Детские смеси Picot" },
];

async function audienceIndex(): Promise<LlmsAudience[]> {
  const [uz, ru] = await Promise.all([
    getHealthTopics("uz", "goal").catch(() => []),
    getHealthTopics("ru", "goal").catch(() => []),
  ]);
  const topics = AUDIENCE_GOAL_SLUGS.flatMap((slug) => {
    const u = uz.find((t) => t.slug === slug);
    const r = ru.find((t) => t.slug === slug);
    return u && r ? [{ path: `/goals/${slug}`, uz: u.name, ru: r.name }] : [];
  });
  return [...topics, ...CARE_AND_FORMULA];
}
