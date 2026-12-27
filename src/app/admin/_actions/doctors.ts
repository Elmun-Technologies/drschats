"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { doctors } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { phone9Of } from "@/lib/phone9";
import { nextDoctorCode, normalizeDoctorCode, safeLandingPath } from "@/lib/doctors/rules";
import { listDoctors, readDoctorSettings, saveDoctorSettings } from "@/lib/doctors/store";
import type { FormState } from "./catalog";
import { t } from "@/lib/admin/i18n/server";

/* Doctor QR referrals (lib/doctors, /admin/doctors). Built per request, after requireAdmin has set the language. */
const doctorSchema = () =>
  z.object({
    fullName: z.string().trim().min(3, t("Ism va familiyani kiriting.")).max(120),
    specialty: z.string().trim().max(80).default(""),
    clinic: z.string().trim().max(160).default(""),
    district: z.string().trim().max(120).default(""),
    phone: z.string().trim().max(20).default(""),
    code: z.string().trim().max(12).default(""),
    landingPath: z.string().trim().max(160).default(""),
    bonusPercent: z.coerce.number().int(t("Bonus foizi butun son boʻlsin.")).min(0, t("Bonus foizi 0–30.")).max(30, t("Bonus foizi 0–30.")),
    note: z.string().trim().max(300).default(""),
  });

function refresh(code?: string) {
  revalidatePath("/admin/doctors");
  if (code) revalidatePath(`/admin/doctors/${encodeURIComponent(code)}`);
}

/** Create a doctor (code typed or the next free one) or edit one; the code is fixed once created. */
export async function saveDoctor(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("marketing");
  const data = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const parsed = doctorSchema().safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t("Maydonlarni tekshiring.") };
  const d = parsed.data;
  if (d.phone && !phone9Of(d.phone)) return { error: t("Telefon raqami kamida 9 raqamdan iborat boʻlsin.") };
  const row = {
    fullName: d.fullName,
    specialty: d.specialty || null,
    clinic: d.clinic || null,
    district: d.district || null,
    phone9: d.phone ? phone9Of(d.phone) : null,
    landingPath: safeLandingPath(d.landingPath),
    bonusPercent: d.bonusPercent,
    note: d.note || null,
    updatedAt: new Date(),
  };
  const db = getDb();
  const editing = normalizeDoctorCode(data.original);
  if (editing) {
    const updated = await db.update(doctors).set({ ...row, active: form.get("active") === "on" }).where(eq(doctors.code, editing)).returning({ code: doctors.code });
    if (updated.length === 0) return { error: t("Doktor topilmadi.") };
    refresh(editing);
    await auditLog(admin, "doctor.save", editing);
    return { ok: t("Saqlandi.") };
  }
  let code: string;
  if (d.code) {
    const typed = normalizeDoctorCode(d.code);
    if (!typed) return { error: t("Kod DR-001 shaklida boʻlsin.") };
    code = typed;
  } else {
    code = nextDoctorCode((await listDoctors()).map((x) => x.code));
  }
  const inserted = await db.insert(doctors).values({ code, ...row }).onConflictDoNothing().returning({ code: doctors.code });
  if (inserted.length === 0) return { error: t("{code} kodi allaqachon bor.", { code }) };
  await auditLog(admin, "doctor.create", code);
  refresh();
  redirect(`/admin/doctors/${encodeURIComponent(code)}?created=1`);
}

export async function toggleDoctor(form: FormData) {
  const admin = await requireAdmin("marketing");
  const code = normalizeDoctorCode(String(form.get("code") ?? ""));
  if (!code) return;
  await getDb().update(doctors).set({ active: sql`not ${doctors.active}`, updatedAt: new Date() }).where(eq(doctors.code, code));
  await auditLog(admin, "doctor.toggle", code);
  refresh(code);
}

const settingsSchema = () =>
  z.object({
    cookieDays: z.coerce.number().int().min(1, t("Cookie muddati 1–180 kun.")).max(180, t("Cookie muddati 1–180 kun.")),
    repeatMonths: z.coerce.number().int().min(0, t("Takroriy xarid muddati 0–24 oy.")).max(24, t("Takroriy xarid muddati 0–24 oy.")),
    defaultBonusPercent: z.coerce.number().int().min(0, t("Bonus foizi 0–30.")).max(30, t("Bonus foizi 0–30.")),
  });

export async function saveDoctorRules(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("marketing");
  const parsed = settingsSchema().safeParse(Object.fromEntries(form.entries()));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? t("Maydonlarni tekshiring.") };
  const before = await readDoctorSettings();
  await saveDoctorSettings(parsed.data, admin.id);
  await auditLog(admin, "doctor.rules", null, { before, after: parsed.data });
  refresh();
  return { ok: t("Saqlandi. Yangi skaner va buyurtmalarga darhol amal qiladi.") };
}
