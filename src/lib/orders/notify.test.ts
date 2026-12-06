import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/catalog/db", () => ({ ordersFromPhone: vi.fn(async () => 1) }));
vi.mock("@/lib/promo/settings", () => ({ readFirstOrderSetting: vi.fn(async () => null) }));
vi.mock("@/lib/notifications/operator", () => ({ notifyOperator: vi.fn(async () => true) }));
vi.mock("@/lib/db/client", () => ({ getDb: vi.fn(), isDbConfigured: false }));

const { operatorOrderText } = await import("./notify");

const order = {
  customer: { name: "Aziz Karimov", phone: "+998901234567", email: "aziz@example.com" },
  delivery: { region: "tashkentCity", address: "Chilonzor 9, kv. 12", method: "courier", location: { lat: 41.27, lng: 69.21 } },
  payment: { method: "cod" },
  items: [{ productId: "p1", slug: "omega", name: "Omega-3", quantity: 2, unitPrice: 120000 }],
  appliedUpsells: [],
  appliedPromotions: [],
  totals: { subtotal: 240000, discount: 0, shipping: 0, total: 240000 },
  locale: "uz",
  source: "site",
} as unknown as Parameters<typeof operatorOrderText>[0];

describe("operator order message", () => {
  it("carries no customer personal data (name, phone, email, address, map point) — policy 7.4", async () => {
    const text = await operatorOrderText(order, "GV-000014");
    for (const secret of ["Aziz", "Karimov", "901234567", "+998", "aziz@example.com", "Chilonzor", "41.27", "69.21", "maps"]) {
      expect(text).not.toContain(secret);
    }
    expect(text).toContain("GV-000014");
    expect(text).toContain("Omega-3 × 2");
    expect(text).toContain("/admin/orders/GV-000014");
  });
});
