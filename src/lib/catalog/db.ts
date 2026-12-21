import "server-only";

import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { asc, count, gt, sql } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db/client";
import { brands, categories, deals, orders, products, promotions } from "@/lib/db/schema";
import { builtInCatalog, type RawProduct, type RawPromotion } from "@/lib/shopflow/mock";
import type { OrderRequest, OrderResult } from "@/lib/shopflow/types";
import type { CatalogData } from "./engine";
import { createCircuit } from "./circuit";
import { categoryCutout } from "@/lib/content/product-cutouts";
import { StockShortage, readLowStockDefault, takeStock } from "./stock";
import type { RawDeal } from "./deals";
import { hasReceiptCodes } from "@/lib/payments/fiscal";
import { approvedReviewSummaries } from "@/lib/reviews/server";

export const CATALOG_TAG = "catalog";

const EMPTY_REVIEWS = { uz: [], ru: [] };

/*
  Admin-managed promotions. With no rows yet the built-in ones apply; once the
  team has any row, the table is the whole truth — an empty active set means
  "no promotions right now", not "fall back to code".
*/
async function readPromotions(): Promise<RawPromotion[]> {
  let rows: (typeof promotions.$inferSelect)[];
  try {
    rows = await getDb().select().from(promotions).orderBy(asc(promotions.sort), asc(promotions.createdAt));
  } catch (err) {
    console.error("[catalog] promotions read failed — using the built-in ones:", (err as Error).message);
    return builtInCatalog.promotions;
  }
  if (rows.length === 0) return builtInCatalog.promotions;
  const now = Date.now();
  return rows
    .filter((r) => r.active && (!r.startsAt || r.startsAt.getTime() <= now) && (!r.endsAt || r.endsAt.getTime() > now))
    .map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      description: r.description,
      ...(r.percent != null ? { percent: r.percent } : {}),
      ...(r.threshold != null ? { threshold: r.threshold } : {}),
      ...(r.productSlugs && r.productSlugs.length > 0 ? { productSlugs: r.productSlugs } : {}),
    }));
}

/*
  Deals that have not ended yet, current and upcoming. Which one applies is
  decided per read with the clock of that read (catalog/deals.ts), so a deal
  cached here before its start still begins on time.
*/
async function readDeals(): Promise<RawDeal[]> {
  try {
    const rows = await getDb().select().from(deals).where(gt(deals.endsAt, sql`now()`)).orderBy(asc(deals.startsAt));
    return rows.map((d) => ({
      id: d.id,
      productSlug: d.productSlug,
      percent: d.percent,
      price: d.price,
      startsAt: d.startsAt.toISOString(),
      endsAt: d.endsAt.toISOString(),
    }));
  } catch (err) {
    console.error("[catalog] deals read failed — no deal of the day:", (err as Error).message);
    return [];
  }
}

async function readCatalog(): Promise<CatalogData> {
  const db = getDb();
  const [cats, brandRows, rows, promos, lowStockDefault, dealRows, reviewSummaries] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sort), asc(categories.slug)),
    db.select().from(brands).orderBy(asc(brands.sort), asc(brands.name)),
    db.select().from(products).orderBy(asc(products.sort), asc(products.createdAt)),
    readPromotions(),
    readLowStockDefault(db),
    readDeals(),
    approvedReviewSummaries().catch((err: Error) => {
      console.error("[catalog] reviews read failed — products show none:", err.message);
      return new Map();
    }),
  ]);
  const categoryId = new Map(cats.map((c) => [c.slug, c.id]));
  return {
    categories: cats.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      image: categoryImage(c.slug, c.image),
    })),
    brands: brandRows.map((b) => ({ slug: b.slug, name: b.name })),
    products: rows.map(
      (p): RawProduct => ({
        ...p.content,
        id: p.id,
        slug: p.slug,
        categoryId: (p.categorySlug && categoryId.get(p.categorySlug)) || "",
        categorySlug: p.categorySlug ?? "",
        price: p.price,
        oldPrice: p.oldPrice ?? undefined,
        saleEndsAt: p.saleEndsAt ? p.saleEndsAt.toISOString() : undefined,
        updatedAt: p.updatedAt.toISOString(),
        rating: 0,
        reviewCount: 0,
        inStock: p.inStock,
        cashOnly: !hasReceiptCodes(p.mxikCode, p.packageCode),
        imageSeeds: [],
        bespoke: false,
        kind: p.kind,
        reviews: EMPTY_REVIEWS,
        images: p.images,
        cutout: p.cutout,
        unit: p.unit,
        brandSlug: p.brandSlug,
        stockQty: p.stockQty,
        lowStockAt: p.lowStockAt ?? lowStockDefault,
        customerReviews: reviewSummaries.get(p.slug),
        facts: p.facts,
        registrationNumber: p.registrationNumber,
      }),
    ),
    promotions: promos,
    deals: dealRows,
  };
}

const cachedCatalog = unstable_cache(readCatalog, ["catalog-v4"], { tags: [CATALOG_TAG], revalidate: 60 });

/*
  Never an empty shop. If the database cannot be read, or holds no products
  yet (before the first import from the admin panel), the built-in catalogue
  is served and the failure is logged — the 2026-10 outage was exactly a
  catalogue source that answered "nothing" and a site that believed it.

  After a failed read the database is left alone for 30 seconds: during an
  outage every request would otherwise wait out the connection timeout again
  before falling back.
*/
const dbCircuit = createCircuit(30_000);

/*
  When this process last served the built-in catalogue instead of the
  database, and why — read by /api/health ("degraded") and by the operator
  alert (lib/ops/alerts.ts). In memory: it describes this machine.
*/
const fallback = { at: 0, reason: "" as "" | "error" | "empty", count: 0 };

function usedFallback(reason: "error" | "empty") {
  fallback.at = Date.now();
  fallback.reason = reason;
  fallback.count += 1;
}

export function catalogFallbackState(): { lastAt: number | null; reason: string | null; count: number; circuitOpen: boolean } {
  return { lastAt: fallback.at || null, reason: fallback.reason || null, count: fallback.count, circuitOpen: dbCircuit.isOpen() };
}

export async function loadDbCatalog(): Promise<CatalogData> {
  if (dbCircuit.isOpen()) {
    usedFallback("error");
    return builtInCatalog;
  }
  try {
    const data = await cachedCatalog();
    dbCircuit.succeed();
    if (data.products.length === 0) {
      usedFallback("empty");
      console.warn("[catalog] database has no products yet — serving the built-in catalogue");
      return builtInCatalog;
    }
    return data;
  } catch (err) {
    dbCircuit.fail();
    usedFallback("error");
    console.error("[catalog] database read failed — serving the built-in catalogue:", (err as Error).message);
    return builtInCatalog;
  }
}

/** Current and upcoming deals of the day, from the same cached read the prices come from. */
export async function loadDeals(): Promise<RawDeal[]> {
  return (await loadDbCatalog()).deals ?? [];
}

/** The row an order is stored as; shared with the promo-code transaction (lib/promo/server.ts). */
export function orderValues(payload: OrderRequest, promoCode: string | null = null): typeof orders.$inferInsert {
  return {
    total: payload.totals.total,
    customer: payload.customer,
    delivery: payload.delivery,
    payment: payload.payment,
    items: payload.items,
    totals: payload.totals,
    locale: payload.locale,
    attribution: payload.attribution,
    promoCode,
    source: payload.source ?? "site",
    // Sent to a gateway: waiting for its callback (lib/payments). Cash stays unpaid until delivery.
    paymentStatus: payload.payment?.method === "online" ? "pending" : "unpaid",
    idempotencyKey: payload.idempotencyKey ?? null,
  };
}

/**
 * Every order lands in the database first; Telegram is the alert, not the record.
 *
 * Tracked stock is taken in the same transaction as the insert: a line the
 * shelf cannot cover rolls the order back and is answered per line ("Faqat
 * N ta qoldi"), so there is never an order the shop cannot fill nor a count
 * that went down for an order that does not exist.
 */
export async function saveOrderToDb(payload: OrderRequest): Promise<OrderResult> {
  try {
    const { number, changed } = await getDb().transaction(async (tx) => {
      const [row] = await tx.insert(orders).values(orderValues(payload)).returning({ id: orders.id, number: orders.number });
      const changed = await takeStock(tx, row.id, payload.items);
      return { number: row.number, changed };
    });
    if (changed.length > 0) refreshStockPages(payload.items.filter((i) => changed.includes(i.productId)).map((i) => i.slug));
    return { ok: true, orderId: number ?? undefined };
  } catch (err) {
    if (err instanceof StockShortage) {
      const line = payload.items.find((i) => i.productId === err.productId);
      return { ok: false, shortage: { slug: line?.slug, available: err.available }, message: "Insufficient stock." };
    }
    console.error("[orders] insert failed:", (err as Error).message);
    return { ok: false, message: "Order could not be saved." };
  }
}

/*
  A count changed by an order: the catalogue cache and the product pages
  holding the old number are dropped, so "3 ta qoldi" does not outlive the
  sale that made it 1. Never throws — the order is already saved.
*/
export function refreshStockPages(slugs: string[]) {
  try {
    revalidateTag(CATALOG_TAG, { expire: 0 });
    for (const slug of new Set(slugs)) {
      revalidatePath(`/uz/product/${slug}`);
      revalidatePath(`/ru/product/${slug}`);
    }
  } catch (err) {
    console.error("[orders] stock revalidation failed:", (err as Error).message);
  }
}

/**
 * Orders already placed from this phone number (matched on its last 9 digits,
 * so "+998 90 …" and "90 …" are one customer), including the one just saved.
 * Cancelled orders do not count — the same rule as the first-order discount
 * (lib/promo/server.ts → previousOrders), so the operator's message never says
 * "returning customer" under a first-order discount the order just received.
 * Null without a database — the operator then checks by hand.
 */
export async function ordersFromPhone(phone: string): Promise<number | null> {
  const digits = phone.replace(/\D/g, "").slice(-9);
  if (!isDbConfigured || digits.length < 9) return null;
  try {
    const [row] = await getDb()
      .select({ n: count() })
      .from(orders)
      .where(sql`${orders.status} <> 'cancelled' and right(regexp_replace(${orders.customer}->>'phone', '\\D', '', 'g'), 9) = ${digits}`);
    return row?.n ?? 0;
  } catch (err) {
    console.error("[orders] phone lookup failed:", (err as Error).message);
    return null;
  }
}

/*
  Rows seeded before 2026-11-25 carry the generic capsules placeholder; only that
  value is swapped for the category's pack shot. Any other stored image, a stock
  one an admin picked included, is kept as chosen.
*/
const SEEDED_PLACEHOLDER = "/images/stock/st-cat-capsules.webp";

function categoryImage(slug: string, stored: string | null): string {
  if (stored && stored !== SEEDED_PLACEHOLDER) return stored;
  return categoryCutout(slug) ?? "/images/bank/pills-bottle-white.webp";
}
