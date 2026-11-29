import Link from "next/link";
import type { ReactNode } from "react";
import { saveOnecIntegration } from "@/app/admin/_actions/onec";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, Field, Notice, Pill, inputClass, linkClass } from "@/components/admin/ui";
import type { IntegrationAdminOverview } from "@/lib/integrations/settings";
import type { OnecConfig } from "@/lib/onec/protocol";
import { t } from "@/lib/admin/i18n/server";

function Check({ name, defaultChecked, children }: { name: string; defaultChecked: boolean; children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-start gap-3 text-[14px] leading-5 text-ink">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-5 w-5 shrink-0 accent-ink" />
      <span>{children}</span>
    </label>
  );
}

/* /admin/integrations → «1C: Обмен с сайтом». The exchange itself is driven by 1C (lib/onec). */
export function OnecSettingsForm({ overview, config, exchangeUrl }: { overview: IntegrationAdminOverview; config: OnecConfig; exchangeUrl: string }) {
  const onec = overview.onec;
  const ready = config.enabled && Boolean(onec.login) && onec.passwordConfigured;
  return (
    <Card
      title={t("1C — «Обмен с сайтом»")}
      lead={t("1C oʻzi saytga ulanadi (ofis serverini internetga ochish shart emas): qoldiq va narxni yuklaydi, saytdagi buyurtmalarni oladi. Sotilgan tovar 1C da buyurtma joʻnatilganda kamayadi.")}
      actions={<Pill tone={ready ? "dark" : "outline"}>{ready ? t("Yoqilgan") : config.enabled ? t("Sozlama yetishmaydi") : t("Oʻchiq")}</Pill>}
    >
      <div className="mb-4 flex flex-col gap-2">
        <Notice>
          {t("1C dagi «Узел обмена с сайтом» manzili:")} <code className="break-all font-semibold">{exchangeUrl}</code>.{" "}
          {t("Tovarlarni bogʻlash va almashinuv jurnali:")} <Link href="/admin/onec" className={linkClass}>{t("1C almashinuvi")}</Link>.
        </Notice>
        {config.enabled && !ready && <Notice tone="error">{t("Login va parolni kiriting — ularsiz 1C ulanolmaydi.")}</Notice>}
      </div>
      <ActionForm action={saveOnecIntegration} submitLabel={t("Saqlash")} className="grid gap-4 md:grid-cols-2">
        <Field label={t("Login (1C dagi «Пользователь»)")} hint={onec.login ? (onec.loginManagedInAdmin ? t("Shifrlangan holda saqlangan.") : t("Deploy sozlamasidan (ONEC_LOGIN).")) : t("Kiritilmagan.")}>
          <input name="login" defaultValue={onec.login} autoComplete="off" spellCheck={false} className={inputClass} />
        </Field>
        <Field label={t("Parol (kamida 12 belgi)")} hint={onec.passwordConfigured ? t("Shifrlangan holda saqlangan va qayta koʻrsatilmaydi. Almashtirish uchun yangisini kiriting.") : t("Kiritilmagan.")}>
          <input name="password" type="password" autoComplete="new-password" spellCheck={false} className={inputClass} />
        </Field>
        <Field label={t("Narx turi (1C dagi nomi)")} hint={t("Masalan «Розничная». Boʻsh — fayldagi birinchi narx turi.")}>
          <input name="priceType" defaultValue={config.priceType} autoComplete="off" className={inputClass} />
        </Field>
        <Field label={t("Buyurtmalarni qaysi sanadan yuborish")} hint={t("Boʻsh — yoqilgan kundan. Eski buyurtmalar 1C ga ketmaydi.")}>
          <input name="exportFrom" type="date" defaultValue={config.exportFrom} className={inputClass} />
        </Field>
        <Field label={t("Valyuta kodi")} hint={t("1C dagi soʻm valyutasi kodi: odatda UZS yoki 860.")}>
          <input name="currency" defaultValue={config.currency} autoComplete="off" className={inputClass} />
        </Field>
        <div className="flex flex-col gap-1 md:col-span-2">
          <Check name="exportOrders" defaultChecked={config.exportOrders}>{t("Saytdagi buyurtmalarni 1C ga yuborish (sayt, bot va Mini App)")}</Check>
          <Check name="subtractPending" defaultChecked={config.subtractPending}>{t("1C hali olmagan buyurtmalardagi donalarni 1C qoldigʻidan ayirish (ikki marta sotilmasin)")}</Check>
          <Check name="priceFrom1c" defaultChecked={config.priceFrom1c}>{t("Narxni ham 1C boshqarsin (paneldagi narx har almashinuvda 1C narxiga almashadi)")}</Check>
          <Check name="enabled" defaultChecked={config.enabled}>{t("1C almashinuvini yoqish")}</Check>
          {(onec.loginManagedInAdmin || onec.passwordManagedInAdmin) && (
            <label className="flex min-h-11 items-center gap-3 text-[14px] text-ink-2">
              <input type="checkbox" name="clearLogin" className="h-5 w-5 accent-ink" />
              <span>{t("Paneldagi login va parolni oʻchirish")}</span>
            </label>
          )}
        </div>
      </ActionForm>
    </Card>
  );
}
