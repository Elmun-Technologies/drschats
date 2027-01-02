import { describe, expect, it } from "vitest";
import { addDays, calendarMonths, daysBetween, isDay, parseDayRange, presetRange, previousRange, rangeQuery, tashkentToday } from "./range";

// 2027-01-02 21:40 in Tashkent is 16:40 UTC.
const NOW = new Date("2027-01-02T16:40:00Z");

describe("doctor report window", () => {
  it("reads today in Tashkent time, not UTC", () => {
    expect(tashkentToday(new Date("2027-01-02T20:30:00Z"))).toBe("2027-01-03");
    expect(tashkentToday(NOW)).toBe("2027-01-02");
  });

  it("does day arithmetic across months and years", () => {
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(daysBetween("2026-12-04", "2027-01-02")).toBe(30);
    expect(isDay("2027-02-30")).toBe(false);
    expect(isDay("2027-02-28")).toBe(true);
    expect(isDay("27-02-28")).toBe(false);
  });

  it("defaults to the last 30 days", () => {
    expect(parseDayRange({}, NOW)).toEqual({ from: "2026-12-04", to: "2027-01-02", days: 30, preset: "30" });
  });

  it("takes a custom window, swaps reversed days and stops at today", () => {
    expect(parseDayRange({ from: "2026-12-20", to: "2026-12-10" }, NOW)).toMatchObject({ from: "2026-12-10", to: "2026-12-20", days: 11, preset: null });
    expect(parseDayRange({ from: "2026-12-30", to: "2027-03-01" }, NOW)).toMatchObject({ from: "2026-12-30", to: "2027-01-02" });
    expect(parseDayRange({ from: "2027-02-01", to: "2027-03-01" }, NOW)).toMatchObject({ from: "2027-01-02", to: "2027-01-02", days: 1 });
  });

  it("ignores broken dates and cuts a window over a year", () => {
    expect(parseDayRange({ from: "nope", to: "2026-12-31" }, NOW)).toMatchObject({ from: "2026-12-02", to: "2026-12-31" });
    expect(parseDayRange({ from: "2020-01-01", to: "2027-01-02" }, NOW)).toMatchObject({ from: "2026-01-02", days: 366 });
  });

  it("knows the presets", () => {
    expect(presetRange("month", "2027-01-02")).toEqual({ from: "2027-01-01", to: "2027-01-02" });
    expect(presetRange("prev-month", "2027-01-02")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(parseDayRange({ p: "today" }, NOW)).toMatchObject({ from: "2027-01-02", to: "2027-01-02", preset: "today" });
    expect(parseDayRange({ p: "prev-month" }, NOW)).toMatchObject({ days: 31, preset: "prev-month" });
    expect(parseDayRange({ from: "2026-12-27", to: "2027-01-02" }, NOW).preset).toBe("7");
  });

  it("gives the previous window of the same length and a query string", () => {
    const r = parseDayRange({ from: "2026-12-10", to: "2026-12-20" }, NOW);
    expect(previousRange(r)).toEqual({ from: "2026-11-29", to: "2026-12-09" });
    expect(rangeQuery(r, { m: "orders", q: "" })).toBe("from=2026-12-10&to=2026-12-20&m=orders");
  });

  it("lays months out Monday first, blanking days outside the window", () => {
    const [dec, jan] = calendarMonths("2026-12-30", "2027-01-02");
    expect(dec.month).toBe("2026-12");
    // 1 Dec 2026 is a Tuesday: one blank before it.
    expect(dec.weeks[0][0]).toBeNull();
    expect(dec.weeks.flat().filter(Boolean)).toEqual(["2026-12-30", "2026-12-31"]);
    expect(jan.month).toBe("2027-01");
    // 1 Jan 2027 is a Friday.
    expect(jan.weeks[0].slice(4, 6)).toEqual(["2027-01-01", "2027-01-02"]);
    expect(jan.weeks.every((w) => w.length === 7)).toBe(true);
  });
});
