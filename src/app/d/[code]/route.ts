import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "@/lib/config/site";
import { clientIp } from "@/lib/rate-limit";
import { DOCTOR_COOKIE, landingUrl } from "@/lib/doctors/rules";
import { deviceDay, findActiveDoctor, readDoctorSettings, recordDoctorScan } from "@/lib/doctors/store";

/*
  A doctor's QR: /d/dr-001 (db/migrations/0062, lib/doctors).
  Counts the scan (one per device and day), keeps the code in DOCTOR_COOKIE
  for the window in /admin/doctors, and sends the family to the doctor's
  landing page with utm_source=doctor. An unknown or switched-off code still
  lands on the site, without a cookie. Link previews are redirected, not counted.
*/

export const dynamic = "force-dynamic";

const PREVIEW_BOTS = /bot|crawler|spider|preview|facebookexternalhit|whatsapp|slack|discord|vkshare|skype/i;

function redirect(url: string) {
  const response = NextResponse.redirect(url, 302);
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  try {
    const doctor = await findActiveDoctor(raw);
    if (!doctor) return redirect(`${SITE_URL}/uz/brands/picot`);
    const userAgent = request.headers.get("user-agent") ?? "";
    const settings = await readDoctorSettings();
    if (!PREVIEW_BOTS.test(userAgent)) {
      await recordDoctorScan(doctor.code, deviceDay(clientIp(request.headers), userAgent)).catch((err) => console.error("[doctors] scan not counted:", (err as Error).message));
    }
    const response = redirect(`${SITE_URL}${landingUrl(doctor.code, doctor.landingPath)}`);
    response.cookies.set(DOCTOR_COOKIE, doctor.code, {
      path: "/",
      maxAge: settings.cookieDays * 24 * 60 * 60,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
    });
    return response;
  } catch (err) {
    console.error("[doctors] scan failed:", (err as Error).message);
    return redirect(`${SITE_URL}/uz/brands/picot`);
  }
}
