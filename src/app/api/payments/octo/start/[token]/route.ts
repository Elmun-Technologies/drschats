import { verifyOrderTrackToken } from "@/lib/messaging/tokens";
import { startOctoPayment, type OctoStart } from "@/lib/payments/octo-server";
import { isOctoTester } from "@/lib/payments/octo-test";
import { octoOrderPage, seeOther } from "@/lib/payments/octo-return";
import { hitRateLimit } from "@/lib/rate-limit-store";

export const dynamic = "force-dynamic";

/** «Pay» on the order page and at checkout: creates (or finds) the Octobank payment and goes to its page. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = decodeURIComponent((await params).token);
  const number = verifyOrderTrackToken(token);
  if (!number) return new Response("Not found", { status: 404 });
  let result: OctoStart = { reason: "failed" };
  if (await hitRateLimit("octo-start", number, { limit: 20, windowMs: 10 * 60_000 })) {
    result = await startOctoPayment(number, await isOctoTester()).catch((err: Error) => {
      console.error(`[octo] start of ${number}:`, err.message);
      return { reason: "failed" as const };
    });
  }
  if ("url" in result) return seeOther(result.url);
  return seeOther(await octoOrderPage(number, token, result.reason === "closed" ? null : "failed"));
}
