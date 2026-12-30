import { describe, expect, it } from "vitest";
import { liveCampaign, type CampaignRow } from "./campaign";

const NOW = Date.parse("2026-12-15T10:00:00Z");
const row = (over: Partial<CampaignRow> = {}): CampaignRow => ({
  code: "YANGIYIL",
  kind: "percent",
  value: 10,
  startsAt: null,
  endsAt: "2026-12-31T18:59:59Z",
  active: true,
  maxUses: null,
  uses: 0,
  phone9: null,
  productSlugs: null,
  ...over,
});

describe("liveCampaign", () => {
  it("shows each language its own code, with the row's percent and end", () => {
    const rows = [row(), row({ code: "NOVYYGOD" })];
    expect(liveCampaign(rows, "uz", NOW)).toMatchObject({ code: "YANGIYIL", display: "YANGIYIL", percent: 10, endsAt: "2026-12-31T18:59:59Z" });
    expect(liveCampaign(rows, "ru", NOW)).toMatchObject({ code: "NOVYYGOD", display: "НОВЫЙ ГОД", percent: 10 });
  });
  it("tells the cart which products the code covers", () => {
    expect(liveCampaign([row({ productSlugs: ["a"] })], "uz", NOW)?.productSlugs).toEqual(["a"]);
  });
  it("falls back to the other language's code while only that one runs", () => {
    expect(liveCampaign([row()], "ru", NOW)).toMatchObject({ code: "YANGIYIL", display: "YANGIYIL" });
  });
  it("is off when the code is switched off, ended, not started, used up, personal or open-ended", () => {
    expect(liveCampaign([row({ active: false })], "uz", NOW)).toBeNull();
    expect(liveCampaign([row()], "uz", Date.parse("2027-01-01T00:00:00Z"))).toBeNull();
    expect(liveCampaign([row({ startsAt: "2026-12-20T00:00:00Z" })], "uz", NOW)).toBeNull();
    expect(liveCampaign([row({ maxUses: 5, uses: 5 })], "uz", NOW)).toBeNull();
    expect(liveCampaign([row({ phone9: "901234567" })], "uz", NOW)).toBeNull();
    expect(liveCampaign([row({ endsAt: null })], "uz", NOW)).toBeNull();
    expect(liveCampaign([row({ kind: "fixed" })], "uz", NOW)).toBeNull();
    expect(liveCampaign([], "uz", NOW)).toBeNull();
  });
});
