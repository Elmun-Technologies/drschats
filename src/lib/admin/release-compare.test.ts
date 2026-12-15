import { describe, expect, it } from "vitest";
import { compareFunnels, releaseWindows, type Release } from "./release-compare";

const release: Release = { id: "x", at: "2026-12-15T14:00:00+05:00", label: "x" };
const at = new Date(release.at).getTime();
const DAY = 86_400_000;

describe("releaseWindows", () => {
  it("is empty before the release has run an hour", () => {
    expect(releaseWindows(release, new Date(at - DAY))).toBeNull();
    expect(releaseWindows(release, new Date(at + 30 * 60_000))).toBeNull();
  });

  it("compares equal spans on both sides of the release", () => {
    const w = releaseWindows(release, new Date(at + 3 * DAY))!;
    expect(w.days).toBe(3);
    expect(w.before.from.getTime()).toBe(at - 3 * DAY);
    expect(w.after.to.getTime()).toBe(at + 3 * DAY);
  });

  it("stops at 14 days", () => {
    const w = releaseWindows(release, new Date(at + 40 * DAY))!;
    expect(w.days).toBe(14);
    expect(w.after.to.getTime()).toBe(at + 14 * DAY);
  });
});

describe("compareFunnels", () => {
  const base = { visitors: 1000, viewed: 500, carted: 100, checkout: 60, purchased: 20 };

  it("rates each step from the people who entered it", () => {
    const [view, cart, checkout, order, total] = compareFunnels(base, base);
    expect([view.before.rate, cart.before.rate, checkout.before.rate, order.before.rate, total.before.rate]).toEqual([50, 20, 60, 33.3, 2]);
    expect(view.delta).toBe(0);
    expect(view.verdict).toBe("same");
  });

  it("calls a large difference better or worse, a small one chance", () => {
    const after = { ...base, checkout: 85, purchased: 40 };
    const rows = compareFunnels(base, after);
    expect(rows.find((r) => r.key === "checkout")!.verdict).toBe("better");
    expect(rows.find((r) => r.key === "checkout")!.delta).toBe(25);
    expect(compareFunnels(base, { ...base, carted: 104 }).find((r) => r.key === "cart")!.verdict).toBe("same");
    expect(compareFunnels(base, { ...base, carted: 60 }).find((r) => r.key === "cart")!.verdict).toBe("worse");
  });

  it("gives no verdict on a small sample", () => {
    const small = { visitors: 40, viewed: 20, carted: 5, checkout: 3, purchased: 1 };
    const rows = compareFunnels(small, { ...small, purchased: 3 });
    expect(rows.find((r) => r.key === "order")!.verdict).toBe("little");
  });

  it("has no rate for an empty step", () => {
    const empty = { visitors: 0, viewed: 0, carted: 0, checkout: 0, purchased: 0 };
    const [view] = compareFunnels(empty, base);
    expect(view.before.rate).toBeNull();
    expect(view.delta).toBeNull();
  });
});
