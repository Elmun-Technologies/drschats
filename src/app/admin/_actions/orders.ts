"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { composeAddress } from "@/lib/checkout/address";
import { matchDistrict } from "@/lib/checkout/districts";
import { REGION_KEYS } from "@/lib/checkout/regions";
import { getDb } from "@/lib/db/client";
import { ORDER_STATUSES, orders, type OrderStatus } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog } from "@/lib/admin/audit";
import { notifyCustomerOfOrder } from "@/lib/sms/transactional-server";
import { syncOrderStock } from "@/lib/catalog/order-stock";
import { afterOrderStatus } from "@/lib/loyalty/order-status";
import { afterStatusChange } from "@/lib/orders/after-status";
import { remindPayment as sendReminder } from "@/lib/orders/payment-reminder";
import { REMINDER_GAP_HOURS, REMINDER_LIMIT, awaitsPayment, moveBlock } from "@/lib/orders/stage";
import { remindCart as sendCartReminder } from "@/lib/admin/warm-leads";
import { carrierOf } from "@/lib/shipping/carrier";
import { formatDateTime } from "@/lib/admin/order-labels";
import type { FormState } from "./catalog";
import { t } from "@/lib/admin/i18n/server";

function refresh(number?: string) {
  if (number) revalidatePath(`/admin/orders/${number}`);
  revalidatePath("/admin/orders");
}

/**
 * The one road an operator's status change takes — the board, the order page
 * and the AI assistant. An unpaid online order does not get through it.
 */
async function moveOrder(number: string, to: OrderStatus, note?: string | null): Promise<{ error: string } | { from: OrderStatus }> {
  const db = getDb();
  const [before] = await db
    .select({ status: orders.status, paymentStatus: orders.paymentStatus, payment: orders.payment })
    .from(orders)
    .where(eq(orders.number, number))
    .limit(1);
  if (!before) return { error: t("Buyurtma topilmadi.") };
  const block = moveBlock(before, to);
  if (block) {
    refresh(number);
    return {
      error:
        block === "refunded"
          ? t("Bu buyurtmaning puli mijozga qaytarilgan — joʻnatib boʻlmaydi.")
          : t("Pul hali toʻlanmagan — bu buyurtmani tasdiqlab yoki joʻnatib boʻlmaydi. Mijozga eslatma yuboring yoki buyurtmani naqd toʻlovga oʻtkazing."),
    };
  }
  // Only from the status just read: a double click, or a second operator, does not do the work twice.
  const moved = await db
    .update(orders)
    .set({ status: to, updatedAt: new Date(), ...(note === undefined ? {} : { adminNote: note }) })
    .where(and(eq(orders.number, number), eq(orders.status, before.status)))
    .returning({ id: orders.id });
  if (moved.length === 0) return { error: t("Buyurtma holati hozirgina oʻzgardi. Sahifani yangilang.") };
  if (before.status !== to) {
    await syncOrderStock(number, before.status, to);
    const loyaltyLines = await afterOrderStatus(number, before.status, to);
    // The customer hears about a new status (Telegram, else SMS), not about a note edit.
    await notifyCustomerOfOrder(number, to, loyaltyLines);
    // BTS gets the confirmed order (or the cancellation); a cancelled paid order reminds the operator to refund.
    await afterStatusChange(number, before.status, to);
  }
  return { from: before.status };
}

const statusSchema = z.object({
  number: z.string().min(1),
  status: z.enum(ORDER_STATUSES),
  adminNote: z.string().max(2000).optional(),
});

export async function updateOrder(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const parsed = statusSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: t("Holatni tanlang.") };
  const { number, status } = parsed.data;
  const note = parsed.data.adminNote?.trim() || null;
  const result = await moveOrder(number, status, note);
  if ("error" in result) return result;
  await auditLog(admin, "order.update", number, { from: result.from, to: status, note: Boolean(note) });
  refresh(number);
  return { ok: t("Saqlandi.") };
}

const quickSchema = z.object({ number: z.string().min(1).max(20), status: z.enum(ORDER_STATUSES) });

/* One-click status change from the board and the order page; the customer hears about it in Telegram. */
export async function setOrderStatus(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const parsed = quickSchema.safeParse({ number: form.get("number"), status: form.get("status") });
  if (!parsed.success) return { error: t("Holatni tanlang.") };
  const { number, status } = parsed.data;
  const result = await moveOrder(number, status);
  if ("error" in result) return result;
  if (result.from !== status) await auditLog(admin, "order.status", number, { from: result.from, to: status });
  refresh(number);
  return { ok: t("Saqlandi.") };
}

const numberSchema = z.string().min(1).max(20);

const addressSchema = z.object({
  number: z.string().min(1).max(20),
  region: z.enum(REGION_KEYS),
  district: z.string().trim().min(1).max(80),
  street: z.string().trim().min(3).max(160),
  apartment: z.string().trim().max(40),
  landmark: z.string().trim().max(200),
});

/* «Manzilni tuzatish»: before a courier has the parcel; the price and the payment stay as they are. */
export async function updateOrderAddress(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const parsed = addressSchema.safeParse(Object.fromEntries(form));
  const district = parsed.success ? matchDistrict(parsed.data.region, parsed.data.district) : null;
  if (!parsed.success || !district) return { error: t("Viloyat, tuman va koʻchani toʻldiring.") };
  const { number, region, street, apartment, landmark } = parsed.data;
  const carrier = await carrierOf(number);
  if (carrier) return { error: t("Joʻnatma allaqachon kuryer xizmatida. Avval uni bekor qiling, keyin manzilni tuzating.") };
  const parts = { district, street, apartment: apartment || undefined, landmark: landmark || undefined };
  const patch = JSON.stringify({ region, address: composeAddress(parts), ...parts });
  const dropPin = form.get("dropPin") === "on";
  const rows = (await getDb().execute(sql`
    update orders set delivery = (delivery - 'house' - 'apartment' - 'landmark' - ${dropPin ? "location" : "house"}::text) || ${patch}::jsonb, updated_at = now()
    where number = ${number} and status not in ('delivered', 'cancelled') and delivery->>'method' = 'courier'
    returning number`)) as unknown as { number: string }[];
  if (!rows.length) return { error: t("Bu buyurtmaning manzilini oʻzgartirib boʻlmaydi.") };
  // What BTS said about the old address no longer applies.
  await getDb().execute(sql`update shipments set state = 'pending', attempts = 0, last_error = null, updated_at = now() where order_number = ${number} and provider_order_id is null`);
  await auditLog(admin, "order.address", number);
  refresh(number);
  return { ok: t("Manzil saqlandi.") };
}

/* «Toʻlovni eslatish»: Telegram when the customer is in the bot, an SMS otherwise. */
export async function remindPayment(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const number = numberSchema.safeParse(form.get("number"));
  if (!number.success) return { error: t("Buyurtma topilmadi.") };
  const result = await sendReminder(number.data);
  refresh(number.data);
  if (!result.ok) {
    return {
      error: {
        not_found: t("Buyurtma topilmadi."),
        not_needed: t("Bu buyurtmaga eslatma kerak emas: toʻlangan, naqd yoki bekor qilingan."),
        wait: t("Eslatma yaqinda yuborilgan. Keyingisini {n} soatdan keyin yuborish mumkin.", { n: REMINDER_GAP_HOURS }),
        limit: t("{n} ta eslatma yuborilgan — endi mijozga qoʻngʻiroq qiling.", { n: REMINDER_LIMIT }),
        no_channel: t("Mijoz Telegram botga ulanmagan, SMS esa sozlanmagan. Mijozga qoʻngʻiroq qiling."),
      }[result.reason],
    };
  }
  await auditLog(admin, "order.remind", number.data, { via: result.via });
  if (result.via === "telegram") return { ok: t("Eslatma mijozning Telegramiga yuborildi.") };
  return { ok: result.at.getTime() > Date.now() + 60_000 ? t("SMS {time} da ketadi — hozir tungi vaqt.", { time: formatDateTime(result.at) }) : t("Eslatma SMS qilib yuborildi.") };
}

/* The customer will pay the courier after all: from here on the order is an ordinary cash one. */
export async function switchToCash(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("orders");
  const number = numberSchema.safeParse(form.get("number"));
  if (!number.success) return { error: t("Buyurtma topilmadi.") };
  if (form.get("agreed") !== "on") return { error: t("Avval mijoz bilan kelishib, belgini qoʻying.") };
  const db = getDb();
  const [order] = await db.select().from(orders).where(eq(orders.number, number.data)).limit(1);
  if (!order) return { error: t("Buyurtma topilmadi.") };
  if (!awaitsPayment(order)) return { error: t("Bu buyurtma toʻlov kutmayapti.") };
  // The gateway's callback may have marked it paid a moment ago: then it stays paid.
  const changed = await db
    .update(orders)
    .set({ payment: { method: "cod" }, paymentStatus: "unpaid", updatedAt: new Date() })
    .where(and(eq(orders.id, order.id), sql`${orders.paymentStatus} in ('unpaid', 'pending')`))
    .returning({ id: orders.id });
  refresh(number.data);
  if (changed.length === 0) return { error: t("Bu buyurtma toʻlov kutmayapti.") };
  await auditLog(admin, "order.cash", number.data);
  return { ok: t("Buyurtma naqd toʻlovga oʻtkazildi.") };
}

/* A cart left behind by somebody whose phone we know. */
export async function remindCart(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("customers");
  const phone9 = z.string().regex(/^\d{9}$/).safeParse(form.get("phone9"));
  if (!phone9.success) return { error: t("Savat topilmadi.") };
  const result = await sendCartReminder(phone9.data);
  refresh();
  if (!result.ok) {
    return {
      error: {
        not_found: t("Savat topilmadi: mijoz buyurtma bergan yoki savatni boʻshatgan."),
        already: t("Bu savat uchun eslatma allaqachon yuborilgan."),
        unreachable: t("Mijoz reklama xabariga rozilik bermagan (Telegram va SMS) — faqat qoʻngʻiroq qilish mumkin."),
      }[result.reason],
    };
  }
  await auditLog(admin, "cart.remind", null, { via: result.via });
  return { ok: t("Eslatma navbatga qoʻyildi. Bu reklama xabari hisoblanadi, shuning uchun faqat 09:00–18:00 da ketadi.") };
}
