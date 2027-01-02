import { ne, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { products } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { csvResponse } from "@/lib/admin/csv";
import { getRuntimeIntegrationSettings } from "@/lib/integrations/settings";
import { hasReceiptCodes } from "@/lib/payments/fiscal";
import { octoLineName } from "@/lib/payments/octo";

export const dynamic = "force-dynamic";

/*
  What the bank registers before the first payment: every (MXIK, package code,
  VAT, STIR) the shop's receipts may carry, delivery included. A payment with
  an unregistered line is refused (OCTO error 403). Products without codes are
  cash only and are not on the list.
*/
export async function GET() {
  const admin = await requireAdmin("integrations");
  await auditLog(admin, "export.octobank");
  const { fiscal } = await getRuntimeIntegrationSettings();
  const rows = await getDb()
    .select({ name: sql<string>`${products.content}->'name'->>'uz'`, mxik: products.mxikCode, pack: products.packageCode })
    .from(products)
    .where(ne(products.kind, "unlisted"))
    .orderBy(products.slug);
  const nds = fiscal.vatPercent > 0 ? 1 : 0;
  // A 17-digit code read as a number loses its last digits in Excel, so codes are written as text formulas.
  const code = (value: string) => `"=""${value}"""`;
  const line = (name: string, mxik: string, pack: string) => [name, code(mxik), code(pack), nds, fiscal.vatPercent, code(fiscal.tin)].join(",");
  const lines = rows.filter((r) => hasReceiptCodes(r.mxik, r.pack)).map((r) => line(octoLineName(r.name ?? ""), r.mxik ?? "", r.pack ?? ""));
  if (hasReceiptCodes(fiscal.shippingMxik, fiscal.shippingPackage)) lines.push(line("Yetkazib berish", fiscal.shippingMxik, fiscal.shippingPackage));
  return csvResponse(`\uFEFF${["position_desc,spic (MXIK),package_code,nds (0/1),QQS %,inn (STIR)", ...lines].join("\n")}\n`, "govita-octobank-kodlar");
}
