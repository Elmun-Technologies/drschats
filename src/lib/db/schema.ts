import { bigint, bigserial, boolean, integer, jsonb, numeric, pgTable, serial, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { L, RawProduct } from "@/lib/shopflow/mock";
import type { OrderRequest } from "@/lib/shopflow/types";

/*
  Mirrors db/migrations/*.sql — the SQL files are the source of truth and
  are what runs; this file only types the queries. Change both together.
*/

/** The localised half of a product: everything a shopper reads in their language. */
export type ProductContent = Pick<
  RawProduct,
  | "name" | "tagline" | "description" | "highlights" | "benefits" | "ingredients"
  | "howToUse" | "faq" | "badges" | "servings" | "origin" | "searchAliases"
>;

/** Package facts (0018): contraindications, shelf life and storage, per language. */
export type ProductFacts = Partial<Record<"contraindications" | "shelfLife" | "storage", L>>;

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<L>().notNull(),
  description: jsonb("description").$type<L>().notNull(),
  image: text("image"),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const brands = pgTable("brands", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  categorySlug: text("category_slug"),
  brandSlug: text("brand_slug"),
  price: integer("price").notNull(),
  oldPrice: integer("old_price"),
  saleEndsAt: timestamp("sale_ends_at", { withTimezone: true }),
  inStock: boolean("in_stock").notNull().default(true),
  /** null = not tracked (0009); when tracked, in_stock follows it. */
  stockQty: integer("stock_qty"),
  /** Per-product "kam qoldi" threshold; null = the site default. */
  lowStockAt: integer("low_stock_at"),
  /** 0015: MXIK (IKPU) and package code for the fiscal receipt Payme prints. */
  mxikCode: text("mxik_code"),
  packageCode: text("package_code"),
  /** 0018: package facts shown on the product page only when filled. */
  facts: jsonb("facts").$type<ProductFacts | null>(),
  registrationNumber: text("registration_number"),
  kind: text("kind").$type<"core" | "addon" | "unlisted">().notNull().default("core"),
  sort: integer("sort").notNull().default(0),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  cutout: text("cutout"),
  unit: jsonb("unit").$type<{ count: number; unit: "tablet" | "capsule" } | null>(),
  content: jsonb("content").$type<ProductContent>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Channel an order came from — the website or one of the bot's two storefronts. */
export const ORDER_SOURCES = ["site", "telegram_bot", "telegram_mini"] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

export const orders = pgTable("orders", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  number: text("number"),
  status: text("status").$type<OrderStatus>().notNull().default("new"),
  total: integer("total").notNull(),
  customer: jsonb("customer").$type<OrderRequest["customer"]>().notNull(),
  delivery: jsonb("delivery").$type<OrderRequest["delivery"]>().notNull(),
  payment: jsonb("payment").$type<OrderRequest["payment"]>(),
  items: jsonb("items").$type<OrderRequest["items"]>().notNull(),
  totals: jsonb("totals").$type<OrderRequest["totals"]>().notNull(),
  locale: text("locale").notNull(),
  attribution: jsonb("attribution").$type<OrderRequest["attribution"]>(),
  adminNote: text("admin_note"),
  telegramChatId: bigint("telegram_chat_id", { mode: "number" }),
  visitorId: uuid("visitor_id"),
  promoCode: text("promo_code"),
  /** Which channel sold the order (0012). */
  source: text("source").$type<OrderSource>().notNull().default("site"),
  /** 0015: unpaid (cash, or not yet), pending (at a gateway), paid, refunded. */
  paymentStatus: text("payment_status").$type<PaymentStatus>().notNull().default("unpaid"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  /** 0020: the operator's Telegram ping; null = not delivered yet (the worker retries). */
  operatorNotifiedAt: timestamp("operator_notified_at", { withTimezone: true }),
  operatorNotifyAttempts: smallint("operator_notify_attempts").notNull().default(0),
  /** 0018: one order per checkout form session (a retry returns the first order). */
  idempotencyKey: text("idempotency_key"),
  /** 0044: handed to 1C by sale/query, and confirmed by sale/success (lib/onec). */
  onecSentAt: timestamp("onec_sent_at", { withTimezone: true }),
  onecExportedAt: timestamp("onec_exported_at", { withTimezone: true }),
  /** 0062: the doctor credited with the order (lib/doctors), and how: qr | code | phone. */
  doctorCode: text("doctor_code"),
  doctorVia: text("doctor_via").$type<DoctorVia>(),
  /** 0060: the operator's payment reminders for an unpaid online order (lib/orders/payment-reminder.ts). */
  paymentReminders: smallint("payment_reminders").notNull().default(0),
  paymentRemindedAt: timestamp("payment_reminded_at", { withTimezone: true }),
  paymentRemindedVia: text("payment_reminded_via").$type<"telegram" | "sms">(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Doctor QR referrals — db/migrations/0062_doctor_referrals.sql */
export const DOCTOR_VIAS = ["qr", "code", "phone"] as const;
export type DoctorVia = (typeof DOCTOR_VIAS)[number];

export const doctors = pgTable("doctors", {
  code: text("code").primaryKey(),
  fullName: text("full_name").notNull(),
  specialty: text("specialty"),
  clinic: text("clinic"),
  district: text("district"),
  phone9: text("phone9"),
  landingPath: text("landing_path").notNull().default("/brands/picot"),
  bonusPercent: smallint("bonus_percent").notNull().default(5),
  active: boolean("active").notNull().default(true),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const doctorScans = pgTable("doctor_scans", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  doctorCode: text("doctor_code").notNull(),
  deviceDay: text("device_day").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const STOCK_REASONS = ["order", "cancel", "manual", "import"] as const;
export type StockReason = (typeof STOCK_REASONS)[number];

export const stockMovements = pgTable("stock_movements", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  productId: text("product_id").notNull(),
  delta: integer("delta").notNull(),
  reason: text("reason").$type<StockReason>().notNull(),
  orderId: bigint("order_id", { mode: "number" }),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const WAIT_KINDS = ["restock", "price_drop"] as const;
export type WaitKind = (typeof WAIT_KINDS)[number];
export const WAIT_STATUSES = ["waiting", "notified", "cancelled"] as const;
export type WaitStatus = (typeof WAIT_STATUSES)[number];
export type WaitChannel = "telegram" | "sms" | "operator" | "manual" | "flow";

export const restockRequests = pgTable("restock_requests", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  productId: text("product_id").notNull(),
  productSlug: text("product_slug").notNull(),
  phone9: text("phone9").notNull(),
  phone: text("phone").notNull(),
  locale: text("locale").$type<"uz" | "ru">().notNull().default("uz"),
  kind: text("kind").$type<WaitKind>().notNull().default("restock"),
  targetPrice: integer("target_price"),
  telegramChatId: bigint("telegram_chat_id", { mode: "number" }),
  status: text("status").$type<WaitStatus>().notNull().default("waiting"),
  notifiedVia: text("notified_via").$type<WaitChannel>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  notifiedAt: timestamp("notified_at", { withTimezone: true }),
});

/* 0046: contact messages, partner applications, consultation requests (lib/leads/store.ts). */
export const LEAD_KINDS = ["contact", "partner", "consultation"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];
export const LEAD_STATUSES = ["new", "done"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const leads = pgTable("leads", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  kind: text("kind").$type<LeadKind>().notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  company: text("company"),
  region: text("region"),
  message: text("message"),
  extra: jsonb("extra").$type<Record<string, string>>(),
  locale: text("locale").$type<"uz" | "ru">().notNull().default("uz"),
  status: text("status").$type<LeadStatus>().notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  handledAt: timestamp("handled_at", { withTimezone: true }),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  sessionEpoch: integer("session_epoch").notNull().default(0),
  /** 0016: owner / manager / operator (lib/admin/roles.ts). */
  role: text("role").$type<AdminRole>().notNull().default("operator"),
  totpSecret: text("totp_secret"),
  totpEnabledAt: timestamp("totp_enabled_at", { withTimezone: true }),
  totpLastStep: bigint("totp_last_step", { mode: "number" }),
  recoveryCodes: text("recovery_codes").array(),
});

export const ADMIN_ROLES = ["owner", "manager", "operator"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const adminAuditLog = pgTable("admin_audit_log", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  adminUserId: integer("admin_user_id").references(() => adminUsers.id, { onDelete: "set null" }),
  adminEmail: text("admin_email"),
  action: text("action").notNull(),
  target: text("target"),
  detail: jsonb("detail"),
  ip: text("ip"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Internal service notes; never store health or payment-card data here. */
export const adminCustomerNotes = pgTable("admin_customer_notes", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  phone9: text("phone9").notNull(),
  adminUserId: integer("admin_user_id").references(() => adminUsers.id, { onDelete: "set null" }),
  note: text("note").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Server-only integration overrides; ciphertext is AES-256-GCM encrypted. */
export const integrationSettings = pgTable("integration_settings", {
  key: text("key").primaryKey(),
  ciphertext: text("ciphertext").notNull(),
  updatedBy: integer("updated_by").references(() => adminUsers.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Telegram club bot — db/migrations/0003_telegram_club.sql */

export const botConfig = pgTable("bot_config", {
  id: integer("id").primaryKey(),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const botMembers = pgTable("bot_members", {
  chatId: bigint("chat_id", { mode: "number" }).primaryKey(),
  locale: text("locale").$type<"uz" | "ru">().notNull().default("uz"),
  source: text("source"),
  blockedAt: timestamp("blocked_at", { withTimezone: true }),
  /** 0045: the member pressed «Takliflarni yoqish»; marketing Telegram messages need it. */
  offersConsentAt: timestamp("offers_consent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const telegramLinks = pgTable("telegram_links", {
  chatId: bigint("chat_id", { mode: "number" }).primaryKey(),
  phone: text("phone").notNull().unique(),
  name: text("name"),
  username: text("username"),
  linkedAt: timestamp("linked_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Website sign-in through the club bot — db/migrations/0033_telegram_login.sql */
export const TELEGRAM_LOGIN_STATUSES = ["pending", "confirmed", "denied", "used"] as const;

export const telegramLogins = pgTable("telegram_logins", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  tokenHash: text("token_hash").notNull().unique(),
  browserHash: text("browser_hash").notNull(),
  status: text("status").$type<(typeof TELEGRAM_LOGIN_STATUSES)[number]>().notNull().default("pending"),
  chatId: bigint("chat_id", { mode: "number" }),
  locale: text("locale").$type<"uz" | "ru">().notNull().default("uz"),
  device: text("device"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  usedAt: timestamp("used_at", { withTimezone: true }),
  /** 0041: the one-time code on the bot's «Saytga qaytish» button (hash), and when it was spent. */
  returnHash: text("return_hash"),
  returnUsedAt: timestamp("return_used_at", { withTimezone: true }),
});

export const TICKET_CATEGORIES = ["operator", "consult", "return", "club-conflict"] as const;
export const TICKET_STATUSES = ["open", "answered", "closed"] as const;

export const botTickets = pgTable("bot_tickets", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  chatId: bigint("chat_id", { mode: "number" }).notNull(),
  category: text("category").$type<(typeof TICKET_CATEGORIES)[number]>().notNull(),
  text: text("text").notNull(),
  status: text("status").$type<(typeof TICKET_STATUSES)[number]>().notNull().default("open"),
  reply: text("reply"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  answeredAt: timestamp("answered_at", { withTimezone: true }),
  /** 0061: when the customer started waiting, when the group last heard of the chat, when it was reminded. */
  waitingSince: timestamp("waiting_since", { withTimezone: true }),
  notifiedAt: timestamp("notified_at", { withTimezone: true }),
  remindedAt: timestamp("reminded_at", { withTimezone: true }),
});

/* The support conversation, one per chat — db/migrations/0061_support_chat.sql, lib/bot/support.ts */
export const CHAT_KINDS = ["text", "photo", "voice", "audio", "video", "document", "location"] as const;
export type ChatKind = (typeof CHAT_KINDS)[number];

export const botMessages = pgTable("bot_messages", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  chatId: bigint("chat_id", { mode: "number" }).notNull(),
  ticketId: bigint("ticket_id", { mode: "number" }),
  direction: text("direction").$type<"in" | "out" | "bot" | "note">().notNull(),
  kind: text("kind").$type<ChatKind>().notNull().default("text"),
  text: text("text"),
  /** The file stays with Telegram; `id` opens it through /admin/bot/tickets/file/<message>. */
  file: jsonb("file").$type<{ id: string; name?: string; mime?: string; size?: number }>(),
  tgMessageId: bigint("tg_message_id", { mode: "number" }),
  jobKey: text("job_key").unique(),
  adminName: text("admin_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BotJobPayload = {
  text: string;
  buttons?: { text: string; callback_data?: string; url?: string; web_app?: { url: string } }[][];
};
export const JOB_STATUSES = ["pending", "leased", "sent", "failed", "blocked"] as const;

export const botJobs = pgTable("bot_jobs", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  dedupeKey: text("dedupe_key").notNull().unique(),
  chatId: bigint("chat_id", { mode: "number" }).notNull(),
  kind: text("kind").notNull(),
  payload: jsonb("payload").$type<BotJobPayload>().notNull(),
  status: text("status").$type<(typeof JOB_STATUSES)[number]>().notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0),
  dueAt: timestamp("due_at", { withTimezone: true }).notNull().defaultNow(),
  leaseToken: text("lease_token"),
  leasedUntil: timestamp("leased_until", { withTimezone: true }),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  /** Why the last attempt did not deliver (0013); null once it is sent. */
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const botOrderEvents = pgTable("bot_order_events", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  orderId: bigint("order_id", { mode: "number" }).notNull(),
  status: text("status").$type<OrderStatus>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* CRM and marketing — db/migrations/0006_crm_marketing.sql */

export const VISITOR_STAGES = ["visit", "product", "cart", "checkout", "customer"] as const;
export type VisitorStage = (typeof VISITOR_STAGES)[number];

export type Touch = {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  term?: string;
  clickId?: string;
  referrer?: string;
  landing?: string;
};

export type CartSnapshotItem = { slug: string; name: string; quantity: number; price: number };

export const visitors = pgTable("visitors", {
  id: uuid("id").primaryKey(),
  firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  sessions: integer("sessions").notNull().default(1),
  lastSession: text("last_session"),
  pageViews: integer("page_views").notNull().default(0),
  locale: text("locale"),
  device: text("device").$type<"mobile" | "tablet" | "desktop">(),
  firstTouch: jsonb("first_touch").$type<Touch>(),
  lastTouch: jsonb("last_touch").$type<Touch>(),
  stage: text("stage").$type<VisitorStage>().notNull().default("visit"),
  cartValue: integer("cart_value").notNull().default(0),
  cartItems: jsonb("cart_items").$type<CartSnapshotItem[]>().notNull().default([]),
  cartAt: timestamp("cart_at", { withTimezone: true }),
  phone9: text("phone9"),
  name: text("name"),
  ordersCount: integer("orders_count").notNull().default(0),
  lastOrderAt: timestamp("last_order_at", { withTimezone: true }),
});

export const VISITOR_EVENT_TYPES = [
  "page_view", "view_item", "add_to_cart", "remove_from_cart", "view_cart",
  "begin_checkout", "purchase", "search", "add_to_wishlist", "quiz_complete",
  "rec_impression", "rec_click",
] as const;
export type VisitorEventType = (typeof VISITOR_EVENT_TYPES)[number];

export const visitorEvents = pgTable("visitor_events", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  visitorId: uuid("visitor_id").notNull(),
  sessionId: text("session_id").notNull(),
  type: text("type").$type<VisitorEventType>().notNull(),
  path: text("path"),
  productSlug: text("product_slug"),
  value: integer("value"),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const promotions = pgTable("promotions", {
  id: text("id").primaryKey(),
  type: text("type").$type<"percent_off" | "buy_x_get_y" | "free_shipping_over">().notNull(),
  title: jsonb("title").$type<L>().notNull(),
  description: jsonb("description").$type<L>().notNull(),
  percent: integer("percent"),
  threshold: integer("threshold"),
  productSlugs: jsonb("product_slugs").$type<string[] | null>(),
  active: boolean("active").notNull().default(true),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type CampaignChannel = "telegram" | "sms" | "telegram_then_sms";

/** A personal code issued to each recipient at send time (lib/promo/server.ts → issuePromoCode). */
export type MessagePromo = { kind: "percent" | "fixed"; value: number; ttlHours: number; minSubtotal?: number | null };

export const campaigns = pgTable("campaigns", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  name: text("name").notNull(),
  channel: text("channel").$type<CampaignChannel>().notNull(),
  segment: text("segment").notNull(),
  message: text("message").notNull(),
  status: text("status").$type<"draft" | "sent">().notNull().default("draft"),
  audience: integer("audience").notNull().default(0),
  queued: integer("queued").notNull().default(0),
  createdBy: integer("created_by").references(() => adminUsers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  promo: jsonb("promo").$type<MessagePromo | null>(),
  link: text("link"),
});

/* Storefront merchandising — db/migrations/0008_storefront_merchandising.sql */

export const BANNER_PLACEMENTS = ["hero", "strip", "category"] as const;
export type BannerPlacement = (typeof BANNER_PLACEMENTS)[number];

export const banners = pgTable("banners", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  placement: text("placement").$type<BannerPlacement>().notNull(),
  title: jsonb("title").$type<L>().notNull(),
  subtitle: jsonb("subtitle").$type<L>().notNull(),
  cta: jsonb("cta").$type<L>().notNull(),
  href: text("href").notNull(),
  image: text("image"),
  imageMobile: text("image_mobile"),
  theme: text("theme").$type<"light" | "dark">().notNull().default("light"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  showCountdown: boolean("show_countdown").notNull().default(false),
  sort: integer("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
  clicks: integer("clicks").notNull().default(0),
  /** A/B test (0011): banners sharing a key are variants A and B of one slot. */
  experiment: text("experiment"),
  variant: text("variant").$type<"A" | "B">(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const deals = pgTable("deals", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  productSlug: text("product_slug").notNull(),
  percent: integer("percent"),
  price: integer("price"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  createdBy: integer("created_by").references(() => adminUsers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One row per deal whose start the waitlist has already been told about (0012). */
export const dealNotifications = pgTable("deal_notifications", {
  dealId: bigint("deal_id", { mode: "number" }).primaryKey(),
  notifiedAt: timestamp("notified_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Telegram bot shop, db/migrations/0012_bot_shop.sql. A cart stores only what
   to buy — prices are resolved from the catalogue on every read. */

export interface BotCartLine {
  slug: string;
  qty: number;
}

export const botCarts = pgTable("bot_carts", {
  chatId: bigint("chat_id", { mode: "number" }).primaryKey(),
  lines: jsonb("lines").$type<BotCartLine[]>().notNull().default([]),
  promoCode: text("promo_code"),
  locale: text("locale").$type<"uz" | "ru">().notNull().default("uz"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const botOrderKeys = pgTable("bot_order_keys", {
  chatId: bigint("chat_id", { mode: "number" }).notNull(),
  key: text("key").notNull(),
  orderNumber: text("order_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedBy: integer("updated_by").references(() => adminUsers.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Promo codes — db/migrations/0007_promo_codes.sql */

export const PROMO_SOURCES = ["manual", "campaign", "flow", "referral", "birthday", "first-order"] as const;
export type PromoSource = (typeof PROMO_SOURCES)[number];

export const promoCodes = pgTable("promo_codes", {
  code: text("code").primaryKey(),
  kind: text("kind").$type<"percent" | "fixed">().notNull(),
  value: integer("value").notNull(),
  minSubtotal: integer("min_subtotal"),
  maxUses: integer("max_uses"),
  uses: integer("uses").notNull().default(0),
  perPhoneLimit: integer("per_phone_limit").notNull().default(1),
  phone9: text("phone9"),
  productSlugs: jsonb("product_slugs").$type<string[] | null>(),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  source: text("source").$type<PromoSource>().notNull().default("manual"),
  campaignId: text("campaign_id"),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const promoRedemptions = pgTable("promo_redemptions", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  code: text("code").notNull(),
  orderId: bigint("order_id", { mode: "number" }).notNull(),
  phone9: text("phone9").notNull(),
  discount: integer("discount").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* SMS, flows and the message outbox — db/migrations/0010_sms_flows.sql */

export type OptOutChannel = "sms" | "telegram" | "all";

export const marketingOptouts = pgTable("marketing_optouts", {
  phone9: text("phone9").notNull(),
  channel: text("channel").$type<OptOutChannel>().notNull(),
  source: text("source"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const flows = pgTable("flows", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  trigger: text("trigger").notNull(),
  active: boolean("active").notNull().default(false),
  steps: jsonb("steps").$type<unknown>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ENROLLMENT_STATUSES = ["active", "converted", "exited", "done"] as const;
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

export const flowEnrollments = pgTable("flow_enrollments", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  flowId: text("flow_id").notNull(),
  subject: text("subject").notNull(),
  cycle: text("cycle").notNull(),
  context: jsonb("context").$type<Record<string, unknown>>().notNull().default({}),
  anchorAt: timestamp("anchor_at", { withTimezone: true }).notNull(),
  step: integer("step").notNull().default(0),
  nextAt: timestamp("next_at", { withTimezone: true }),
  status: text("status").$type<EnrollmentStatus>().notNull().default("active"),
  exitReason: text("exit_reason"),
  convertedOrderId: bigint("converted_order_id", { mode: "number" }),
  enrolledAt: timestamp("enrolled_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

export const MESSAGE_CHANNELS = ["sms", "telegram"] as const;
export type MessageChannel = (typeof MESSAGE_CHANNELS)[number];
export const MESSAGE_STATUSES = ["pending", "sending", "sent", "failed", "skipped"] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export const outboundMessages = pgTable("outbound_messages", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  channel: text("channel").$type<MessageChannel>().notNull(),
  phone9: text("phone9"),
  chatId: bigint("chat_id", { mode: "number" }),
  locale: text("locale").$type<"uz" | "ru">().notNull().default("uz"),
  text: text("text").notNull(),
  link: text("link"),
  promo: jsonb("promo").$type<MessagePromo | null>(),
  promoCode: text("promo_code"),
  flowId: text("flow_id"),
  flowStep: integer("flow_step"),
  enrollmentId: bigint("enrollment_id", { mode: "number" }),
  campaignId: bigint("campaign_id", { mode: "number" }),
  dedupeKey: text("dedupe_key").notNull().unique(),
  status: text("status").$type<MessageStatus>().notNull().default("pending"),
  attempts: integer("attempts").notNull().default(0),
  error: text("error"),
  providerRef: text("provider_ref"),
  botJobId: bigint("bot_job_id", { mode: "number" }),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull().defaultNow(),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  clickedAt: timestamp("clicked_at", { withTimezone: true }),
  clicks: integer("clicks").notNull().default(0),
  /** 0014: transactional rows skip opt-out, the STOP link and quiet hours. */
  kind: text("kind").$type<MessageKind>().notNull().default("marketing"),
  /** 0032: the recipient asked for this very message (restock / price-drop request). */
  requested: boolean("requested").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** 0032: prior consent to advertising SMS (decree in force 2026-11-01). A STOP still wins. */
export const smsMarketingConsents = pgTable("sms_marketing_consents", {
  phone9: text("phone9").primaryKey(),
  source: text("source").notNull(),
  consentText: text("consent_text").notNull(),
  consentedAt: timestamp("consented_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MessageKind = "marketing" | "transactional";

/* Loyalty, referral, birthdays, banner A/B — db/migrations/0011_loyalty_referral_ab.sql */

export const LEDGER_KINDS = ["earn", "redeem", "expire", "adjust", "reverse"] as const;
export type LedgerKind = (typeof LEDGER_KINDS)[number];

export const loyaltyLedger = pgTable("loyalty_ledger", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  phone9: text("phone9").notNull(),
  delta: integer("delta").notNull(),
  kind: text("kind").$type<LedgerKind>().notNull(),
  orderId: bigint("order_id", { mode: "number" }),
  refId: bigint("ref_id", { mode: "number" }),
  note: text("note"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdBy: integer("created_by").references(() => adminUsers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const loyaltyOtps = pgTable("loyalty_otps", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  phone9: text("phone9").notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  consumedAt: timestamp("consumed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const referralCodes = pgTable("referral_codes", {
  phone9: text("phone9").primaryKey(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const REFERRAL_STATUSES = ["pending", "rewarded", "capped", "cancelled"] as const;
export type ReferralStatus = (typeof REFERRAL_STATUSES)[number];
export type ReferralReward = { kind: "points"; amount: number } | { kind: "promo"; code: string; percent: number };

export const referrals = pgTable("referrals", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  code: text("code").notNull(),
  referrerPhone9: text("referrer_phone9").notNull(),
  referredPhone9: text("referred_phone9").notNull(),
  orderId: bigint("order_id", { mode: "number" }),
  discount: integer("discount").notNull().default(0),
  status: text("status").$type<ReferralStatus>().notNull().default("pending"),
  reward: jsonb("reward").$type<ReferralReward | null>(),
  rewardedAt: timestamp("rewarded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const customerBirthdays = pgTable("customer_birthdays", {
  phone9: text("phone9").primaryKey(),
  name: text("name"),
  day: integer("day").notNull(),
  month: integer("month").notNull(),
  year: integer("year"),
  locale: text("locale").$type<"uz" | "ru">().notNull().default("uz"),
  consentAt: timestamp("consent_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const bannerExposures = pgTable("banner_exposures", {
  bannerId: bigint("banner_id", { mode: "number" }).notNull(),
  abId: text("ab_id").notNull(),
  day: text("day").notNull(),
  visitorId: uuid("visitor_id"),
  clickedAt: timestamp("clicked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Online payments — db/migrations/0015_online_payments.sql, lib/payments/ */

export type PaymentStatus = "unpaid" | "pending" | "paid" | "refunded";
export type PaymentGateway = "payme" | "click" | "octo";

export const payments = pgTable("payments", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  provider: text("provider").$type<PaymentGateway>().notNull(),
  providerTxId: text("provider_tx_id").notNull(),
  orderNumber: text("order_number").notNull(),
  /** Tiyin (1/100 so'm). */
  amount: bigint("amount", { mode: "number" }).notNull(),
  /** 1 created, 2 performed, -1 cancelled unpaid, -2 cancelled after payment. */
  state: smallint("state").notNull().default(1),
  reason: smallint("reason"),
  createTime: bigint("create_time", { mode: "number" }).notNull(),
  performTime: bigint("perform_time", { mode: "number" }),
  cancelTime: bigint("cancel_time", { mode: "number" }),
  providerTime: bigint("provider_time", { mode: "number" }),
  raw: jsonb("raw"),
  /** 0036: Click fiscal receipt — pending / sent / failed / missing_codes; null for Payme. */
  fiscalStatus: text("fiscal_status").$type<"pending" | "sent" | "failed" | "missing_codes">(),
  fiscalAttempts: integer("fiscal_attempts").notNull().default(0),
  fiscalError: text("fiscal_error"),
  fiscalSentAt: timestamp("fiscal_sent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* BTS Express shipments — db/migrations/0040_bts_shipments.sql (lib/shipping/bts) */
export type ShipmentStateColumn = "pending" | "created" | "in_transit" | "delivered" | "cancelled" | "expired" | "failed";

export const shipments = pgTable("shipments", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  orderNumber: text("order_number").notNull(),
  provider: text("provider").$type<"bts">().notNull().default("bts"),
  state: text("state").$type<ShipmentStateColumn>().notNull().default("pending"),
  providerOrderId: bigint("provider_order_id", { mode: "number" }),
  barcode: text("barcode"),
  statusCode: integer("status_code"),
  statusName: text("status_name"),
  trackingUrl: text("tracking_url"),
  labelUrl: text("label_url"),
  /** So'm, BTS's price for the delivery. */
  cost: integer("cost"),
  cityCode: text("city_code"),
  cityGuessed: boolean("city_guessed").notNull().default(false),
  /** So'm the courier collects from the customer (0 — paid online). */
  codAmount: integer("cod_amount").notNull().default(0),
  attempts: integer("attempts").notNull().default(0),
  lastError: text("last_error"),
  request: jsonb("request"),
  response: jsonb("response"),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const btsCities = pgTable("bts_cities", {
  code: text("code").primaryKey(),
  regionCode: text("region_code").notNull(),
  name: text("name").notNull(),
  officeExists: boolean("office_exists").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Yandex Delivery in Tashkent — db/migrations/0059_yandex_deliveries.sql (lib/shipping/yandex) */
export const yandexDeliveries = pgTable("yandex_deliveries", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  orderNumber: text("order_number").notNull(),
  state: text("state").notNull().default("waiting"),
  requestId: text("request_id").notNull(),
  claimId: text("claim_id"),
  claimStatus: text("claim_status"),
  claimVersion: integer("claim_version").notNull().default(1),
  /** So'm. */
  price: integer("price"),
  maxPrice: integer("max_price"),
  trackingUrl: text("tracking_url"),
  courier: text("courier"),
  sourcePointId: bigint("source_point_id", { mode: "number" }),
  manual: boolean("manual").notNull().default(false),
  sendAfter: timestamp("send_after", { withTimezone: true }),
  attempts: integer("attempts").notNull().default(0),
  lastError: text("last_error"),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Keyword research — db/migrations/0030_keyword_research.sql */
export const keywordImports = pgTable("keyword_imports", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  fileName: text("file_name"),
  rows: integer("rows").notNull(),
  matched: integer("matched").notNull(),
  currency: text("currency"),
  ranged: boolean("ranged").notNull().default(false),
  adminUserId: integer("admin_user_id").references(() => adminUsers.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const keywordStats = pgTable("keyword_stats", {
  keyword: text("keyword").primaryKey(),
  lang: text("lang").$type<"ru" | "uz" | "uz-cyrl">().notNull(),
  subject: text("subject"),
  kind: text("kind"),
  intent: text("intent"),
  avgMonthly: integer("avg_monthly"),
  avgLow: integer("avg_low"),
  avgHigh: integer("avg_high"),
  ranged: boolean("ranged").notNull().default(false),
  competition: text("competition").$type<"low" | "medium" | "high">(),
  competitionIndex: smallint("competition_index"),
  bidLow: numeric("bid_low", { precision: 14, scale: 2 }),
  bidHigh: numeric("bid_high", { precision: 14, scale: 2 }),
  threeMonthChange: text("three_month_change"),
  yoyChange: text("yoy_change"),
  monthly: jsonb("monthly").$type<Record<string, number>>().notNull().default({}),
  importId: bigint("import_id", { mode: "number" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Operations — db/migrations/0020_ops.sql */

export const rateLimitHits = pgTable("rate_limit_hits", {
  scope: text("scope").notNull(),
  key: text("key").notNull(),
  count: integer("count").notNull().default(1),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const cspReports = pgTable("csp_reports", {
  day: text("day").notNull(),
  directive: text("directive").notNull(),
  blocked: text("blocked").notNull(),
  count: integer("count").notNull().default(0),
  lastAt: timestamp("last_at", { withTimezone: true }).notNull().defaultNow(),
});

export const opsState = pgTable("ops_state", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Reviews and subscriptions — db/migrations/0017_reviews_subscriptions.sql */

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const reviews = pgTable("reviews", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  productSlug: text("product_slug").notNull(),
  rating: smallint("rating").notNull(),
  author: text("author").notNull(),
  text: text("text").notNull(),
  phone9: text("phone9"),
  verified: boolean("verified").notNull().default(false),
  locale: text("locale").notNull().default("uz"),
  status: text("status").$type<ReviewStatus>().notNull().default("pending"),
  moderatedBy: text("moderated_by"),
  moderatedAt: timestamp("moderated_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const SUBSCRIPTION_STATUSES = ["active", "cancelled"] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const subscriptions = pgTable("subscriptions", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  phone9: text("phone9").notNull(),
  productSlug: text("product_slug").notNull(),
  productName: text("product_name").notNull(),
  quantity: integer("quantity").notNull(),
  intervalDays: integer("interval_days").notNull(),
  locale: text("locale").notNull().default("uz"),
  customerName: text("customer_name"),
  firstOrderId: bigint("first_order_id", { mode: "number" }),
  lastOrderId: bigint("last_order_id", { mode: "number" }),
  lastOrderNumber: text("last_order_number"),
  status: text("status").$type<SubscriptionStatus>().notNull().default("active"),
  nextDueAt: timestamp("next_due_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* AI yordamchi — db/migrations/0039_admin_assistant.sql */
export const assistantConversations = pgTable("assistant_conversations", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  adminUserId: integer("admin_user_id").references(() => adminUsers.id, { onDelete: "cascade" }),
  title: text("title"),
  /** Claude Messages API history (lib/assistant/agent.ts), replayed as stored. */
  messages: jsonb("messages").$type<unknown[]>().notNull().default([]),
  pending: jsonb("pending").$type<unknown>(),
  model: text("model"),
  inputTokens: bigint("input_tokens", { mode: "number" }).notNull().default(0),
  outputTokens: bigint("output_tokens", { mode: "number" }).notNull().default(0),
  cacheReadTokens: bigint("cache_read_tokens", { mode: "number" }).notNull().default(0),
  cacheWriteTokens: bigint("cache_write_tokens", { mode: "number" }).notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** 0044: what 1C sent, and which site product each 1C item is (lib/onec). */
export const onecItems = pgTable("onec_items", {
  onecId: text("onec_id").primaryKey(),
  name: text("name").notNull().default(""),
  article: text("article").notNull().default(""),
  barcode: text("barcode").notNull().default(""),
  unit: text("unit").notNull().default(""),
  productId: text("product_id"),
  quantity: numeric("quantity"),
  price: integer("price"),
  deleted: boolean("deleted").notNull().default(false),
  seenAt: timestamp("seen_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const onecExchangeLog = pgTable("onec_exchange_log", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  type: text("type").notNull(),
  mode: text("mode").notNull(),
  filename: text("filename"),
  ok: boolean("ok").notNull(),
  message: text("message"),
  stats: jsonb("stats").$type<Record<string, number | string>>(),
});
