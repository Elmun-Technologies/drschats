import type { ReactNode } from "react";

/*
  The legal documents' markdown, as React elements — headings, paragraphs,
  **bold**, quotes, and pipe tables. No HTML: the files are ours, and nothing
  in them becomes markup.
*/

function inline(text: string, key: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={`${key}-${i}`}>{part.slice(2, -2)}</strong> : part,
  );
}

const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

/*
  `sectionTitle`: this block sits under another page heading (a second
  document on the same page), so its title is h2 — one h1 per page.
*/
export function LegalMarkdown({ source, sectionTitle = false }: { source: string; sectionTitle?: boolean }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = `b${i}`;
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      out.push(
        sectionTitle ? (
          <h2 key={key} className="text-[22px] font-bold leading-7 lg:text-[28px] lg:leading-9">{inline(line.slice(2), key)}</h2>
        ) : (
          <h1 key={key} className="text-[28px] font-bold leading-[34px] lg:text-[40px] lg:leading-[46px]">{inline(line.slice(2), key)}</h1>
        ),
      );
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      out.push(<h2 key={key} className="mt-4 text-lg font-bold leading-6">{inline(line.slice(3), key)}</h2>);
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      out.push(<h3 key={key} className="mt-2 text-base font-bold">{inline(line.slice(4), key)}</h3>);
      i++;
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|?[-:| ]+\|?$/.test(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={key} className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-[14px] leading-5">
            <thead>
              <tr>{head.map((c, j) => <th key={j} className="border-b border-line-strong py-2 pr-4 font-semibold">{inline(c, `${key}-h${j}`)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, j) => (
                <tr key={j}>{r.map((c, k) => <td key={k} className="border-b border-line py-2 pr-4 align-top text-ink-2">{inline(c, `${key}-${j}-${k}`)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) quote.push(lines[i++].replace(/^>\s?/, ""));
      out.push(<blockquote key={key} className="rounded-[12px] bg-tile px-4 py-3 text-[15px] leading-6 text-ink">{inline(quote.join(" "), key)}</blockquote>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||>)/.test(lines[i])) para.push(lines[i++]);
    out.push(<p key={key} className="text-[15px] leading-6 text-ink-2">{inline(para.join(" "), key)}</p>);
  }
  return <div className="flex flex-col gap-3">{out}</div>;
}
