import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const execute = vi.fn();
vi.mock("@/lib/db/client", () => ({ getDb: () => ({ execute }) }));
vi.mock("@/lib/bot/store", () => ({ getClubConfig: vi.fn() }));
vi.mock("@/lib/promo/server", () => ({ issuePromoCode: vi.fn() }));
vi.mock("@/lib/sms", () => ({ resolveSmsProvider: vi.fn() }));

const { resolveChatReach } = await import("./outbox");

const ctx = { clubEnabled: true, smsAvailable: false };

describe("resolveChatReach", () => {
  beforeEach(() => execute.mockReset());

  it("reaches an active bot member by chat id, with no phone, once they said yes to offers", async () => {
    execute.mockResolvedValueOnce([{ offers_consent_at: new Date() }]);
    await expect(resolveChatReach({ execute } as never, 555, ctx)).resolves.toEqual({ channel: "telegram", chatId: 555, phone9: null });
  });

  it("does not market to a member who has not said yes", async () => {
    execute.mockResolvedValueOnce([{ offers_consent_at: null }]);
    await expect(resolveChatReach({ execute } as never, 555, ctx)).resolves.toEqual({ channel: null, reason: "no_offers_consent" });
  });

  it("skips a blocked member", async () => {
    execute.mockResolvedValueOnce([]);
    await expect(resolveChatReach({ execute } as never, 555, ctx)).resolves.toEqual({ channel: null, reason: "blocked" });
  });

  it("skips everyone while the club is switched off", async () => {
    await expect(resolveChatReach({ execute } as never, 555, { ...ctx, clubEnabled: false })).resolves.toEqual({ channel: null, reason: "club_disabled" });
    expect(execute).not.toHaveBeenCalled();
  });
});
