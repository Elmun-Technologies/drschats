import { describe, expect, it } from "vitest";
import { CatalogEngine } from "./engine";
import { builtInCatalog } from "@/lib/shopflow/mock";
import { hasReceiptCodes } from "@/lib/payments/fiscal";
import { cardProduct } from "@/components/product/card-product";
import { productNotice } from "./product-notice";

describe("catalogue and receipt information", () => {
  it.each([
    ["02106999028000000", "1343256", true],
    ["2106999028000000", "1343256", false],
    [null, "1343256", false],
    ["02106999028000000", null, false],
    ["02106999028000000", "bag", false],
    ["02106999028000000", "1".repeat(21), false],
  ] as const)("checks the receipt fields %s and %s", (mxik, pack, ok) => {
    expect(hasReceiptCodes(mxik, pack)).toBe(ok);
  });

  it.each([true, false, undefined])("keeps cashOnly=%s through localisation and card rendering", async (cashOnly) => {
    const coffee = builtInCatalog.products.find((p) => p.slug === "swiss-energy-coffee-edel-500g")!;
    const shop = new CatalogEngine(async () => ({ ...builtInCatalog, products: [{ ...coffee, cashOnly }] }));
    const product = await shop.getProduct(coffee.slug, "uz");
    expect(cardProduct(product!).cashOnly).toBe(cashOnly);
  });

  it.each(["coffee", "clinical-nutrition", "devices", "adult", "skin"])("skips the supplement notice for %s", (categorySlug) => {
    expect(productNotice({ categorySlug, slug: "example" })).toBeNull();
  });
  it("preserves infant feeding and supplement warnings", () => {
    expect(productNotice({ slug: "picot-ar-1-400g" })).toBe("formulaWarning");
    expect(productNotice({ categorySlug: "vitamins", slug: "example" })).toBe("warning");
  });
});
