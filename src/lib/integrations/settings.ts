import "server-only";

import { eq } from "drizzle-orm";
import { BRAND } from "@/lib/brand";
import { analyticsIdsFromEnvironment, sanitizeAnalyticsIds, type AnalyticsIds } from "@/lib/analytics/config";
import { getDb, isDbConfigured } from "@/lib/db/client";
import { integrationSettings } from "@/lib/db/schema";
import { decryptIntegrationValue, encryptIntegrationValue, isIntegrationEncryptionConfigured } from "./crypto";
import { readPublicSettings, type PublicSettings } from "./site-settings";
import { smsFakeEnabled } from "@/lib/sms/fake";

export const INTEGRATION_SETTING_KEYS = [
  "operator.botToken",
  "operator.chatId",
  "email.apiKey",
  "analytics.gtmId",
  "analytics.ga4Id",
  "analytics.metaPixelId",
  "analytics.yandexMetrikaId",
  "email.from",
  "email.replyTo",
  "sms.email",
  "sms.password",
  "sms.sender",
  // Online payments (lib/payments). Ids are not secret, but they sit with the keys they belong to.
  "payme.merchantId",
  "payme.key",
  "payme.testKey",
  "click.serviceId",
  "click.merchantId",
  "click.secretKey",
  "click.merchantUserId",
  "octo.shopId",
  "octo.secret",
  // AI yordamchi (lib/assistant): the Claude API key, and which model the agent runs on.
  "assistant.apiKey",
  "assistant.model",
  // BTS Express (lib/shipping/bts): the API account; the rest of its settings are plain (site_settings "shipping.bts").
  "bts.login",
  "bts.password",
  // Yandex Delivery (lib/shipping/yandex): the account's OAuth token; the rest is plain (site_settings "shipping.yandex").
  "yandexDelivery.token",
  // 1C «Обмен с сайтом» (lib/onec): the login and password 1C's exchange node uses on the site.
  "onec.login",
  "onec.password",
] as const;

export type IntegrationSettingKey = (typeof INTEGRATION_SETTING_KEYS)[number];
export type IntegrationSettingUpdates = Partial<Record<IntegrationSettingKey, string | null>>;
export type IntegrationStoreStatus = "ready" | "database-unconfigured" | "database-error" | "encryption-key-missing" | "decrypt-error";

export interface RuntimeIntegrationSettings {
  operatorBotToken: string;
  operatorChatId: string;
  resendApiKey: string;
  emailFrom: string;
  emailReplyTo: string;
  /** Eskiz.uz account; empty email or password — SMS is not configured. */
  sms: { email: string; password: string; sender: string; transliterate: boolean };
  analytics: AnalyticsIds;
  webvisor: boolean;
  payme: { enabled: boolean; testMode: boolean; merchantId: string; key: string; testKey: string; account: string };
  click: { enabled: boolean; serviceId: string; merchantId: string; secretKey: string; merchantUserId: string };
  /** Octobank (OCTO): Visa and Mastercard, lib/payments/octo.ts. */
  octo: { enabled: boolean; testMode: boolean; shopId: string; secret: string };
  fiscal: { shippingMxik: string; shippingPackage: string; vatPercent: number; tin: string };
  /** Empty apiKey — the admin assistant is off. */
  assistant: { apiKey: string; model: string };
  /** BTS Express API account; empty — the integration cannot run. Other options: site_settings "shipping.bts" (lib/shipping/bts/server.ts). */
  bts: { login: string; password: string };
  /** Yandex Delivery; empty — no courier can be called. Other options: site_settings "shipping.yandex". */
  yandexDelivery: { token: string };
  /** The credentials 1C's exchange node sends; empty — the exchange answers «failure». */
  onec: { login: string; password: string };
}

interface LoadedSettings {
  settings: RuntimeIntegrationSettings;
  storedKeys: Set<IntegrationSettingKey>;
  storeStatus: IntegrationStoreStatus;
  publicSettings: PublicSettings;
}

const DEFAULT_EMAIL_FROM = `${BRAND.name} <no-reply@govita.uz>`;
const DEFAULT_EMAIL_REPLY_TO = BRAND.contact.email;
const ENV_ANALYTICS_IDS = analyticsIdsFromEnvironment();

const ENVIRONMENT: Record<IntegrationSettingKey, string> = {
  "operator.botToken": process.env.TELEGRAM_BOT_TOKEN?.trim() ?? "",
  "operator.chatId": process.env.TELEGRAM_CHAT_ID?.trim() ?? "",
  "email.apiKey": process.env.RESEND_API_KEY?.trim() ?? "",
  "analytics.gtmId": ENV_ANALYTICS_IDS.gtm,
  "analytics.ga4Id": ENV_ANALYTICS_IDS.ga4,
  "analytics.metaPixelId": ENV_ANALYTICS_IDS.metaPixel,
  "analytics.yandexMetrikaId": ENV_ANALYTICS_IDS.yandexMetrika,
  "email.from": process.env.EMAIL_FROM?.trim() || DEFAULT_EMAIL_FROM,
  "email.replyTo": process.env.EMAIL_REPLY_TO?.trim() || DEFAULT_EMAIL_REPLY_TO,
  "sms.email": process.env.ESKIZ_EMAIL?.trim() ?? "",
  "sms.password": process.env.ESKIZ_PASSWORD?.trim() ?? "",
  "sms.sender": process.env.ESKIZ_SENDER?.trim() ?? "",
  "payme.merchantId": process.env.PAYME_MERCHANT_ID?.trim() ?? "",
  "payme.key": process.env.PAYME_KEY?.trim() ?? "",
  "payme.testKey": process.env.PAYME_TEST_KEY?.trim() ?? "",
  "click.serviceId": process.env.CLICK_SERVICE_ID?.trim() ?? "",
  "click.merchantId": process.env.CLICK_MERCHANT_ID?.trim() ?? "",
  "click.secretKey": process.env.CLICK_SECRET_KEY?.trim() ?? "",
  "click.merchantUserId": process.env.CLICK_MERCHANT_USER_ID?.trim() ?? "",
  "octo.shopId": process.env.OCTO_SHOP_ID?.trim() ?? "",
  "octo.secret": process.env.OCTO_SECRET?.trim() ?? "",
  "assistant.apiKey": process.env.ANTHROPIC_API_KEY?.trim() ?? "",
  "assistant.model": "",
  "bts.login": process.env.BTS_LOGIN?.trim() ?? "",
  "bts.password": process.env.BTS_PASSWORD?.trim() ?? "",
  "yandexDelivery.token": process.env.YANDEX_DELIVERY_TOKEN?.trim() ?? "",
  "onec.login": process.env.ONEC_LOGIN?.trim() ?? "",
  "onec.password": process.env.ONEC_PASSWORD?.trim() ?? "",
};

/** VAT on the fiscal receipt: 12% unless the shop set another rate (0 for a VAT-exempt merchant). */
function vatPercentOf(value: string | undefined): number {
  const n = Number(value);
  return value != null && value !== "" && Number.isInteger(n) && n >= 0 && n <= 100 ? n : 12;
}

function isSettingKey(value: string): value is IntegrationSettingKey {
  return (INTEGRATION_SETTING_KEYS as readonly string[]).includes(value);
}

async function loadStoredSettings(): Promise<{
  values: Partial<Record<IntegrationSettingKey, string>>;
  keys: Set<IntegrationSettingKey>;
  status: IntegrationStoreStatus;
}> {
  if (!isDbConfigured) return { values: {}, keys: new Set(), status: "database-unconfigured" };

  let rows: { key: string; ciphertext: string }[];
  try {
    rows = await getDb().select({ key: integrationSettings.key, ciphertext: integrationSettings.ciphertext }).from(integrationSettings);
  } catch {
    // An unapplied migration should not take checkout or email delivery down;
    // environment configuration remains the safe fallback until it is applied.
    return { values: {}, keys: new Set(), status: "database-error" };
  }

  const keys = new Set(rows.map((row) => row.key).filter(isSettingKey));
  if (rows.length > 0 && !isIntegrationEncryptionConfigured()) {
    return { values: {}, keys, status: "encryption-key-missing" };
  }

  const values: Partial<Record<IntegrationSettingKey, string>> = {};
  try {
    for (const row of rows) {
      if (!isSettingKey(row.key)) continue;
      values[row.key] = decryptIntegrationValue(row.ciphertext, row.key);
    }
  } catch {
    // A wrong key or altered ciphertext must never be treated as usable data.
    return { values: {}, keys, status: "decrypt-error" };
  }
  return { values, keys, status: "ready" };
}

function adminAnalyticsAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ANALYTICS_CSP_BUILD_ENABLED === "on";
}

async function loadEffectiveSettings(): Promise<LoadedSettings> {
  const [stored, publicSettings] = await Promise.all([loadStoredSettings(), readPublicSettings()]);
  const usableStoredValues = stored.status === "ready" ? stored.values : {};
  const value = (key: IntegrationSettingKey) => usableStoredValues[key] ?? ENVIRONMENT[key];
  // Plain public settings first; older encrypted analytics overrides still count until replaced.
  const analyticsValue = (key: IntegrationSettingKey) =>
    adminAnalyticsAllowed() ? (publicSettings[key as keyof PublicSettings] ?? value(key)) : ENVIRONMENT[key];
  return {
    settings: {
      operatorBotToken: value("operator.botToken"),
      operatorChatId: value("operator.chatId"),
      resendApiKey: value("email.apiKey"),
      emailFrom: value("email.from"),
      emailReplyTo: value("email.replyTo"),
      sms: {
        email: value("sms.email"),
        password: value("sms.password"),
        sender: value("sms.sender"),
        transliterate: publicSettings["sms.transliterate"] === "on",
      },
      analytics: sanitizeAnalyticsIds({
        gtm: analyticsValue("analytics.gtmId"),
        ga4: analyticsValue("analytics.ga4Id"),
        metaPixel: analyticsValue("analytics.metaPixelId"),
        yandexMetrika: analyticsValue("analytics.yandexMetrikaId"),
      }),
      // Session recording only when switched on: it records every visitor's screen.
      webvisor: publicSettings["analytics.webvisor"] === "on",
      payme: {
        enabled: publicSettings["payments.payme"] === "on",
        testMode: publicSettings["payments.payme.test"] === "on",
        merchantId: value("payme.merchantId"),
        key: value("payme.key"),
        testKey: value("payme.testKey"),
        account: publicSettings["payments.payme.account"] || "order_id",
      },
      click: {
        enabled: publicSettings["payments.click"] === "on",
        serviceId: value("click.serviceId"),
        merchantId: value("click.merchantId"),
        secretKey: value("click.secretKey"),
        merchantUserId: value("click.merchantUserId"),
      },
      octo: {
        enabled: publicSettings["payments.octo"] === "on",
        testMode: publicSettings["payments.octo.test"] === "on",
        shopId: value("octo.shopId"),
        secret: value("octo.secret"),
      },
      fiscal: {
        shippingMxik: publicSettings["payments.shippingMxik"] ?? "",
        shippingPackage: publicSettings["payments.shippingPackage"] ?? "",
        vatPercent: vatPercentOf(publicSettings["payments.vatPercent"]),
        tin: publicSettings["payments.tin"] ?? "",
      },
      assistant: { apiKey: value("assistant.apiKey"), model: value("assistant.model") },
      bts: { login: value("bts.login"), password: value("bts.password") },
      yandexDelivery: { token: value("yandexDelivery.token") },
      onec: { login: value("onec.login"), password: value("onec.password") },
    },
    storedKeys: stored.keys,
    storeStatus: stored.status,
    publicSettings,
  };
}

/** Effective server-side settings: encrypted admin overrides, then deployment env. */
export async function getRuntimeIntegrationSettings(): Promise<RuntimeIntegrationSettings> {
  return (await loadEffectiveSettings()).settings;
}

export interface IntegrationAdminOverview {
  databaseConfigured: boolean;
  encryptionConfigured: boolean;
  storeStatus: IntegrationStoreStatus;
  operator: {
    configured: boolean;
    botTokenConfigured: boolean;
    botTokenManagedInAdmin: boolean;
    chatId: string;
    chatIdManagedInAdmin: boolean;
  };
  email: {
    configured: boolean;
    apiKeyConfigured: boolean;
    apiKeyManagedInAdmin: boolean;
    from: string;
    fromManagedInAdmin: boolean;
    replyTo: string;
    replyToManagedInAdmin: boolean;
  };
  sms: {
    configured: boolean;
    email: string;
    emailManagedInAdmin: boolean;
    passwordConfigured: boolean;
    passwordManagedInAdmin: boolean;
    sender: string;
    senderManagedInAdmin: boolean;
    transliterate: boolean;
    fake: boolean;
  };
  analytics: AnalyticsIds;
  analyticsManagedInAdmin: Record<keyof AnalyticsIds, boolean>;
  analyticsCspReady: boolean;
  webvisor: boolean;
  verification: { google: string; yandex: string; bing: string };
  payme: {
    enabled: boolean;
    testMode: boolean;
    merchantId: string;
    account: string;
    keyConfigured: boolean;
    keyManagedInAdmin: boolean;
    testKeyConfigured: boolean;
    testKeyManagedInAdmin: boolean;
  };
  click: {
    enabled: boolean;
    serviceId: string;
    merchantId: string;
    secretKeyConfigured: boolean;
    secretKeyManagedInAdmin: boolean;
    merchantUserId: string;
  };
  octo: { enabled: boolean; testMode: boolean; shopId: string; secretConfigured: boolean; secretManagedInAdmin: boolean };
  fiscal: { shippingMxik: string; shippingPackage: string; vatPercent: number; tin: string };
  assistant: { configured: boolean; keyManagedInAdmin: boolean; model: string };
  bts: { login: string; loginManagedInAdmin: boolean; passwordConfigured: boolean; passwordManagedInAdmin: boolean };
  yandexDelivery: { tokenConfigured: boolean; tokenManagedInAdmin: boolean };
  onec: { login: string; loginManagedInAdmin: boolean; passwordConfigured: boolean; passwordManagedInAdmin: boolean };
}

/** Safe-to-render status only. Secret values are deliberately not returned. */
export async function getIntegrationAdminOverview(): Promise<IntegrationAdminOverview> {
  const loaded = await loadEffectiveSettings();
  const settings = loaded.settings;
  const adminOverride = (key: IntegrationSettingKey) =>
    key.startsWith("analytics.")
      ? adminAnalyticsAllowed() && (Boolean(loaded.publicSettings[key as keyof PublicSettings]) || (loaded.storeStatus === "ready" && loaded.storedKeys.has(key)))
      : loaded.storeStatus === "ready" && loaded.storedKeys.has(key);
  return {
    databaseConfigured: isDbConfigured,
    encryptionConfigured: isIntegrationEncryptionConfigured(),
    storeStatus: loaded.storeStatus,
    operator: {
      configured: Boolean(settings.operatorBotToken && settings.operatorChatId),
      botTokenConfigured: Boolean(settings.operatorBotToken),
      botTokenManagedInAdmin: adminOverride("operator.botToken"),
      chatId: settings.operatorChatId,
      chatIdManagedInAdmin: adminOverride("operator.chatId"),
    },
    email: {
      configured: Boolean(settings.resendApiKey),
      apiKeyConfigured: Boolean(settings.resendApiKey),
      apiKeyManagedInAdmin: adminOverride("email.apiKey"),
      from: settings.emailFrom,
      fromManagedInAdmin: adminOverride("email.from"),
      replyTo: settings.emailReplyTo,
      replyToManagedInAdmin: adminOverride("email.replyTo"),
    },
    sms: {
      configured: Boolean(settings.sms.email && settings.sms.password),
      email: settings.sms.email,
      emailManagedInAdmin: adminOverride("sms.email"),
      passwordConfigured: Boolean(settings.sms.password),
      passwordManagedInAdmin: adminOverride("sms.password"),
      sender: settings.sms.sender,
      senderManagedInAdmin: adminOverride("sms.sender"),
      transliterate: settings.sms.transliterate,
      fake: smsFakeEnabled(),
    },
    analytics: settings.analytics,
    analyticsManagedInAdmin: {
      gtm: adminOverride("analytics.gtmId"),
      ga4: adminOverride("analytics.ga4Id"),
      metaPixel: adminOverride("analytics.metaPixelId"),
      yandexMetrika: adminOverride("analytics.yandexMetrikaId"),
    },
    // CSP is baked at build time; analytics settings can be changed in-panel
    // only when this build explicitly allowed all supported vendor origins.
    analyticsCspReady: adminAnalyticsAllowed(),
    webvisor: settings.webvisor,
    verification: {
      google: loaded.publicSettings["verify.google"] ?? process.env.GOOGLE_SITE_VERIFICATION ?? "",
      yandex: loaded.publicSettings["verify.yandex"] ?? process.env.YANDEX_VERIFICATION ?? "",
      bing: loaded.publicSettings["verify.bing"] ?? "",
    },
    payme: {
      enabled: settings.payme.enabled,
      testMode: settings.payme.testMode,
      merchantId: settings.payme.merchantId,
      account: settings.payme.account,
      keyConfigured: Boolean(settings.payme.key),
      keyManagedInAdmin: adminOverride("payme.key"),
      testKeyConfigured: Boolean(settings.payme.testKey),
      testKeyManagedInAdmin: adminOverride("payme.testKey"),
    },
    click: {
      enabled: settings.click.enabled,
      serviceId: settings.click.serviceId,
      merchantId: settings.click.merchantId,
      secretKeyConfigured: Boolean(settings.click.secretKey),
      secretKeyManagedInAdmin: adminOverride("click.secretKey"),
      merchantUserId: settings.click.merchantUserId,
    },
    octo: {
      enabled: settings.octo.enabled,
      testMode: settings.octo.testMode,
      shopId: settings.octo.shopId,
      secretConfigured: Boolean(settings.octo.secret),
      secretManagedInAdmin: adminOverride("octo.secret"),
    },
    fiscal: settings.fiscal,
    assistant: {
      configured: Boolean(settings.assistant.apiKey),
      keyManagedInAdmin: adminOverride("assistant.apiKey"),
      model: settings.assistant.model,
    },
    bts: {
      login: settings.bts.login,
      loginManagedInAdmin: adminOverride("bts.login"),
      passwordConfigured: Boolean(settings.bts.password),
      passwordManagedInAdmin: adminOverride("bts.password"),
    },
    yandexDelivery: { tokenConfigured: Boolean(settings.yandexDelivery.token), tokenManagedInAdmin: adminOverride("yandexDelivery.token") },
    onec: {
      login: settings.onec.login,
      loginManagedInAdmin: adminOverride("onec.login"),
      passwordConfigured: Boolean(settings.onec.password),
      passwordManagedInAdmin: adminOverride("onec.password"),
    },
  };
}

/** Saves or removes encrypted admin overrides as one transaction. */
export async function saveIntegrationSettings(updates: IntegrationSettingUpdates, adminUserId: number | null): Promise<void> {
  if (!isDbConfigured) throw new Error("DATABASE_URL is not configured");
  if (!isIntegrationEncryptionConfigured()) {
    throw new Error("INTEGRATION_ENCRYPTION_KEY is missing or invalid");
  }

  const db = getDb();
  await db.transaction(async (tx) => {
    for (const [key, value] of Object.entries(updates) as [IntegrationSettingKey, string | null][]) {
      if (value === null) {
        await tx.delete(integrationSettings).where(eq(integrationSettings.key, key));
        continue;
      }
      const ciphertext = encryptIntegrationValue(value, key);
      await tx
        .insert(integrationSettings)
        .values({ key, ciphertext, updatedBy: adminUserId })
        .onConflictDoUpdate({
          target: integrationSettings.key,
          set: { ciphertext, updatedBy: adminUserId, updatedAt: new Date() },
        });
    }
  });
}
