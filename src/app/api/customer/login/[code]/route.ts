import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clientIp } from "@/lib/rate-limit";
import { hitRateLimit } from "@/lib/rate-limit-store";
import { SITE_URL } from "@/lib/config/site";
import { claimReturn } from "@/lib/customer/telegram-login";
import { CUSTOMER_COOKIE, LOGIN_COOKIE } from "@/lib/customer/session";
import { NAME_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/customer/current";

export const dynamic = "force-dynamic";

/*
  The bot's «Saytga qaytish» button after «✅ Tasdiqlash». A phone opens it in
  whatever browser it picks — Telegram's own or the default one — and that
  browser is signed in here and sent on to the cabinet. The code is single-use
  and lives only as long as the sign-in request (lib/customer/telegram-login.ts).
*/
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const ip = clientIp(request.headers);
  const limited = !(await hitRateLimit("tg-login-return", ip, { limit: 30, windowMs: 10 * 60_000 }));
  const result = limited ? { status: "rate_limited" as const } : await claimReturn(code).catch((err) => {
    console.error("[tg-login] return failed:", (err as Error).message);
    return { status: "none" as const };
  });
  const locale = "locale" in result && result.locale === "ru" ? "ru" : "uz";
  if (result.status !== "done") {
    return NextResponse.redirect(new URL(`/${locale}/account?login=expired`, SITE_URL), 303);
  }
  const jar = await cookies();
  jar.set(CUSTOMER_COOKIE, result.cookie, SESSION_COOKIE_OPTIONS);
  jar.set(NAME_COOKIE, encodeURIComponent(result.session.n || "✓"), { ...SESSION_COOKIE_OPTIONS, httpOnly: false });
  jar.delete(LOGIN_COOKIE);
  const res = NextResponse.redirect(new URL(`/${locale}/account`, SITE_URL), 303);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
