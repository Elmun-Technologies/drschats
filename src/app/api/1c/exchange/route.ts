import { isDbConfigured } from "@/lib/db/client";
import { clientIp } from "@/lib/rate-limit";
import { hitRateLimit } from "@/lib/rate-limit-store";
import { handleExchange } from "@/lib/onec/server";
import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog/db";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/*
  1C «Обмен с сайтом» — the URL 1C's exchange node is given: https://www.govita.uz/api/1c/exchange
  1C calls it with GET (checkauth, init, query, success, import) and POST (file).
  Protocol and settings: lib/onec, docs/1C.md.
*/
async function exchange(request: Request): Promise<Response> {
  if (!isDbConfigured) return new Response("failure\nbaza ulanmagan", { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
  const ip = clientIp(request.headers);
  const mode = new URL(request.url).searchParams.get("mode");
  // Password guessing: checkauth is limited per address; the steps after it need the session it hands out.
  if (mode === "checkauth" && !(await hitRateLimit("onec-auth", ip, { limit: 30, windowMs: 10 * 60_000 }))) {
    return new Response("failure\njuda ko'p urinish — 10 daqiqadan keyin", { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const response = await handleExchange(request, { ip });
  // A catalogue import changed stock or prices: the shop's cached pages pick it up now.
  if (mode === "import") revalidateTag(CATALOG_TAG, { expire: 0 });
  return response;
}

export const GET = exchange;
export const POST = exchange;
