import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/*
  Two imports once put ~400 KB of JS on every storefront page (2026-11):
  the header's menu took TOPIC_BASE_PATH from health-topics.ts and with it
  every topic's uz/ru text, and the Sanity queries imported `next-sanity`,
  whose entry registers its live/visual-editing client components.
*/

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) && !name.includes(".test.") ? [path] : [];
  });
}

const SRC = join(process.cwd(), "src");
const all = files(SRC).map((path) => ({ path: path.slice(SRC.length + 1), text: readFileSync(path, "utf8") }));
const valueImport = (text: string, from: string) =>
  new RegExp(`^import\\s+(?!type\\b)[^;]*from\\s+["']${from.replace(/[/.]/g, "\\$&")}["']`, "m").test(text);

describe("bundle guards", () => {
  it("the client-side nav helpers carry no topic data", () => {
    for (const name of ["lib/content/nav-visibility.ts", "lib/content/topic-paths.ts"]) {
      const text = all.find((f) => f.path === name)!.text;
      expect(text).not.toMatch(/from\s+["'][^"']*(health-topics|sanity)/);
    }
  });

  it("client components never value-import health-topics.ts", () => {
    const offenders = all
      .filter((f) => /^\s*["']use client["']/.test(f.text))
      .filter((f) => valueImport(f.text, "@/lib/content/health-topics") || valueImport(f.text, "@/lib/content/nav-sections"))
      .map((f) => f.path);
    expect(offenders).toEqual([]);
  });

  it("only the Studio imports next-sanity's entry", () => {
    const offenders = all.filter((f) => /from\s+["']next-sanity["']/.test(f.text)).map((f) => f.path);
    expect(offenders).toEqual([]);
  });
});
