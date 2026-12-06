import { describe, expect, it } from "vitest";
import { maskName } from "./mask";

describe("maskName", () => {
  it("keeps only the first letter, so orders stay apart without the name", () => {
    expect(maskName("Aziz Karimov")).toBe("A***");
    expect(maskName("  Ўлмас ")).toBe("Ў***");
    expect(maskName("")).toBe("");
    expect(maskName(null)).toBe("");
  });
});
