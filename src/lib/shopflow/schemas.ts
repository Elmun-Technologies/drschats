import { DOCTOR_CODE_RE } from "@/lib/doctors/code";
import { z } from "zod";
import { MAX_LINE_QTY } from "@/lib/cart/pricing";
import { isIntervalDays } from "@/lib/subscription/plans";
import { normalizeUzPhone } from "@/lib/phone";

/*
  Runtime validation. The mock client returns data that satisfies these, and
  the HTTP client validates real Shopflow responses against them — so a schema
  mismatch is caught immediately at the boundary instead of crashing the UI.
*/

export const categorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string().optional(),
  image: z.string().optional(),
  productCount: z.number().optional(),
});

export const productImageSchema = z.object({
  url: z.string(),
  alt: z.string(),
});

export const productBenefitSchema = z.object({
  icon: z.string().optional(),
  title: z.string(),
  description: z.string(),
});

export const ingredientRowSchema = z.object({
  name: z.string(),
  amount: z.string(),
  dailyValue: z.string().optional(),
});

export const faqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const reviewSchema = z.object({
  author: z.string(),
  rating: z.number(),
  date: z.string(),
  text: z.string(),
});

export const productSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  keyword: z.string().optional(),
  description: z.string(),
  categoryId: z.string().nullable().optional(),
  categorySlug: z.string().nullable().optional(),
  price: z.number(),
  oldPrice: z.number().optional(),
  currency: z.literal("UZS"),
  rating: z.number(),
  reviewCount: z.number(),
  inStock: z.boolean(),
  images: z.array(productImageSchema),
  highlights: z.array(z.string()),
  benefits: z.array(productBenefitSchema),
  ingredients: z.array(ingredientRowSchema),
  howToUse: z.string(),
  faq: z.array(faqItemSchema),
  reviews: z.array(reviewSchema),
  badges: z.array(z.string()),
  servings: z.union([z.string(), z.number()]).transform(String).optional(),
  origin: z.string().optional(),
  certifications: z.array(z.string()).default([]),
  bespoke: z.boolean(),
  // Optional: a real backend that does not model the assortment yet still
  // parses, and everything is treated as core.
  assortment: z.enum(["core", "addon", "unlisted"]).optional(),
});

export const promotionSchema = z.object({
  id: z.string(),
  type: z.enum(["free_shipping_over", "buy_x_get_y", "percent_off"]),
  title: z.string(),
  description: z.string(),
  threshold: z.number().optional(),
  percent: z.number().optional(),
});

export const upsellOfferSchema = z.object({
  product: productSchema,
  discountPercent: z.number(),
  reason: z.string(),
});

export const productListResultSchema = z.object({
  items: z.array(productSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

export const orderRequestSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    // Normalised to +998XXXXXXXXX: the operator calls this number back.
    phone: z
      .string()
      .max(20)
      .refine((v) => normalizeUzPhone(v) !== null)
      .transform((v) => normalizeUzPhone(v) as string),
    email: z.string().email().max(160).optional(),
    marketingOptIn: z.boolean().optional(),
    smsOptIn: z.boolean().optional(),
  }),
  delivery: z.object({
    region: z.string().min(1).max(60),
    address: z.string().min(3).max(300),
    note: z.string().max(1000).optional(),
    method: z.enum(["courier", "pickup"]),
    district: z.string().trim().max(80).optional(),
    street: z.string().trim().max(160).optional(),
    house: z.string().trim().max(40).optional(),
    apartment: z.string().trim().max(40).optional(),
    landmark: z.string().trim().max(200).optional(),
    /** The customer's pin from the browser (lib/checkout/location.ts); dropped on the server when outside Uzbekistan. */
    location: z
      .object({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
        accuracy: z.number().min(0).max(1_000_000).optional(),
      })
      .optional(),
  }),
  payment: z
    .object({
      method: z.enum(["online", "cod"]),
      provider: z.enum(["payme", "click", "octo", "uzum"]).optional(),
    })
    .optional(),
  items: z
    .array(
      z.object({
        productId: z.string().max(120),
        slug: z.string().max(160),
        name: z.string().max(200),
        quantity: z.number().int().positive().max(MAX_LINE_QTY),
        unitPrice: z.number().nonnegative(),
        subscription: z
          .object({ intervalDays: z.number().int().refine(isIntervalDays) })
          .optional(),
        upsellDiscountPercent: z.number().int().min(1).max(100).optional(),
      }),
    )
    .min(1)
    .max(50),
  appliedUpsells: z.array(z.string().max(120)).max(50),
  appliedPromotions: z.array(z.string().max(120)).max(20),
  totals: z.object({
    subtotal: z.number(),
    discount: z.number(),
    shipping: z.number(),
    total: z.number(),
  }),
  promoCode: z.string().trim().max(40).optional(),
  pointsToken: z.string().max(400).optional(),
  phoneToken: z.string().max(400).optional(),
  locale: z.enum(["ru", "uz"]),
  // Only the checkout action and the bot API set this; a request that sends
  // it is overwritten server-side.
  source: z.enum(["site", "telegram_bot", "telegram_mini"]).optional(),
  attribution: z
    .object({
      utmSource: z.string().max(200).optional(),
      utmMedium: z.string().max(200).optional(),
      utmCampaign: z.string().max(200).optional(),
      utmContent: z.string().max(200).optional(),
      utmTerm: z.string().max(200).optional(),
      clickId: z.string().max(200).optional(),
      landing: z.string().max(200).optional(),
      referrer: z.string().max(200).optional(),
      firstSource: z.string().max(200).optional(),
      doctor: z.string().regex(DOCTOR_CODE_RE).optional().catch(undefined),
    })
    .optional(),
  telegram: z.string().max(4096).optional(),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9-]{16,64}$/).optional(),
});

export const orderResultSchema = z.object({
  ok: z.boolean(),
  orderId: z.string().optional(),
  message: z.string().optional(),
});
