import type { ReactNode } from "react";
import { cancelBtsShipment, refreshBtsShipment, registerBtsWebhookAction, saveBtsIntegration, shipToBts, testBtsIntegration } from "@/app/admin/_actions/shipping";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, Field, Notice, Pill, inputClass, som } from "@/components/admin/ui";
import { BRAND } from "@/lib/brand";
import type { IntegrationAdminOverview } from "@/lib/integrations/settings";
import { REGION_KEYS, REGION_NAMES } from "@/lib/checkout/regions";
import { BTS_PACKAGES, BTS_REGION_CODES, BTS_TEST_URL, isBtsTestServer, type BtsCity, type BtsConfig } from "@/lib/shipping/bts/protocol";
import type { CityChoice, ShipmentRow } from "@/lib/shipping/bts/server";
import { t } from "@/lib/admin/i18n/server";

function Check({ name, defaultChecked, children }: { name: string; defaultChecked: boolean; children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-start gap-3 text-[14px] leading-5 text-ink">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-5 w-5 shrink-0 accent-ink" />
      <span>{children}</span>
    </label>
  );
}

/** The sender's district: picked by name once BTS's catalogue is loaded, typed as a code before that. */
function SenderCity({ cities, value }: { cities: BtsCity[]; value: string }) {
  if (cities.length === 0) return <input name="senderCityCode" defaultValue={value} autoComplete="off" className={inputClass} />;
  const groups = REGION_KEYS.map((key) => ({ key, cities: cities.filter((c) => c.regionCode === BTS_REGION_CODES[key]) })).filter((g) => g.cities.length > 0);
  const listed = groups.some((g) => g.cities.some((c) => c.code === value));
  return (
    <select key={value} name="senderCityCode" defaultValue={value} className={inputClass}>
      <option value="">{t("Tanlang")}</option>
      {value && !listed && <option value={value}>{value}</option>}
      {groups.map((g) => (
        <optgroup key={g.key} label={REGION_NAMES[g.key].uz}>
          {g.cities.map((c) => <option key={c.code} value={c.code}>{`${c.name} (${c.code})`}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

export function BtsSettingsForm({ overview, config, webhookUrl, missing, cities }: { overview: IntegrationAdminOverview; config: BtsConfig; webhookUrl: string; missing: string[]; cities: BtsCity[] }) {
  const bts = overview.bts;
  const ready = config.enabled && missing.length === 0;
  return (
    <Card
      title={t("Yetkazish — BTS Express")}
      lead={t("Operator buyurtmani tasdiqlaganda (yoki onlayn toʻlov kelganda) BTSʼda joʻnatma oʻzi yaratiladi: shtrix-kod, yorliq va kuzatish havolasi buyurtmaga yoziladi. BTS holati («Yoʻlda», «Yetkazildi») buyurtmaga oʻzi oʻtadi va mijozga xabar ketadi.")}
      actions={<Pill tone={ready ? "dark" : "outline"}>{ready ? (config.environment === "test" ? t("Test rejimi") : t("Ishlayapti")) : config.enabled ? t("Sozlama yetishmaydi") : t("Oʻchiq")}</Pill>}
    >
      {config.enabled && missing.length > 0 && <div className="mb-4"><Notice tone="error">{t("Yana kerak: {list}.", { list: missing.join(", ") })}</Notice></div>}
      <ActionForm action={saveBtsIntegration} submitLabel={t("Saqlash")} className="grid gap-4 md:grid-cols-2">
        <Field label={t("Login")} hint={bts.login ? (bts.loginManagedInAdmin ? t("Shifrlangan holda saqlangan.") : t("Deploy sozlamasidan (BTS_LOGIN).")) : t("Kiritilmagan.")}>
          <input name="login" defaultValue={bts.login} autoComplete="off" spellCheck={false} className={inputClass} />
        </Field>
        <Field label={t("Parol")} hint={bts.passwordConfigured ? t("Shifrlangan holda saqlangan va qayta koʻrsatilmaydi. Almashtirish uchun yangisini kiriting.") : t("Kiritilmagan.")}>
          <input name="password" type="password" autoComplete="new-password" spellCheck={false} className={inputClass} />
        </Field>
        <Field label={t("Rejim")}>
          <select name="environment" defaultValue={isBtsTestServer(config) ? config.environment : "production"} className={inputClass}>
            <option value="test">{t("Test (apitest.bts.uz)")}</option>
            <option value="production">{t("Ishchi")}</option>
          </select>
        </Field>
        <Field label={t("API manzili")} hint={t("Boʻsh — test serveri {url}. Ishchi manzilni BTS shartnoma bilan beradi.", { url: BTS_TEST_URL })}>
          <input name="apiUrl" defaultValue={config.apiUrl} placeholder={BTS_TEST_URL} autoComplete="off" spellCheck={false} className={inputClass} />
        </Field>
        <Field label={t("Joʻnatuvchi (kompaniya)")}>
          <input name="senderName" defaultValue={config.sender.name || BRAND.name} autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Joʻnatuvchi telefoni")} hint="+998901234567">
          <input name="senderPhone" defaultValue={config.sender.phone || BRAND.contact.phoneHref} inputMode="tel" autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Ombor manzili")} hint={t("Vergul bilan: shahar, tuman, koʻcha, uy. BTS kuryeri shu yerga keladi.")}>
          <input name="senderAddress" defaultValue={config.sender.address} autoComplete="off" className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t("Ombor tumani")} hint={cities.length ? undefined : t("Boʻsh qoldiring — «Saqlash» bosilganda manzildan oʻzi topiladi.")}>
            <SenderCity cities={cities} value={config.sender.cityCode} />
          </Field>
          <Field label={t("Filial kodi")} hint={t("Ixtiyoriy")}>
            <input name="senderBranchCode" defaultValue={config.sender.branchCode} autoComplete="off" className={inputClass} />
          </Field>
        </div>
        <Field label={t("Joʻnatmani kim oladi")}>
          <select name="pickupType" defaultValue={config.pickupType} className={inputClass}>
            <option value="courier">{t("BTS kuryeri ombordan oladi")}</option>
            <option value="self">{t("Oʻzimiz BTS filialiga olib boramiz")}</option>
          </select>
        </Field>
        <Field label={t("Mijozga qanday")}>
          <select name="dropoffType" defaultValue={config.dropoffType} className={inputClass}>
            <option value="courier">{t("Kuryer eshikkacha")}</option>
            <option value="branch">{t("Mijoz BTS filialidan oladi")}</option>
          </select>
        </Field>
        <Field label={t("Qaysi buyurtmalar")}>
          <select name="scope" defaultValue={config.scope} className={inputClass}>
            <option value="regions">{t("Faqat viloyatlar (Toshkent — oʻz kuryerimiz)")}</option>
            <option value="all">{t("Hammasi, Toshkent ham")}</option>
          </select>
        </Field>
        <Field label={t("Qadoq")} hint={t("18+ buyurtma har doim «Черный пакет»da va mahsulot nomlarisiz ketadi.")}>
          <select name="packageId" defaultValue={String(config.packageId)} className={inputClass}>
            {BTS_PACKAGES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label={t("Bir dona ogʻirligi, kg")} hint={t("Joʻnatma ogʻirligi = donalar × shu son.")}>
          <input name="weightPerItem" defaultValue={String(config.weightPerItem)} inputMode="decimal" autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Yuk turi ID")} hint={t("BTS «Yuborish turlari» katalogidan; 0 — yuborilmaydi.")}>
          <input name="postTypeId" defaultValue={String(config.postTypeId)} inputMode="numeric" autoComplete="off" className={inputClass} />
        </Field>
        <div className="flex flex-col gap-1 md:col-span-2">
          <Check name="autoOnConfirm" defaultChecked={config.autoOnConfirm}>{t("Operator «Tasdiqlash» bosganda BTSʼda joʻnatma avtomatik yaratilsin")}</Check>
          <Check name="autoOnPaid" defaultChecked={config.autoOnPaid}>{t("Onlayn toʻlov kelishi bilan darhol yaratilsin (qoʻngʻiroqsiz)")}</Check>
          <Check name="takePhoto" defaultChecked={config.takePhoto}>{t("Topshirishda foto-hisobot")}</Check>
          <Check name="enabled" defaultChecked={config.enabled}>{t("BTS integratsiyasini yoqish")}</Check>
          {bts.loginManagedInAdmin && (
            <label className="flex min-h-11 items-center gap-3 text-[14px] text-ink-2">
              <input name="clearLogin" type="checkbox" className="h-5 w-5 accent-ink" />
              <span>{t("Paneldagi login va parolni oʻchirish")}</span>
            </label>
          )}
        </div>
      </ActionForm>
      <div className="mt-4 grid gap-4 border-t border-line pt-4 md:grid-cols-2">
        <ActionForm action={testBtsIntegration} submitLabel={t("Ulanishni tekshirish")} className="flex flex-col gap-2">
          <p className="text-[13px] leading-[18px] text-muted">{t("Login qilib, viloyat va tumanlar katalogini yangilaydi — mijoz manzilidagi tuman shu katalog bilan topiladi.")}</p>
        </ActionForm>
        <ActionForm action={registerBtsWebhookAction} submitLabel={t("Webhookʼni BTSʼda roʻyxatdan oʻtkazish")} className="flex flex-col gap-2">
          <p className="text-[13px] leading-[18px] text-muted">{t("BTS holat oʻzgarganda shu manzilga yozadi (manzilning oʻzi maxfiy kalit):")}</p>
          <code className="break-all rounded-[12px] bg-tile px-3 py-2 text-[12px] text-ink">{webhookUrl}</code>
        </ActionForm>
      </div>
      <ul className="mt-4 flex list-disc flex-col gap-1.5 border-t border-line pt-4 pl-5 text-[13px] leading-[18px] text-ink-2">
        <li>{t("Naqd buyurtmada BTS kuryeri pulni oladi va hisobingizga oʻtkazadi; onlayn toʻlangan buyurtmada pul olinmaydi. Onlayn toʻlov kelmagan buyurtma joʻnatilmaydi.")}</li>
        <li>{t("Buyurtma bekor qilinsa, BTS hali olmagan joʻnatma BTSʼda ham bekor qilinadi; olib ketilgan boʻlsa operatorga xabar keladi.")}</li>
        <li>{t("BTS xato qaytarsa (tarmoq, notoʻgʻri manzil) operatorga Telegram xabari keladi va 10 daqiqada bir qayta uriniladi (5 martagacha).")}</li>
        <li>{t("Holat webhook orqali darhol, boʻlmasa har 30 daqiqada BTSʼdan soʻraladi.")}</li>
      </ul>
    </Card>
  );
}

export function ShipmentCard({ number, shipment, enabled, test, choice }: { number: string; shipment: ShipmentRow | null; enabled: boolean; test: boolean; choice: CityChoice | null }) {
  const testNotice = test ? <div className="mb-3"><Notice>{t("BTS test rejimida: joʻnatma test serverida yaratiladi, haqiqiy kuryer kelmaydi.")}</Notice></div> : null;
  const hidden = <input type="hidden" name="number" value={number} />;
  if (!shipment?.providerOrderId) {
    return (
      <Card title={t("Yetkazish — BTS")} actions={shipment?.state === "failed" ? <Pill tone="red">{t("Xato")}</Pill> : null}>
        {enabled && testNotice}
        {shipment?.lastError && <div className="mb-3"><Notice tone="error">{shipment.lastError}</Notice></div>}
        {enabled ? (
          <ActionForm action={shipToBts} submitLabel={shipment?.state === "failed" ? t("BTSʼga qayta yuborish") : t("BTSʼga yuborish")} className="flex flex-col gap-2">
            {hidden}
            {choice?.city && <p className="text-[14px] leading-5 text-ink">{t("BTS olib boradi:")} <span className="font-semibold">{choice.city.name}</span></p>}
            {choice && !choice.city && (
              <Field label={t("BTS tumani")} hint={t("Manzildagi tuman BTS roʻyxatida yoʻq. Avval manzilni tuzating; manzil toʻgʻri boʻlsa, tumanni shu yerda tanlang.")}>
                <select name="cityCode" defaultValue="" required className={inputClass}>
                  <option value="">{t("Tumanni tanlang")}</option>
                  {choice.cities.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </Field>
            )}
            <p className="text-[13px] text-muted">{t("Odatda tasdiqlashda oʻzi yuboriladi. Qoʻlda yuborish Toshkent buyurtmasini ham BTSʼga beradi.")}</p>
          </ActionForm>
        ) : (
          <p className="text-[14px] text-muted">{t("BTS integratsiyasi oʻchiq — Integratsiyalar sahifasida yoqiladi.")}</p>
        )}
      </Card>
    );
  }
  const closed = shipment.state === "cancelled" || shipment.state === "expired";
  return (
    <Card title={t("Yetkazish — BTS")} actions={<Pill tone={shipment.state === "delivered" ? "dark" : closed ? "outline" : "dark"}>{shipment.statusName ?? shipment.state}</Pill>}>
      {testNotice}
      <dl className="flex flex-col gap-1.5 text-[14px]">
        <div className="flex justify-between gap-3"><dt className="text-muted">{t("BTS raqami")}</dt><dd className="font-semibold tabular-nums">{shipment.providerOrderId}</dd></div>
        {shipment.barcode && <div className="flex justify-between gap-3"><dt className="text-muted">{t("Shtrix-kod")}</dt><dd className="font-semibold tabular-nums">{shipment.barcode}</dd></div>}
        {shipment.cost != null && <div className="flex justify-between gap-3"><dt className="text-muted">{t("BTS narxi")}</dt><dd className="tabular-nums">{som(shipment.cost)}</dd></div>}
        <div className="flex justify-between gap-3"><dt className="text-muted">{t("Kuryer oladi")}</dt><dd className="tabular-nums">{shipment.codAmount > 0 ? som(shipment.codAmount) : t("toʻlangan")}</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[14px]">
        {shipment.trackingUrl && <a href={shipment.trackingUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">{t("BTS kuzatuv")} ↗</a>}
        {shipment.labelUrl && <a href={shipment.labelUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">{t("Yorliq (PDF)")} ↗</a>}
      </div>
      <div className="mt-4 grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
        <ActionForm action={refreshBtsShipment} submitLabel={t("Holatni yangilash")}>{hidden}</ActionForm>
        {shipment.statusCode === 100 && <ActionForm action={cancelBtsShipment} submitLabel={t("BTSʼda bekor qilish")}>{hidden}</ActionForm>}
        {closed && <ActionForm action={shipToBts} submitLabel={t("BTSʼga qayta yuborish")}>{hidden}</ActionForm>}
      </div>
    </Card>
  );
}
