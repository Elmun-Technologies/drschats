import { describe, expect, it } from "vitest";
import { splitAmount } from "./amount";

describe("splitAmount", () => {
  it("splits a number and a short unit", () => {
    expect(splitAmount("250 mg")).toEqual({ value: "250", unit: "mg" });
    expect(splitAmount("4,5 mg")).toEqual({ value: "4,5", unit: "mg" });
    expect(splitAmount("1000 IU")).toEqual({ value: "1000", unit: "IU" });
    expect(splitAmount("50mkg")).toEqual({ value: "50", unit: "mkg" });
  });

  it("leaves anything else as written", () => {
    expect(splitAmount("200 mg (EPA 120 mg)")).toBeNull();
    expect(splitAmount("bor")).toBeNull();
    expect(splitAmount("")).toBeNull();
  });
});
