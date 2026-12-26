import { describe, expect, it } from "vitest";
import uz from "@/messages/uz.json";
import ru from "@/messages/ru.json";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { rawProducts } from "@/lib/shopflow/mock";
import { VITAMIN_BUY_HUBS, vitaminSearchName } from "./vitamin-hub-seo";

const MESSAGES = { uz, ru } as const;

describe("vitamin buy hubs", () => {
  for (const locale of ["uz", "ru"] as const) {
    it(`${locale}: every buy hub is a substance page that pins a product on sale`, async () => {
      const topics = (await getHealthTopics(locale)).filter((t) => t.kind === "vitamin");
      for (const slug of VITAMIN_BUY_HUBS) {
        const topic = topics.find((t) => t.slug === slug);
        expect(topic, slug).toBeDefined();
        const onSale = topic!.productSlugs.filter((s) => rawProducts.some((p) => p.slug === s && p.inStock));
        expect(onSale.length, slug).toBeGreaterThan(0);
      }
    });

    it(`${locale}: the buy title or its short form fits 70 chars and leads with the search name`, async () => {
      const seo = MESSAGES[locale].meta.seo;
      const topics = (await getHealthTopics(locale)).filter((t) => t.kind === "vitamin");
      for (const slug of VITAMIN_BUY_HUBS) {
        const name = vitaminSearchName(slug, locale, topics.find((t) => t.slug === slug)!.name);
        const title = [seo.vitaminBuy, seo.vitaminBuyShort]
          .map((tpl) => tpl.replace("{name}", name))
          .find((s) => s.length <= 70);
        expect(title, `${slug}: ${name}`).toBeDefined();
        expect(title!.startsWith(name)).toBe(true);
      }
    });

    it(`${locale}: the buy description lands in 70–160 chars with real-looking facts`, () => {
      const d = MESSAGES[locale].meta.seo.vitaminBuyDescription
        .replace("{name}", "Magniy B6")
        .replace("{count}", "4")
        .replace("{min}", "76 000 soʻm")
        .replace("{hours}", "3");
      expect(d.length).toBeGreaterThanOrEqual(70);
      expect(d.length).toBeLessThanOrEqual(160);
    });
  }

  it("search names only replace the heading where search says it differently", () => {
    expect(vitaminSearchName("calcium", "uz", "Kalsiy")).toBe("Kalsiy D3");
    expect(vitaminSearchName("iron", "ru", "Хелат Железа")).toBe("Железо (хелат)");
    expect(vitaminSearchName("zinc", "ru", "Цинк")).toBe("Цинк");
  });
});
