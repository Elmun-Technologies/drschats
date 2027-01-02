import { describe, expect, it } from "vitest";
import { googleMapsUrl, inUzbekistan, isForeign, normalisePoint, parseOsmReverse, regionFromOsm, tashkentDistrict, withLiveAddress, yandexMapsUrl } from "./location";

describe("location", () => {
  it("accepts points inside Uzbekistan only", () => {
    expect(inUzbekistan({ lat: 41.311, lng: 69.279 })).toBe(true);
    expect(inUzbekistan({ lat: 55.75, lng: 37.61 })).toBe(false);
    expect(inUzbekistan({ lat: Number.NaN, lng: 69 })).toBe(false);
  });

  it("rounds to six decimals and caps accuracy", () => {
    expect(normalisePoint({ lat: 41.3111119, lng: 69.2797771, accuracy: 18.6 })).toEqual({ lat: 41.311112, lng: 69.279777, accuracy: 19 });
  });

  it("builds map links", () => {
    expect(googleMapsUrl({ lat: 41.3, lng: 69.2 })).toBe("https://maps.google.com/?q=41.3,69.2");
    expect(yandexMapsUrl({ lat: 41.3, lng: 69.2 })).toContain("pt=69.2,41.3");
  });

  it("maps OSM states to region keys", () => {
    expect(regionFromOsm("Toshkent", "Toshkent")).toBe("tashkentCity");
    expect(regionFromOsm("Ташкентская область", undefined)).toBe("tashkent");
    expect(regionFromOsm("Fargʻona viloyati", undefined)).toBe("fergana");
    expect(regionFromOsm("Самаркандская область", undefined)).toBe("samarkand");
    expect(regionFromOsm("Qoraqalpogʻiston Respublikasi", undefined)).toBe("karakalpakstan");
    expect(regionFromOsm("Somewhere", undefined)).toBeUndefined();
  });

  it("finds Tashkent districts in Uzbek and Russian", () => {
    expect(tashkentDistrict("Chilonzor tumani")).toBe("chilonzor");
    expect(tashkentDistrict(undefined, "Мирзо-Улугбекский район")).toBe("mirzo-ulugbek");
    expect(tashkentDistrict("Яккасарайский район")).toBe("yakkasaroy");
  });

  it("parses a Nominatim reverse result into form fields", () => {
    expect(
      parseOsmReverse({ address: { state: "Toshkent", city: "Toshkent", city_district: "Chilonzor tumani", road: "Bunyodkor shoh koʻchasi", house_number: "12" } }),
    ).toEqual({ region: "tashkentCity", district: "chilonzor", street: "Bunyodkor shoh koʻchasi, 12" });
    expect(parseOsmReverse({ address: { state: "Fargʻona viloyati", city: "Margʻilon", road: "Mustaqillik" } })).toEqual({
      region: "fergana",
      district: "Margʻilon shahri",
      street: "Mustaqillik",
    });
    expect(parseOsmReverse(null)).toEqual({});
  });

  it("reads the ISO region code and Nominatim's district field (real responses, 2026-12)", () => {
    expect(
      parseOsmReverse({ address: { road: "Seul ko'chasi", district: "Чиланзарский район", city: "Toshkent", "ISO3166-2-lvl4": "UZ-TK" } }),
    ).toEqual({ region: "tashkentCity", district: "chilonzor", street: "Seul ko'chasi" });
    expect(
      parseOsmReverse({ address: { house_number: "9", road: "Зиёлилар улица", district: "Mirzo Ulug‘bek Tumani", city: "Toshkent", "ISO3166-2-lvl4": "UZ-TK" } }),
    ).toEqual({ region: "tashkentCity", district: "mirzo-ulugbek", street: "Зиёлилар улица, 9" });
    expect(
      parseOsmReverse({ address: { house_number: "18", road: "Амира Темура улица", city: "Samarqand shahri", state: "Samarqand viloyati", "ISO3166-2-lvl4": "UZ-SA" } }),
    ).toEqual({ region: "samarkand", district: "Samarqand shahri", street: "Амира Темура улица, 18" });
  });

  it("refuses a point the map puts in another country, though it is inside our box", () => {
    const dushanbe = { address: { country_code: "tj", city: "Dushanbe", road: "Old Street" } };
    expect(inUzbekistan({ lat: 38.5737, lng: 68.7864 })).toBe(true);
    expect(isForeign(dushanbe)).toBe(true);
    expect(parseOsmReverse(dushanbe)).toEqual({});
    expect(isForeign({ address: { country_code: "uz" } })).toBe(false);
    expect(isForeign(null)).toBe(false);
  });

  it("knows a Tashkent district the map still files under the province", () => {
    expect(parseOsmReverse({ address: { country_code: "uz", "ISO3166-2-lvl4": "UZ-TO", district: "Yangihayot tumani" } })).toEqual({ region: "tashkentCity", district: "yangihayot" });
  });

  it("puts the live position in place of an autofilled or an older address", () => {
    const autofilled = { region: "tashkent", district: "Dushanbe", street: "Old Street 1, Apt 2", apartment: "24", landmark: "" };
    expect(withLiveAddress(autofilled, { region: "tashkentCity", district: "yangihayot" })).toEqual({ region: "tashkentCity", district: "yangihayot", street: "", apartment: "", landmark: "" });
    expect(withLiveAddress(autofilled, { region: "tashkentCity", district: "chilonzor", street: "Bunyodkor, 12" })).toMatchObject({ street: "Bunyodkor, 12", apartment: "" });
    // A flat typed first stays; a street stays only in the same district.
    expect(withLiveAddress({ apartment: "7" }, { region: "tashkentCity", district: "chilonzor", street: "Bunyodkor, 12" })).toMatchObject({ apartment: "7" });
    expect(withLiveAddress({ region: "tashkentCity", district: "chilonzor", street: "9-mavze, 4" }, { region: "tashkentCity", district: "chilonzor" })).toMatchObject({ street: "9-mavze, 4" });
    // The map did not answer: nothing is touched.
    expect(withLiveAddress(autofilled, {})).toEqual(autofilled);
  });
});
