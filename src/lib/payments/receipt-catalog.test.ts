import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { receiptSeed } from "@/lib/admin/receipt-seed";
import { rawProducts } from "@/lib/shopflow/mock";
import { fiscalDetail } from "./fiscal";
import { clickOfdBody } from "./click-fiscal";

it("uses the same pack for seeded products, Payme and Click as migrations 0054 and 0057", () => {
  const sql = ["0054_receipt_units", "0057_sorbent_receipt_codes"].map((f) => readFileSync(`db/migrations/${f}.sql`, "utf8")).join("\n");
  const pairs = [...sql.matchAll(/\('([a-z0-9-]+)', '(\d{17})', '(\d+)'\)/g)];
  expect(new Set(pairs.map(([, slug]) => slug)).size).toBe(17);
  for (const [, slug, mxik, packageCode] of pairs) {
    const product = rawProducts.find((p) => p.slug === slug)!;
    expect(receiptSeed(slug)).toEqual({ mxikCode: mxik, packageCode });
    const detail = fiscalDetail({
      lines: [{ name: product.name.uz, quantity: 1, unitPrice: product.price, mxik, packageCode }],
      total: product.price, shipping: 0, shippingMxik: "", shippingPackage: "", vatPercent: 12,
    });
    expect(detail?.items[0]).toMatchObject({ code: mxik, package_code: packageCode, count: 1 });
    const click = clickOfdBody({ detail: detail!, serviceId: 1, paymentId: 1, tin: "123456789" });
    expect(click.items[0]).toMatchObject({ SPIC: mxik, PackageCode: packageCode });
  }
  expect(receiptSeed("swiss-energy-coffee-edel-500g")).toEqual({ mxikCode: "00901001001000000", packageCode: "1390942" });
  expect(receiptSeed("unknown")).toEqual({});
});
