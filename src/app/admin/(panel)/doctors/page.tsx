import Link from "next/link";
import { releaseDoctor, saveDoctor } from "@/app/admin/_actions/doctors";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, ChipNav, EmptyState, Field, Metric, PageHeader, inputClass, secondaryButtonClass, smallButtonClass, som } from "@/components/admin/ui";
import { cardNumber } from "@/lib/doctors/code";
import { listCards } from "@/lib/doctors/store";
import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, t } from "@/lib/admin/i18n/server";
import { formatNumber } from "@/lib/utils";

export const generateMetadata = () => adminTitle("Doktorlar QR");

export default async function DoctorsPage({ searchParams }: { searchParams: Promise<{ qr?: string; show?: string }> }) {
  await requireAdmin();
  const { qr, show } = await searchParams;
  const cards = await listCards();
  const given = cards.filter((c) => c.name);
  const free = cards.filter((c) => !c.name);
  const editing = given.find((c) => c.number === Number(qr));
  const shown = show === "free" ? free : given.toSorted((a, b) => b.revenue - a.revenue || b.scans - a.scans || a.number - b.number);
  const sum = (key: "scans" | "orders" | "revenue") => cards.reduce((total, c) => total + c[key], 0);

  return (
    <>
      <PageHeader
        title={t("Doktorlar QR")}
        lead={t("Kartani doktorga berayotganda undagi raqamni tanlang va ismini yozing. Shundan keyin skanerlar va buyurtmalar shu doktorga hisoblanadi.")}
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label={t("Berilgan QR")} value={`${given.length} / ${cards.length}`} />
        <Metric label={t("Skaner qilingan")} value={formatNumber(sum("scans"))} />
        <Metric label={t("Buyurtmalar")} value={formatNumber(sum("orders"))} />
        <Metric label={t("Savdo")} value={som(sum("revenue"))} />
      </div>

      <Card title={editing ? t("№{n} — tahrirlash", { n: cardNumber(editing.number) }) : t("Doktorga QR berish")} className="mb-6">
        {editing || free.length > 0 ? (
          <ActionForm key={editing?.number ?? "new"} action={saveDoctor} className="grid gap-4 sm:grid-cols-2">
            {editing ? (
              <>
                <input type="hidden" name="edit" value="1" />
                <input type="hidden" name="number" value={editing.number} />
              </>
            ) : (
              <Field label={t("Kartadagi raqam")}>
                <select name="number" required defaultValue="" className={inputClass}>
                  <option value="" disabled>{t("Tanlang")}</option>
                  {free.map((c) => <option key={c.number} value={c.number}>№{cardNumber(c.number)}</option>)}
                </select>
              </Field>
            )}
            <Field label={t("Doktorning ismi")}>
              <input name="name" required minLength={2} maxLength={120} autoComplete="off" defaultValue={editing?.name ?? ""} className={inputClass} />
            </Field>
            <Field label={t("Klinika (ixtiyoriy)")}>
              <input name="place" maxLength={160} autoComplete="off" defaultValue={editing?.place ?? ""} className={inputClass} />
            </Field>
            <Field label={t("Telefon (ixtiyoriy)")}>
              <input name="phone" type="tel" maxLength={40} autoComplete="off" defaultValue={editing?.phone ?? ""} className={inputClass} />
            </Field>
          </ActionForm>
        ) : (
          <p className="text-[15px] text-ink-2">{t("Hamma QR berilgan.")}</p>
        )}
        {editing && (
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/admin/doctors" className={secondaryButtonClass}>{t("Yangi doktorga oʻtish")}</Link>
            <form action={releaseDoctor}>
              <input type="hidden" name="number" value={editing.number} />
              <button type="submit" className={secondaryButtonClass}>{t("Ismni olib tashlash")}</button>
            </form>
          </div>
        )}
      </Card>

      <ChipNav
        label={t("Filtr")}
        className="mb-4"
        items={[
          { href: "/admin/doctors", label: t("Berilgan"), active: show !== "free", count: given.length },
          { href: "/admin/doctors?show=free", label: t("Boʻsh"), active: show === "free", count: free.length },
        ]}
      />
      {shown.length === 0 ? (
        <EmptyState title={show === "free" ? t("Hamma QR berilgan.") : t("Hali hech kimga berilmagan")} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {shown.map((c) => (
            <li key={c.number} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] border border-line bg-white p-4">
              <span className="grid h-12 min-w-12 place-items-center rounded-[12px] bg-tile px-2 text-[17px] font-bold tabular-nums text-ink">{cardNumber(c.number)}</span>
              <div className="min-w-0 flex-1 basis-40">
                <p className="break-words text-[16px] font-bold text-ink">{c.name ?? t("Boʻsh")}</p>
                {(c.place || c.phone) && <p className="break-words text-[13px] text-muted">{[c.place, c.phone].filter(Boolean).join(" · ")}</p>}
                <p className="mt-1 text-[14px] text-ink-2">{t("{scans} skaner · {orders} buyurtma · {sum}", { scans: c.scans, orders: c.orders, sum: som(c.revenue) })}</p>
              </div>
              <div className="flex gap-2">
                {c.name && <Link href={`/admin/doctors?qr=${c.number}`} className={smallButtonClass}>{t("Tahrirlash")}</Link>}
                <a href={`/admin/doctors/qr/${c.number}`} download className={smallButtonClass}>{t("QR rasmi")}</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
