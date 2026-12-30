"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { t } from "@/lib/admin/i18n/server";
import { refundOctoPayment } from "@/lib/payments/octo-server";
import type { FormState } from "./catalog";

const refundSchema = z.object({ paymentId: z.coerce.number().int().positive(), number: z.string().min(1).max(24), sure: z.literal("on") });

/** The whole sum of an Octobank payment back to the customer's card. Owner only: it moves money. */
export async function refundOctobank(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = refundSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: t("Pulni qaytarishni belgi bilan tasdiqlang.") };
  await auditLog(admin, "payment.refund", parsed.data.number);
  const result = await refundOctoPayment(parsed.data.paymentId);
  revalidatePath(`/admin/orders/${parsed.data.number}`);
  if (!result.ok) return { error: t(result.error) };
  return { ok: result.done ? t("Pul mijoz kartasiga qaytarildi.") : t("Soʻrov Octobankʼda. Natija oʻzi yangilanadi va Telegramga xabar keladi.") };
}
