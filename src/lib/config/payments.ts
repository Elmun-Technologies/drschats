import { CARD_BRANDS, type PaymentBrandId } from "@/lib/config/payment-brands";

/*
  Which online payment methods the shop offers is a runtime fact now: the
  provider is switched on and its keys are entered in /admin/integrations,
  and only Payme, Click and Octobank (OCTO) have a complete server-side flow
  (lib/payments: verified callbacks, idempotent transactions, the order marked
  paid in the same transaction). The list is read on the server
  (lib/payments/availability.ts) and handed to the pages and the checkout
  form; this module only holds the pure parts both sides share.

  Uzum has no flow yet and is never offered, whatever is configured.
*/

export type PaymentProviderId = "payme" | "click" | "octo" | "uzum";
export type OnlineProviderId = "payme" | "click" | "octo";
export type PaymentMethod = "online" | "cod";

export const ONLINE_PROVIDER_IDS: readonly OnlineProviderId[] = ["payme", "click", "octo"];

export const ONLINE_PROVIDER_LABELS: Record<OnlineProviderId, string> = { payme: "Payme", click: "Click", octo: "Octobank" };

/** What the shopper sees on the choice itself: Octobank's page is where a Visa or Mastercard is paid. */
export const PROVIDER_MARKS: Record<OnlineProviderId, PaymentBrandId[]> = { payme: ["payme"], click: ["click"], octo: ["visa", "mastercard"] };

export function isOnlineProviderId(value: unknown): value is OnlineProviderId {
  return (ONLINE_PROVIDER_IDS as readonly unknown[]).includes(value);
}

/* Card-network marks appear only next to a provider that can actually take the card. */
export function paymentMarks(providers: readonly OnlineProviderId[]): PaymentBrandId[] {
  return providers.length ? [...providers.flatMap((id) => PROVIDER_MARKS[id]), ...CARD_BRANDS] : [];
}
