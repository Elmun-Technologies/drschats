import { NextResponse } from "next/server";
import { octoNotified } from "@/lib/payments/octo-server";
import { withinRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_BODY = 16_000;

/**
 * Octobank's callback (notify_url; sent with every payment, nothing to
 * register). It is a hint, never proof: the payment's state is asked from
 * Octobank before anything changes (lib/payments/octo-server.ts).
 */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return NextResponse.json({ ok: false }, { status: 413 });
  let body: unknown = null;
  try {
    body = JSON.parse((await request.text()).slice(0, MAX_BODY));
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const id = body && typeof body === "object" ? String((body as Record<string, unknown>).shop_transaction_id ?? "") : "";
  if (!withinRateLimit("octo-notify", id.slice(0, 64), { limit: 20, windowMs: 60_000 })) return NextResponse.json({ ok: false }, { status: 429 });
  const ok = await octoNotified(body).catch((err: Error) => {
    console.error("[octo] callback failed:", err.message);
    return false;
  });
  return NextResponse.json({ ok }, { status: ok ? 200 : 500 });
}
