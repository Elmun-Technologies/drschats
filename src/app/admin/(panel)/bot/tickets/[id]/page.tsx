import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { closeTicketAction, replyTicket } from "@/app/admin/_actions/bot";
import { ActionForm } from "@/components/admin/ActionForm";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { SupportReply } from "@/components/admin/SupportReply";
import { Card, PageHeader, Pill, linkClass, secondaryButtonClass, som } from "@/components/admin/ui";
import { carrierLines } from "@/lib/admin/order-board";
import { LOCALE_LABEL, PAYMENT_MARK, STAGE_LABEL, THREAD_STATE, formatDateTime } from "@/lib/admin/order-labels";
import { threadOf } from "@/lib/bot/support";
import { yandexMapsUrl } from "@/lib/checkout/location";
import { regionName } from "@/lib/checkout/regions";
import { orderStage, paymentMark } from "@/lib/orders/stage";
import { formatUzPhone } from "@/lib/phone";
import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, labels, readAdminLocale, t } from "@/lib/admin/i18n/server";
import { cn } from "@/lib/utils";

export const generateMetadata = () => adminTitle("Murojaat");

type Thread = NonNullable<Awaited<ReturnType<typeof threadOf>>>;
type Row = Thread["messages"][number];

const DELIVERY: Record<string, string> = labels({
  pending: "navbatda",
  leased: "navbatda",
  sent: "yuborildi",
  blocked: "yetib bormadi: mijoz botni bloklagan",
  failed: "yuborilmadi",
});

function Attachment({ m }: { m: Row["m"] }) {
  if (m.kind === "location") {
    const [lat, lng] = (m.text ?? "").split(",").map(Number);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return <a href={yandexMapsUrl({ lat, lng })} target="_blank" rel="noreferrer" className={cn(linkClass, "inline-flex min-h-11 items-center underline")}>📍 {t("Xaritada ochish")}</a>;
  }
  if (!m.file) return null;
  const src = `/admin/bot/tickets/file/${m.id}`;
  if (m.kind === "photo")
    return (
      <a href={src} target="_blank" rel="noreferrer" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element -- behind the admin session, the image optimizer cannot read it */}
        <img src={src} alt={t("Mijoz yuborgan rasm")} loading="lazy" className="max-h-80 min-h-11 w-auto max-w-full rounded-[12px] object-contain" />
      </a>
    );
  if (m.kind === "voice" || m.kind === "audio") return <audio controls preload="none" src={src} aria-label={t("Ovozli xabar")} className="h-11 w-64 max-w-full" />;
  if (m.kind === "video") return <video controls preload="none" src={src} aria-label={t("Video")} className="max-h-80 w-72 max-w-full rounded-[12px] bg-tile" />;
  return <a href={src} className={cn(linkClass, "inline-flex min-h-11 items-center break-all underline")}>📎 {m.file.name || t("Faylni yuklab olish")}</a>;
}

function Bubble({ row: { m, job } }: { row: Row }) {
  if (m.direction === "note") return <li className="rounded-[12px] border border-line px-4 py-3 text-[14px] leading-5 text-ink-2">{m.text}</li>;
  const ours = m.direction !== "in";
  const who = m.direction === "out" ? m.adminName || t("Operator") : m.direction === "bot" ? t("Bot oʻzi javob berdi") : null;
  return (
    <li className={cn("flex flex-col gap-1", ours ? "items-end" : "items-start")}>
      <div
        className={cn(
          "flex max-w-[85%] flex-col gap-2 rounded-[16px] px-4 py-3 text-[15px] leading-6",
          m.direction === "in" && "bg-tile text-ink",
          m.direction === "out" && "bg-ink text-white",
          m.direction === "bot" && "border border-line-strong bg-white text-ink-2",
        )}
      >
        <Attachment m={m} />
        {m.text && m.kind !== "location" && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
      </div>
      <p className="px-1 text-[12px] text-muted">
        {[who, formatDateTime(m.createdAt), job ? DELIVERY[job] : null].filter(Boolean).join(" · ")}
      </p>
    </li>
  );
}

export default async function BotThreadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const thread = Number.isSafeInteger(id) && id > 0 ? await threadOf(id) : null;
  if (!thread) notFound();
  const { link, orders } = thread;
  const locale = await readAdminLocale();
  const numbers = orders.flatMap((o) => (o.number ? [o.number] : []));
  const carriers = new Map((numbers.length ? await carrierLines(numbers) : []).map((c) => [c.order_number, c.line]));

  return (
    <>
      <AutoRefresh seconds={15} />
      <PageHeader
        title={link?.name || (link?.username ? `@${link.username}` : t("Nomaʼlum mijoz"))}
        eyebrow={t("Murojaat")}
        actions={<Link href="/admin/bot/tickets" className={secondaryButtonClass}>{t("Barcha murojaatlar")}</Link>}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-4 lg:order-last">
          <Card title={t("Mijoz")}>
            <div className="grid gap-1 text-[15px]">
              <p><Pill tone={thread.state === "open" ? "dark" : "neutral"}>{THREAD_STATE[thread.state]}</Pill></p>
              {link ? (
                <a href={`tel:+${link.phone}`} className={cn(linkClass, "inline-flex min-h-11 items-center tabular-nums")}>{formatUzPhone(link.phone)}</a>
              ) : (
                <p className="text-ink-2">{t("Raqamini hali ulashmagan, shuning uchun saytdagi buyurtmalari koʻrinmaydi.")}</p>
              )}
              {link?.username && <a href={`https://t.me/${link.username}`} target="_blank" rel="noreferrer" className={cn(linkClass, "inline-flex min-h-11 items-center break-all")}>@{link.username}</a>}
              <p className="text-[13px] text-muted">{t("Yozadigan tili: {lang}", { lang: LOCALE_LABEL[thread.locale] })}</p>
            </div>
          </Card>
          <Card title={t("Buyurtmalari")}>
            {orders.length === 0 ? (
              <p className="text-[14px] text-muted">{t("Buyurtma topilmadi.")}</p>
            ) : (
              <ul className="grid gap-3">
                {orders.map((o) => {
                  const mark = PAYMENT_MARK[paymentMark(o)];
                  const carrier = o.number ? carriers.get(o.number) : undefined;
                  return (
                    <li key={o.id} className="grid gap-1.5 rounded-[16px] bg-tile p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <Link href={`/admin/orders/${o.number}`} className={cn(linkClass, "inline-flex min-h-11 items-center underline")}>{o.number}</Link>
                        <span className="text-[15px] font-bold tabular-nums">{som(o.total)}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Pill tone="outline">{STAGE_LABEL[orderStage(o)]}</Pill>
                        <Pill tone={mark.tone}>{t(mark.label)}</Pill>
                      </div>
                      <p className="text-[13px] leading-5 text-ink-2">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</p>
                      <p className="text-[13px] text-muted">
                        {[o.delivery.method === "pickup" ? t("Oʻzi olib ketadi") : regionName(o.delivery.region, locale), carrier, formatDateTime(o.createdAt)].filter(Boolean).join(" · ")}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <Card title={t("Suhbat")}>
          <ol className="grid gap-4">
            {thread.messages.map((row) => <Bubble key={row.m.id} row={row} />)}
          </ol>
          <div className="mt-6 grid gap-3 border-t border-line pt-5">
            <ActionForm action={replyTicket} submitLabel={t("Javob yuborish")} className="grid gap-3">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="key" value={randomUUID()} />
              <SupportReply locale={thread.locale} />
            </ActionForm>
            {thread.state !== "closed" && (
              <form action={closeTicketAction}>
                <input type="hidden" name="id" value={id} />
                <button type="submit" className={secondaryButtonClass}>{t("Javobsiz yopish")}</button>
              </form>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
