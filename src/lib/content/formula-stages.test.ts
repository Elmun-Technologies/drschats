import { describe, expect, it } from "vitest";
import uz from "@/messages/uz.json";
import ru from "@/messages/ru.json";
import { picotProducts } from "@/lib/shopflow/picot";
import { getArticle } from "@/lib/content/blog";
import { formulaIndex } from "@/lib/seo/llms";
import { FORMULA_STAGES } from "./formula-stages";

const MESSAGES = { uz, ru } as const;
const bySlug = new Map(picotProducts.map((p) => [p.slug, p]));
const textOf = (value: unknown) => JSON.stringify(value);

describe("infant formula stages", () => {
  it("lists only real Picot products, and every product has a stage", () => {
    const listed = new Set(FORMULA_STAGES.flatMap((s) => s.productSlugs));
    for (const slug of listed) expect(bySlug.has(slug), slug).toBe(true);
    for (const p of picotProducts) expect(listed.has(p.slug), p.slug).toBe(true);
  });

  it("puts a product under an age page only when its label says that age", () => {
    const age = (slug: string) => bySlug.get(slug)!.highlights.uz[0];
    const stage = (slug: string) => FORMULA_STAGES.find((s) => s.slug === slug)!;
    for (const p of stage("0-6-months").productSlugs) expect(age(p), p).toBe("0–6 oy");
    for (const p of stage("6-12-months").productSlugs) expect(age(p), p).toBe("6–12 oy");
    for (const p of stage("without-palm-oil").productSlugs) {
      expect(textOf([bySlug.get(p)!.highlights, bySlug.get(p)!.description]), p).toContain("Palma yogʻisiz".slice(1));
    }
  });

  for (const locale of ["uz", "ru"] as const) {
    it(`${locale}: a title form fits 70 characters and carries the name`, () => {
      const seo = MESSAGES[locale].meta.seo;
      for (const s of FORMULA_STAGES) {
        const fits = [seo.formulaStage, seo.formulaStageShort, seo.formulaStageMin].map((t) => t.replace("{name}", s.name[locale])).filter((t) => t.length <= 70);
        expect(fits.length, s.name[locale]).toBeGreaterThan(0);
      }
    });

    it(`${locale}: articles exist and the copy promises no effect and names no water temperature`, () => {
      for (const s of FORMULA_STAGES) {
        for (const a of s.articles) expect(getArticle(a, locale), a).not.toBeNull();
        const copy = textOf([s.name[locale], s.lead[locale], s.points[locale], s.faq[locale]]);
        // WHO and the tin differ on water temperature; the preparation article explains it, these pages do not contradict it.
        expect(copy).not.toMatch(/°C|davolaydi|лечит|100%|[oʻg]'/i);
        if (s.specialist) expect(s.lead[locale]).toMatch(/pediatr|педиатр/i);
      }
    });
  }

  it("llms.txt lists a stage only while it has a product on sale", () => {
    const some = formulaIndex([{ slug: "picot-croissance-3-800g", name: "Picot Croissance 3", inStock: true }]);
    expect(some.map((s) => s.path)).toEqual(["/products/baby-formula/from-10-months", "/products/baby-formula/without-palm-oil"]);
    expect(formulaIndex([])).toEqual([]);
  });
});
