import { describe, expect, it } from "vitest";
import { robotsTxt } from "./robots";

describe("robots.txt", () => {
  const txt = robotsTxt("https://www.govita.uz");

  it("keeps the rules the Next metadata route used to emit, plus /api/", () => {
    expect(txt).toContain(
      [
        "User-Agent: *",
        "Allow: /",
        "Disallow: /*/checkout",
        "Disallow: /*/stop/",
        "Disallow: /studio",
        "Disallow: /admin",
        "Disallow: /api/",
        "Disallow: /r/",
        "Disallow: /s/",
        "Disallow: /d/",
      ].join("\n"),
    );
    expect(txt).toMatch(/\n\nSitemap: https:\/\/www\.govita\.uz\/sitemap\.xml\n$/);
  });

  it("lets crawlers fetch /cart, so they can read its noindex", () => {
    expect(txt).not.toContain("Disallow: /*/cart");
  });

  it("tells Yandex the ad and analytics markers do not change a page", () => {
    expect(txt).toContain(
      "Clean-param: utm_source&utm_medium&utm_campaign&utm_content&utm_term&gclid&yclid&fbclid&ttclid\n",
    );
  });

  it("is the only robots source", async () => {
    const { existsSync } = await import("node:fs");
    // A src/app/robots.ts next to the route handler is a build-time route conflict.
    expect(existsSync("src/app/robots.ts")).toBe(false);
  });
});
