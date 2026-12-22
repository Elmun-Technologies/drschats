import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isCardPhoto, isPortraitPhoto } from "@/components/product/portrait";
import { PRODUCTS } from "../../../scripts/cards/products.mjs";
import { CARD_SLUGS } from "./localized-photos";

type Card = {
  wall?: { src: string };
  photo: { src: string };
  food?: [string, ...unknown[]][];
};
const cards = PRODUCTS as unknown as Record<string, Card>;

describe("product cards", () => {
  it("has a recipe for exactly the listed products", () => {
    expect(Object.keys(cards).sort()).toEqual([...CARD_SLUGS].sort());
  });

  it("has every rendered frame on disk and nothing left over", () => {
    const expected = CARD_SLUGS.flatMap((s) => ["uz", "ru"].flatMap((l) => [1, 2, 3].map((f) => `${s}-${l}-${f}.webp`)));
    expect(readdirSync("public/products/cards-2").sort()).toEqual(expected.sort());
    expect(expected.every((f) => isCardPhoto(`/products/cards-2/${f}`) && isPortraitPhoto(`/products/cards-2/${f}`))).toBe(true);
  });

  it("keeps every source picture, so a card can be rendered again", () => {
    for (const [slug, card] of Object.entries(cards)) {
      const sources = [
        `design/cards/pack/${slug}.webp`,
        card.photo.src,
        ...(card.wall ? [card.wall.src] : []),
        ...(card.food ?? []).map(([name]) => `design/cards/food/${name}.webp`),
      ];
      for (const src of sources) expect(existsSync(src), src).toBe(true);
    }
  });
});
