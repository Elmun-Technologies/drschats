"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { getDb } from "@/lib/db/client";
import { isIntegrationEncryptionConfigured } from "@/lib/integrations/crypto";
import { getRuntimeIntegrationSettings, saveIntegrationSettings } from "@/lib/integrations/settings";
import { SITE_SETTINGS_TAG } from "@/lib/integrations/site-settings";
import { CLASS_LIMITS, missingYandexSettings, parsePoint, parseYandexConfig, pointText, usablePin, yandexStatusName, type YandexConfig } from "@/lib/shipping/yandex/protocol";
import { saveYandexConfig } from "@/lib/shipping/yandex/config";
import { cancelYandexDelivery, checkYandexConnection, refreshYandexDelivery, sendToYandex, yandexCourierPhone } from "@/lib/shipping/yandex/server";
import { t } from "@/lib/admin/i18n/server";
import type { FormState } from "./catalog";

const text = (form: FormData, key: string) => (typeof form.get(key) === "string" ? (form.get(key) as string).trim() : "");
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const BAD_POINT = "Nuqtani tushunmadim. Xaritada joyni bosing, chiqqan koordinatani nusxalang — masalan 41.311081, 69.240562 (Toshkent shahri ichida).";

const settingsSchema = z
  .object({
    token: z.string().max(512).regex(/^[\x21-\x7e]*$/, "Tokenda boʻsh joy yoki notoʻgʻri belgi bor."),
    phone: z.string().regex(/^$|^\+998\d{9}$/, "Ombor telefoni +998XXXXXXXXX koʻrinishida."),
    email: z.string().max(200).regex(/^$|^\S+@\S+\.\S+$/, "Ombor emailini tekshiring."),
    maxPrice: z.coerce.number().int().min(1_000, "Narx chegarasi 1 000 – 1 000 000 soʻm.").max(1_000_000, "Narx chegarasi 1 000 – 1 000 000 soʻm."),
    from: z.string().regex(TIME, "Ish vaqti 09:00 koʻrinishida."),
    to: z.string().regex(TIME, "Ish vaqti 09:00 koʻrinishida."),
    weightPerItem: z.coerce.number().min(0.01, "Bir dona ogʻirligi 0,01–20 kg.").max(20, "Bir dona ogʻirligi 0,01–20 kg."),
  })
  .refine((d) => d.from < d.to, "Ish vaqti: ochilish yopilishdan oldin boʻlsin.");

function boxOf(value: string): YandexConfig["box"] | null {
  const sides = value.split(/[^\d.]+/).filter(Boolean).map(Number).sort((a, b) => b - a);
  const limit = CLASS_LIMITS.express.cm;
  if (sides.length !== 3 || sides.some((side, i) => !(side >= 1 && side <= limit[i]))) return null;
  return { length: sides[0], width: sides[1], height: sides[2] };
}

export async function saveYandexIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = settingsSchema.safeParse({
    token: text(form, "token"),
    phone: text(form, "phone").replace(/[\s()-]/g, ""),
    email: text(form, "email"),
    maxPrice: text(form, "maxPrice").replace(/\s/g, ""),
    from: text(form, "from"),
    to: text(form, "to"),
    weightPerItem: text(form, "weightPerItem").replace(",", "."),
  });
  if (!parsed.success) return { error: t(parsed.error.issues[0]?.message ?? "Yandex sozlamalarini tekshiring.") };
  const d = parsed.data;
  const typed = text(form, "point");
  const point = typed ? parsePoint(typed) : null;
  if (typed && !point) return { error: t(BAD_POINT) };
  const box = boxOf(text(form, "box"));
  if (!box) return { error: t("Quti oʻlchami 30x20x15 koʻrinishida, eng kattasi 100x60x50 sm.") };

  const clear = form.get("clearToken") === "on";
  if ((clear || d.token) && !isIntegrationEncryptionConfigured()) {
    return { error: t("Avval deploy sozlamalarida INTEGRATION_ENCRYPTION_KEY ni 64 ta hex belgili maxfiy qiymat bilan sozlang.") };
  }
  // Through the reader, so what is stored is exactly what will be read back.
  const config = parseYandexConfig(
    JSON.stringify({
      enabled: form.get("enabled") === "on",
      auto: text(form, "auto"),
      sender: { name: text(form, "name"), phone: d.phone, email: d.email, address: text(form, "address"), point, comment: text(form, "comment") },
      taxiClass: text(form, "taxiClass"),
      maxPrice: d.maxPrice,
      from: d.from,
      to: d.to,
      sunday: form.get("sunday") === "on",
      weightPerItem: d.weightPerItem,
      box,
    }),
  );
  let missing: string[];
  try {
    if (clear || d.token) await saveIntegrationSettings({ "yandexDelivery.token": clear ? null : d.token }, admin.id);
    await saveYandexConfig(config, admin.id);
    missing = missingYandexSettings(config, (await getRuntimeIntegrationSettings()).yandexDelivery.token);
  } catch {
    return { error: t("Saqlab boʻlmadi. Database migratsiyasini tekshiring va qayta urinib koʻring.") };
  }
  await auditLog(admin, "integration.save", "yandex");
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  if (!config.enabled) return { ok: t("Saqlandi. Yandex oʻchiq — kuryer chaqirilmaydi.") };
  if (missing.length) return { error: t("Saqlandi, lekin kuryer hali chaqirilmaydi. Yana kerak: {list}.", { list: missing.join(", ") }) };
  return { ok: t("Saqlandi. Yandex yoqildi.") };
}

export async function testYandexIntegration(): Promise<FormState> {
  await requireAdmin("integrations");
  try {
    const { price, currency, missing } = await checkYandexConnection();
    const base = t("Yandex javob berdi. Ombordan Amir Temur xiyobonigacha: {price} {currency}.", { price: new Intl.NumberFormat("ru-RU").format(price), currency: currency === "UZS" ? t("soʻm") : currency });
    return missing.length ? { ok: `${base} ${t("Yana kerak: {list}.", { list: missing.join(", ") })}` } : { ok: base };
  } catch (err) {
    return { error: t("Yandex javobi: {message}", { message: (err as Error).message }) };
  }
}

function orderNumberOf(form: FormData): string | null {
  const value = text(form, "number");
  return /^[A-Z0-9-]{3,24}$/.test(value) ? value : null;
}

/** Sets the point when one is given, then calls the courier. */
export async function callYandexCourier(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const number = orderNumberOf(form);
  if (!number) return { error: t("Buyurtma topilmadi.") };
  const [order] = (await getDb().execute(sql`select payment_status, delivery from orders where number = ${number}`)) as unknown as {
    payment_status: string;
    delivery: { location?: { lat: number; lng: number; accuracy?: number } };
  }[];
  if (!order) return { error: t("Buyurtma topilmadi.") };
  if (order.payment_status !== "paid" && form.get("prepaid") !== "on") return { error: t("Yandex kuryeri naqd pul olmaydi. Mijoz pulni oldindan toʻlaganini belgilang.") };

  const typed = text(form, "point");
  if (typed) {
    const point = parsePoint(typed);
    if (!point) return { error: t(BAD_POINT) };
    if (pointText(usablePin(order.delivery.location)) !== pointText(point)) {
      await getDb().execute(sql`update orders set delivery = jsonb_set(delivery, '{location}', ${JSON.stringify(point)}::jsonb), updated_at = now() where number = ${number}`);
      await auditLog(admin, "order.point", number);
    }
  }
  const agreed = Number(text(form, "maxPrice"));
  const result = await sendToYandex(number, { maxPrice: Number.isInteger(agreed) && agreed > 0 && agreed <= 1_000_000 ? agreed : undefined }).catch((err: Error) => ({ ok: false as const, reason: err.message }));
  revalidatePath(`/admin/orders/${number}`);
  if (!result.ok) return { error: t("Kuryer chaqirilmadi: {reason}", { reason: result.reason }) };
  await auditLog(admin, "order.ship", number, { provider: "yandex", state: result.delivery.state });
  if (result.delivery.state === "active") return { ok: t("Yandex kuryeri chaqirildi.") };
  return { ok: t("Yandexga yuborildi, javob kutilmoqda. Bir daqiqada sahifani yangilang.") };
}

export async function cancelYandexCourier(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const number = orderNumberOf(form);
  if (!number) return { error: t("Buyurtma topilmadi.") };
  const result = await cancelYandexDelivery(number, { paid: form.get("paid") === "on" });
  revalidatePath(`/admin/orders/${number}`);
  if (!result.ok) return { error: t("Bekor qilinmadi: {reason}", { reason: result.message }) };
  await auditLog(admin, "order.ship_cancel", number, { provider: "yandex" });
  return { ok: t("Yandex kuryeri bekor qilindi.") };
}

export async function refreshYandexCourier(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("orders");
  const number = orderNumberOf(form);
  if (!number) return { error: t("Buyurtma topilmadi.") };
  try {
    const delivery = await refreshYandexDelivery(number);
    revalidatePath(`/admin/orders/${number}`);
    return { ok: t("Holat: {status}", { status: delivery?.claimStatus ? t(yandexStatusName(delivery.claimStatus)) : "—" }) };
  } catch (err) {
    return { error: t("Yandex javobi: {message}", { message: (err as Error).message }) };
  }
}

export async function showYandexCourierPhone(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("orders");
  const number = orderNumberOf(form);
  if (!number) return { error: t("Buyurtma topilmadi.") };
  try {
    return { ok: await yandexCourierPhone(number) };
  } catch (err) {
    return { error: t("Yandex javobi: {message}", { message: (err as Error).message }) };
  }
}
