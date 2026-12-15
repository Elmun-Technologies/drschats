import { describe, expect, it } from "vitest";
import { SITE_URL } from "./metadata";
import { topicProductsNode } from "./health-topic";

describe("topicProductsNode", () => {
  it("lists the page's products as product URLs of the same locale, in page order", () => {
    const url = `${SITE_URL}/ru/goals/women`;
    const node = topicProductsNode(url, "Витамины для женщин", "ru", [
      { name: "Swiss Energy Calcivit 30", slug: "swiss-energy-calcivit-30" },
      { name: "Swiss Energy Nature Collagen", slug: "swiss-energy-nature-collagen" },
    ]);
    expect(node["@id"]).toBe(`${url}#products`);
    expect(node.numberOfItems).toBe(2);
    expect(node.itemListElement[1]).toEqual({
      "@type": "ListItem",
      position: 2,
      url: `${SITE_URL}/ru/product/swiss-energy-nature-collagen`,
      name: "Swiss Energy Nature Collagen",
    });
  });
});
