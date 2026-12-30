import { inUzbekistan, isForeign, parseOsmReverse, type ReverseAddress } from "@/lib/checkout/location";
import { clientIp, withinRateLimit } from "@/lib/rate-limit";

/*
  The checkout's «Joylashuvimni aniqlash» button: a point in, the address
  fields OpenStreetMap knows for it out. The browser never talks to the
  geocoder (CSP stays as it is, and the visitor's IP is not handed to a third
  party); the server does, once per rounded point, within Nominatim's usage
  policy — an identifying User-Agent and well under one request a second
  from a checkout's traffic. A failure is not an error for the customer: the
  pin still goes with the order and they type the street themselves.
*/
export const dynamic = "force-dynamic";

const CACHE = new Map<string, { at: number; value: ReverseAddress }>();
const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 2000;

export async function POST(req: Request) {
  if (!withinRateLimit("geo-reverse", clientIp(req.headers), { limit: 10, windowMs: 60_000 })) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }
  let body: { lat?: unknown; lng?: unknown; locale?: unknown } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    body = {};
  }
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (!inUzbekistan({ lat, lng })) return Response.json({ error: "outside" }, { status: 422 });
  const lang = body.locale === "ru" ? "ru,uz" : "uz,ru";

  // ~11 m cells: neighbours share a lookup, a different house does not.
  const key = `${lat.toFixed(4)},${lng.toFixed(4)},${lang}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return Response.json(hit.value, { headers: { "Cache-Control": "no-store" } });

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${lat}&lon=${lng}&accept-language=${lang}`;
    const res = await fetch(url, {
      headers: { "user-agent": "govita.uz checkout (+https://www.govita.uz/uz/contact)", accept: "application/json" },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!res.ok) return Response.json({}, { headers: { "Cache-Control": "no-store" } });
    const json: unknown = await res.json();
    if (isForeign(json)) return Response.json({ error: "outside" }, { status: 422 });
    const value = parseOsmReverse(json);
    if (CACHE.size >= MAX_ENTRIES) CACHE.delete(CACHE.keys().next().value as string);
    CACHE.set(key, { at: Date.now(), value });
    return Response.json(value, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({}, { headers: { "Cache-Control": "no-store" } });
  }
}
