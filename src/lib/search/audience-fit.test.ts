import { describe, expect, it } from "vitest";
import { fitsSearchAudience } from "./audience-fit";

const p = (slug: string, categorySlug: string) => ({ slug, categorySlug });

describe("search keeps to the audience it was asked for", () => {
  it("offers a child only children's products", () => {
    expect(fitsSearchAudience(p("dr-frei-kids-multivitamins-20", "kids"), "kids")).toBe(true);
    expect(fitsSearchAudience(p("picot-1", "baby-formula"), "kids")).toBe(true);
    expect(fitsSearchAudience(p("dr-frei-antistress-magniy-20", "minerals"), "kids")).toBe(false);
  });

  it("offers an expectant mother only prenatal products", () => {
    expect(fitsSearchAudience(p("swiss-energy-prenatal-forte-60", "vitamins"), "pregnancy")).toBe(true);
    expect(fitsSearchAudience(p("swiss-energy-calcivit-30", "vitamins"), "pregnancy")).toBe(false);
  });

  it("does not offer a men's formula to women, or children's products to adults", () => {
    expect(fitsSearchAudience(p("swiss-energy-potenton-30", "vitamins"), "women")).toBe(false);
    expect(fitsSearchAudience(p("swiss-energy-potenton-30", "vitamins"), "men")).toBe(true);
    expect(fitsSearchAudience(p("dr-frei-kids-multivitamins-20", "kids"), "women")).toBe(false);
    expect(fitsSearchAudience(p("swiss-energy-prenatal-forte-60", "vitamins"), "seniors")).toBe(false);
    expect(fitsSearchAudience(p("swiss-energy-calcivit-30", "vitamins"), "women")).toBe(true);
  });
});
