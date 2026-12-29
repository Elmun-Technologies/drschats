import type { ReactNode } from "react";
import { callYandexCourier, cancelYandexCourier, refreshYandexCourier, saveYandexIntegration, showYandexCourierPhone, testYandexIntegration } from "@/app/admin/_actions/yandex";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, Field, Notice, Pill, inputClass, som } from "@/components/admin/ui";
import { BRAND } from "@/lib/brand";
import { formatDateTime } from "@/lib/admin/order-labels";
import type { IntegrationAdminOverview } from "@/lib/integrations/settings";
import { RESENDABLE_STATES, agreedPrice, pointText, usablePin, yandexStatusName, type YandexConfig, type YandexOrder } from "@/lib/shipping/yandex/protocol";
import type { YandexDelivery } from "@/lib/shipping/yandex/server";
import { t } from "@/lib/admin/i18n/server";

function Check({ name, defaultChecked, required, children }: { name: string; defaultChecked?: boolean; required?: boolean; children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-start gap-3 text-[14px] leading-5 text-ink">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} required={required} className="mt-0.5 h-5 w-5 shrink-0 accent-ink" />
      <span>{children}</span>
    </label>
  );
}

export function YandexSettingsForm({ overview, config, missing, warehouse }: { overview: IntegrationAdminOverview; config: YandexConfig; missing: string[]; warehouse: string }) {
  const token = overview.yandexDelivery;
  const ready = config.enabled && missing.length === 0;
  return (
    <Card
      title={t("Yetkazish — Yandex Dostavka (Toshkent)")}
      lead={t("Toshkentdagi buyurtma onlayn toʻlanishi bilan kuryer oʻzi chaqiriladi. «Yoʻlda» va «Yetkazildi» oʻzi qoʻyiladi, mijoz kuryerni xaritada koʻradi.")}
      actions={<Pill tone={ready ? "dark" : "outline"}>{ready ? t("Ishlayapti") : config.enabled ? t("Sozlama yetishmaydi") : t("Oʻchiq")}</Pill>}
    >
      {config.enabled && missing.length > 0 && <div className="mb-4"><Notice tone="error">{t("Yana kerak: {list}.", { list: missing.join(", ") })}</Notice></div>}
      <ActionForm action={saveYandexIntegration} submitLabel={t("Saqlash")} className="grid gap-4 md:grid-cols-2">
        <Field label={t("Yandex tokeni")} hint={token.tokenConfigured ? t("Shifrlangan holda saqlangan va qayta koʻrsatilmaydi. Almashtirish uchun yangisini kiriting.") : t("Yandex Dostavka kabineti → «Integratsiya» → «Token olish».")}>
          <input name="token" type="password" autoComplete="new-password" spellCheck={false} className={inputClass} />
        </Field>
        <Field label={t("Kuryer qachon chaqirilsin")} hint={t("Faqat toʻlangan buyurtma. Naqd buyurtmada kuryerni operator chaqiradi.")}>
          <select name="auto" defaultValue={config.auto} className={inputClass}>
            <option value="paid">{t("Toʻlov kelishi bilan, oʻzi")}</option>
            <option value="confirm">{t("Operator «Tasdiqlash» bosganda")}</option>
            <option value="off">{t("Faqat qoʻlda")}</option>
          </select>
        </Field>
        <Field label={t("Ombor manzili")}>
          <input name="address" defaultValue={config.sender.address || warehouse} autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Ombor nuqtasi")} hint={t("Yandex xaritada omborni bosing va koordinatani nusxalang: 41.311081, 69.240562")}>
          <input name="point" defaultValue={pointText(config.sender.point)} autoComplete="off" spellCheck={false} className={inputClass} />
        </Field>
        <Field label={t("Ombor masʼuli")}>
          <input name="name" defaultValue={config.sender.name || BRAND.name} autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Ombor telefoni")} hint={t("Kuryer shu raqamga qoʻngʻiroq qiladi, olib ketish kodi ham shu yerga SMS boʻlib keladi.")}>
          <input name="phone" defaultValue={config.sender.phone || BRAND.contact.phoneHref} inputMode="tel" autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Ombor emaili")}>
          <input name="email" defaultValue={config.sender.email || BRAND.contact.email} inputMode="email" autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Kuryerga izoh")} hint={t("Ixtiyoriy: kirish, qavat, kimni soʻrash.")}>
          <input name="comment" defaultValue={config.sender.comment} autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Narx chegarasi, soʻm")} hint={t("Yandex narxi bundan qimmat chiqsa, avval sizdan soʻraladi.")}>
          <input name="maxPrice" defaultValue={String(config.maxPrice)} inputMode="numeric" autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Tarif")}>
          <select name="taxiClass" defaultValue={config.taxiClass} className={inputClass}>
            <option value="courier">{t("Kuryer (10 kg gacha)")}</option>
            <option value="express">{t("Ekspress, mashinada (20 kg gacha)")}</option>
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t("Ombor ochiladi")}>
            <input name="from" type="time" defaultValue={config.from} className={inputClass} />
          </Field>
          <Field label={t("Oxirgi chaqiruv")}>
            <input name="to" type="time" defaultValue={config.to} className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t("Bir dona ogʻirligi, kg")}>
            <input name="weightPerItem" defaultValue={String(config.weightPerItem)} inputMode="decimal" autoComplete="off" className={inputClass} />
          </Field>
          <Field label={t("Quti oʻlchami, sm")}>
            <input name="box" defaultValue={`${config.box.length}x${config.box.width}x${config.box.height}`} autoComplete="off" className={inputClass} />
          </Field>
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
          <Check name="sunday" defaultChecked={config.sunday}>{t("Yakshanba ham ishlaymiz")}</Check>
          <Check name="enabled" defaultChecked={config.enabled}>{t("Yandex Dostavkani yoqish — haqiqiy kuryer chaqiriladi va pul yechiladi")}</Check>
          {token.tokenManagedInAdmin && <Check name="clearToken">{t("Paneldagi tokenni oʻchirish")}</Check>}
        </div>
      </ActionForm>
      <div className="mt-4 border-t border-line pt-4">
        <ActionForm action={testYandexIntegration} submitLabel={t("Narxni soʻrab tekshirish")} className="flex flex-col gap-2">
          <p className="text-[13px] leading-[18px] text-muted">{t("Kuryer chaqirilmaydi, pul yechilmaydi: token va ombor nuqtasi toʻgʻriligini koʻrsatadi. Avval saqlang.")}</p>
        </ActionForm>
      </div>
      <ul className="mt-4 flex list-disc flex-col gap-1.5 border-t border-line pt-4 pl-5 text-[13px] leading-[18px] text-ink-2">
        <li>{t("Ombor yopiq paytda toʻlangan buyurtmaga kuryer ochilish vaqtida chaqiriladi.")}</li>
        <li>{t("Mijoz xaritada joyini belgilamagan boʻlsa, operatorga xabar keladi — nuqtani buyurtma sahifasida kiritasiz.")}</li>
        <li>{t("Kuryer mijozni 10 daqiqa kutadi, keyin tovarni qaytaradi. Qaytarish pullik.")}</li>
        <li>{t("Bekor qilish kuryer omborga yetib kelguncha bepul.")}</li>
        <li>{t("Kuryer mahsulot nomini koʻrmaydi, faqat buyurtma raqamini.")}</li>
      </ul>
    </Card>
  );
}

const TONE = { delivered: "dark", in_transit: "dark", active: "dark", failed: "red", hold: "red" } as const;

function stateText(delivery: YandexDelivery): string {
  if (delivery.state === "hold") return t("Sizni kutmoqda");
  if (delivery.state === "waiting") return t("Navbatda");
  if (delivery.state === "cancelled") return t("Bekor qilindi");
  return delivery.claimStatus ? t(yandexStatusName(delivery.claimStatus)) : t("Navbatda");
}

export function YandexCard({ order, delivery, enabled, maxPrice }: { order: Pick<YandexOrder, "number" | "status" | "paymentStatus" | "delivery">; delivery: YandexDelivery | null; enabled: boolean; maxPrice: number }) {
  const hidden = <input type="hidden" name="number" value={order.number} />;
  const open = order.status !== "delivered" && order.status !== "cancelled";
  const canSend = enabled && open && (!delivery || RESENDABLE_STATES.includes(delivery.state));
  const over = delivery?.state === "hold" && delivery.price !== null && delivery.price > maxPrice ? agreedPrice(delivery.price) : null;
  const unpaid = order.paymentStatus !== "paid";
  const pin = usablePin(order.delivery.location);
  return (
    <Card title={t("Yetkazish — Yandex")} actions={delivery ? <Pill tone={TONE[delivery.state as keyof typeof TONE] ?? "outline"}>{stateText(delivery)}</Pill> : null}>
      {delivery?.lastError && <div className="mb-3"><Notice tone="error">{delivery.lastError}</Notice></div>}
      {delivery?.state === "waiting" && delivery.sendAfter && <p className="mb-3 text-[14px] text-ink-2">{t("Kuryer {time} da chaqiriladi.", { time: formatDateTime(delivery.sendAfter) })}</p>}
      {delivery && (delivery.price !== null || delivery.courier) && (
        <dl className="mb-3 flex flex-col gap-1.5 text-[14px]">
          {delivery.price !== null && <div className="flex justify-between gap-3"><dt className="text-muted">{t("Yandex narxi")}</dt><dd className="tabular-nums">{som(delivery.price)}</dd></div>}
          {delivery.courier && <div className="flex justify-between gap-3"><dt className="text-muted">{t("Kuryer")}</dt><dd className="text-right font-semibold">{delivery.courier}</dd></div>}
        </dl>
      )}
      {delivery?.trackingUrl && <a href={delivery.trackingUrl} target="_blank" rel="noopener noreferrer" className="mb-3 inline-block text-[14px] font-semibold text-ink underline underline-offset-4">{t("Kuryer xaritada")} ↗</a>}

      {canSend && (
        <ActionForm action={callYandexCourier} submitLabel={over ? t("{price} gacha roziman — chaqirish", { price: som(over) }) : delivery && delivery.state !== "waiting" ? t("Kuryerni qayta chaqirish") : t("Kuryerni hozir chaqirish")} className="flex flex-col gap-3">
          {hidden}
          {over && <input type="hidden" name="maxPrice" value={over} />}
          <Field label={t("Mijoz nuqtasi (xaritada)")} hint={pin ? t("Mijoz oʻzi belgilagan. Notoʻgʻri boʻlsa, almashtiring.") : t("Manzilni Yandex xaritada toping, uyni bosing va koordinatani shu yerga qoʻying: 41.311081, 69.240562")}>
            <input name="point" required defaultValue={pointText(pin)} autoComplete="off" spellCheck={false} className={inputClass} />
          </Field>
          {!pin && (
            <a href={`https://yandex.uz/maps/?text=${encodeURIComponent(`Toshkent, ${order.delivery.address}`)}`} target="_blank" rel="noopener noreferrer" className="text-[14px] font-semibold text-ink underline underline-offset-4">
              {t("Manzilni Yandex xaritada ochish")} ↗
            </a>
          )}
          {unpaid && <Check name="prepaid" required>{t("Mijoz pulni oldindan toʻladi (Yandex kuryeri naqd olmaydi)")}</Check>}
        </ActionForm>
      )}
      {!enabled && !delivery && <p className="text-[14px] text-muted">{t("Yandex oʻchiq — Integratsiyalar sahifasida yoqiladi.")}</p>}

      {delivery && !["hold", "cancelled", "failed", "returned", "delivered"].includes(delivery.state) && (
        <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
          {delivery.claimId && <ActionForm action={refreshYandexCourier} submitLabel={t("Holatni yangilash")}>{hidden}</ActionForm>}
          {delivery.courier && <ActionForm action={showYandexCourierPhone} submitLabel={t("Kuryer telefoni")}>{hidden}</ActionForm>}
          {(delivery.state === "waiting" || delivery.state === "estimating" || delivery.state === "active") && (
            <ActionForm action={cancelYandexCourier} submitLabel={t("Kuryerni bekor qilish")} className="flex flex-col gap-1 sm:col-span-2">
              {hidden}
              {delivery.state === "active" && <Check name="paid">{t("Pullik boʻlsa ham bekor qilinsin")}</Check>}
            </ActionForm>
          )}
        </div>
      )}
    </Card>
  );
}
