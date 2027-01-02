import type { Locale } from "@/lib/i18n/routing";

/** Money is stored as an integer amount of Uzbek so'm (UZS). */
export type Money = number;
export type Currency = "UZS";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  image?: string;
  productCount?: number;
}

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductBenefit {
  icon?: string;
  title: string;
  description: string;
}

export interface IngredientRow {
  name: string;
  amount: string;
  dailyValue?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Review {
  author: string;
  rating: number;
  date: string;
  text: string;
  /** A customer review whose phone has a delivered order of this product (lib/reviews). */
  verified?: boolean;
}

/**
 * How a product sits in the assortment.
 *
 * `core`   — the three brand lines the shop is built on (Swiss Energy, Dr.
 *            Frei, Delical). These are what promotional rails may show.
 * `addon`  — a real product that exists to grow the basket (balms, measuring
 *            devices). Buyable and listed, never the subject of a campaign.
 * `unlisted` — no longer sold: kept in the data so old links and orders still
 *            resolve, hidden from the catalogue, rails and sitemap.
 */
export type Assortment = "core" | "addon" | "unlisted";

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  /** What people search the product by — composition or form (content/product-keywords.ts). */
  keyword?: string;
  description: string;
  categoryId?: string | null;
  categorySlug?: string | null;
  price: Money;
  oldPrice?: Money;
  /** ISO time a running sale ends (the countdown); absent when the sale has no end date. */
  saleEndsAt?: string;
  /** ISO time the row last changed (database catalogue only) — the sitemap's lastmod. */
  updatedAt?: string;
  currency: Currency;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  /** From the database catalogue only. Never expose receipt codes to the browser. */
  cashOnly?: boolean;
  images: ProductImage[];
  highlights: string[];
  benefits: ProductBenefit[];
  ingredients: IngredientRow[];
  howToUse: string;
  faq: FaqItem[];
  reviews: Review[];
  badges: string[];
  servings?: string | number;
  origin?: string;
  /** Quality marks shown in the sourcing-transparency block (cGMP, ISO, Halal…). */
  certifications?: string[];
  /** Whether a hand-crafted bespoke page component exists for this product. */
  bespoke: boolean;
  /** Position in the assortment — see {@link Assortment}. Absent = core. */
  assortment?: Assortment;
  /**
   * Catalogue facts that used to live only in slug-keyed tables
   * (content/product-cutouts, -units, -brands). A product added in the admin
   * panel carries them itself; read through lib/catalog/product-facts, which
   * falls back to the tables for the built-in catalogue.
   */
  cutout?: string | null;
  unit?: { count: number; unit: "tablet" | "capsule" } | null;
  brand?: { slug: string; name: string } | null;
  /**
   * A tracked stock count (admin «Ombordagi soni») and its "kam qoldi"
   * threshold. Absent when the count is not tracked — then nothing about
   * quantity is ever shown. Read through lib/catalog/stock-rules.
   */
  stock?: { qty: number; lowAt: number };
  /** Package facts (admin form, 0018): absent when none is filled; each field only when filled. */
  facts?: { contraindications?: string; shelfLife?: string; storage?: string; registrationNumber?: string };
}

export type PromotionType =
  | "free_shipping_over"
  | "buy_x_get_y"
  | "percent_off";

export interface Promotion {
  id: string;
  type: PromotionType;
  title: string;
  description: string;
  /** Cart subtotal threshold (free_shipping_over). */
  threshold?: Money;
  /** Percentage value (percent_off). */
  percent?: number;
  /** Products the promotion is limited to; absent = every product. */
  productSlugs?: string[];
}

export interface UpsellOffer {
  product: Product;
  discountPercent: number;
  reason: string;
}

export interface ProductListParams {
  locale: Locale;
  category?: string;
  /**
   * Which part of the assortment to return. Defaults to everything that is
   * still on sale (core + addons); `"core"` is what the home-page rails ask
   * for, so an accessory never becomes the face of a campaign.
   */
  assortment?: "listed" | "core" | "all";
  /**
   * The 18+ category (`lib/catalog/adult.ts`). Left out unless asked for:
   * `"include"` for what the visitor already chose (cart, wishlist, orders),
   * `"only"` for its own page. Asking for that category by name means `"only"`.
   */
  adult?: "exclude" | "include" | "only";
  search?: string;
  origin?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "popular" | "price_asc" | "price_desc" | "new" | "deals";
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  incomplete?: boolean;
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export interface OrderRequestItem {
  productId: string;
  slug: string;
  name: string;
  quantity: number;
  unitPrice: Money;
  /** Present when the line is a repeating delivery, with its rhythm in days. */
  subscription?: { intervalDays: number };
  /** The offer discount the line was added with (upsell ladder, rail, program). Checked on the server. */
  upsellDiscountPercent?: number;
}

export interface OrderAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  /** Ad click id as `gclid:…`, `fbclid:…`, `yclid:…`. */
  clickId?: string;
  landing?: string;
  referrer?: string;
  /** The first-touch source, when it differs from the latest one. */
  firstSource?: string;
}

export interface OrderRequest {
  customer: {
    name: string;
    phone: string;
    /** Optional: used for the order confirmation, never required to order. */
    email?: string;
    /** True when the customer ticked the newsletter box on the order form. */
    marketingOptIn?: boolean;
    /** True when the customer ticked the SMS box: prior consent to advertising SMS (lib/messaging/consent.ts). */
    smsOptIn?: boolean;
  };
  delivery: {
    /** A region key (lib/checkout/regions.ts) on site orders since 2026-11; older orders hold the name. */
    region: string;
    /** One readable line; on site orders composed on the server from the parts below. */
    address: string;
    note?: string;
    method: string;
    /** Courier address parts (lib/checkout/address.ts); absent on older orders and pickup. */
    district?: string;
    street?: string;
    house?: string;
    apartment?: string;
    landmark?: string;
    /** The customer's pin (lib/checkout/location.ts) — shown as a map link to the operator, the admin and BTS. */
    location?: { lat: number; lng: number; accuracy?: number };
    /** Set on the server when the order holds an 18+ product: black opaque package, nothing written on it. */
    discreet?: boolean;
  };
  /**
   * The customer's requested payment method, not proof that payment was made
   * or verified. `online` names a provider; `cod` is cash on delivery.
   */
  payment?: {
    method: "online" | "cod";
    provider?: "payme" | "click" | "octo" | "uzum";
  };
  items: OrderRequestItem[];
  appliedUpsells: string[];
  appliedPromotions: string[];
  totals: {
    subtotal: Money;
    discount: Money;
    shipping: Money;
    total: Money;
    /**
     * Order-level discounts on top of the line offers and promotions, already
     * included in `discount` and `total`. Set by the server only
     * (lib/promo/server.ts): at most one — a promo code or the first-order
     * discount, whichever is larger.
     */
    adjustments?: OrderAdjustment[];
  };
  /** The promo code the customer entered; validated and redeemed on the server. */
  promoCode?: string;
  /** A doctor's code typed at checkout (lib/doctors); read once, never stored on the order row as typed. */
  doctorCode?: string;
  /** Proof (from the SMS code) that this phone may spend its points; verified and re-priced on the server. */
  pointsToken?: string;
  /** Proof (from the SMS code) that the customer owns this phone — needed for the first-order and referral discounts. */
  phoneToken?: string;
  locale: Locale;
  /**
   * Which channel placed the order. The checkout decides this itself from
   * verified Telegram data — a browser cannot make an order look like a bot's.
   */
  source?: "site" | "telegram_bot" | "telegram_mini";
  attribution?: OrderAttribution;
  /**
   * Telegram Mini App `initData`, verified on the server (lib/bot/webapp.ts)
   * and never stored: only the chat id it proves is kept on the order.
   */
  telegram?: string;
  /**
   * One per checkout form session: a double tap or a retried request with the
   * same key returns the first order instead of placing a second (0018).
   */
  idempotencyKey?: string;
}

export type OrderAdjustment =
  | { kind: "promo"; code: string; amount: Money }
  | { kind: "first_order"; percent: number; amount: Money }
  /** A friend's referral code on a first order (lib/referral). */
  | { kind: "referral"; code: string; percent: number; amount: Money }
  /**
   * Cashback points spent on the order (lib/loyalty). A payment, not a
   * discount: it lowers `total` but not `discount`, and always comes last.
   */
  | { kind: "points"; amount: Money };

export interface OrderResult {
  ok: boolean;
  orderId?: string;
  message?: string;
  /** A tracked count could not cover a line: `slug` names it, `available` is what is left. */
  shortage?: { slug?: string; available: number };
}

/** The contract every Shopflow client (mock or real HTTP) implements. */
export type CatalogueQuery = Omit<ProductListParams, "page" | "pageSize">;

export interface ShopflowClient {
  /** In-memory engines can resolve and sort the entire selection in one pass. */
  getAllProducts?(params: CatalogueQuery): Promise<ProductListResult>;
  getCategories(locale: Locale): Promise<Category[]>;
  getProducts(params: ProductListParams): Promise<ProductListResult>;
  getProduct(slug: string, locale: Locale): Promise<Product | null>;
  getUpsells(productId: string, locale: Locale): Promise<UpsellOffer[]>;
  getPromotions(locale: Locale): Promise<Promotion[]>;
  createOrder(payload: OrderRequest): Promise<OrderResult>;
}
