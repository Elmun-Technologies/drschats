import { isSorbent, takenOnItsOwn } from "./sorbent";
import { ADULT_CATEGORY, isAdult } from "./adult";
import { localizedGallery } from "@/lib/content/localized-photos";
import { productKeyword } from "@/lib/content/product-keywords";
import type { Locale } from "@/lib/i18n/routing";
import { BRAND } from "@/lib/brand";
import { discountPercent } from "@/lib/shop/discounts";
import { SHOW_SAMPLE_SOCIAL_PROOF } from "@/lib/content/sample-social-proof";
import type {
  Category,
  Product,
  Promotion,
  ShopflowClient,
  ProductListParams,
  ProductListResult,
  UpsellOffer,
  OrderRequest,
  OrderResult,
} from "@/lib/shopflow/types";
import type { RawCategory, RawProduct, RawPromotion } from "@/lib/shopflow/mock";
import { matchesQuery } from "@/lib/search/match";
import { audienceOf } from "@/lib/quiz/audience-fit";
import { livePrice, saleOver } from "@/lib/shop/sale";
import { DEFAULT_LOW_STOCK_AT } from "./stock-rules";
import { dealPrice, type RawDeal } from "./deals";

/*
  The catalogue's read logic, independent of where the rows come from: the
  built-in arrays (shopflow/mock.ts) or the database the admin panel writes
  (catalog/db.ts). Both hand over the same raw shape, so a product reads,
  filters, sorts and prices identically whichever source is live.
*/
export interface CatalogData {
  categories: RawCategory[];
  products: RawProduct[];
  promotions: RawPromotion[];
  /** Brand names for products that carry a `brandSlug`. */
  brands?: { slug: string; name: string }[];
  /** Scheduled deals of the day (catalog/deals.ts); only the database has them. */
  deals?: RawDeal[];
}

export type OrderSink = (payload: OrderRequest) => Promise<OrderResult>;

const listed = (p: RawProduct) => (p.kind ?? "core") !== "unlisted";

/*
  A localized value read without trusting the row's shape.

  Every `content` column in the database is JSON that an admin form writes
  complete, but a partial import, an older row or a hand-fixed product can
  miss a key. Reading `p.name[locale]` on such a row threw inside the
  mapping, the resilient read returned an empty list, and the whole shop
  went blank because of one product — the one state the catalogue is not
  allowed to be in. Missing text degrades to the other language, then to an
  empty string; a missing list to an empty list.
*/
function localized<T>(value: { uz?: T; ru?: T } | null | undefined, locale: Locale, empty: T): T {
  if (!value) return empty;
  const other: Locale = locale === "ru" ? "uz" : "ru";
  return value[locale] ?? value[other] ?? empty;
}

/** What a raw row needs before it can be drawn at all. */
function drawable(p: RawProduct): boolean {
  return Boolean(p && typeof p.slug === "string" && p.slug.length > 0);
}

function resolveCategory(c: RawCategory, data: CatalogData, locale: Locale): Category {
  return {
    id: c.id,
    slug: c.slug,
    name: localized(c.name, locale, c.slug),
    description: localized(c.description, locale, ""),
    image: c.image,
    // Counted the way the shelf lists (by slug, without withdrawn products). Counting by
    // categoryId kept "collagen" and "herbal" stocked while their pages showed nothing.
    productCount: data.products.filter((p) => p.categorySlug === c.slug && listed(p)).length,
  };
}

/*
  The reviews and ratings in the built-in data are sample copy, so they are
  withheld unless someone explicitly turns them on. Stripping them here rather
  than at each display site means the product page, the reviews page, the
  star ratings, the sitemap's rating boost and the Product structured data all
  go quiet together.
*/
function resolveProduct(p: RawProduct, data: CatalogData, locale: Locale): Product {
  /*
    A product with no photography of its own gets NO image rather than a
    recycled photo of a different product — the card falls back to its plain
    placeholder and the gallery stays away.
  */
  const defaults = BRAND.productImageOverrides[p.slug] ?? [];
  const localizedPhotos = localizedGallery(p.slug, locale, p.images, defaults);
  const photos = localizedPhotos ?? (p.images?.length ? p.images : defaults);
  /*
    undefined = the source does not say (built-in rows → slug tables decide);
    null = the database says "none" (an admin cleared it) and must stay none.
  */
  /*
    A sale with an end date ends by itself: past it, the product sells at its
    old price again and no countdown is shown. A scheduled deal of the day
    applies only inside its window, computed here with the clock of this
    read. The order action prices from this same function, so neither an
    expired sale nor a deal outside its window can be bought at that price.
  */
  const { price, oldPrice, saleEndsAt } = dealPrice(p, data.deals);
  const brand =
    p.brandSlug === undefined ? undefined : p.brandSlug ? (data.brands?.find((b) => b.slug === p.brandSlug) ?? null) : null;
  return {
    id: p.id,
    slug: p.slug,
    name: localized(p.name, locale, p.slug),
    tagline: localized(p.tagline, locale, ""),
    ...(productKeyword(p.slug, locale) ? { keyword: productKeyword(p.slug, locale) } : {}),
    description: localized(p.description, locale, ""),
    categoryId: p.categoryId,
    categorySlug: p.categorySlug,
    price,
    oldPrice,
    saleEndsAt,
    ...(p.updatedAt ? { updatedAt: p.updatedAt } : {}),
    currency: "UZS",
    // Approved customer reviews win; sample copy only behind its flag.
    rating: p.customerReviews?.count ? p.customerReviews.rating : SHOW_SAMPLE_SOCIAL_PROOF ? p.rating : 0,
    reviewCount: p.customerReviews?.count ? p.customerReviews.count : SHOW_SAMPLE_SOCIAL_PROOF ? p.reviewCount : 0,
    inStock: p.inStock,
    cashOnly: p.cashOnly,
    images: photos.map((url) => ({ url, alt: [localized(p.name, locale, p.slug), productKeyword(p.slug, locale)].filter(Boolean).join(" — ") })),
    highlights: localized(p.highlights, locale, []),
    benefits: localized(p.benefits, locale, []),
    ingredients: localized(p.ingredients, locale, []),
    howToUse: localized(p.howToUse, locale, ""),
    faq: localized(p.faq, locale, []),
    reviews: p.customerReviews?.count ? p.customerReviews.items : SHOW_SAMPLE_SOCIAL_PROOF ? localized(p.reviews, locale, []) : [],
    badges: localized(p.badges, locale, []),
    servings: localized(p.servings, locale, ""),
    origin: localized(p.origin, locale, ""),
    /*
      Empty on purpose: the shop holds no certificates of its own, and
      manufacturer certificates are per batch, sent on request.
    */
    certifications: [],
    bespoke: p.bespoke,
    assortment: p.kind ?? "core",
    cutout: localizedPhotos ? null : p.cutout,
    unit: p.unit,
    brand,
    ...(packageFacts(p, locale) ?? {}),
    ...(p.stockQty != null ? { stock: { qty: p.stockQty, lowAt: p.lowStockAt ?? DEFAULT_LOW_STOCK_AT } } : {}),
  };
}

/** The package facts a product page prints — each only when the admin filled it for this language. */
function packageFacts(p: RawProduct, locale: Locale): Pick<Product, "facts"> | null {
  const pick = (k: "contraindications" | "shelfLife" | "storage") => p.facts?.[k]?.[locale]?.trim() || undefined;
  const facts = {
    contraindications: pick("contraindications"),
    shelfLife: pick("shelfLife"),
    storage: pick("storage"),
    registrationNumber: p.registrationNumber?.trim() || undefined,
  };
  return Object.values(facts).some(Boolean) ? { facts } : null;
}

function sortProducts(items: Product[], sort?: ProductListParams["sort"]): Product[] {
  const copy = [...items];
  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price_desc":
      return copy.sort((a, b) => b.price - a.price);
    case "new":
      return copy.reverse();
    case "deals":
      // Deepest cut first; discounted or not, everything stays listed.
      return copy.sort((a, b) => discountPercent(b) - discountPercent(a));
    case "popular":
    default:
      // What can be bought leads; with review counts withheld the rest is a
      // no-op on a stable sort, which leaves the curated order.
      return copy.sort((a, b) => Number(b.inStock) - Number(a.inStock) || b.reviewCount - a.reviewCount);
  }
}

function sampleOrderId() {
  return `MOCK-${Date.now().toString(36).toUpperCase()}`;
}

export class CatalogEngine implements ShopflowClient {
  constructor(
    private readonly load: () => Promise<CatalogData>,
    private readonly sink?: OrderSink,
  ) {}

  async getCategories(locale: Locale): Promise<Category[]> {
    const data = await this.load();
    // The 18+ shelf is reached through its own page, never the shared category list.
    return data.categories.filter((c) => c.slug !== ADULT_CATEGORY).map((c) => resolveCategory(c, data, locale));
  }

  async getAllProducts(params: Omit<ProductListParams, "page" | "pageSize">): Promise<ProductListResult> {
    const result = await this.getProducts({ ...params, page: 1, pageSize: Number.MAX_SAFE_INTEGER });
    return { ...result, pageSize: result.items.length };
  }

  async getProducts(params: ProductListParams): Promise<ProductListResult> {
    const {
      locale, category, search, origin, minPrice, maxPrice, sort,
      assortment = "listed", page = 1, pageSize = 12,
    } = params;
    const adult = category === ADULT_CATEGORY ? "only" : (params.adult ?? "exclude");
    const data = await this.load();
    let items = data.products
      // Products withdrawn from sale disappear from every listing unless a
      // caller explicitly asks for the whole archive.
      .filter((p) => assortment === "all" || listed(p))
      // One row this code cannot draw is left out and named in the log; the
      // rest of the catalogue still renders.
      .flatMap((p) => {
        if (!drawable(p)) return [];
        try {
          return [resolveProduct(p, data, locale)];
        } catch (err) {
          console.error(`[catalog] product ${p.slug} skipped:`, (err as Error).message);
          return [];
        }
      });

    if (assortment === "core") items = items.filter((p) => p.assortment === "core");
    if (adult === "exclude") items = items.filter((p) => !isAdult(p));
    if (adult === "only") items = items.filter(isAdult);

    if (category) items = items.filter((p) => p.categorySlug === category);
    if (origin) items = items.filter((p) => p.origin === origin);
    if (minPrice != null) items = items.filter((p) => p.price >= minPrice);
    if (maxPrice != null) items = items.filter((p) => p.price <= maxPrice);
    if (search) {
      const bySlug = new Map(data.products.map((p) => [p.slug, p]));
      const aliasesFor = (slug: string) => {
        const raw = bySlug.get(slug);
        return raw?.searchAliases ? Object.values(raw.searchAliases).flat() : [];
      };
      // Name, tagline, brand, ingredients and aliases (both languages); words in any order, one typo forgiven.
      items = items.filter((p) =>
        matchesQuery([p.name, p.keyword ?? "", p.tagline, p.brand?.name ?? "", ...p.ingredients.map((i) => i.name), ...aliasesFor(p.slug)], search),
      );
    }
    items = sortProducts(items, sort);

    const total = items.length;
    const start = (page - 1) * pageSize;
    return { items: items.slice(start, start + pageSize), total, page, pageSize };
  }

  async getProduct(slug: string, locale: Locale): Promise<Product | null> {
    const data = await this.load();
    const raw = data.products.find((p) => p.slug === slug);
    if (!raw || !drawable(raw)) return null;
    try {
      return resolveProduct(raw, data, locale);
    } catch (err) {
      console.error(`[catalog] product ${slug} not drawable:`, (err as Error).message);
      return null;
    }
  }

  /*
    The product page's add-on rail. There is no co-purchase data yet, so the
    reason claims nothing about other buyers; the pick is by relation: same
    audience (never a children's complex beside a men's formula), another
    category first — something that complements rather than duplicates —
    then the same category, each in catalogue order. Deterministic, because
    the order action re-reads this list to accept the rail's discount.
  */
  async getUpsells(productId: string, locale: Locale): Promise<UpsellOffer[]> {
    const data = await this.load();
    const current = data.products.find((p) => p.id === productId);
    if (!current || isSorbent(current)) return [];
    const audience = audienceOf(current);
    const pool = data.products.filter(
      (p) => p.id !== productId && !takenOnItsOwn(p) && p.inStock && (p.kind ?? "core") === "core" && audienceOf(p) === audience,
    );
    // Rotated to start after the current product, so every page does not offer the same three.
    const at = data.products.indexOf(current);
    const split = pool.filter((p) => data.products.indexOf(p) < at).length;
    const ring = [...pool.slice(split), ...pool.slice(0, split)];
    const others = [
      ...ring.filter((p) => p.categorySlug !== current.categorySlug),
      ...ring.filter((p) => p.categorySlug === current.categorySlug),
    ]
      .slice(0, 3)
      .map((p) => resolveProduct(p, data, locale));
    const reasons: Record<Locale, string> = {
      uz: "Shu mahsulotga qoʻshimcha",
      ru: "Дополнение к этому товару",
    };
    return others.map((product) => ({ product, discountPercent: 15, reason: reasons[locale] }));
  }

  async getPromotions(locale: Locale): Promise<Promotion[]> {
    const data = await this.load();
    return data.promotions.map((p) => ({
      id: p.id,
      type: p.type,
      threshold: p.threshold,
      percent: p.percent,
      productSlugs: p.productSlugs,
      title: p.title[locale],
      description: p.description[locale],
    }));
  }

  async createOrder(payload: OrderRequest): Promise<OrderResult> {
    if (this.sink) return this.sink(payload);
    const orderId = sampleOrderId();
    if (process.env.NODE_ENV !== "production") {
      console.info("[catalog] order received (no database)", orderId);
    }
    return { ok: true, orderId, message: "Order received (no database)." };
  }
}
