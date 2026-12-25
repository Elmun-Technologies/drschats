import type { Product } from "@/lib/shopflow/types";
import type { CartLine } from "@/lib/cart/pricing";
import { DEFAULT_LADDER, type LadderRules } from "@/lib/commerce/settings";
import { audienceOf } from "@/lib/quiz/audience-fit";
import { productKind } from "@/lib/catalog/kind";

type Offer = Pick<Product, "id" | "categorySlug" | "slug" | "inStock" | "price" | "rating" | "cashOnly">;

export interface UpsellStep<T extends Offer = Product> {
  product: T;
  /** Actual discount percent shown to user (10, 15, 20…) */
  discountPercent: number;
  /** Price user pays */
  discountedPrice: number;
  /** Amount saved on this single step */
  savedAmount: number;
  /** Accumulated savings including all prior accepted steps */
  cumulativeSavings: number;
  /** 'free_gift' means price ≤ cumulative savings → frame as FREE */
  stepType: "standard" | "free_gift";
}

/**
 * Build a 3-step upsell ladder calibrated to the current cart.
 *
 * Step 1 — p₁ off (default 10%), price ∈ [30%–90% of cart subtotal]
 * Step 2 — p₂ off (15%), different category from step 1
 * Step 3 — FREE if allowed and price ≤ saved₁+saved₂, otherwise p₃ (20%) off the cheapest product
 *
 * The percents and the switches are the admin's commerce rules; the checkout
 * action accepts exactly the percents built here (`ladderPercentsAccepted`).
 * Returns [] if the ladder is switched off or fewer than 2 eligible products are available.
 */
export function buildUpsellLadder<T extends Offer>(
  cartLines: CartLine[],
  allProducts: T[],
  rules: LadderRules = DEFAULT_LADDER,
): UpsellStep<T>[] {
  if (!rules.enabled || cartLines.length === 0) return [];
  const [p1, p2, p3] = rules.percents;

  const cartSubtotal = cartLines.reduce((s, l) => s + l.price * l.quantity, 0);
  const cartIds = new Set(cartLines.map((l) => l.productId));
  const inCart = allProducts.filter((p) => cartIds.has(p.id));
  const eligible = allProducts.filter((p) => !cartIds.has(p.id) && p.inStock && relevantTo(p, inCart));

  if (eligible.length < 2) return [];

  const steps: UpsellStep<T>[] = [];
  let cumulativeSavings = 0;
  const usedIds = new Set<string>();

  // ── Step 1: p₁ off, price in [cartTotal×0.3, cartTotal×0.9] ──
  const step1Range = eligible.filter(
    (p) =>
      p.price >= cartSubtotal * 0.3 &&
      p.price <= cartSubtotal * 0.9,
  );
  // Fall back to anything if range is empty
  const step1Pool = step1Range.length > 0 ? step1Range : eligible;
  // Pick highest-rated to maximise conversion
  const step1Product = step1Pool.sort((a, b) => b.rating - a.rating)[0];

  if (!step1Product) return [];

  const step1Discount = p1;
  const step1Price = Math.round(step1Product.price * (1 - step1Discount / 100));
  const step1Saved = step1Product.price - step1Price;
  cumulativeSavings += step1Saved;
  usedIds.add(step1Product.id);

  steps.push({
    product: step1Product,
    discountPercent: step1Discount,
    discountedPrice: step1Price,
    savedAmount: step1Saved,
    cumulativeSavings,
    stepType: "standard",
  });

  // ── Step 2: p₂ off, different category ──
  const step2Pool = eligible
    .filter(
      (p) => !usedIds.has(p.id) && p.categorySlug !== step1Product.categorySlug,
    )
    .sort((a, b) => b.rating - a.rating);

  const step2Product =
    step2Pool[0] ??
    eligible.filter((p) => !usedIds.has(p.id)).sort((a, b) => b.rating - a.rating)[0];

  if (!step2Product) return steps;

  const step2Discount = p2;
  const step2Price = Math.round(step2Product.price * (1 - step2Discount / 100));
  const step2Saved = step2Product.price - step2Price;
  cumulativeSavings += step2Saved;
  usedIds.add(step2Product.id);

  steps.push({
    product: step2Product,
    discountPercent: step2Discount,
    discountedPrice: step2Price,
    savedAmount: step2Saved,
    cumulativeSavings,
    stepType: "standard",
  });

  // ── Step 3: FREE gift if price ≤ cumulativeSavings, else p₃ off cheapest ──
  const remaining = eligible.filter((p) => !usedIds.has(p.id));
  if (remaining.length === 0) return steps;

  const freeCandidate = rules.freeGift
    ? remaining.filter((p) => p.price <= cumulativeSavings).sort((a, b) => b.price - a.price)[0] // the dearest that is still "free"
    : undefined;

  if (freeCandidate) {
    steps.push({
      product: freeCandidate,
      discountPercent: 100,
      discountedPrice: 0,
      savedAmount: freeCandidate.price,
      cumulativeSavings: cumulativeSavings + freeCandidate.price,
      stepType: "free_gift",
    });
  } else {
    // No product is truly free (or gifts are off) — pick cheapest at p₃ off, frame as "nearly free"
    const cheapest = remaining.sort((a, b) => a.price - b.price)[0];
    const step3Discount = p3;
    const step3Price = Math.round(cheapest.price * (1 - step3Discount / 100));
    const step3Saved = cheapest.price - step3Price;
    steps.push({
      product: cheapest,
      discountPercent: step3Discount,
      discountedPrice: step3Price,
      savedAmount: step3Saved,
      cumulativeSavings: cumulativeSavings + step3Saved,
      stepType: "standard",
    });
  }

  return steps;
}

/*
  What an offer may be, given what is already in the cart.

  The ladder used to pick by price and rating alone, and with ratings withheld
  that meant whatever fit the price window: a customer who added Calcivit was
  stopped by a pack of coffee. An offer now keeps to the cart:
  - supplements may be offered to anyone; coffee, devices and clinical
    nutrition only when the cart already holds that kind of product;
  - a product made for one audience (children, expectant mothers, men) only
    when the cart already holds something for that audience.
  No relevant offer means no ladder, never an irrelevant one.
*/
export function relevantTo(offer: Offer, inCart: Offer[]): boolean {
  // A suggestion must not disable card payment on an otherwise eligible order.
  if (offer.cashOnly && !inCart.some((p) => p.cashOnly)) return false;
  const kind = productKind(offer);
  // Infant formula and sorbents are never pushed (lib/catalog/formula.ts, sorbent.ts).
  if (kind === "formula" || kind === "sorbent") return false;
  if (kind !== "supplement" && !inCart.some((p) => productKind(p) === kind)) return false;
  const audience = audienceOf(offer);
  return audience === null || inCart.some((p) => audienceOf(p) === audience);
}
