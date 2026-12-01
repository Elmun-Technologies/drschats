import { describe, expect, it } from "vitest";
import { imageUrlsIn } from "./warm";

describe("imageUrlsIn", () => {
  it("collects src and srcset optimiser URLs, decoded and capped by width", () => {
    const html =
      '<img src="/_next/image?url=%2Fa.png&amp;w=640&amp;q=75" srcset="/_next/image?url=%2Fa.png&amp;w=384&amp;q=75 1x, /_next/image?url=%2Fa.png&amp;w=3840&amp;q=75 2x">';
    expect(imageUrlsIn(html).sort()).toEqual(["/_next/image?url=%2Fa.png&w=384&q=75", "/_next/image?url=%2Fa.png&w=640&q=75"]);
  });
  it("ignores plain images", () => {
    expect(imageUrlsIn('<img src="/images/payments/payme.svg">')).toEqual([]);
  });
});
