"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { isIntegrationEncryptionConfigured } from "@/lib/integrations/crypto";
import { getRuntimeIntegrationSettings, saveIntegrationSettings, type IntegrationSettingUpdates } from "@/lib/integrations/settings";
import { SITE_SETTINGS_TAG } from "@/lib/integrations/site-settings";
import { BTS_PACKAGES, cityInAddress, missingBtsSettings, normalizeApiUrl, type BtsConfig } from "@/lib/shipping/bts/protocol";
import { cancelShipment, checkBtsConnection, listBtsCities, readBtsConfig, refreshBtsCities, refreshShipment, registerBtsWebhook, saveBtsConfig, shipOrder } from "@/lib/shipping/bts/server";
import type { FormState } from "./catalog";
import { t } from "@/lib/admin/i18n/server";

const text = (form: FormData, key: string) => (typeof form.get(key) === "string" ? (form.get(key) as string).trim() : "");

const btsSchema = z.object({
  login: z.string().max(120).regex(/^[\x21-\x7e]*$/, "Loginda boʻsh joy yoki notoʻgʻri belgi bor."),
  password: z.string().max(256).regex(/^[\x21-\x7e]*$/, "Parolda boʻsh joy yoki notoʻgʻri belgi bor."),
  apiUrl: z.string().max(200),
  environment: z.enum(["test", "production"]),
  senderName: z.string().max(120),
  senderPhone: z.string().regex(/^$|^\+998\d{9}$/, "Joʻnatuvchi telefoni +998XXXXXXXXX koʻrinishida."),
  senderAddress: z.string().max(300),
  senderCityCode: z.string().regex(/^$|^[A-Za-z0-9]{1,10}$/, "Tuman kodi — BTS katalogidagi kod (masalan 0101)."),
  senderBranchCode: z.string().regex(/^$|^[A-Za-z0-9]{1,10}$/, "Filial kodi — BTS katalogidagi kod."),
  pickupType: z.enum(["courier", "self"]),
  dropoffType: z.enum(["courier", "branch"]),
  scope: z.enum(["regions", "all"]),
  packageId: z.coerce.number().int().refine((v) => BTS_PACKAGES.some((p) => p.id === v), "Qadoq turini tanlang."),
  postTypeId: z.coerce.number().int().min(0).max(9999),
  weightPerItem: z.coerce.number().min(0.01, "Bir dona ogʻirligi 0,01–50 kg.").max(50, "Bir dona ogʻirligi 0,01–50 kg."),
});

export async function saveBtsIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = btsSchema.safeParse({
    login: text(form, "login"),
    password: text(form, "password"),
    apiUrl: text(form, "apiUrl"),
    environment: text(form, "environment") || "test",
    senderName: text(form, "senderName"),
    senderPhone: text(form, "senderPhone").replace(/[\s()-]/g, ""),
    senderAddress: text(form, "senderAddress"),
    senderCityCode: text(form, "senderCityCode"),
    senderBranchCode: text(form, "senderBranchCode"),
    pickupType: text(form, "pickupType") || "courier",
    dropoffType: text(form, "dropoffType") || "courier",
    scope: text(form, "scope") || "regions",
    packageId: text(form, "packageId") || "7",
    postTypeId: text(form, "postTypeId") || "0",
    weightPerItem: text(form, "weightPerItem").replace(",", ".") || "0.3",
  });
  if (!parsed.success) return { error: t(parsed.error.issues[0]?.message ?? "BTS sozlamalarini tekshiring.") };
  const d = parsed.data;
  const apiUrl = d.apiUrl ? normalizeApiUrl(d.apiUrl) : "";
  if (apiUrl === null) return { error: t("API manzili https:// bilan, yoʻlsiz boʻlsin (masalan https://api.bts.uz:28345).") };

  const updates: IntegrationSettingUpdates = {};
  if (form.get("clearLogin") === "on") {
    updates["bts.login"] = null;
    updates["bts.password"] = null;
  } else {
    if (d.login) updates["bts.login"] = d.login;
    if (d.password) updates["bts.password"] = d.password;
  }
  if (Object.keys(updates).length && !isIntegrationEncryptionConfigured()) {
    return { error: t("Avval deploy sozlamalarida INTEGRATION_ENCRYPTION_KEY ni 64 ta hex belgili maxfiy qiymat bilan sozlang.") };
  }
  const config: BtsConfig = {
    enabled: form.get("enabled") === "on",
    environment: d.environment,
    apiUrl,
    sender: { name: d.senderName, phone: d.senderPhone, address: d.senderAddress, cityCode: d.senderCityCode, branchCode: d.senderBranchCode },
    pickupType: d.pickupType,
    dropoffType: d.dropoffType,
    scope: d.scope,
    autoOnConfirm: form.get("autoOnConfirm") === "on",
    autoOnPaid: form.get("autoOnPaid") === "on",
    packageId: d.packageId,
    postTypeId: d.postTypeId,
    weightPerItem: d.weightPerItem,
    takePhoto: form.get("takePhoto") === "on",
  };
  if (config.environment === "production" && !config.apiUrl) return { error: t("Ishchi rejim uchun BTS bergan API manzilini kiriting.") };
  let before: string[];
  try {
    before = missingBtsSettings(await readBtsConfig(), (await getRuntimeIntegrationSettings()).bts);
    if (Object.keys(updates).length) await saveIntegrationSettings(updates, admin.id);
    await saveBtsConfig(config, admin.id);
  } catch {
    return { error: t("Saqlab boʻlmadi. Database migratsiyasini tekshiring va qayta urinib koʻring.") };
  }
  await auditLog(admin, "integration.save", "bts");
  const state = await finishBtsSetup(config, before, admin.id);
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  return state;
}

/** What the saved form still needs from BTS: the district the warehouse address names, and the webhook on the first complete save. */
async function finishBtsSetup(config: BtsConfig, before: string[], adminId: number): Promise<FormState> {
  if (!config.enabled) return { ok: t("Saqlandi. BTS oʻchiq — joʻnatmalar yaratilmaydi.") };
  const { bts: credentials } = await getRuntimeIntegrationSettings();
  let district = "";
  if (!config.sender.cityCode && config.sender.address && credentials.login && credentials.password) {
    try {
      if ((await listBtsCities()).length === 0) await refreshBtsCities();
      const city = cityInAddress(config.sender.address, await listBtsCities());
      if (city) {
        config = { ...config, sender: { ...config.sender, cityCode: city.code } };
        await saveBtsConfig(config, adminId);
        district = city.name;
      }
    } catch (err) {
      return { error: t("Saqlandi, lekin BTSʼga ulanib boʻlmadi: {message}", { message: (err as Error).message }) };
    }
  }
  const missing = missingBtsSettings(config, credentials);
  if (missing.length) return { error: t("Saqlandi, lekin BTSʼga hali hech narsa ketmaydi. Yana kerak: {list}.", { list: missing.join(", ") }) };
  // Without the webhook the statuses still come, by the worker's poll.
  if (before.length) await registerBtsWebhook().catch((err: Error) => console.error("[bts] webhook registration failed:", err.message));
  return { ok: district ? t("Saqlandi. BTS yoqildi, ombor tumani: {district}.", { district }) : t("Saqlandi. BTS yoqildi.") };
}

export async function testBtsIntegration(): Promise<FormState> {
  await requireAdmin("integrations");
  try {
    const { regions, missing } = await checkBtsConnection();
    const cities = await refreshBtsCities();
    revalidatePath("/admin/integrations");
    const base = t("Ulanish ishlayapti: {regions} ta viloyat, {cities} ta tuman yangilandi.", { regions, cities });
    return missing.length ? { ok: `${base} ${t("Yana kerak: {list}.", { list: missing.join(", ") })}` } : { ok: base };
  } catch (err) {
    return { error: t("BTS javobi: {message}", { message: (err as Error).message }) };
  }
}

export async function registerBtsWebhookAction(): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  try {
    await registerBtsWebhook();
    await auditLog(admin, "integration.save", "bts.webhook");
    return { ok: t("Webhook BTSʼda roʻyxatdan oʻtdi — holatlar endi darhol keladi.") };
  } catch (err) {
    return { error: t("BTS javobi: {message}", { message: (err as Error).message }) };
  }
}

const numberSchema = z.string().min(3).max(24).regex(/^[A-Z0-9-]+$/);

function orderNumberOf(form: FormData): string | null {
  const parsed = numberSchema.safeParse(text(form, "number"));
  return parsed.success ? parsed.data : null;
}

export async function shipToBts(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const number = orderNumberOf(form);
  if (!number) return { error: t("Buyurtma topilmadi.") };
  const cityCode = text(form, "cityCode");
  if (cityCode && !/^[A-Za-z0-9]{1,10}$/.test(cityCode)) return { error: t("Tumanni tanlang.") };
  const result = await shipOrder(number, { manual: true, cityCode: cityCode || undefined }).catch((err: Error) => ({ ok: false as const, reason: err.message }));
  revalidatePath(`/admin/orders/${number}`);
  if (!result.ok) return { error: t("BTSʼga yuborilmadi: {reason}", { reason: result.reason }) };
  await auditLog(admin, "order.ship", number, { provider: "bts", created: result.created });
  return { ok: result.created ? t("BTSʼga topshirildi.") : t("Bu buyurtma BTSʼda allaqachon bor.") };
}

export async function cancelBtsShipment(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const number = orderNumberOf(form);
  if (!number) return { error: t("Buyurtma topilmadi.") };
  const result = await cancelShipment(number);
  revalidatePath(`/admin/orders/${number}`);
  if (!result.ok) return { error: result.message };
  await auditLog(admin, "order.ship_cancel", number, { provider: "bts" });
  return { ok: t("BTSʼda bekor qilindi.") };
}

export async function refreshBtsShipment(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("orders");
  const number = orderNumberOf(form);
  if (!number) return { error: t("Buyurtma topilmadi.") };
  try {
    const shipment = await refreshShipment(number);
    revalidatePath(`/admin/orders/${number}`);
    return { ok: t("Holat: {status}", { status: shipment?.statusName ?? "—" }) };
  } catch (err) {
    return { error: t("BTS javobi: {message}", { message: (err as Error).message }) };
  }
}

