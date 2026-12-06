import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import { listProducts } from "@/lib/admin/queries";
import { exchangeLog, exportCounts, listOnecItems, readOnecConfig } from "@/lib/onec/server";
import { autoMapOnecAction, mapOnecItemAction } from "@/app/admin/_actions/onec";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, EmptyState, Metric, Notice, PageHeader, Pill, inputClass, linkClass, secondaryButtonClass, som, tableClass, tdClass, thClass } from "@/components/admin/ui";
import { formatNumber } from "@/lib/utils";
import { adminTitle, t } from "@/lib/admin/i18n/server";

export const generateMetadata = () => adminTitle("1C almashinuvi");
export const dynamic = "force-dynamic";

const time = (iso: string) =>
  new Intl.DateTimeFormat("uz-UZ", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/*
  /admin/onec — which 1C item is which site product, and what each exchange did.
  Stock and prices reach only mapped products; an unmapped line of an order goes
  to 1C as «site-<slug>» with its name.
*/
export default async function AdminOnecPage() {
  await requireAdmin("catalog");
  const [config, items, log, products] = await Promise.all([readOnecConfig(), listOnecItems(), exchangeLog(40), listProducts()]);
  const counts = await exportCounts(config);
  const mappedProducts = new Set(items.filter((i) => i.productId).map((i) => i.productId));
  const unmappedItems = items.filter((i) => !i.productId && !i.deleted).length;
  const sellable = products.filter((p) => p.kind !== "unlisted");
  const unmappedProducts = sellable.filter((p) => !mappedProducts.has(p.id)).length;
  const lastOk = log.find((l) => l.ok && l.mode !== "checkauth");
  const nameOf = new Map(products.map((p) => [p.id, p.name]));

  return (
    <>
      <PageHeader
        title={t("1C almashinuvi")}
        lead={t("1C dagi har bir tovarni saytdagi mahsulotga bir marta bogʻlang: shundan keyin qoldiq (va yoqilgan boʻlsa narx) 1C dan oʻzi keladi, buyurtmalar 1C ga oʻz nomenklaturasi bilan tushadi.")}
        actions={<Link href="/admin/integrations" className={secondaryButtonClass}>{t("Sozlamalar")}</Link>}
      />
      {!config.enabled && (
        <div className="mb-4">
          <Notice>{t("Almashinuv oʻchiq — 1C ulanolmaydi.")} <Link href="/admin/integrations" className={linkClass}>{t("Integratsiyalar → 1C")}</Link>.</Notice>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label={t("Oxirgi almashinuv")} value={lastOk ? time(lastOk.at) : "—"} hint={lastOk ? `${lastOk.type}/${lastOk.mode}` : t("hali boʻlmagan")} />
        <Metric label={t("1C tovarlari")} value={formatNumber(items.length)} hint={t("{n} tasi bogʻlanmagan", { n: formatNumber(unmappedItems) })} />
        <Metric label={t("Bogʻlanmagan mahsulotlar")} value={formatNumber(unmappedProducts)} hint={t("saytda sotuvdagi {n} tadan", { n: formatNumber(sellable.length) })} />
        <Metric label={t("1C ga yuborilishi kutilmoqda")} value={formatNumber(counts.waiting)} hint={t("{n} ta yuborilgan", { n: formatNumber(counts.exported) })} />
      </div>

      <Card
        title={t("Tovarlarni bogʻlash")}
        lead={t("1C birinchi almashinuvda tovarlar roʻyxatini yuboradi. Avval nomi bir xillarni avtomatik bogʻlang, qolganini qoʻlda tanlang.")}
        actions={
          <ActionForm action={autoMapOnecAction} submitLabel={t("Nomi boʻyicha bogʻlash")}>
            {null}
          </ActionForm>
        }
        className="mt-4"
      >
        {items.length === 0 ? (
          <EmptyState title={t("1C dan hali tovar kelmagan")}>{t("1C da «Обмен с сайтом» ni sozlab, bir marta qoʻlda ishga tushiring — tovarlar shu yerda paydo boʻladi.")}</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={thClass}>{t("1C tovari")}</th>
                  <th className={thClass}>{t("Qoldiq")}</th>
                  <th className={thClass}>{t("Narx")}</th>
                  <th className={thClass}>{t("Saytdagi mahsulot")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.onecId}>
                    <td className={tdClass}>
                      <span className="block font-semibold text-ink">{item.name || item.onecId}</span>
                      <span className="block text-[13px] text-muted">
                        {[item.article && `${t("Artikul")}: ${item.article}`, item.barcode && `${t("Shtrix-kod")}: ${item.barcode}`].filter(Boolean).join(" · ") || item.onecId}
                      </span>
                      {item.deleted && <Pill tone="muted">{t("1C da oʻchirilgan")}</Pill>}
                    </td>
                    <td className={`${tdClass} tabular-nums`}>{item.quantity == null ? "—" : formatNumber(item.quantity)}</td>
                    <td className={`${tdClass} tabular-nums`}>{item.price == null ? "—" : som(item.price)}</td>
                    <td className={tdClass}>
                      <ActionForm action={mapOnecItemAction} submitLabel={t("Saqlash")} className="flex min-w-[260px] flex-wrap items-center gap-2">
                        <input type="hidden" name="onecId" value={item.onecId} />
                        <select name="productId" defaultValue={item.productId ?? ""} aria-label={t("Saytdagi mahsulot")} className={`${inputClass} min-w-0 flex-1`}>
                          <option value="">{t("— bogʻlanmagan —")}</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                              {mappedProducts.has(p.id) && p.id !== item.productId ? ` · ${t("boshqasiga bogʻlangan")}` : ""}
                            </option>
                          ))}
                        </select>
                      </ActionForm>
                      {item.productId && !nameOf.has(item.productId) && <p className="mt-1 text-[13px] text-red">{t("Mahsulot topilmadi")}</p>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title={t("Almashinuv jurnali")} lead={t("1C ning har bir qadami: kirish, fayl, import, buyurtmalar.")} className="mt-4">
        {log.length === 0 ? (
          <EmptyState title={t("Hali almashinuv boʻlmagan")} />
        ) : (
          <div className="overflow-x-auto">
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={thClass}>{t("Vaqt")}</th>
                  <th className={thClass}>{t("Qadam")}</th>
                  <th className={thClass}>{t("Natija")}</th>
                </tr>
              </thead>
              <tbody>
                {log.map((l) => (
                  <tr key={l.id}>
                    <td className={`${tdClass} whitespace-nowrap tabular-nums`}>{time(l.at)}</td>
                    <td className={tdClass}>
                      {l.type}/{l.mode}
                      {l.filename && <span className="block text-[13px] text-muted">{l.filename}</span>}
                    </td>
                    <td className={tdClass}>
                      <Pill tone={l.ok ? "dark" : "red"}>{l.ok ? t("OK") : t("Xato")}</Pill>
                      {l.message && <span className="ml-2 text-[13px] text-ink-2">{l.message}</span>}
                      {l.stats && <span className="ml-2 text-[13px] text-muted">{Object.entries(l.stats).map(([k, v]) => `${k}: ${v}`).join(", ")}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
