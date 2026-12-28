import "server-only";

import { findPayableOrder } from "./store";

/** The order's page, in the order's language; `failed` makes it say the payment page did not open. */
export async function octoOrderPage(number: string, token: string, pay: "failed" | null): Promise<string> {
  const order = await findPayableOrder(number).catch(() => null);
  return `/${order?.locale === "ru" ? "ru" : "uz"}/track/${token}${pay ? `?pay=${pay}` : ""}`;
}

/** A relative address stays on the host the customer is on; the page behind it is personal, so nothing is cached or passed on. */
export function seeOther(location: string): Response {
  return new Response(null, { status: 303, headers: { Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
