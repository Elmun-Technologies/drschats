import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

/*
  The legal texts are markdown files under src/content/legal/<locale>/ (one per
  document). The approval header above the title is internal (the director's
  order) and is cut here: the public page starts at the first heading.
*/
export type LegalDocument = "privacy" | "consents" | "offer";

export function legalText(locale: "uz" | "ru", doc: LegalDocument): string {
  const raw = readFileSync(join(process.cwd(), "src/content/legal", locale, `${doc}.md`), "utf8");
  const at = raw.search(/^# /m);
  return (at >= 0 ? raw.slice(at) : raw).replace(/\\([_*#>|[\]()`])/g, "$1");
}
