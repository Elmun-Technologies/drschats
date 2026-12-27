import QRCode from "qrcode";
import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "@/lib/config/site";
import { requireAdmin } from "@/lib/admin/session";
import { doctorLinkPath } from "@/lib/doctors/rules";
import { getDoctor } from "@/lib/doctors/store";

/* The doctor's QR as a file: ?format=svg (default) or png, for the printer or a designer. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  await requireAdmin("marketing");
  const doctor = await getDoctor((await params).code);
  if (!doctor) return new NextResponse(null, { status: 404 });
  const url = `${SITE_URL}${doctorLinkPath(doctor.code)}`;
  const options = { errorCorrectionLevel: "M" as const, margin: 4, color: { dark: "#17191B", light: "#FFFFFF" } };
  const name = `govita-${doctor.code.toLowerCase()}-qr`;
  if (request.nextUrl.searchParams.get("format") === "png") {
    const png = await QRCode.toBuffer(url, { ...options, type: "png", width: 1200 });
    return new NextResponse(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Content-Disposition": `attachment; filename="${name}.png"`, "Cache-Control": "no-store" } });
  }
  const svg = await QRCode.toString(url, { ...options, type: "svg" });
  return new NextResponse(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.svg"`, "Cache-Control": "no-store" } });
}
