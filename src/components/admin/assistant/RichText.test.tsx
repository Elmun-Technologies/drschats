import * as React from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { RichText } from "./RichText";

const html = (text: string) => renderToStaticMarkup(<RichText text={text} />);

describe("assistant RichText", () => {
  it("renders bold, code, lists and admin links", () => {
    const out = html("**Bugun:** 3 ta\n\n- birinchi\n- `GV-1`\n\n1. bir\n2. ikki\n\nBatafsil: /admin/orders/1001");
    expect(out).toContain("<strong>Bugun:</strong>");
    expect(out).toContain("<ul");
    expect(out).toContain("<code");
    expect(out).toContain("<ol");
    expect(out).toContain('href="/admin/orders/1001"');
  });

  it("turns a Markdown table into a table and drops the divider row", () => {
    const out = html("| Mahsulot | Soni |\n|---|---|\n| Omega | 3 |");
    expect(out).toContain("<th");
    expect(out).toContain("<td");
    expect(out).not.toContain("---");
  });

  it("never renders HTML from the text", () => {
    const out = html('<img src=x onerror="alert(1)"> va [havola](https://evil.example)');
    expect(out).not.toContain("<img");
    expect(out).toContain("&lt;img");
    expect(out).not.toContain('href="https://evil.example"');
  });
});
