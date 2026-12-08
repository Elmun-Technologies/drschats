import type { Product } from "@/lib/shopflow/types";

/**
 * What a catalogue card reads. A card is a client component, so whatever it is
 * handed is serialised into the page: the whole Product (composition, FAQ,
 * description, reviews) made the home page ~470 KB of HTML for ~30 cards.
 */
export type CardProduct = Pick<
  Product,
  "id" | "slug" | "name" | "price" | "oldPrice" | "saleEndsAt" | "inStock" | "images" | "badges" | "categorySlug" | "cutout" | "unit" | "brand" | "stock"
>;

export function cardProduct(p: CardProduct): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    oldPrice: p.oldPrice,
    saleEndsAt: p.saleEndsAt,
    inStock: p.inStock,
    images: p.images.slice(0, 1),
    badges: p.badges,
    categorySlug: p.categorySlug,
    cutout: p.cutout,
    unit: p.unit,
    brand: p.brand,
    stock: p.stock,
  };
}

/** A card plus what the client-side recommender scores by (lib/personalization/engine). */
export type RailProduct = CardProduct & Pick<Product, "rating" | "assortment" | "origin">;

export function railProduct(p: RailProduct): RailProduct {
  return { ...cardProduct(p), rating: p.rating, assortment: p.assortment, origin: p.origin };
}
