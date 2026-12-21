"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { isIntegrationEncryptionConfigured } from "@/lib/integrations/crypto";
import { saveIntegrationSettings, type IntegrationSettingUpdates } from "@/lib/integrations/settings";
import { SITE_SETTINGS_TAG } from "@/lib/integrations/site-settings";
import { autoMapByName, mapOnecItem, readOnecConfig, saveOnecConfig } from "@/lib/onec/server";
import type { OnecConfig } from "@/lib/onec/protocol";
import type { FormState } from "./catalog";
import { t } from "@/lib/admin/i18n/server";

const text = (form: FormData, key: string) => (typeof form.get(key) === "string" ? (form.get(key) as string).trim() : "");

const onecSchema = z.object({
  login: z.string().max(120).regex(/^[\x21-\x7e]*$/, "Loginda boʻsh joy yoki notoʻgʻri belgi bor."),
  password: z.string().max(256).regex(/^[\x21-\x7e]*$/, "Parolda boʻsh joy yoki notoʻgʻri belgi bor."),
  priceType: z.string().max(100),
  exportFrom: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/, "Sana YYYY-MM-DD koʻrinishida."),
  currency: z.string().regex(/^[A-Za-zА-Яа-я0-9.]{1,10}$/, "Valyuta kodi 1–10 belgi (masalan UZS yoki 860)."),
});

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date());

export async function saveOnecIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = onecSchema.safeParse({
    login: text(form, "login"),
    password: text(form, "password"),
    priceType: text(form, "priceType"),
    exportFrom: text(form, "exportFrom"),
    currency: text(form, "currency") || "UZS",
  });
  if (!parsed.success) return { error: t(parsed.error.issues[0]?.message ?? "1C sozlamalarini tekshiring.") };
  const d = parsed.data;
  if (d.password && d.password.length < 12) return { error: t("Parol kamida 12 belgi boʻlsin — u internetdan kelgan soʻrovni tekshiradi.") };

  const updates: IntegrationSettingUpdates = {};
  if (form.get("clearLogin") === "on") {
    updates["onec.login"] = null;
    updates["onec.password"] = null;
  } else {
    if (d.login) updates["onec.login"] = d.login;
    if (d.password) updates["onec.password"] = d.password;
  }
  if (Object.keys(updates).length && !isIntegrationEncryptionConfigured()) {
    return { error: t("Avval deploy sozlamalarida INTEGRATION_ENCRYPTION_KEY ni 64 ta hex belgili maxfiy qiymat bilan sozlang.") };
  }
  const before = await readOnecConfig();
  const enabled = form.get("enabled") === "on";
  const config: OnecConfig = {
    enabled,
    priceFrom1c: form.get("priceFrom1c") === "on",
    priceType: d.priceType,
    subtractPending: form.get("subtractPending") === "on",
    exportOrders: form.get("exportOrders") === "on",
    // Switching on without a date would send 1C every order the shop ever took.
    exportFrom: d.exportFrom || (enabled ? before.exportFrom || today() : ""),
    currency: d.currency,
  };
  try {
    if (Object.keys(updates).length) await saveIntegrationSettings(updates, admin.id);
    await saveOnecConfig(config, admin.id);
  } catch {
    return { error: t("Saqlab boʻlmadi. Database migratsiyasini tekshiring va qayta urinib koʻring.") };
  }
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  revalidatePath("/admin/onec");
  await auditLog(admin, "integration.save", "onec", { enabled, priceFrom1c: config.priceFrom1c, exportFrom: config.exportFrom });
  return { ok: enabled ? t("Saqlandi. 1C almashinuvi yoqildi.") : t("Saqlandi. 1C almashinuvi oʻchiq.") };
}

const mapSchema = z.object({
  onecId: z.string().min(1).max(200),
  productId: z.string().max(200),
});

export async function mapOnecItemAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("catalog");
  const parsed = mapSchema.safeParse({ onecId: text(form, "onecId"), productId: text(form, "productId") });
  if (!parsed.success) return { error: t("Tanlovni tekshiring.") };
  await mapOnecItem(parsed.data.onecId, parsed.data.productId || null);
  revalidatePath("/admin/onec");
  await auditLog(admin, "onec.map", parsed.data.onecId, { productId: parsed.data.productId || null });
  return { ok: parsed.data.productId ? t("Bogʻlandi. Qoldiq keyingi almashinuvda keladi.") : t("Bogʻlanish olib tashlandi.") };
}

export async function autoMapOnecAction(_: FormState, _form: FormData): Promise<FormState> {
  const admin = await requireAdmin("catalog");
  const n = await autoMapByName();
  revalidatePath("/admin/onec");
  await auditLog(admin, "onec.automap", "", { mapped: n });
  return n ? { ok: t("{n} ta tovar nomi boʻyicha bogʻlandi. Tekshirib chiqing.", { n }) } : { error: t("Nomi aynan mos tovar topilmadi — qoʻlda bogʻlang.") };
}
