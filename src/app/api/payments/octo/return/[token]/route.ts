import { verifyOrderTrackToken } from "@/lib/messaging/tokens";
import { octoOrderPage, seeOther } from "@/lib/payments/octo-return";
import { settleOctoOrder } from "@/lib/payments/octo-server";
import { hitRateLimit } from "@/lib/rate-limit-store";

export const dynamic = "force-dynamic";

/** Octobank's return_url: the payment is asked about first, so the order page already says «paid». */
async function back(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = decodeURIComponent((await params).token);
  const number = verifyOrderTrackToken(token);
  if (!number) return new Response("Not found", { status: 404 });
  if (await hitRateLimit("octo-return", number, { limit: 30, windowMs: 10 * 60_000 })) await settleOctoOrder(number);
  return seeOther(await octoOrderPage(number, token, null));
}

export { back as GET, back as POST };
