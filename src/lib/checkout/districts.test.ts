import { describe, expect, it } from "vitest";
import { districtsOf, matchDistrict, scriptKey } from "./districts";
import { REGION_KEYS } from "./regions";

describe("districts", () => {
  it("lists every region, each value once, and finds each by both its names", () => {
    for (const region of REGION_KEYS) {
      const options = districtsOf(region);
      expect(options.length, region).toBeGreaterThan(8);
      expect(new Set(options.map((o) => o.value)).size).toBe(options.length);
      for (const o of options) {
        expect(o.uz + o.ru, o.value).not.toMatch(/['‘’`]/);
        expect(matchDistrict(region, o.uz), o.uz).toBe(o.value);
        expect(matchDistrict(region, o.ru), o.ru).toBe(o.value);
      }
    }
    expect(REGION_KEYS.reduce((n, r) => n + districtsOf(r).length, 0)).toBe(208);
    expect(districtsOf("Toshkent shahri")).toEqual([]);
  });

  it("reads the map's own spellings", () => {
    expect(matchDistrict("tashkent", "Чирчик")).toBe("Chirchiq shahri");
    expect(matchDistrict("tashkent", "Кибрай")).toBe("Qibray tumani");
    expect(matchDistrict("samarkand", "Urgut")).toBe("Urgut tumani");
    expect(matchDistrict("samarkand", "Samarqand")).toBe("Samarqand shahri");
    expect(matchDistrict("samarkand", "Samarqand tumani")).toBe("Samarqand tumani");
    expect(matchDistrict("fergana", "Margʻilon")).toBe("Margʻilon shahri");
    expect(matchDistrict("tashkentCity", "Янгихаётский район")).toBe("yangihayot");
  });

  it("does not take a place from another country or another region", () => {
    expect(matchDistrict("tashkent", "Dushanbe")).toBeNull();
    expect(matchDistrict("tashkent", "Urgut tumani")).toBeNull();
    expect(matchDistrict("tashkent", "")).toBeNull();
    expect(scriptKey("Yakkasaroy tumani")).toBe(scriptKey("Яккасарайский район"));
  });
});
