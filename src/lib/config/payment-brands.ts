/*
  Payment brand marks shown on the site (footer, cart, product page, /payment).

  Every file in public/images/payments/ is the owner's own mark: Payme from
  cdn.payme.uz/logo/payme_color.svg, Click from docs.click.uz/img/logo-dark.svg
  (the variant for light backgrounds), the card networks from their brand kits.
  They show only beside an online provider that is switched on with its keys
  (lib/config/payments.ts → paymentMarks). Uzum has no file and no flow yet.

  `h` is the mark's display height inside a 40px chip, tuned so the four
  marks read at the same optical weight.
*/
export type PaymentBrandId = "payme" | "click" | "uzum" | "uzcard" | "humo" | "visa" | "mastercard";

export interface PaymentBrand {
  label: string;
  src: string | null;
  /** Intrinsic aspect ratio (width / height) of the file. */
  ratio: number;
  /** Display height in px inside a 40px chip. */
  h: number;
}

export const PAYMENT_BRANDS: Record<PaymentBrandId, PaymentBrand> = {
  payme: { label: "Payme", src: "/images/payments/payme.svg", ratio: 58 / 20, h: 17 },
  click: { label: "Click", src: "/images/payments/click.svg", ratio: 157 / 40, h: 17 },
  uzum: { label: "Uzum", src: null, ratio: 0, h: 0 },
  uzcard: { label: "Uzcard", src: "/images/payments/uzcard.png", ratio: 529 / 96, h: 12 },
  humo: { label: "Humo", src: "/images/payments/humo.png", ratio: 214 / 72, h: 22 },
  visa: { label: "Visa", src: "/images/payments/visa.svg", ratio: 24 / 7.8, h: 14 },
  mastercard: { label: "Mastercard", src: "/images/payments/mastercard.svg", ratio: 152.4 / 108, h: 22 },
};

/** Cards accepted through online payment (shown only once a provider is configured). */
export const CARD_BRANDS: PaymentBrandId[] = ["uzcard", "humo"];

/**
 * Visa and Mastercard are paid through Octobank (lib/payments/octo.ts). Until
 * it is switched on they appear only on /payment, marked «tez orada» — never
 * as accepted.
 */
export const SOON_CARD_BRANDS: PaymentBrandId[] = ["visa", "mastercard"];
