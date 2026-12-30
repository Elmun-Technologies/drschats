"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/app/admin/_actions/catalog";
import { auditLog } from "@/lib/admin/audit";
import { t } from "@/lib/admin/i18n/server";
import { requireAdmin } from "@/lib/admin/session";
import { cardNumber } from "@/lib/doctors/code";
import { assignCard, cardOf, editCard, releaseCard } from "@/lib/doctors/store";

const optional = (max: number) => z.string().trim().max(max).transform((v) => v || null);
const schema = z.object({
  number: z.coerce.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  place: optional(160),
  phone: optional(40),
  edit: z.literal("1").optional(),
});

export async function saveDoctor(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: t("QR raqamini tanlang va doktorning ismini yozing.") };
  const { number, edit, ...holder } = parsed.data;
  const saved = edit ? await editCard(number, holder) : await assignCard(number, holder, admin.name || admin.email);
  if (!saved) {
    const card = await cardOf({ number });
    return { error: card?.name ? t("№{n} allaqachon berilgan: {name}. Kartadagi raqamni tekshiring.", { n: cardNumber(number), name: card.name }) : t("Bunday raqamli QR yoʻq.") };
  }
  await auditLog(admin, "doctor.assign", cardNumber(number), { edited: Boolean(edit) });
  revalidatePath("/admin/doctors");
  return { ok: t("№{n} — {name}. Saqlandi.", { n: cardNumber(number), name: holder.name }) };
}

export async function releaseDoctor(form: FormData): Promise<void> {
  const admin = await requireAdmin("orders");
  const number = Number(form.get("number"));
  if (!Number.isSafeInteger(number) || number <= 0) return;
  await releaseCard(number);
  await auditLog(admin, "doctor.release", cardNumber(number));
  revalidatePath("/admin/doctors");
}
