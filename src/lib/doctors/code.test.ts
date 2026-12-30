import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DOCTOR_CODE_RE, doctorCodeOf, doctorLanding } from "./code";

/* The printed run: these links are on paper, so the migration's codes must stay readable by the route. */
const cards = [...readFileSync("db/migrations/0062_doctor_qrs.sql", "utf8").matchAll(/\((\d+), '([^']+)'\)/g)].map((m) => [Number(m[1]), m[2]] as const);

describe("doctor QR cards", () => {
  it("fifty cards, each with its own valid code", () => {
    expect(cards.map(([n]) => n)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    expect(new Set(cards.map(([, code]) => code)).size).toBe(50);
    for (const [, code] of cards) expect(code).toMatch(DOCTOR_CODE_RE);
  });

  it("the landing link carries the code back to the browser", () => {
    const url = new URL(doctorLanding(7, cards[6][1]), "https://x.uz");
    expect(url.pathname).toBe("/uz/search");
    expect(url.searchParams.get("utm_campaign")).toBe("doctor-07");
    expect(doctorCodeOf(url.search)).toBe(cards[6][1]);
  });

  it("another campaign is not a doctor", () => {
    expect(doctorCodeOf(`?utm_source=instagram&utm_medium=qr&utm_content=${cards[0][1]}`)).toBeUndefined();
    expect(doctorCodeOf("?utm_source=doctor&utm_medium=qr&utm_content=<script>")).toBeUndefined();
    expect(doctorCodeOf("")).toBeUndefined();
  });
});
