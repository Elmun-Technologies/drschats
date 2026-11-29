import Link from "next/link";
import * as React from "react";
import type { ReactNode } from "react";

/*
  The assistant's Markdown, as React elements — never as HTML, so nothing a
  model or a product description writes can become markup. Covers what the
  model actually uses: paragraphs, **bold**, `code`, - and 1. lists, # headings,
  | tables |, and [text](/admin/…) or bare /admin/… paths as panel links.
  Other link targets stay plain text: the chat links only inside the panel.
*/

const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\(\/admin\/[^)\s]*\)|\/admin\/[A-Za-z0-9/_%.?=&-]+)/g;

function inline(text: string, key: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    const k = `${key}-${i}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={k}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={k} className="rounded-[6px] bg-bg px-1 py-0.5 text-[14px]">{part.slice(1, -1)}</code>;
    const md = /^\[([^\]]+)\]\((\/admin\/[^)\s]*)\)$/.exec(part);
    if (md) return <Link key={k} href={md[2]} className="font-semibold underline underline-offset-4">{md[1]}</Link>;
    if (part.startsWith("/admin/")) return <Link key={k} href={part} className="font-semibold underline underline-offset-4">{part}</Link>;
    return part;
  });
}

const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function RichText({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = `b${i}`;
    if (!line.trim()) {
      i++;
      continue;
    }
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*•]\s+/, ""));
      out.push(<ul key={key} className="list-disc pl-5">{items.map((it, j) => <li key={j}>{inline(it, `${key}-${j}`)}</li>)}</ul>);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""));
      out.push(<ol key={key} className="list-decimal pl-5">{items.map((it, j) => <li key={j}>{inline(it, `${key}-${j}`)}</li>)}</ol>);
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(line)) {
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        const row = cells(lines[i++]);
        if (!row.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(row);
      }
      const [head, ...body] = rows;
      out.push(
        <div key={key} className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-[14px]">
            <thead><tr>{head.map((c, j) => <th key={j} className="border-b border-line-strong py-1.5 pr-4 font-semibold">{inline(c, `${key}-h${j}`)}</th>)}</tr></thead>
            <tbody>{body.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} className="border-b border-line py-1.5 pr-4 align-top">{inline(c, `${key}-${j}-${k}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }
    const heading = /^\s*#{1,4}\s+(.*)$/.exec(line);
    if (heading) {
      out.push(<p key={key} className="font-bold">{inline(heading[1], key)}</p>);
      i++;
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*([-*•]|\d+[.)]|#{1,4}|\|)\s*/.test(lines[i])) para.push(lines[i++]);
    if (para.length === 0) para.push(lines[i++]);
    out.push(<p key={key}>{para.flatMap((p, j) => (j ? [<br key={`br${j}`} />, ...inline(p, `${key}-${j}`)] : inline(p, `${key}-${j}`)))}</p>);
  }
  return <div className="flex flex-col gap-2">{out}</div>;
}
