"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import { auditLog, auditTarget } from "@/lib/admin/audit";
import { MENU_BUTTONS, clubConfigSchema } from "@/lib/bot/config";
import { escapeHtml } from "@/lib/bot/messages";
import { broadcast, retryJob, saveClubConfig } from "@/lib/bot/store";
import { chatOfTicket, closeChat, replyToChat } from "@/lib/bot/support";
import type { FormState } from "./catalog";
import { t } from "@/lib/admin/i18n/server";

export async function saveClub(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("marketing");
  const raw = Object.fromEntries(form);
  const menu = Object.fromEntries(MENU_BUTTONS.map((k) => [k, form.get(`menu.${k}`) === "on"]));
  const parsed = clubConfigSchema.safeParse({
    ...raw,
    enabled: form.get("enabled") === "on",
    greeting: { uz: raw.greetingUz ?? "", ru: raw.greetingRu ?? "" },
    menu,
  });
  if (!parsed.success) return { error: t("Maydonlarni tekshiring: doʻkon manzili https:// bilan boshlansin.") };
  await saveClubConfig(parsed.data);
  revalidatePath("/admin/bot");
  return { ok: t("Saqlandi. Bot yangi sozlamani keyingi soʻrovda oladi.") };
}

const replySchema = z.object({ id: z.coerce.number().int().positive(), key: z.string().uuid(), reply: z.string().trim().min(1).max(3000) });

export async function replyTicket(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("support");
  const parsed = replySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: t("Javob matnini yozing (3000 belgigacha).") };
  const chatId = await chatOfTicket(parsed.data.id);
  if (chatId === null) return { error: t("Murojaat topilmadi.") };
  await replyToChat(chatId, parsed.data.reply, parsed.data.key, admin.name || admin.email);
  revalidatePath("/admin/bot/tickets", "layout");
  return { ok: t("Javob navbatga qoʻyildi — bot bir necha soniyada yuboradi.") };
}

export async function closeTicketAction(form: FormData) {
  await requireAdmin("support");
  const id = Number(form.get("id"));
  const chatId = Number.isInteger(id) && id > 0 ? await chatOfTicket(id) : null;
  if (chatId !== null) await closeChat(chatId);
  revalidatePath("/admin/bot/tickets", "layout");
}

export async function retryJobAction(form: FormData) {
  await requireAdmin("marketing");
  const id = Number(form.get("id"));
  if (Number.isInteger(id) && id > 0) await retryJob(id);
  revalidatePath("/admin/bot/outbox");
}

const broadcastSchema = z.object({ text: z.string().trim().min(1).max(1000), confirm: z.literal("on") });

export async function broadcastAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("marketing");
  const parsed = broadcastSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: t("Matnni yozing va yuborishni tasdiqlang.") };
  const queued = await broadcast(randomUUID(), { text: escapeHtml(parsed.data.text) });
  revalidatePath("/admin/bot");
  await auditLog(admin, "broadcast.send", auditTarget(form));
  return { ok: t("{n} ta aʼzoga navbatga qoʻyildi.", { n: queued }) };
}
