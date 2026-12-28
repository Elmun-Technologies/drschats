"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog, auditTarget } from "@/lib/admin/audit";
import { getEmailConfig } from "@/lib/email/config";
import { isIntegrationEncryptionConfigured } from "@/lib/integrations/crypto";
import { getRuntimeIntegrationSettings, saveIntegrationSettings, type IntegrationSettingUpdates } from "@/lib/integrations/settings";
import { SITE_SETTINGS_TAG, savePublicSettings, verificationCode } from "@/lib/integrations/site-settings";
import { hasReceiptCodes } from "@/lib/payments/fiscal";
import { octoKeysRefused } from "@/lib/payments/octo-server";
import type { FormState } from "./catalog";
import { t } from "@/lib/admin/i18n/server";
import { ASSISTANT_MODELS, DEFAULT_ASSISTANT_MODEL, type AssistantModel } from "@/lib/assistant/config";

/** Zod messages are written in Uzbek at module level; they are translated when returned. */
function issue(error: z.ZodError): string | undefined {
  const message = error.issues[0]?.message;
  return message ? t(message) : undefined;
}

function formString(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

const botToken = z.string().trim().max(256).regex(/^$|^\d{5,}:[A-Za-z0-9_-]{20,}$/, "Telegram bot token formati notoʻgʻri.");
const chatId = z.string().trim().max(40).regex(/^$|-?\d{3,20}$/, "Chat ID raqamli Telegram ID boʻlishi kerak.");

const operatorSchema = z.object({
  botToken,
  chatId,
  clearBotToken: z.boolean(),
  clearChatId: z.boolean(),
}).superRefine((value, context) => {
  if (value.clearBotToken && value.botToken) context.addIssue({ code: "custom", message: t("Tokenni kiriting yoki oʻchirishni tanlang — ikkalasini birga emas."), path: ["botToken"] });
  if (value.clearChatId && value.chatId) context.addIssue({ code: "custom", message: t("Chat IDni kiriting yoki oʻchirishni tanlang — ikkalasini birga emas."), path: ["chatId"] });
});

function validSender(value: string): boolean {
  const match = value.match(/^(.+?)\s*<([^<>]+)>$/);
  const address = match ? match[2] : value;
  if (match && (!match[1].trim() || /[<>]/.test(match[1]))) return false;
  return z.string().email().safeParse(address).success;
}

const sender = z.string().trim().max(180).refine((value) => !value || validSender(value), "Yuboruvchi emaili yoki Ism <email> formatini kiriting.");
const replyTo = z.string().trim().max(254).refine((value) => !value || z.string().email().safeParse(value).success, "Javob emaili notoʻgʻri.");
const resendKey = z.string().trim().max(256).regex(/^$|^re_[A-Za-z0-9_-]{10,}$/, "Resend API kaliti re_ bilan boshlanishi kerak.");
const analyticsSchema = z.object({
  gtm: z.string().trim().max(40).regex(/^$|^GTM-[A-Z0-9]+$/i, "GTM ID GTM- bilan boshlansin."),
  ga4: z.string().trim().max(40).regex(/^$|^G-[A-Z0-9]+$/i, "GA4 ID G- bilan boshlansin."),
  metaPixel: z.string().trim().max(20).regex(/^$|^\d{5,20}$/, "Meta Pixel ID faqat raqamlardan iborat."),
  yandexMetrika: z.string().trim().max(20).regex(/^$|^\d{1,20}$/, "Yandex Metrika ID faqat raqamlardan iborat."),
});

const emailSchema = z.object({
  apiKey: resendKey,
  from: sender,
  replyTo,
  clearApiKey: z.boolean(),
  clearFrom: z.boolean(),
  clearReplyTo: z.boolean(),
}).superRefine((value, context) => {
  if (value.clearApiKey && value.apiKey) context.addIssue({ code: "custom", message: t("API kalitini kiriting yoki oʻchirishni tanlang — ikkalasini birga emas."), path: ["apiKey"] });
  if (value.clearFrom && value.from) context.addIssue({ code: "custom", message: t("Yuboruvchi manzilini kiriting yoki oʻchirishni tanlang — ikkalasini birga emas."), path: ["from"] });
  if (value.clearReplyTo && value.replyTo) context.addIssue({ code: "custom", message: t("Javob manzilini kiriting yoki oʻchirishni tanlang — ikkalasini birga emas."), path: ["replyTo"] });
});

function saveErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (message.includes("INTEGRATION_ENCRYPTION_KEY")) {
    return t("Deploy sozlamalarida INTEGRATION_ENCRYPTION_KEY ni 64 ta hex belgili maxfiy qiymat bilan sozlang.");
  }
  if (message.includes("DATABASE_URL")) return t("Admin bazasi sozlanmagan.");
  return t("Saqlab boʻlmadi. Database migratsiyasini tekshiring va qayta urinib koʻring.");
}

function integrationSettingsError(): FormState | null {
  if (!isIntegrationEncryptionConfigured()) {
    return { error: t("Avval deploy sozlamalarida INTEGRATION_ENCRYPTION_KEY ni 64 ta hex belgili maxfiy qiymat bilan sozlang.") };
  }
  return null;
}

export async function saveAnalyticsIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  if (process.env.NODE_ENV === "production" && process.env.ANALYTICS_CSP_BUILD_ENABLED !== "on") {
    return { error: t("Bu build analitika hostlarini CSPʼda ochmagan. Deployʼda ADMIN_ANALYTICS_CSP=on bilan qayta build qiling (fly.tomlʼda allaqachon yoqilgan — keyingi deployʼdan keyin ishlaydi).") };
  }
  const parsed = analyticsSchema.safeParse({
    gtm: formString(form, "gtm"),
    ga4: formString(form, "ga4"),
    metaPixel: formString(form, "metaPixel"),
    yandexMetrika: formString(form, "yandexMetrika"),
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Analitika IDʼlarini tekshiring.") };

  try {
    await savePublicSettings(
      {
        "analytics.gtmId": parsed.data.gtm.toUpperCase() || null,
        "analytics.ga4Id": parsed.data.ga4.toUpperCase() || null,
        "analytics.metaPixelId": parsed.data.metaPixel || null,
        "analytics.yandexMetrikaId": parsed.data.yandexMetrika || null,
        "analytics.webvisor": form.get("webvisor") === "on" ? "on" : "off",
      },
      admin.id,
    );
    // Older builds kept these encrypted; clear them so one place holds the truth.
    if (isIntegrationEncryptionConfigured()) {
      await saveIntegrationSettings({ "analytics.gtmId": null, "analytics.ga4Id": null, "analytics.metaPixelId": null, "analytics.yandexMetrikaId": null }, admin.id).catch(() => {});
    }
  } catch {
    return { error: t("Saqlab boʻlmadi. Bazada 0006 migratsiyasi qoʻllanganini tekshiring.") };
  }
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: t("Saqlandi. Saytning keyingi sahifa yuklanishlari yangi teglar bilan ishlaydi.") };
}

const verificationSchema = z.object({ google: z.string().max(400), yandex: z.string().max(400), bing: z.string().max(400) });

export async function saveVerificationCodes(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = verificationSchema.safeParse({ google: formString(form, "google"), yandex: formString(form, "yandex"), bing: formString(form, "bing") });
  if (!parsed.success) return { error: t("Kodlar juda uzun.") };
  const codes = { google: verificationCode(parsed.data.google), yandex: verificationCode(parsed.data.yandex), bing: verificationCode(parsed.data.bing) };
  for (const key of ["google", "yandex", "bing"] as const) {
    if (parsed.data[key] && !codes[key]) return { error: t("{name} kodi notoʻgʻri. Meta tegni toʻliq yoki faqat content=\"…\" qiymatini joylang.", { name: key === "google" ? "Google" : key === "yandex" ? "Yandex" : "Bing" }) };
  }
  try {
    await savePublicSettings({ "verify.google": codes.google || null, "verify.yandex": codes.yandex || null, "verify.bing": codes.bing || null }, admin.id);
  } catch {
    return { error: t("Saqlab boʻlmadi. Bazada 0006 migratsiyasi qoʻllanganini tekshiring.") };
  }
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/admin/integrations");
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: t("Saqlandi. Tasdiqlash meta-tegi saytning barcha sahifalarida chiqadi — endi Search Console / Webmasterʼda «Tasdiqlash» tugmasini bosing.") };
}

export async function saveOperatorIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = operatorSchema.safeParse({
    botToken: formString(form, "botToken"),
    chatId: formString(form, "chatId"),
    clearBotToken: form.get("clearBotToken") === "on",
    clearChatId: form.get("clearChatId") === "on",
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Telegram sozlamalarini tekshiring.") };
  const unavailable = integrationSettingsError();
  if (unavailable) return unavailable;

  const updates: IntegrationSettingUpdates = {};
  if (parsed.data.clearBotToken) updates["operator.botToken"] = null;
  else if (parsed.data.botToken) updates["operator.botToken"] = parsed.data.botToken;
  if (parsed.data.clearChatId) updates["operator.chatId"] = null;
  else if (parsed.data.chatId) updates["operator.chatId"] = parsed.data.chatId;
  if (Object.keys(updates).length === 0) return { error: t("Saqlash uchun qiymat kiriting yoki oʻchirish belgisini tanlang.") };

  try {
    await saveIntegrationSettings(updates, admin.id);
  } catch (error) {
    return { error: saveErrorMessage(error) };
  }
  revalidatePath("/admin/integrations");
  revalidatePath("/admin/marketing");
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: t("Telegram operator sozlamalari saqlandi. Yangi xabarlar shu konfiguratsiyadan foydalanadi.") };
}

export async function saveEmailIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = emailSchema.safeParse({
    apiKey: formString(form, "apiKey"),
    from: formString(form, "from"),
    replyTo: formString(form, "replyTo"),
    clearApiKey: form.get("clearApiKey") === "on",
    clearFrom: form.get("clearFrom") === "on",
    clearReplyTo: form.get("clearReplyTo") === "on",
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Email sozlamalarini tekshiring.") };
  const unavailable = integrationSettingsError();
  if (unavailable) return unavailable;

  const updates: IntegrationSettingUpdates = {};
  if (parsed.data.clearApiKey) updates["email.apiKey"] = null;
  else if (parsed.data.apiKey) updates["email.apiKey"] = parsed.data.apiKey;
  if (parsed.data.clearFrom) updates["email.from"] = null;
  else if (parsed.data.from) updates["email.from"] = parsed.data.from;
  if (parsed.data.clearReplyTo) updates["email.replyTo"] = null;
  else if (parsed.data.replyTo) updates["email.replyTo"] = parsed.data.replyTo;
  if (Object.keys(updates).length === 0) return { error: t("Saqlash uchun qiymat kiriting yoki oʻchirish belgisini tanlang.") };

  try {
    await saveIntegrationSettings(updates, admin.id);
  } catch (error) {
    return { error: saveErrorMessage(error) };
  }
  revalidatePath("/admin/integrations");
  revalidatePath("/admin/marketing");
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: t("Email sozlamalari saqlandi. Yangi xatlar ushbu server konfiguratsiyasidan foydalanadi.") };
}

/** Validates both the bot token and that the bot can resolve the operator chat. */
export async function testOperatorTelegramConnection(_: FormState, _form: FormData): Promise<FormState> {
  await requireAdmin("integrations");
  const { operatorBotToken: token, operatorChatId: chatId } = await getRuntimeIntegrationSettings();
  if (!token || !chatId) return { error: t("Avval Telegram bot tokeni va operator chat IDʼni saqlang.") };

  try {
    const botResponse = await fetch(`https://api.telegram.org/bot${token}/getMe`, { signal: AbortSignal.timeout(5000) });
    const bot = await botResponse.json().catch(() => null) as { ok?: boolean; result?: { username?: string } } | null;
    if (!botResponse.ok || !bot?.ok) return { error: t("Telegram bot tokeni qabul qilinmadi. Tokenni tekshirib qayta saqlang.") };

    const chatResponse = await fetch(`https://api.telegram.org/bot${token}/getChat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId }),
      signal: AbortSignal.timeout(5000),
    });
    const chat = await chatResponse.json().catch(() => null) as { ok?: boolean } | null;
    if (!chatResponse.ok || !chat?.ok) return { error: t("Bot tokeni toʻgʻri, ammo Telegram shu chat IDʼni topmadi yoki bot chatni koʻra olmaydi.") };
    const botName = bot.result?.username ? `@${bot.result.username}` : "bot";
    return { ok: t("{bot} va operator chat Telegramʼda topildi. Bu tekshiruv xabar yuborish ruxsatini sinamaydi.", { bot: botName }) };
  } catch {
    return { error: t("Telegram API bilan bogʻlanib boʻlmadi; token oshkor qilinmadi. Keyinroq qayta urinib koʻring.") };
  }
}

const testEmailSchema = z.string().trim().email("Test uchun toʻgʻri email manzilini kiriting.").max(254);

/** Sends one explicit, non-marketing test message to the recipient entered by the admin. */
export async function sendResendTestEmail(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("integrations");
  const parsedRecipient = testEmailSchema.safeParse(formString(form, "testRecipient"));
  if (!parsedRecipient.success) return { error: issue(parsedRecipient.error) ?? t("Email manzilini tekshiring.") };

  const email = await getEmailConfig();
  if (!email.apiKey) return { error: t("Resend API key sozlanmagan. Avval uni saqlang.") };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${email.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: email.from,
        to: [parsedRecipient.data],
        reply_to: email.replyTo,
        subject: "Go Vita admin — test xabari",
        text: "Bu Go Vita admin panelidan yuborilgan test xabari. Marketing yoki reklama mazmuni yoʻq.",
        html: "<p>Bu Go Vita admin panelidan yuborilgan test xabari.</p><p>Marketing yoki reklama mazmuni yoʻq.</p>",
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      if (response.status === 401) return { error: t("Resend API key qabul qilinmadi. Kalitni tekshiring.") };
      if (response.status === 403 || response.status === 422) return { error: t("Resend soʻrovni rad etdi. From domeni tasdiqlangani va sender sozlamalarini tekshiring.") };
      return { error: t("Resend test xatini qabul qilmadi (HTTP {status}).", { status: response.status }) };
    }
    const result = await response.json().catch(() => null) as { id?: string } | null;
    return { ok: result?.id ? t("Resend test soʻrovini qabul qildi ({id}). Xat inboxga yetganini qabul qiluvchi manzilda tekshiring.", { id: result.id }) : t("Resend test soʻrovini qabul qildi. Xat inboxga yetganini qabul qiluvchi manzilda tekshiring.") };
  } catch {
    return { error: t("Resend API bilan bogʻlanib boʻlmadi. Keyinroq qayta urinib koʻring.") };
  }
}

const smsSchema = z.object({
  email: z.string().trim().max(254).refine((value) => !value || z.string().email().safeParse(value).success, "Eskiz hisobi emailini kiriting."),
  password: z.string().max(256),
  sender: z.string().trim().max(11).regex(/^$|^[A-Za-z0-9 ._-]{3,11}$/, "Yuboruvchi nomi 3–11 lotin harf yoki raqam (masalan 4546 yoki GoVita)."),
  clearEmail: z.boolean(),
  clearPassword: z.boolean(),
  clearSender: z.boolean(),
});

export async function saveSmsIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const password = form.get("password");
  const parsed = smsSchema.safeParse({
    email: formString(form, "email"),
    password: typeof password === "string" ? password : "",
    sender: formString(form, "sender"),
    clearEmail: form.get("clearEmail") === "on",
    clearPassword: form.get("clearPassword") === "on",
    clearSender: form.get("clearSender") === "on",
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("SMS sozlamalarini tekshiring.") };

  const updates: IntegrationSettingUpdates = {};
  if (parsed.data.clearEmail) updates["sms.email"] = null;
  else if (parsed.data.email) updates["sms.email"] = parsed.data.email;
  if (parsed.data.clearPassword) updates["sms.password"] = null;
  else if (parsed.data.password) updates["sms.password"] = parsed.data.password;
  if (parsed.data.clearSender) updates["sms.sender"] = null;
  else if (parsed.data.sender) updates["sms.sender"] = parsed.data.sender;

  if (Object.keys(updates).length > 0) {
    const unavailable = integrationSettingsError();
    if (unavailable) return unavailable;
    try {
      await saveIntegrationSettings(updates, admin.id);
    } catch (error) {
      return { error: saveErrorMessage(error) };
    }
  }
  try {
    await savePublicSettings({ "sms.transliterate": form.get("transliterate") === "on" ? "on" : null }, admin.id);
  } catch {
    return { error: t("Saqlab boʻlmadi. Bazada migratsiyalar qoʻllanganini tekshiring.") };
  }
  revalidatePath("/admin/integrations");
  // Pages promise the automatic first-order discount only where SMS can prove the phone (lib/promo/offer.ts).
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: t("SMS sozlamalari saqlandi. Ulanishni «Test SMS yuborish» bilan tekshiring.") };
}

const testPhone = z
  .string()
  .trim()
  .transform((value) => value.replace(/\D/g, ""))
  .refine((digits) => /^(998)?\d{9}$/.test(digits), "Oʻzbekiston raqamini kiriting: +998 90 123 45 67");

/** One plain test SMS to a number the admin typed; not stored in the outbox and not marketing. */
export async function sendTestSms(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("integrations");
  const parsed = testPhone.safeParse(formString(form, "testPhone"));
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Raqamni tekshiring.") };
  const { resolveSmsProvider } = await import("@/lib/sms");
  const { provider } = await resolveSmsProvider();
  if (!provider) return { error: t("SMS sozlanmagan. Avval Eskiz email va parolini saqlang.") };
  // Until Eskiz approves the account's templates it accepts only its own test text.
  const text = formString(form, "testText") || "Bu Eskiz dan test";
  const result = await provider.send(`+998${parsed.data.slice(-9)}`, text.slice(0, 300));
  if (result.ok) {
    const accepted = result.id ? t("SMS qabul qilindi (id {id}). Telefoningizni tekshiring.", { id: result.id }) : t("SMS qabul qilindi. Telefoningizni tekshiring.");
    return { ok: provider.name === "fake" ? t("Sinov rejimi (SMS_FAKE): {text}", { text: accepted }) : accepted };
  }
  if (result.error === "eskiz_login_rejected") return { error: t("Eskiz email yoki parolni qabul qilmadi.") };
  return { error: t("SMS yuborilmadi: {error}", { error: String(result.error) }) };
}

/* ---------- online payments (lib/payments) ---------- */

const secretField = z.string().max(256).regex(/^[\x21-\x7e]*$/, "Kalitda boʻsh joy yoki notoʻgʻri belgi bor — toʻlov tizimi kabinetidan qayta nusxalang.");

const paymeSchema = z.object({
  merchantId: z.string().trim().max(64).regex(/^$|^[A-Za-z0-9]{8,64}$/, "Merchant ID — Payme Business kabinetidagi kassa IDʼsi (lotin harf va raqamlar)."),
  key: secretField,
  testKey: secretField,
  account: z.string().trim().max(32).regex(/^[a-z][a-z0-9_]{1,31}$/, "Hisob maydoni nomi lotin kichik harflarda (masalan order_id)."),
  enabled: z.boolean(),
  testMode: z.boolean(),
  clearKey: z.boolean(),
  clearTestKey: z.boolean(),
});

export async function savePaymeIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const raw = (k: string) => (typeof form.get(k) === "string" ? (form.get(k) as string).trim() : "");
  const parsed = paymeSchema.safeParse({
    merchantId: formString(form, "merchantId"),
    key: raw("key"),
    testKey: raw("testKey"),
    account: formString(form, "account") || "order_id",
    enabled: form.get("enabled") === "on",
    testMode: form.get("testMode") === "on",
    clearKey: form.get("clearKey") === "on",
    clearTestKey: form.get("clearTestKey") === "on",
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Payme sozlamalarini tekshiring.") };
  const d = parsed.data;

  const updates: IntegrationSettingUpdates = { "payme.merchantId": d.merchantId || null };
  if (d.clearKey) updates["payme.key"] = null;
  else if (d.key) updates["payme.key"] = d.key;
  if (d.clearTestKey) updates["payme.testKey"] = null;
  else if (d.testKey) updates["payme.testKey"] = d.testKey;

  const current = (await getRuntimeIntegrationSettings()).payme;
  const key = d.testMode ? (d.clearTestKey ? "" : d.testKey || current.testKey) : (d.clearKey ? "" : d.key || current.key);
  if (d.enabled && (!d.merchantId || !key)) {
    return { error: d.testMode ? t("Test rejimida yoqish uchun Merchant ID va test kaliti kerak.") : t("Yoqish uchun Merchant ID va kassa kaliti kerak.") };
  }

  const unavailable = integrationSettingsError();
  if (unavailable) return unavailable;
  try {
    await saveIntegrationSettings(updates, admin.id);
    await savePublicSettings(
      { "payments.payme": d.enabled ? "on" : null, "payments.payme.test": d.testMode ? "on" : null, "payments.payme.account": d.account === "order_id" ? null : d.account },
      admin.id,
    );
  } catch (error) {
    return { error: saveErrorMessage(error) };
  }
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: d.enabled ? (d.testMode ? t("Saqlandi. Payme test rejimida yoqildi — checkoutʼda koʻrinadi.") : t("Saqlandi. Payme yoqildi — checkoutʼda koʻrinadi.")) : t("Saqlandi. Payme oʻchiq — checkoutʼda koʻrinmaydi.") };
}

const clickSchema = z.object({
  serviceId: z.string().trim().max(20).regex(/^$|^\d{1,20}$/, "Service ID faqat raqamlardan iborat."),
  merchantId: z.string().trim().max(20).regex(/^$|^\d{1,20}$/, "Merchant ID faqat raqamlardan iborat."),
  merchantUserId: z.string().trim().max(20).regex(/^$|^\d{1,20}$/, "Merchant user ID faqat raqamlardan iborat."),
  secretKey: secretField,
  enabled: z.boolean(),
  clearSecretKey: z.boolean(),
});

export async function saveClickIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const secret = form.get("secretKey");
  const parsed = clickSchema.safeParse({
    serviceId: formString(form, "serviceId"),
    merchantId: formString(form, "merchantId"),
    merchantUserId: formString(form, "merchantUserId"),
    secretKey: typeof secret === "string" ? secret.trim() : "",
    enabled: form.get("enabled") === "on",
    clearSecretKey: form.get("clearSecretKey") === "on",
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Click sozlamalarini tekshiring.") };
  const d = parsed.data;

  const updates: IntegrationSettingUpdates = {
    "click.serviceId": d.serviceId || null,
    "click.merchantId": d.merchantId || null,
    "click.merchantUserId": d.merchantUserId || null,
  };
  if (d.clearSecretKey) updates["click.secretKey"] = null;
  else if (d.secretKey) updates["click.secretKey"] = d.secretKey;
  const current = (await getRuntimeIntegrationSettings()).click;
  const secretKey = d.clearSecretKey ? "" : d.secretKey || current.secretKey;
  if (d.enabled && (!d.serviceId || !d.merchantId || !secretKey)) return { error: t("Yoqish uchun Service ID, Merchant ID va Secret key kerak.") };

  const unavailable = integrationSettingsError();
  if (unavailable) return unavailable;
  try {
    await saveIntegrationSettings(updates, admin.id);
    await savePublicSettings({ "payments.click": d.enabled ? "on" : null }, admin.id);
  } catch (error) {
    return { error: saveErrorMessage(error) };
  }
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: d.enabled ? t("Saqlandi. Click yoqildi — checkoutʼda koʻrinadi.") : t("Saqlandi. Click oʻchiq — checkoutʼda koʻrinmaydi.") };
}

const octoSchema = z.object({
  shopId: z.string().trim().max(12).regex(/^$|^[1-9]\d{0,11}$/, "Doʻkon ID faqat raqamlardan iborat."),
  secret: secretField,
  enabled: z.boolean(),
  testMode: z.boolean(),
  clearSecret: z.boolean(),
});

export async function saveOctoIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const given = form.get("secret");
  const parsed = octoSchema.safeParse({
    shopId: formString(form, "shopId"),
    secret: typeof given === "string" ? given.trim() : "",
    enabled: form.get("enabled") === "on",
    testMode: form.get("testMode") === "on",
    clearSecret: form.get("clearSecret") === "on",
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Octobank sozlamalarini tekshiring.") };
  const d = parsed.data;

  const updates: IntegrationSettingUpdates = { "octo.shopId": d.shopId || null };
  if (d.clearSecret) updates["octo.secret"] = null;
  else if (d.secret) updates["octo.secret"] = d.secret;
  const { octo: current, fiscal } = await getRuntimeIntegrationSettings();
  const secret = d.clearSecret ? "" : d.secret || current.secret;
  if (d.enabled && (!d.shopId || !secret)) return { error: t("Yoqish uchun doʻkon ID va maxfiy kalit kerak.") };
  // Octobank builds the receipt from these: without them every payment would be refused.
  if (d.enabled && (!fiscal.tin || !hasReceiptCodes(fiscal.shippingMxik, fiscal.shippingPackage))) {
    return { error: t("Avval «Fiskal chek» blokida kompaniya STIRi, yetkazish MXIK va qadoq kodini saqlang.") };
  }

  const unavailable = integrationSettingsError();
  if (unavailable) return unavailable;
  try {
    await saveIntegrationSettings(updates, admin.id);
    await savePublicSettings({ "payments.octo": d.enabled ? "on" : null, "payments.octo.test": d.testMode ? "on" : null }, admin.id);
  } catch (error) {
    return { error: saveErrorMessage(error) };
  }
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  await auditLog(admin, "integration.save", auditTarget(form));
  if (d.shopId && secret && (await octoKeysRefused({ shopId: d.shopId, secret }))) {
    return { error: t("Saqlandi, lekin Octobank doʻkon ID yoki maxfiy kalitni qabul qilmadi. Ikkalasini bank yuborgan xat bilan solishtiring.") };
  }
  if (!d.enabled) return { ok: t("Saqlandi. Octobank oʻchiq — checkoutʼda koʻrinmaydi.") };
  return { ok: d.testMode ? t("Saqlandi. Test rejimi yoqildi — quyidagi sinov havolasini oching.") : t("Saqlandi. Visa va Mastercard yoqildi — checkoutʼda koʻrinadi.") };
}

const fiscalSchema = z.object({
  shippingMxik: z.string().trim().regex(/^$|^\d{17}$/, "MXIK kodi 17 ta raqam (tasnif.soliq.uz)."),
  shippingPackage: z.string().trim().regex(/^$|^\d{1,20}$/, "Qadoq kodi faqat raqamlar."),
  vatPercent: z.string().trim().regex(/^(\d{1,2}|100)$/, "QQS foizi 0–100 butun son."),
  tin: z.string().trim().regex(/^$|^\d{9}$/, "STIR (INN) 9 ta raqam."),
});

export async function saveFiscalSettings(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const parsed = fiscalSchema.safeParse({
    shippingMxik: formString(form, "shippingMxik"),
    shippingPackage: formString(form, "shippingPackage"),
    vatPercent: formString(form, "vatPercent") || "12",
    tin: formString(form, "tin"),
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Fiskal sozlamalarni tekshiring.") };
  try {
    await savePublicSettings(
      {
        "payments.shippingMxik": parsed.data.shippingMxik || null,
        "payments.shippingPackage": parsed.data.shippingPackage || null,
        "payments.vatPercent": parsed.data.vatPercent === "12" ? null : parsed.data.vatPercent,
        "payments.tin": parsed.data.tin || null,
      },
      admin.id,
    );
  } catch {
    return { error: t("Saqlab boʻlmadi. Bazada migratsiyalar qoʻllanganini tekshiring.") };
  }
  revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
  revalidatePath("/admin/integrations");
  await auditLog(admin, "integration.save", auditTarget(form));
  return { ok: t("Saqlandi. Keyingi onlayn toʻlovlar chekida shu kodlar ishlatiladi.") };
}

/* ---------- AI yordamchi (lib/assistant) ---------- */

const assistantSchema = z.object({
  apiKey: z.string().trim().max(256).regex(/^$|^sk-ant-[A-Za-z0-9_-]{20,}$/, "Anthropic API kaliti sk-ant- bilan boshlanadi — console.anthropic.com dan nusxalang."),
  model: z.enum(ASSISTANT_MODELS.map((m) => m.id) as [AssistantModel, ...AssistantModel[]]),
  clearApiKey: z.boolean(),
});

export async function saveAssistantIntegration(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("integrations");
  const key = form.get("apiKey");
  const parsed = assistantSchema.safeParse({
    apiKey: typeof key === "string" ? key : "",
    model: formString(form, "model") || DEFAULT_ASSISTANT_MODEL,
    clearApiKey: form.get("clearApiKey") === "on",
  });
  if (!parsed.success) return { error: issue(parsed.error) ?? t("Maydonlarni tekshiring.") };
  const unavailable = integrationSettingsError();
  if (unavailable) return unavailable;
  const updates: IntegrationSettingUpdates = { "assistant.model": parsed.data.model };
  if (parsed.data.clearApiKey) updates["assistant.apiKey"] = null;
  else if (parsed.data.apiKey) updates["assistant.apiKey"] = parsed.data.apiKey;
  try {
    await saveIntegrationSettings(updates, admin.id);
  } catch (error) {
    return { error: saveErrorMessage(error) };
  }
  revalidatePath("/admin/integrations");
  revalidatePath("/admin/assistant");
  await auditLog(admin, "integration.save", "assistant", { model: parsed.data.model, key: parsed.data.clearApiKey ? "cleared" : parsed.data.apiKey ? "set" : "unchanged" });
  return { ok: t("Saqlandi. Yordamchi: /admin/assistant") };
}
