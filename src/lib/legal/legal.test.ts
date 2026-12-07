import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { legalText } = await import("./load");

describe("legal texts", () => {
  it("cuts the internal approval header: the public page starts at the title", () => {
    // The Uzbek offer is not written yet: it must be before the offer page is switched on (OFFER_PUBLISHED).
    const pairs: [("ru" | "uz"), ("privacy" | "consents" | "offer")][] = [
      ["ru", "privacy"], ["ru", "consents"], ["ru", "offer"], ["uz", "privacy"], ["uz", "consents"],
    ];
    for (const [locale, doc] of pairs) {
      expect(legalText(locale, doc).startsWith("# ")).toBe(true);
      expect(legalText(locale, doc)).not.toContain("приказом");
    }
  });

  it("keeps the Uzbek texts in Latin script (the state language)", () => {
    for (const doc of ["privacy", "consents"] as const) {
      expect(legalText("uz", doc)).not.toMatch(/[Ѐ-ӿ]/);
    }
  });

  it("states the policy as the lawyer corrected it", () => {
    const ru = legalText("ru", "privacy");
    // 7.3: cross-border storage rests on the country list, not on consent.
    expect(ru).toContain("415");
    expect(ru).toMatch(/7\.3\. .*перечень/);
    // 7.4: the operator's Telegram group gets no personal data.
    expect(ru).toMatch(/7\.4\. .*не содержат персональных данных покупателя/);
    expect(ru).not.toMatch(/Текст заказа \(имя, номер телефона, адрес\)/);
    // 6.3: the customer is told when the order goes to the delivery service.
    expect(ru).toMatch(/6\.3\. Оператор уведомляет покупателя о передаче заказа/);
    // Automated processing and the AI assistant are described.
    expect(ru).toMatch(/3\.6\. .*автоматической обработки не принимаются/);
    expect(ru).toContain("Anthropic");
  });

  it("states Telegram marketing needs the member's own opt-in, as the bot does", () => {
    const ru = legalText("ru", "consents");
    expect(ru).toMatch(/6\.2\. .*«Включить»/);
    const uz = legalText("uz", "consents");
    expect(uz).toMatch(/6\.2\. .*«Yoqish»/);
  });
});
