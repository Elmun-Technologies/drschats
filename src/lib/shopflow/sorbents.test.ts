import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sorbentCategory, sorbentProducts } from "./sorbents";
import { builtInCatalog, rawProducts } from "./mock";
import { CatalogEngine } from "@/lib/catalog/engine";
import { productKind } from "@/lib/catalog/kind";
import { takenOnItsOwn } from "@/lib/catalog/sorbent";
import { productNotice } from "@/lib/catalog/product-notice";
import { BANNED_CLAIMS } from "@/lib/content/claims";
import { isOfficialBrand, productBrand } from "@/lib/content/product-brands";
import { relevantTo } from "@/lib/upsell/ladder";
import type { Product } from "@/lib/shopflow/types";

const migration = readFileSync(join(process.cwd(), "db/migrations/0055_sorbent_gels.sql"), "utf8");
const sqlJson = (v: unknown) => JSON.stringify(v).replace(/'/g, "''");

describe("sorbent gels (Atoxil, Eliminal)", () => {
  it("the production migration carries the same shelf, price, copy and warnings as the code", () => {
    expect(migration).toContain(sqlJson(sorbentCategory.name));
    for (const p of sorbentProducts) {
      expect(migration, p.slug).toContain(`'${p.id}', '${p.slug}', 'digestion', '${productBrand(p.slug)?.slug}', ${p.price}, true`);
      for (const part of [p.facts, p.name, p.description, p.howToUse, p.faq, p.ingredients]) {
        expect(migration, p.slug).toContain(sqlJson(part));
      }
    }
  });

  it("is a supplement by its notice, but never pushed beside other supplements", () => {
    const vitamin = rawProducts.find((p) => p.slug === "swiss-energy-calcivit-30") as unknown as Product;
    for (const raw of sorbentProducts) {
      const p = raw as unknown as Product;
      expect(productNotice(p)).toBe("warning");
      expect(productKind(p)).toBe("sorbent");
      expect(takenOnItsOwn(p)).toBe(true);
      expect(relevantTo(p, [vitamin])).toBe(false);
      expect(relevantTo(p, sorbentProducts as unknown as Product[])).toBe(false);
    }
    expect(takenOnItsOwn(vitamin)).toBe(false);
  });

  it("has no «together is cheaper» offer, and neither it nor infant formula is one anywhere", async () => {
    const engine = new CatalogEngine(async () => builtInCatalog);
    for (const p of rawProducts) {
      const offers = await engine.getUpsells(p.id, "uz");
      if (p.categorySlug === "digestion") expect(offers, p.slug).toEqual([]);
      expect(offers.filter((o) => takenOnItsOwn(o.product)), p.slug).toEqual([]);
    }
  });

  it("makes no medical claim, no invented reviews and no official-dealer claim", () => {
    for (const p of sorbentProducts) {
      const copy = JSON.stringify(p);
      for (const claim of BANNED_CLAIMS) expect(copy, String(claim)).not.toMatch(claim);
      expect([p.rating, p.reviewCount, p.reviews.uz.length]).toEqual([0, 0, 0]);
      expect(isOfficialBrand(productBrand(p.slug)?.slug)).toBe(false);
    }
  });
});
