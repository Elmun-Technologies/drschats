import QRCode from "qrcode";
import { requireAdmin } from "@/lib/admin/session";
import { SITE_URL } from "@/lib/config/site";
import { cardNumber } from "@/lib/doctors/code";
import { cardOf } from "@/lib/doctors/store";

/** One card's QR as a picture, for when a printed card is lost. */
export async function GET(_: Request, { params }: { params: Promise<{ number: string }> }) {
  await requireAdmin("orders");
  const number = Number((await params).number);
  const card = Number.isSafeInteger(number) && number > 0 ? await cardOf({ number }) : null;
  if (!card) return new Response(null, { status: 404 });
  const png = await QRCode.toBuffer(`${SITE_URL}/d/${card.code}`, { errorCorrectionLevel: "Q", margin: 4, width: 1200 });
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Content-Disposition": `attachment; filename="govita-qr-${cardNumber(number)}.png"`, "Cache-Control": "private, no-store" },
  });
}
