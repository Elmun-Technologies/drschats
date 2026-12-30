import { describe, expect, it } from "vitest";
import { isClosing, isOrderQuestion } from "./support-intent";

describe("isOrderQuestion", () => {
  it.each([
    "bot orqali qachon chiqazib yuborasizlar",
    "Qachon yetkazib berasizlar?",
    "Buyurtmam qayerda",
    "zakazim nima boʻldi",
    "zakaz hali kelmadi",
    "kuryer qachon keladi",
    "Buyurtma holati qanday",
    "буюртмам қачон келади",
    "качон юборасизлар",
    "Когда доставите заказ?",
    "где моя посылка",
    "Заказ до сих пор не пришёл",
    "GV-000027",
  ])("%s", (text) => expect(isOrderQuestion(text)).toBe(true));

  it.each([
    "magniyni qachon ichish kerak",
    "Когда лучше принимать витамин D?",
    "Pediasure omborga qachon keladi",
    "Kalsiy D3",
    "salom",
    "bolalar uchun vitamin bormi",
    "Buyurtma bermoqchiman",
    "aksiya qachon tugaydi",
    "qayerda joylashgansizlar",
  ])("not: %s", (text) => expect(isOrderQuestion(text)).toBe(false));
});

describe("isClosing", () => {
  it.each(["rahmat", "Katta rahmat!", "Xoʻp, rahmat 🙏", "спасибо большое", "👍", "ok"])("%s", (text) => expect(isClosing(text)).toBe(true));
  it.each(["rahmat, lekin kelmadi", "ha", "yoʻq", "?", "salom", "kalsiy"])("not: %s", (text) => expect(isClosing(text)).toBe(false));
});
