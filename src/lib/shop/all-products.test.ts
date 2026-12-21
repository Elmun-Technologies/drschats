import { describe, expect, it, vi } from "vitest";
import { shopflow } from "@/lib/shopflow";
import { collectProducts, getAllProducts } from "./all-products";

vi.mock("@/lib/shopflow", () => ({ shopflow: { getProducts: vi.fn() } }));

function remote(count: number, fault?: "empty" | "repeat" | "changed" | "failed") {
  const all = Array.from({ length: count }, (_, i) => ({ id: "p" + i }));
  vi.mocked(shopflow.getProducts).mockReset().mockImplementation(async ({ page = 1, pageSize = 100 }) => {
    const start = page === 2 && fault === "repeat" ? 0 : (page - 1) * pageSize;
    return {
      items: (page === 2 && fault === "empty" ? [] : all.slice(start, start + pageSize)) as Awaited<ReturnType<typeof shopflow.getProducts>>["items"],
      total: count + (page === 2 && fault === "changed" ? 1 : 0),
      incomplete: fault === "failed",
      page,
      pageSize,
    };
  });
}

describe("getAllProducts", () => {
  it.each([0, 230, 2000, 2001])("collects all %i products without an arbitrary ceiling", async (count) => {
    remote(count);
    const result = await collectProducts(shopflow, { locale: "uz" });
    expect(result.items).toHaveLength(count);
    expect(result.items.at(-1)?.id).toBe(count ? "p" + (count - 1) : undefined);
    expect(shopflow.getProducts).toHaveBeenCalledTimes(Math.max(1, Math.ceil(count / 100)));
  });

  it.each(["empty", "repeat", "changed", "failed"] as const)("rejects a %s page for sitemap generation", async (fault) => {
    remote(301, fault);
    await expect(collectProducts(shopflow, { locale: "ru" })).rejects.toThrow(/catalogue/);
  });

  it("never presents a partial shelf as the full result", async () => {
    remote(301, "empty");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await getAllProducts({ locale: "uz" })).toMatchObject({ items: [], total: 0, incomplete: true });
    } finally {
      log.mockRestore();
    }
  });
});
