import { matchDistrict } from "./districts";
import { TASHKENT_DISTRICTS, type RegionKey } from "./regions";

/*
  The courier's pin (2026-12). Most customers cannot spell their address the
  way a courier needs it, but every phone knows where it is: the checkout asks
  the browser for the position once, keeps the point with the order, and fills
  what it can of the written address from OpenStreetMap. The written address
  stays the customer's to correct; the pin travels with the order to the
  operator, the admin and the BTS waybill as a map link.
*/

export interface GeoPoint {
  lat: number;
  lng: number;
  /** Metres, as the browser reported it. */
  accuracy?: number;
}

/** Uzbekistan's bounding box with a margin. A point outside it is a wrong fix or a VPN, not a delivery address. */
const BOX = { minLat: 37, maxLat: 45.7, minLng: 55.9, maxLng: 73.3 };

export function inUzbekistan(p: { lat: number; lng: number }): boolean {
  return (
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    p.lat >= BOX.minLat &&
    p.lat <= BOX.maxLat &&
    p.lng >= BOX.minLng &&
    p.lng <= BOX.maxLng
  );
}

/** Six decimals is ~10 cm: enough for a door, short enough for an SMS-sized line. */
export function normalisePoint(p: GeoPoint): GeoPoint {
  const round = (n: number) => Math.round(n * 1e6) / 1e6;
  const out: GeoPoint = { lat: round(p.lat), lng: round(p.lng) };
  if (p.accuracy !== undefined && Number.isFinite(p.accuracy) && p.accuracy > 0) out.accuracy = Math.round(Math.min(p.accuracy, 100_000));
  return out;
}

export function googleMapsUrl(p: { lat: number; lng: number }): string {
  return `https://maps.google.com/?q=${p.lat},${p.lng}`;
}

export function yandexMapsUrl(p: { lat: number; lng: number }): string {
  return `https://yandex.uz/maps/?pt=${p.lng},${p.lat}&z=17&l=map`;
}

/* ---------- reverse geocoding (OpenStreetMap Nominatim) ---------- */

export interface ReverseAddress {
  region?: RegionKey;
  /** A value of districtsOf(region) (lib/checkout/districts.ts). */
  district?: string;
  /** Street and house in one line, as the form asks for them. */
  street?: string;
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/[ʻʼ'`‘’]/g, "")
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ")
    .trim();

/* Each region by the stems OpenStreetMap uses for it in Uzbek, Russian and English. */
const REGION_STEMS: [RegionKey, string[]][] = [
  ["karakalpakstan", ["qoraqalpog", "каракалпак", "karakalpak", "qaraqalpaq"]],
  ["samarkand", ["samarqand", "самарканд", "samarkand"]],
  ["fergana", ["fargona", "ферган", "fergana", "farg"]],
  ["andijan", ["andijon", "андижан", "andijan"]],
  ["namangan", ["namangan", "наманган"]],
  ["bukhara", ["buxoro", "бухар", "bukhara"]],
  ["khorezm", ["xorazm", "хорезм", "khorezm", "xorezm"]],
  ["kashkadarya", ["qashqadaryo", "кашкадар", "kashkadar", "qashqadar"]],
  ["surkhandarya", ["surxondaryo", "сурхандар", "surkhandar", "surxondar"]],
  ["syrdarya", ["sirdaryo", "сырдар", "syrdar", "sirdar"]],
  ["jizzakh", ["jizzax", "джизак", "jizzakh", "jizak"]],
  ["navoi", ["navoiy", "навои", "navoi", "navoy"]],
];

/** The region key for an OSM `state` (and `city` for Tashkent, which OSM files as its own state). */
export function regionFromOsm(state: string | undefined, city: string | undefined): RegionKey | undefined {
  const s = fold(state ?? "");
  const c = fold(city ?? "");
  const isTashkent = (v: string) => /toshkent|ташкент|tashkent/.test(v);
  if (isTashkent(s)) {
    const province = /viloyat|область|region|oblast/.test(s);
    if (province) return "tashkent";
    return "tashkentCity";
  }
  for (const [key, stems] of REGION_STEMS) {
    if (stems.some((stem) => s.includes(stem))) return key;
  }
  if (!s && isTashkent(c)) return "tashkentCity";
  return undefined;
}

/** A Tashkent district key from OSM's `city_district`/`suburb` («Chilonzor tumani», «Чиланзарский район»). */
export function tashkentDistrict(...names: (string | undefined)[]): string | undefined {
  for (const name of names) {
    const n = fold(name ?? "");
    if (!n) continue;
    for (const d of TASHKENT_DISTRICTS) {
      const uz = fold(d.uz);
      const ru = fold(d.ru).slice(0, Math.max(5, fold(d.ru).length - 1));
      if (n.includes(uz) || n.includes(ru) || n.includes(d.key)) return d.key;
    }
  }
  return undefined;
}

/* ISO 3166-2 — Nominatim returns it as `ISO3166-2-lvl4`, the steadiest field it has. */
const ISO_REGION: Record<string, RegionKey> = {
  "UZ-TK": "tashkentCity",
  "UZ-TO": "tashkent",
  "UZ-SA": "samarkand",
  "UZ-FA": "fergana",
  "UZ-AN": "andijan",
  "UZ-NG": "namangan",
  "UZ-BU": "bukhara",
  "UZ-XO": "khorezm",
  "UZ-QA": "kashkadarya",
  "UZ-SU": "surkhandarya",
  "UZ-SI": "syrdarya",
  "UZ-JI": "jizzakh",
  "UZ-NW": "navoi",
  "UZ-QR": "karakalpakstan",
};

interface OsmAddress {
  country_code?: string;
  "ISO3166-2-lvl4"?: string;
  state?: string;
  district?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  city_district?: string;
  suburb?: string;
  road?: string;
  pedestrian?: string;
  neighbourhood?: string;
  house_number?: string;
}

const clean = (v: string | undefined) => (v ?? "").replace(/\s+/g, " ").trim() || undefined;

const addressOf = (json: unknown) => ((json as { address?: OsmAddress } | null)?.address ?? {}) as OsmAddress;

/** The point is in another country: Dushanbe and Khujand lie inside our bounding box. */
export function isForeign(json: unknown): boolean {
  const country = addressOf(json).country_code;
  return Boolean(country) && country?.toLowerCase() !== "uz";
}

/** The checkout's address fields from a Nominatim `jsonv2` reverse result. Pure: the fetch lives in the route. */
export function parseOsmReverse(json: unknown): ReverseAddress {
  if (isForeign(json)) return {};
  const a = addressOf(json);
  const cityDistrict = tashkentDistrict(a.district, a.city_district);
  let region = ISO_REGION[(a["ISO3166-2-lvl4"] ?? "").toUpperCase()] ?? regionFromOsm(a.state, a.city);
  // The city grew in 2020 (Yangihayot); the map can still file its edge under the province.
  if (region === "tashkent" && cityDistrict) region = "tashkentCity";
  if (!region) return {};
  const out: ReverseAddress = { region };
  const district =
    region === "tashkentCity"
      ? (cityDistrict ?? tashkentDistrict(a.suburb, a.county))
      : [a.city, a.district, a.town, a.county, a.village].map((name) => matchDistrict(region, name)).find(Boolean);
  if (district) out.district = district;
  const street = clean(a.road) ?? clean(a.pedestrian) ?? clean(a.neighbourhood);
  const house = clean(a.house_number);
  if (street) out.street = (house ? `${street}, ${house}` : street).slice(0, 160);
  return out;
}

/* ---------- the live position in the form ---------- */

/** Beyond this the browser guessed from the network, not the place: no pin, no address. */
export const MAX_ACCURACY_M = 2000;
/** Beyond this the district still holds, the street does not. */
export const STREET_ACCURACY_M = 200;

export interface AddressFields {
  region?: string;
  district?: string;
  street?: string;
  apartment?: string;
  landmark?: string;
}

/**
 * The form after «Joylashuvimni aniqlash»: where the customer stands now
 * replaces what was there — an autofilled or a last-time address must not
 * stay beside a pin in another place. A street the map does not know is kept
 * only when the district is still the same; no answer changes nothing.
 */
export function withLiveAddress(current: AddressFields, live: ReverseAddress): AddressFields {
  if (!live.region) return current;
  const district = live.district ?? "";
  const samePlace = live.region === current.region && district !== "" && district === current.district;
  const street = live.street ?? (samePlace ? (current.street ?? "") : "");
  const sameStreet = !current.street || street === current.street;
  return {
    region: live.region,
    district,
    street,
    apartment: sameStreet ? (current.apartment ?? "") : "",
    landmark: sameStreet ? (current.landmark ?? "") : "",
  };
}
