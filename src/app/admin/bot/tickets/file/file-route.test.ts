import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let file: { kind: string; id: string; name?: string } | null;
vi.mock("server-only", () => ({}));
vi.mock("@/lib/admin/session", () => ({ requireAdmin: vi.fn(async () => ({ id: 1 })) }));
vi.mock("@/lib/bot/support", () => ({ messageFile: async () => file }));

import { requireAdmin } from "@/lib/admin/session";
import { GET } from "./[message]/route";

const TOKEN = "123:secret-token";
const get = () => GET(new Request("https://x.uz/"), { params: Promise.resolve({ message: "5" }) });

describe("support file route", () => {
  beforeEach(() => {
    vi.stubEnv("TELEGRAM_CLUB_BOT_TOKEN", TOKEN);
    vi.stubGlobal("fetch", async (url: string) =>
      url.includes("/getFile") ? Response.json({ ok: true, result: { file_path: "photos/a.jpg" } }) : new Response("bytes", { headers: { "Content-Type": "text/html" } }),
    );
  });
  afterEach(() => (vi.unstubAllEnvs(), vi.unstubAllGlobals()));

  it("opens a photo with our own type, for support staff only", async () => {
    file = { kind: "photo", id: "f1" };
    const res = await get();
    expect(requireAdmin).toHaveBeenCalledWith("support");
    expect(await res.text()).toBe("bytes");
    expect(res.headers.get("content-type")).toBe("image/jpeg");
    expect(JSON.stringify([...res.headers])).not.toContain(TOKEN);
  });

  it("a document is a download, whatever the sender called it", async () => {
    file = { kind: "document", id: "f1", name: 'x".html' };
    const res = await get();
    expect(res.headers.get("content-type")).toBe("application/octet-stream");
    expect(res.headers.get("content-disposition")).toBe("attachment; filename*=UTF-8''x%22.html");
  });

  it("does not log the token when Telegram cannot be reached", async () => {
    file = { kind: "photo", id: "f1" };
    vi.stubGlobal("fetch", async (url: string) => Promise.reject(new Error(url)));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await get()).status).toBe(502);
    expect(JSON.stringify(log.mock.calls)).not.toContain(TOKEN);
    log.mockRestore();
  });

  it("404 without a file, 503 without a token", async () => {
    file = null;
    expect((await get()).status).toBe(404);
    file = { kind: "photo", id: "f1" };
    vi.stubEnv("TELEGRAM_CLUB_BOT_TOKEN", "");
    expect((await get()).status).toBe(503);
  });
});
