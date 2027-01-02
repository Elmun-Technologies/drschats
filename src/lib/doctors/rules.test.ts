import { describe, expect, it } from "vitest";
import { chooseDoctor, doctorBonus, doctorLinkPath, landingUrl, nextDoctorCode, normalizeDoctorCode, parseDoctorSettings, DEFAULT_DOCTOR_SETTINGS } from "./rules";

describe("normalizeDoctorCode", () => {
  it("reads the card's code however it is typed", () => {
    expect(normalizeDoctorCode("DR-001")).toBe("DR-001");
    expect(normalizeDoctorCode(" dr-1 ")).toBe("DR-001");
    expect(normalizeDoctorCode("dr014")).toBe("DR-014");
    expect(normalizeDoctorCode("DR-1234")).toBe("DR-1234");
  });
  it("refuses anything else", () => {
    for (const bad of ["", "DR-", "DR-0", "PROMO10", "DR-12a", "XDR-001", null, undefined]) expect(normalizeDoctorCode(bad)).toBeNull();
  });
});

describe("nextDoctorCode", () => {
  it("follows the highest code", () => {
    expect(nextDoctorCode([])).toBe("DR-001");
    expect(nextDoctorCode(["DR-001", "DR-009", "DR-003"])).toBe("DR-010");
  });
});

describe("links", () => {
  it("builds the QR path and the tagged landing", () => {
    expect(doctorLinkPath("DR-001")).toBe("/d/dr-001");
    expect(landingUrl("DR-001", "/brands/picot")).toBe("/uz/brands/picot?utm_source=doctor&utm_medium=qr&utm_content=dr-001");
  });
  it("never redirects off the site", () => {
    for (const evil of ["https://evil.example", "//evil.example", "/../admin", "javascript:alert(1)", ""]) {
      expect(landingUrl("DR-002", evil)).toBe("/uz/brands/picot?utm_source=doctor&utm_medium=qr&utm_content=dr-002");
    }
  });
});

describe("chooseDoctor", () => {
  it("prefers the typed code, then the scan, then the phone's doctor", () => {
    expect(chooseDoctor({ typed: "DR-002", cookie: "DR-001", phone: "DR-003" })).toEqual({ code: "DR-002", via: "code" });
    expect(chooseDoctor({ typed: null, cookie: "DR-001", phone: "DR-003" })).toEqual({ code: "DR-001", via: "qr" });
    expect(chooseDoctor({ typed: null, cookie: null, phone: "DR-003" })).toEqual({ code: "DR-003", via: "phone" });
    expect(chooseDoctor({ typed: null, cookie: null, phone: null })).toBeNull();
  });
});

describe("settings and bonus", () => {
  it("falls back to the defaults on bad input", () => {
    expect(parseDoctorSettings(null)).toEqual(DEFAULT_DOCTOR_SETTINGS);
    expect(parseDoctorSettings("{")).toEqual(DEFAULT_DOCTOR_SETTINGS);
    expect(parseDoctorSettings('{"cookieDays":0,"repeatMonths":99,"defaultBonusPercent":7}')).toEqual({ cookieDays: 30, repeatMonths: 6, defaultBonusPercent: 7 });
    expect(parseDoctorSettings('{"repeatMonths":0}').repeatMonths).toBe(0);
  });
  it("computes the bonus in whole so'm", () => {
    expect(doctorBonus(11_890_000, 5)).toBe(594_500);
    expect(doctorBonus(999, 5)).toBe(49);
    expect(doctorBonus(0, 5)).toBe(0);
    expect(doctorBonus(1000, 0)).toBe(0);
  });
});
