import type { OrderStatus, PaymentStatus } from "@/lib/db/schema";

/*
  Where an order stands for the person working the panel. The database keeps
  two facts apart — the order's status and its payment — and an operator had to
  put them together in their head: an online order nobody paid looked exactly
  like a new one, and could be confirmed and handed to the courier. Here the
  two become one stage and one payment mark, read by the board, the list, the
  order page and the server actions alike. Pure.
*/

export interface StageOrder {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  payment?: { method?: string | null } | null;
}

/** Left to right, as an order travels. */
export const ORDER_STAGES = ["unpaid", "new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStage = (typeof ORDER_STAGES)[number];

/** An online order whose money has not come. */
export function awaitsPayment(o: StageOrder): boolean {
  return o.payment?.method === "online" && (o.paymentStatus === "unpaid" || o.paymentStatus === "pending") && o.status !== "cancelled";
}

export function orderStage(o: StageOrder): OrderStage {
  return awaitsPayment(o) && (o.status === "new" || o.status === "confirmed") ? "unpaid" : o.status;
}

export type PaymentMark = "paid" | "unpaid" | "cash" | "refunded" | "none";

/** `none` — a cancelled order that was never paid: there is nothing to collect. */
export function paymentMark(o: StageOrder): PaymentMark {
  if (o.paymentStatus === "paid" || o.paymentStatus === "refunded") return o.paymentStatus;
  if (o.status === "cancelled") return "none";
  return awaitsPayment(o) ? "unpaid" : "cash";
}

/**
 * Why an order may not move on, or null. Goods leave the shop only for an
 * order that is paid or that pays cash at the door; an order already on its
 * way may still be closed.
 */
export function moveBlock(o: StageOrder, to: OrderStatus): "unpaid" | "refunded" | null {
  if (to !== "confirmed" && to !== "shipped" && to !== "delivered") return null;
  if (o.status === to || (o.status === "shipped" && to === "delivered")) return null;
  if (o.paymentStatus === "refunded") return "refunded";
  return awaitsPayment(o) ? "unpaid" : null;
}

export const REMINDER_GAP_HOURS = 3;
export const REMINDER_LIMIT = 3;

export interface ReminderTrail {
  paymentReminders: number;
  paymentRemindedAt: Date | null;
}

/** Whether «Toʻlovni eslatish» may go now; `failed` — the last one did not reach the customer, so no waiting. */
export function reminderState(o: StageOrder & ReminderTrail, now = new Date(), failed = false): "ready" | "wait" | "limit" | "not_needed" {
  if (!awaitsPayment(o)) return "not_needed";
  if (o.paymentReminders >= REMINDER_LIMIT) return "limit";
  if (!failed && o.paymentRemindedAt && now.getTime() - o.paymentRemindedAt.getTime() < REMINDER_GAP_HOURS * 3_600_000) return "wait";
  return "ready";
}
