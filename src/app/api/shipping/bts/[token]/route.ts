import { NextResponse } from "next/server";
import { verifyBtsWebhookToken } from "@/lib/messaging/tokens";
import { handleBtsWebhook } from "@/lib/shipping/bts/server";

export const dynamic = "force-dynamic";

/*
  BTS Express status webhook — registered from /admin/integrations
  («Webhookʼni BTSʼda roʻyxatdan oʻtkazish»). BTS signs nothing, so the
  address itself carries the secret; a wrong token is a plain 404. BTS posts
  form-data with the JSON in one field; a JSON body is read too.
*/
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!verifyBtsWebhookToken(token)) return NextResponse.json({ status: false }, { status: 404 });
  const type = request.headers.get("content-type") ?? "";
  let values: unknown[] = [];
  try {
    if (type.includes("multipart/form-data") || type.includes("application/x-www-form-urlencoded")) {
      const form = await request.formData();
      values = [...form.values()].filter((v): v is string => typeof v === "string").map((v) => v.slice(0, 20_000));
    } else {
      const text = (await request.text()).slice(0, 20_000);
      values = [text];
    }
  } catch {
    return NextResponse.json({ status: false, message: "bad body" }, { status: 400 });
  }
  try {
    const known = await handleBtsWebhook(values);
    return NextResponse.json({ status: true, known });
  } catch (err) {
    console.error("[bts] webhook failed:", (err as Error).message);
    // 500 so BTS retries; the poll catches up anyway.
    return NextResponse.json({ status: false }, { status: 500 });
  }
}
