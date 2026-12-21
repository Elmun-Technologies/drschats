import { cartLineId, type CartLine } from "./pricing";

/** Buy Now keeps an existing matching line instead of adding it twice. */
export function buyNowLines(lines: CartLine[], selected: Omit<CartLine, "lineId">): CartLine[] {
  const lineId = cartLineId(selected.productId, selected.subscription);
  return lines.some((l) => l.lineId === lineId) ? lines : [...lines, { ...selected, lineId }];
}
