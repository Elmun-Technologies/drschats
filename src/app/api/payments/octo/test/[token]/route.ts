import { cookies } from "next/headers";
import { verifyOctoTestToken } from "@/lib/messaging/tokens";
import { OCTO_TEST_COOKIE, OCTO_TEST_MAX_AGE } from "@/lib/payments/octo-test";
import { seeOther } from "@/lib/payments/octo-return";

export const dynamic = "force-dynamic";

/** The test link from /admin/integrations: this browser sees Octobank at checkout while test mode is on. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = decodeURIComponent((await params).token);
  if (!verifyOctoTestToken(token)) return new Response("Not found", { status: 404 });
  (await cookies()).set(OCTO_TEST_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: OCTO_TEST_MAX_AGE });
  return seeOther("/uz/cart");
}
