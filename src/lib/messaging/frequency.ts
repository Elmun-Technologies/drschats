/*
  How many marketing messages one person may get: at most `perDay` in any
  24 hours and `perWeek` in any 7 days, across every flow and campaign. A
  flow's own steps do not count against each other — a sequence (the cart
  reminder's three steps) is designed as a whole; the cap keeps a second
  flow or a campaign from piling on top of it. Order messages
  (transactional) and messages the customer asked for (restock, price drop)
  are neither capped nor counted. 0 switches a limit off.

  Pure: the worker loads the history and keeps it current within a batch.
*/

export const FREQUENCY_CAP_KEY = "marketing.frequency";

export interface FrequencyCap {
  perDay: number;
  perWeek: number;
}

export const DEFAULT_FREQUENCY_CAP: FrequencyCap = { perDay: 1, perWeek: 3 };
export const MAX_CAP = 20;

const DAY_MS = 86_400_000;

function limit(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  return Number.isInteger(n) && n >= 0 && n <= MAX_CAP ? n : fallback;
}

export function parseFrequencyCap(raw: unknown): FrequencyCap {
  let value: unknown = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return DEFAULT_FREQUENCY_CAP;
    }
  }
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return { perDay: limit(v.perDay, DEFAULT_FREQUENCY_CAP.perDay), perWeek: limit(v.perWeek, DEFAULT_FREQUENCY_CAP.perWeek) };
}

export interface SentMark {
  at: number;
  enrollmentId: number | null;
}

/** Whom a message is counted against: the phone, or the chat for a bot member without one. */
export function recipientKey(m: { phone9: string | null; chatId: number | null }): string | null {
  if (m.phone9) return m.phone9;
  if (m.chatId) return `chat:${m.chatId}`;
  return null;
}

export function capped(m: { kind: string; requested: boolean }): boolean {
  return m.kind === "marketing" && !m.requested;
}

/** Whether one more message (of this enrollment, if any) fits the cap given what was already sent. */
export function capAllows(history: readonly SentMark[], enrollmentId: number | null, cap: FrequencyCap, now: number): boolean {
  const others = history.filter((h) => enrollmentId === null || h.enrollmentId !== enrollmentId);
  const day = others.filter((h) => now - h.at < DAY_MS).length;
  const week = others.filter((h) => now - h.at < 7 * DAY_MS).length;
  return (cap.perDay === 0 || day < cap.perDay) && (cap.perWeek === 0 || week < cap.perWeek);
}
