import { matchDistrict } from "./districts";
import type { GeoPoint } from "./location";

/*
  The courier address a customer used last, offered back on the next order so
  nobody types their street twice. It reaches the form two ways: from this
  browser (localStorage, written after a successful order) and, for a
  customer signed in through Telegram, from their own last courier order on
  the server — the phone they proved is the key, never one typed on the page.
  It only ever fills empty fields.
*/
export interface SavedAddress {
  region?: string;
  district?: string;
  street?: string;
  apartment?: string;
  landmark?: string;
  location?: GeoPoint;
}

const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);

/** A stored or received address, cut to the shape the form takes; null when there is nothing usable. */
export function toSavedAddress(raw: unknown): SavedAddress | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const out: SavedAddress = {};
  const region = str(r.region, 60);
  if (region) out.region = region;
  const district = str(r.district, 80);
  if (district) {
    // A town that is not in the region (an autofilled «Dushanbe») takes the whole address with it.
    const known = matchDistrict(region, district);
    if (!known) return null;
    out.district = known;
  }
  const street = str(r.street, 160);
  if (street) out.street = street;
  const apartment = str(r.apartment, 40);
  if (apartment) out.apartment = apartment;
  const landmark = str(r.landmark, 200);
  if (landmark) out.landmark = landmark;
  const loc = r.location as { lat?: unknown; lng?: unknown; accuracy?: unknown } | undefined;
  if (loc && typeof loc.lat === "number" && typeof loc.lng === "number") {
    out.location = { lat: loc.lat, lng: loc.lng, ...(typeof loc.accuracy === "number" ? { accuracy: loc.accuracy } : {}) };
  }
  return out.region && (out.street || out.location) ? out : null;
}
