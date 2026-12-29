import { describe, expect, it } from "vitest";
import { awaitsPayment, moveBlock, orderStage, paymentMark, reminderState, type StageOrder } from "./stage";

const online = (over: Partial<StageOrder> = {}): StageOrder => ({ status: "new", paymentStatus: "pending", payment: { method: "online" }, ...over });
const cash = (over: Partial<StageOrder> = {}): StageOrder => ({ status: "new", paymentStatus: "unpaid", payment: { method: "cod" }, ...over });

describe("order stage", () => {
  it("puts an online order without money in its own column, even when somebody confirmed it", () => {
    expect(orderStage(online())).toBe("unpaid");
    expect(orderStage(online({ status: "confirmed" }))).toBe("unpaid");
    expect(orderStage(online({ paymentStatus: "paid" }))).toBe("new");
  });

  it("keeps an order that already left in its place, but still marks it unpaid", () => {
    const gone = online({ status: "shipped" });
    expect(orderStage(gone)).toBe("shipped");
    expect(paymentMark(gone)).toBe("unpaid");
  });

  it("treats cash at the door as cash, not as a debt", () => {
    expect(orderStage(cash())).toBe("new");
    expect(paymentMark(cash())).toBe("cash");
    expect(paymentMark({ status: "new", paymentStatus: "unpaid", payment: null })).toBe("cash");
    expect(awaitsPayment(cash())).toBe(false);
  });

  it("asks for nothing on a cancelled order, and keeps paid and refunded visible", () => {
    expect(paymentMark(online({ status: "cancelled" }))).toBe("none");
    expect(paymentMark(online({ status: "cancelled", paymentStatus: "paid" }))).toBe("paid");
    expect(paymentMark(online({ paymentStatus: "refunded" }))).toBe("refunded");
  });
});

describe("the guard", () => {
  it("lets no unpaid online order be confirmed, shipped or delivered", () => {
    for (const to of ["confirmed", "shipped", "delivered"] as const) expect(moveBlock(online(), to)).toBe("unpaid");
    expect(moveBlock(online({ status: "confirmed" }), "shipped")).toBe("unpaid");
    expect(moveBlock(online({ paymentStatus: "refunded" }), "confirmed")).toBe("refunded");
  });

  it("does not stand in the way of paid and cash orders, cancelling, or closing one that is out", () => {
    expect(moveBlock(online({ paymentStatus: "paid" }), "confirmed")).toBeNull();
    expect(moveBlock(cash(), "confirmed")).toBeNull();
    expect(moveBlock(online(), "cancelled")).toBeNull();
    expect(moveBlock(online({ status: "shipped" }), "delivered")).toBeNull();
  });
});

describe("payment reminder", () => {
  const now = new Date("2026-12-29T10:00:00Z");
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000);

  it("waits between two reminders and stops after three", () => {
    expect(reminderState({ ...online(), paymentReminders: 0, paymentRemindedAt: null }, now)).toBe("ready");
    expect(reminderState({ ...online(), paymentReminders: 1, paymentRemindedAt: hoursAgo(1) }, now)).toBe("wait");
    expect(reminderState({ ...online(), paymentReminders: 1, paymentRemindedAt: hoursAgo(4) }, now)).toBe("ready");
    expect(reminderState({ ...online(), paymentReminders: 3, paymentRemindedAt: hoursAgo(48) }, now)).toBe("limit");
  });

  it("may be repeated at once when the last one did not arrive, and never goes to a paid or cash order", () => {
    expect(reminderState({ ...online(), paymentReminders: 1, paymentRemindedAt: hoursAgo(1) }, now, true)).toBe("ready");
    expect(reminderState({ ...online({ paymentStatus: "paid" }), paymentReminders: 0, paymentRemindedAt: null }, now)).toBe("not_needed");
    expect(reminderState({ ...cash(), paymentReminders: 0, paymentRemindedAt: null }, now)).toBe("not_needed");
  });
});
