import { requireAdmin } from "@/lib/admin/session";
import { messageFile } from "@/lib/bot/support";

export const dynamic = "force-dynamic";

/*
  A photo, voice message or file a customer sent the club bot. Telegram keeps
  it; the panel reads it through here, because the download address holds the
  bot's token and must not reach a browser. The type is ours, not the
  sender's: a "document" is always a download, never a page that opens on the
  panel's own origin.
*/
const TYPE: Record<string, string> = { photo: "image/jpeg", voice: "audio/ogg", audio: "audio/mpeg", video: "video/mp4" };
const API = "https://api.telegram.org";

const gone = (status: number) => new Response(null, { status });

export async function GET(_: Request, { params }: { params: Promise<{ message: string }> }) {
  await requireAdmin("support");
  const id = Number((await params).message);
  const file = Number.isSafeInteger(id) && id > 0 ? await messageFile(id) : null;
  if (!file) return gone(404);
  const token = process.env.TELEGRAM_CLUB_BOT_TOKEN;
  if (!token) return gone(503);
  try {
    const info = (await (await fetch(`${API}/bot${token}/getFile?file_id=${encodeURIComponent(file.id)}`, { signal: AbortSignal.timeout(8000), cache: "no-store" })).json()) as { ok?: boolean; result?: { file_path?: string } };
    const path = info.ok ? info.result?.file_path : undefined;
    if (!path) return gone(404);
    const res = await fetch(`${API}/file/bot${token}/${path}`, { signal: AbortSignal.timeout(30_000), cache: "no-store" });
    if (!res.ok || !res.body) return gone(502);
    const type = TYPE[file.kind];
    const headers = new Headers({ "Content-Type": type ?? "application/octet-stream", "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" });
    const size = res.headers.get("content-length");
    if (size) headers.set("Content-Length", size);
    if (!type) headers.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(file.name || "fayl")}`);
    return new Response(res.body, { headers });
  } catch (err) {
    // The name only: the message of a failed fetch can carry the address, and the address holds the token.
    console.error("[support] file not read:", (err as Error).name);
    return gone(502);
  }
}
