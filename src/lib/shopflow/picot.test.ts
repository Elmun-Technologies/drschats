import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { picotProducts } from "./picot";
import { isFormula } from "@/lib/catalog/formula";
import { productKind } from "@/lib/catalog/kind";
import { PRODUCT_CUTOUTS } from "@/lib/content/product-cutouts";
import { productBrand, isOfficialBrand } from "@/lib/content/product-brands";
import { promotionApplies } from "@/lib/cart/pricing";
import { discountableLine } from "@/lib/promo/rules";

const migration = readFileSync(join(process.cwd(), "db/migrations/0049_picot_infant_formula.sql"), "utf8");
const repricing = readFileSync(join(process.cwd(), "db/migrations/0052_retail_markup.sql"), "utf8");

describe("Picot infant formula", () => {
  it("the production migrations carry every SKU, and the repricing ends at the price the code shows", () => {
    for (const p of picotProducts) {
      expect(migration, p.slug).toContain(`'${p.id}', '${p.slug}', 'baby-formula', 'picot', `);
      expect(repricing, p.slug).toMatch(new RegExp(`\\('${p.slug}', \\d+, ${p.price}\\)`));
    }
  });

  it("is formula, by the Picot brand, with a cutout", () => {
    for (const p of picotProducts) {
      expect(isFormula(p), p.slug).toBe(true);
      expect(productKind(p), p.slug).toBe("formula");
      expect(productBrand(p.slug)?.slug, p.slug).toBe("picot");
      expect(PRODUCT_CUTOUTS[p.slug], p.slug).toBeTruthy();
    }
    expect(isOfficialBrand("picot")).toBe(true);
  });

  it("shows no invented social proof", () => {
    for (const p of picotProducts) {
      expect(p.rating).toBe(0);
      expect(p.reviewCount).toBe(0);
      expect(p.reviews.uz).toEqual([]);
    }
  });

  it("is not discounted by site promotions or promo codes", () => {
    const line = { slug: "picot-trilacta-1-800g", price: 208036, quantity: 1, upsellDiscountPercent: undefined, subscription: undefined };
    expect(promotionApplies({ productSlugs: undefined }, line)).toBe(false);
    expect(discountableLine(line)).toBe(false);
  });
});
