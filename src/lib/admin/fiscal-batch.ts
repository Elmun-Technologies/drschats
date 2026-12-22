import { hasReceiptCodes } from "@/lib/payments/fiscal";

export function fiscalChanges(form: FormData) {
  const ids = form.getAll("id");
  if (ids.length > 100 || new Set(ids).size !== ids.length) return null;
  const changes = [];
  for (const id of ids.sort()) {
    if (typeof id !== "string" || !id) return null;
    const read = (key: string) => String(form.get(key) ?? "").trim();
    const mxikCode = read(id + ":mxikCode");
    const packageCode = read(id + ":packageCode");
    const oldMxik = read("old:" + id + ":mxikCode");
    const oldPack = read("old:" + id + ":packageCode");
    if (mxikCode === oldMxik && packageCode === oldPack) continue;
    if (!hasReceiptCodes(mxikCode, packageCode)) return null;
    changes.push({ id, mxikCode, packageCode, oldMxik, oldPack });
  }
  return changes;
}
