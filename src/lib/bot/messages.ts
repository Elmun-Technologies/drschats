import type { BotJobPayload, OrderStatus } from "@/lib/db/schema";
import { formatMoney } from "@/lib/utils";

/*
  What the club bot says to a customer. The bot sends with parse_mode HTML,
  so everything from the database is escaped here.
*/

type Locale = "uz" | "ru";

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const STATUS_TEXT: Record<Locale, Record<OrderStatus, string>> = {
  uz: {
    new: "🧾 Buyurtma <b>{n}</b> qabul qilindi · {total}\nOperator tasdiqlash uchun qoʻngʻiroq qiladi.",
    confirmed: "✅ Buyurtma <b>{n}</b> tasdiqlandi va yigʻilmoqda.",
    shipped: "🚚 Buyurtma <b>{n}</b> yoʻlda.",
    delivered: "📬 Buyurtma <b>{n}</b> yetkazildi. Xaridingiz uchun rahmat!",
    cancelled: "Buyurtma <b>{n}</b> bekor qilindi. Savol boʻlsa — shu yerga yozing.",
  },
  ru: {
    new: "🧾 Заказ <b>{n}</b> принят · {total}\nОператор позвонит для подтверждения.",
    confirmed: "✅ Заказ <b>{n}</b> подтверждён и собирается.",
    shipped: "🚚 Заказ <b>{n}</b> в пути.",
    delivered: "📬 Заказ <b>{n}</b> доставлен. Спасибо за покупку!",
    cancelled: "Заказ <b>{n}</b> отменён. Если есть вопросы — напишите сюда.",
  },
};

const STATUS_LABEL: Record<Locale, Record<OrderStatus, string>> = {
  uz: { new: "Qabul qilindi", confirmed: "Tasdiqlandi", shipped: "Yoʻlda", delivered: "Yetkazildi", cancelled: "Bekor qilindi" },
  ru: { new: "Принят", confirmed: "Подтверждён", shipped: "В пути", delivered: "Доставлен", cancelled: "Отменён" },
};

export function statusLabel(status: OrderStatus, locale: Locale): string {
  return STATUS_LABEL[locale][status];
}

const DETAILS: Record<Locale, string> = { uz: "📦 Batafsil", ru: "📦 Подробнее" };

export function orderStatusMessage(
  status: OrderStatus,
  order: { number: string; total: number },
  locale: Locale,
): BotJobPayload {
  const text = STATUS_TEXT[locale][status]
    .replace("{n}", `№${escapeHtml(order.number)}`)
    .replace("{total}", formatMoney(order.total, locale));
  // `ord:` is the bot's own callback for an order card (govita-vip-bot/bot/remote.py).
  return { text, buttons: [[{ text: DETAILS[locale], callback_data: `ord:${order.number}` }]] };
}

export type OrderNotice = "paid" | "fiscal";

const NOTICE_TEXT: Record<Locale, Record<OrderNotice, string>> = {
  uz: {
    paid: "💳 Buyurtma <b>{n}</b> uchun toʻlov qabul qilindi · {total}\nRahmat! Buyurtmangiz tayyorlanmoqda.",
    fiscal: "🧾 Buyurtma <b>{n}</b> uchun fiskal chek rasmiylashtirildi ({provider}).",
  },
  ru: {
    paid: "💳 Оплата заказа <b>{n}</b> получена · {total}\nСпасибо! Заказ готовится.",
    fiscal: "🧾 Фискальный чек по заказу <b>{n}</b> оформлен ({provider}).",
  },
};

/** Payment and receipt notices: only facts the payment system has confirmed (callback performed, OFD accepted). */
export function orderNoticeMessage(
  kind: OrderNotice,
  order: { number: string; total: number; provider?: string },
  locale: Locale,
): BotJobPayload {
  const text = NOTICE_TEXT[locale][kind]
    .replace("{n}", `№${escapeHtml(order.number)}`)
    .replace("{total}", formatMoney(order.total, locale))
    .replace("{provider}", escapeHtml(order.provider ?? ""));
  return { text, buttons: [[{ text: DETAILS[locale], callback_data: `ord:${order.number}` }]] };
}

/** The operator's payment reminder: what happened, where to pay, whom to call. */
export function paymentReminderMessage(order: { number: string; total: number; payUrl: string; phone: string }, locale: Locale): BotJobPayload {
  const n = `№${escapeHtml(order.number)}`;
  const total = formatMoney(order.total, locale);
  const phone = escapeHtml(order.phone);
  const text =
    locale === "ru"
      ? `💳 Вы выбрали товары на govita, но заказ <b>${n}</b> (${total}) ещё не оплачен.\n\nОплатить можно по кнопке ниже. Если что-то не получилось — позвоните: ${phone}, поможем оформить заказ заново.`
      : `💳 Siz govitaʼda mahsulot tanladingiz, lekin <b>${n}</b> buyurtma (${total}) hali toʻlanmagan.\n\nPastdagi tugma orqali toʻlashingiz mumkin. Biror muammo boʻlsa, qoʻngʻiroq qiling: ${phone} — buyurtmani qayta rasmiylashtirishga yordam beramiz.`;
  return { text, buttons: [[{ text: locale === "ru" ? "💳 Оплатить" : "💳 Toʻlash", url: order.payUrl }]] };
}

export function ticketReplyMessage(reply: string, locale: Locale): BotJobPayload {
  const head = locale === "ru" ? "💬 Ответ оператора govita:" : "💬 govita operatori javobi:";
  return { text: `${head}\n\n${escapeHtml(reply)}` };
}
