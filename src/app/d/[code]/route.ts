import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "@/lib/config/site";
import { isDbConfigured } from "@/lib/db/client";
import { DOCTOR_CODE_RE, doctorLanding } from "@/lib/doctors/code";
import { openCard } from "@/lib/doctors/store";
import { PREVIEW_BOTS } from "@/lib/messaging/preview-bots";

/*
  The link in a doctor's QR card: /d/<code>. Counts the scan and leads to the
  search page. The cards are on paper, so whatever goes wrong the patient still
  gets the shop, never an error.
*/

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toLowerCase();
  let target = "/uz";
  if (isDbConfigured && DOCTOR_CODE_RE.test(code)) {
    try {
      const card = await openCard(code, !PREVIEW_BOTS.test(request.headers.get("user-agent") ?? ""));
      if (card) target = doctorLanding(card.number, code);
    } catch (err) {
      console.error("[doctors] scan not counted:", (err as Error).message);
    }
  }
  const response = NextResponse.redirect(`${SITE_URL}${target}`, 302);
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}
