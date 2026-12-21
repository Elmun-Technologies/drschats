import { describe, expect, it } from "vitest";
import { checkoutErrors, type FormValues } from "./form";

const pickup: FormValues = { name: "Ali", phone: "+998 90 123 45 67", method: "pickup", payment: "cod" };
const validate = (patch: Partial<FormValues>) => checkoutErrors({ ...pickup, ...patch }, (key) => key);

describe("checkout validation", () => {
  it("accepts pickup without email or address", () => expect(validate({})).toEqual({}));
  it("checks courier fields only for delivery", () => {
    expect(Object.keys(validate({ method: "courier", district: " " }))).toEqual(["region", "district", "street"]);
    expect(validate({ method: "courier", region: "tashkentCity", district: "Yunusobod", street: "Amir Temur 1" })).toEqual({});
  });
  it("requires an online provider", () => {
    expect(validate({ payment: "online" }).provider?.message).toBe("errorRequired");
    expect(validate({ payment: "online", provider: "click" })).toEqual({});
  });
  it("rejects empty names and malformed contact details", () => {
    const e = validate({ name: "  ", phone: "123", email: "a@b" });
    expect([e.name?.message, e.phone?.message, e.email?.message]).toEqual(["errorRequired", "errorPhone", "errorEmail"]);
  });
});
