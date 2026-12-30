import "server-only";

import { cookies } from "next/headers";
import { octoTestToken, verifyOctoTestToken } from "@/lib/messaging/tokens";
import { getRuntimeIntegrationSettings } from "@/lib/integrations/settings";
import type { OnlineProviderId } from "@/lib/config/payments";
import { readOnlineProviders } from "./availability";
import { octoUsable } from "./ready";

/*
  Octobank's test mode on the live shop. A test payment charges nothing, yet
  the order becomes «paid» — so customers never see it. The panel gives a
  signed link; the browser that opens it keeps a cookie for a day, and only
  there does the checkout offer Octobank while test mode is on.
*/
export const OCTO_TEST_COOKIE = "gv_octo_test";
export const OCTO_TEST_MAX_AGE = 24 * 3600;

export function octoTestPath(): string {
  return `/api/payments/octo/test/${octoTestToken()}`;
}

export async function isOctoTester(): Promise<boolean> {
  const token = (await cookies()).get(OCTO_TEST_COOKIE)?.value;
  // No cookie, no signature to check: the cart must open on a server without a signing secret.
  return token ? verifyOctoTestToken(token) : false;
}

/** What this browser may choose at checkout: the shop's providers, plus Octobank for a tester while it is in test mode. */
export async function checkoutProviders(): Promise<OnlineProviderId[]> {
  const providers = await readOnlineProviders();
  if (providers.includes("octo") || !(await isOctoTester())) return providers;
  const { octo } = await getRuntimeIntegrationSettings();
  return octo.testMode && octoUsable(octo) ? [...providers, "octo"] : providers;
}
