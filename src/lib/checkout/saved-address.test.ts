import { describe, expect, it } from "vitest";
import { toSavedAddress } from "./saved-address";

describe("toSavedAddress", () => {
  it("offers a known address back, with the district as the form lists it", () => {
    expect(toSavedAddress({ region: "samarkand", district: "Urgut", street: "Navoiy, 1" })).toEqual({ region: "samarkand", district: "Urgut tumani", street: "Navoiy, 1" });
  });
  it("does not offer an address whose town is not in the region", () => {
    expect(toSavedAddress({ region: "tashkent", district: "Dushanbe", street: "Old Street 1" })).toBeNull();
  });
});
