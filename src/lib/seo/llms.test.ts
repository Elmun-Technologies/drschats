import { describe, expect, it } from "vitest";
import { listArticleSlugs } from "@/lib/content/blog";
import { DEFAULT_COMMERCE_SETTINGS } from "@/lib/commerce/settings";
import { llmsTxt, renderLlmsTxt } from "./llms";

describe("llmsTxt", () => {

  it("starts with the H1 and a blockquote summary", async () => {
    const text = await llmsTxt("https://example.test");
    expect(text.startsWith("# govita\n\n> ")).toBe(true);
  });

  it("links only to the given origin", async () => {
    const text = await llmsTxt("https://example.test");
    const urls = text.match(/\]\((https?:[^)]+)\)/g) ?? [];
    expect(urls.length).toBeGreaterThan(8);
    for (const u of urls) expect(u.startsWith("](https://example.test/")).toBe(true);
  });

  it("lists real articles only", async () => {
    const text = await llmsTxt("https://example.test");
    const slugs = new Set(listArticleSlugs());
    const linked = [...text.matchAll(/\/uz\/blog\/([a-z0-9-]+)\)/g)].map((m) => m[1]);
    expect(linked.length).toBeGreaterThan(0);
    for (const s of linked) expect(slugs.has(s)).toBe(true);
  });

  const data = {
    articles: [],
    products: [
      { slug: "a", name: "Alfa", price: 50_000, inStock: true, keyword: "Magniy B6" },
      { slug: "b", name: "Beta", price: 250_000, inStock: true },
      { slug: "c", name: "Gamma", price: 10_000, inStock: false },
    ],
    delivery: { ...DEFAULT_COMMERCE_SETTINGS.delivery, freeShippingOver: 300_000, courierFee: 30_000 },
    onlineProviders: ["payme", "click"],
  };

  it("prints real prices, in-stock products and the panel's delivery terms", () => {
    const text = renderLlmsTxt("https://example.test", data);
    expect(text).toContain("- [Alfa](https://example.test/uz/product/a): 50 000 soʻm — Magniy B6");
    expect(text).not.toContain("Gamma");
    expect(text).toContain("50 000 soʻm dan 250 000 soʻm gacha, sotuvda 2 ta mahsulot");
    expect(text).toContain("kuryer 30 000 soʻm, 300 000 soʻmdan bepul");
    expect(text).toContain("onlayn — Payme, Click");
    expect(text).toContain("## Русская версия");
  });

  it("says cash only when no online provider is ready", () => {
    const text = renderLlmsTxt("https://example.test", { ...data, onlineProviders: [] });
    expect(text).toContain("To'lov: yetkazganda naqd pul.");
    expect(text).not.toContain("Payme");
  });
});

describe("llms.txt audience index", () => {
  const base = {
    articles: [],
    products: [],
    delivery: DEFAULT_COMMERCE_SETTINGS.delivery,
    onlineProviders: [],
  };

  it("lists audience pages in both languages", () => {
    const text = renderLlmsTxt("https://example.test", {
      ...base,
      audiences: [{ path: "/goals/women", uz: "Ayollar uchun vitaminlar", ru: "Витамины для женщин" }],
    });
    expect(text).toContain("## Kim uchun\n- [Ayollar uchun vitaminlar](https://example.test/uz/goals/women)");
    expect(text).toContain("### Для кого\n- [Витамины для женщин](https://example.test/ru/goals/women)");
  });

  it("leaves the section out when there is none", () => {
    expect(renderLlmsTxt("https://example.test", base)).not.toContain("Kim uchun");
  });

  it("the live file names every audience page", async () => {
    const text = await llmsTxt("https://example.test");
    for (const path of ["/uz/goals/women", "/ru/goals/pregnancy", "/uz/goals/kids", "/ru/brands/picot", "/uz/care/mom"]) {
      expect(text).toContain(`https://example.test${path})`);
    }
  });
});
