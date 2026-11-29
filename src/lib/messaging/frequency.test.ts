import { describe, expect, it } from "vitest";
import { DEFAULT_FREQUENCY_CAP, capAllows, capped, parseFrequencyCap, recipientKey } from "./frequency";

const NOW = Date.UTC(2026, 10, 29, 12);
const HOUR = 3_600_000;

describe("frequency cap", () => {
  it("defaults to one a day and three a week, and reads what the panel saved", () => {
    expect(DEFAULT_FREQUENCY_CAP).toEqual({ perDay: 1, perWeek: 3 });
    expect(parseFrequencyCap(undefined)).toEqual(DEFAULT_FREQUENCY_CAP);
    expect(parseFrequencyCap("not json")).toEqual(DEFAULT_FREQUENCY_CAP);
    expect(parseFrequencyCap('{"perDay":2,"perWeek":5}')).toEqual({ perDay: 2, perWeek: 5 });
    expect(parseFrequencyCap({ perDay: 0, perWeek: 0 })).toEqual({ perDay: 0, perWeek: 0 });
    expect(parseFrequencyCap({ perDay: -1, perWeek: 999 })).toEqual(DEFAULT_FREQUENCY_CAP);
  });

  it("holds a second message from another source within 24 hours", () => {
    const history = [{ at: NOW - 5 * HOUR, enrollmentId: 7 }];
    expect(capAllows(history, 8, DEFAULT_FREQUENCY_CAP, NOW)).toBe(false);
    expect(capAllows(history, null, DEFAULT_FREQUENCY_CAP, NOW)).toBe(false);
    expect(capAllows([{ at: NOW - 25 * HOUR, enrollmentId: 7 }], 8, DEFAULT_FREQUENCY_CAP, NOW)).toBe(true);
  });

  it("lets a flow's own steps through: a sequence is designed as a whole", () => {
    const history = [
      { at: NOW - 23 * HOUR, enrollmentId: 7 },
      { at: NOW - 1 * HOUR, enrollmentId: 7 },
    ];
    expect(capAllows(history, 7, DEFAULT_FREQUENCY_CAP, NOW)).toBe(true);
    expect(capAllows(history, 9, DEFAULT_FREQUENCY_CAP, NOW)).toBe(false);
  });

  it("counts the week across days", () => {
    const history = [2, 3, 4].map((d) => ({ at: NOW - d * 24 * HOUR, enrollmentId: d }));
    expect(capAllows(history, 9, DEFAULT_FREQUENCY_CAP, NOW)).toBe(false);
    expect(capAllows(history.slice(1), 9, DEFAULT_FREQUENCY_CAP, NOW)).toBe(true);
    expect(capAllows([{ at: NOW - 8 * 24 * HOUR, enrollmentId: 1 }, ...history.slice(1)], 9, DEFAULT_FREQUENCY_CAP, NOW)).toBe(true);
  });

  it("switches a limit off with 0", () => {
    const history = [{ at: NOW - HOUR, enrollmentId: 1 }, { at: NOW - 2 * HOUR, enrollmentId: 2 }];
    expect(capAllows(history, 3, { perDay: 0, perWeek: 0 }, NOW)).toBe(true);
    expect(capAllows(history, 3, { perDay: 0, perWeek: 3 }, NOW)).toBe(true);
    expect(capAllows(history, 3, { perDay: 3, perWeek: 2 }, NOW)).toBe(false);
  });

  it("caps marketing only — not order messages, not what the customer asked for", () => {
    expect(capped({ kind: "marketing", requested: false })).toBe(true);
    expect(capped({ kind: "transactional", requested: false })).toBe(false);
    expect(capped({ kind: "marketing", requested: true })).toBe(false);
  });

  it("counts against the phone, or the chat when there is no phone", () => {
    expect(recipientKey({ phone9: "901234567", chatId: 5 })).toBe("901234567");
    expect(recipientKey({ phone9: null, chatId: 5 })).toBe("chat:5");
    expect(recipientKey({ phone9: null, chatId: null })).toBeNull();
  });
});
