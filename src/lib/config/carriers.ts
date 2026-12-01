/*
  Delivery partners' marks. The BTS file is BTS Express's own logo
  (bts.uz/img/logo.svg; a viewBox was added so it scales, nothing else
  changed). BTS carries the regional orders (lib/shipping/bts).
*/
export type CarrierId = "bts";

export interface Carrier {
  label: string;
  src: string;
  /** width / height of the file */
  ratio: number;
}

export const CARRIERS: Record<CarrierId, Carrier> = {
  bts: { label: "BTS Express", src: "/images/delivery/bts.svg", ratio: 121 / 60 },
};
