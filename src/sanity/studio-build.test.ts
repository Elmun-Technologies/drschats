import { describe, expect, it } from "vitest";
import { studioInBuild } from "./studio-build";

describe("studioInBuild", () => {
  it("leaves the Studio out of a production image without a real project id", () => {
    for (const id of [undefined, "", "  ", "placeholder"]) {
      expect(studioInBuild({ BUILD_STANDALONE: "1", NEXT_PUBLIC_SANITY_PROJECT_ID: id, SANITY_STUDIO_ENABLED: "on" })).toBe(false);
    }
  });

  it("keeps it once a project is connected", () => {
    expect(studioInBuild({ BUILD_STANDALONE: "1", NEXT_PUBLIC_SANITY_PROJECT_ID: "abc123de" })).toBe(true);
  });

  it("keeps it in CI and development, so the Studio code stays checked", () => {
    expect(studioInBuild({})).toBe(true);
  });
});
