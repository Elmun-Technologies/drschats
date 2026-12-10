"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { setLeadStatus } from "@/lib/leads/store";

export async function setLeadStatusAction(form: FormData): Promise<void> {
  const admin = await requireAdmin("support");
  const id = Number(form.get("id"));
  const status = form.get("status") === "new" ? "new" : "done";
  if (!Number.isInteger(id) || id <= 0) return;
  if (await setLeadStatus(id, status)) await auditLog(admin, "lead.status", String(id), { status });
  revalidatePath("/admin/leads");
}
