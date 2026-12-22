import { expect, it } from "vitest";
import { fiscalChanges } from "./fiscal-batch";

it("preserves leading zeroes, skips untouched rows and rejects invalid or duplicate updates", () => {
  const data = new FormData();
  data.append("id", "a");
  data.append("id", "b");
  data.set("a:mxikCode", "00901001001000000");
  expect(fiscalChanges(data)).toBeNull();
  data.set("a:packageCode", "1390942");
  expect(fiscalChanges(data)).toEqual([{ id: "a", mxikCode: "00901001001000000", packageCode: "1390942", oldMxik: "", oldPack: "" }]);
  data.set("b:mxikCode", "9.01E14");
  expect(fiscalChanges(data)).toBeNull();
  data.delete("b:mxikCode");
  data.append("id", "a");
  expect(fiscalChanges(data)).toBeNull();
});
