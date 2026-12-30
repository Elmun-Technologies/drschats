import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ cookie: undefined as string | undefined, testMode: true }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (state.cookie ? { value: state.cookie } : undefined) }) }));
vi.mock("./availability", () => ({ readOnlineProviders: async () => ["payme"] }));
vi.mock("@/lib/integrations/settings", () => ({
  getRuntimeIntegrationSettings: async () => ({ octo: { enabled: true, testMode: state.testMode, shopId: "1", secret: "s" } }),
}));

import { octoTestToken } from "@/lib/messaging/tokens";
import { checkoutProviders } from "./octo-test";

describe("Octobank test mode at checkout", () => {
  beforeEach(() => {
    vi.stubEnv("MESSAGE_LINK_SECRET", "unit-message-link-secret-0123456789");
    Object.assign(state, { cookie: undefined, testMode: true });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("opens the cart on a server without a signing secret", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MESSAGE_LINK_SECRET", "");
    vi.stubEnv("ADMIN_SESSION_SECRET", "");
    expect(await checkoutProviders()).toEqual(["payme"]);
  });

  it("offers Octobank only to a browser with the signed cookie, and only in test mode", async () => {
    expect(await checkoutProviders()).toEqual(["payme"]);
    state.cookie = "forged";
    expect(await checkoutProviders()).toEqual(["payme"]);
    state.cookie = octoTestToken();
    expect(await checkoutProviders()).toEqual(["payme", "octo"]);
    state.testMode = false;
    expect(await checkoutProviders()).toEqual(["payme"]);
  });
});
