import { describe, expect, it } from "vitest";
import { telegramAppLink } from "./login-link";

describe("telegramAppLink", () => {
  it("turns the bot's t.me link into the app link with the same payload", () => {
    expect(telegramAppLink("https://t.me/go_vitabot?start=login_abcDEF123_-xyz")).toBe("tg://resolve?domain=go_vitabot&start=login_abcDEF123_-xyz");
    expect(telegramAppLink("https://t.me/go_vitabot")).toBe("tg://resolve?domain=go_vitabot");
  });

  it("refuses anything that is not a plain t.me bot link", () => {
    expect(telegramAppLink("https://evil.example/go_vitabot?start=x")).toBeNull();
    expect(telegramAppLink("https://t.me/go_vitabot?start=a&b=c")).toBeNull();
    expect(telegramAppLink("javascript:alert(1)")).toBeNull();
  });
});
