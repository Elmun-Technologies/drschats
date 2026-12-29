import type { BotJobPayload, OrderStatus } from "@/lib/db/schema";
import type { OrderStage } from "@/lib/orders/stage";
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

/* ── Support answers the bot gives by itself (lib/bot/support.ts) ─────────── */

const STAGE_FACT: Record<Locale, Record<OrderStage, string>> = {
  uz: {
    unpaid: "💳 Toʻlov hali kelmagan. Toʻlov tushgach, buyurtmani tayyorlaymiz.",
    new: "🧾 Qabul qilindi, hali joʻnatilmagan.",
    confirmed: "✅ Tasdiqlandi va yigʻilmoqda, hali joʻnatilmagan.",
    shipped: "🚚 Yoʻlda.",
    delivered: "📬 Yetkazilgan deb belgilangan.",
    cancelled: "Bekor qilingan.",
  },
  ru: {
    unpaid: "💳 Оплата ещё не поступила. Как только она придёт, начнём собирать заказ.",
    new: "🧾 Принят, ещё не отправлен.",
    confirmed: "✅ Подтверждён и собирается, ещё не отправлен.",
    shipped: "🚚 В пути.",
    delivered: "📬 Отмечен как доставленный.",
    cancelled: "Отменён.",
  },
};

const OPERATOR_TOO: Record<Locale, string> = {
  uz: "Savolingiz operatorga ham yuborildi — javobi shu chatga keladi.",
  ru: "Ваш вопрос передан и оператору — ответ придёт в этот чат.",
};

/**
 * «Qachon yetkazasizlar?» answered from the order: where it stands now, and
 * the tracking page. Never a date — the site does not know one.
 */
export function orderAnswerMessage(orders: { number: string; stage: OrderStage; trackUrl: string }[], locale: Locale): BotJobPayload {
  const lines = orders.map((o) => `📦 ${locale === "ru" ? "Заказ" : "Buyurtma"} <b>№${escapeHtml(o.number)}</b>\n${STAGE_FACT[locale][o.stage]}`);
  return {
    text: [...lines, OPERATOR_TOO[locale]].join("\n\n"),
    buttons: [
      ...orders.map((o) => [{ text: `${locale === "ru" ? "🔎 Отследить" : "🔎 Kuzatish"} №${o.number}`, url: o.trackUrl }]),
      [{ text: locale === "ru" ? "💬 Написать оператору" : "💬 Operatorga yozish", callback_data: "ticket" }],
    ],
  };
}

/** The question reached the operator, but the order cannot be found without the phone. */
export function sharePhoneMessage(locale: Locale): string {
  return locale === "ru"
    ? "✅ Ваш вопрос передан оператору — ответ придёт в этот чат.\n\nЧтобы сразу видеть статус заказа, поделитесь номером телефона кнопкой ниже."
    : "✅ Savolingiz operatorga yuborildi — javobi shu chatga keladi.\n\nBuyurtma holatini darhol koʻrish uchun pastdagi tugma orqali telefon raqamingizni ulashing.";
}

export function receivedMessage(locale: Locale, hours: string): string {
  const time = hours.trim() ? `\n🕘 ${escapeHtml(hours.trim())}` : "";
  return (locale === "ru" ? "✅ Сообщение у оператора — ответ придёт в этот чат. Можно дописать или прислать фото." : "✅ Xabaringiz operatorda — javobi shu chatga keladi. Yana yozishingiz yoki rasm yuborishingiz mumkin.") + time;
}

export function closingMessage(locale: Locale): string {
  return locale === "ru" ? "Пожалуйста! Если будут вопросы — напишите сюда." : "Marhamat! Savolingiz boʻlsa, shu yerga yozing.";
}
