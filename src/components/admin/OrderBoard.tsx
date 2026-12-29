import Link from "next/link";
import type { ReactNode } from "react";
import { remindCart, remindPayment, setOrderStatus } from "@/app/admin/_actions/orders";
import { ActionForm } from "@/components/admin/ActionForm";
import { Pill, som, timeAgo } from "@/components/admin/ui";
import { NEXT_STATUS, PAYMENT_MARK, STAGE_HINT, STAGE_LABEL } from "@/lib/admin/order-labels";
import { CLOSED_DAYS, COLUMN_LIMIT, type BoardOrder, type OrderBoard as Board } from "@/lib/admin/order-board";
import { formatUzPhone } from "@/lib/phone";
import type { WarmLead, WarmLeadKind } from "@/lib/admin/warm-leads";
import { labels, t } from "@/lib/admin/i18n/server";
import { regionName } from "@/lib/checkout/regions";
import { REMINDER_LIMIT, moveBlock, paymentMark, reminderState, type OrderStage } from "@/lib/orders/stage";
import { cn, formatNumber } from "@/lib/utils";

/*
  Orders as a pipeline, left to right: somebody chose something → has not paid
  → new → confirmed → on its way → delivered. Every card says whether the money
  is there before it is opened, and carries the one thing to do with it next.
*/

const LEAD_LABEL: Record<WarmLeadKind, string> = labels({
  checkout: "Buyurtma formasini ochdi",
  cart: "Savatga soldi",
  bot_cart: "Botda savatga soldi",
  request: "Ariza qoldirdi",
  viewed: "Mahsulot koʻrdi",
});

const cardClass = "flex flex-col gap-2 rounded-[16px] border border-line bg-white p-3.5";
/* One full-width button per card, whatever form it is in. */
const formClass = "flex flex-col gap-2 [&_button]:w-full";

const phoneHref = (phone: string) => `tel:${formatUzPhone(phone).replace(/ /g, "")}`;

function PhoneLink({ phone, children }: { phone: string; children: ReactNode }) {
  return (
    <a href={phoneHref(phone)} className="inline-flex min-h-11 items-center text-[14px] font-semibold tabular-nums text-ink underline-offset-4 hover:underline">
      {children}
    </a>
  );
}

function Column({ id, title, hint, count, sum, alert, href, more, children }: { id: string; title: string; hint: string; count: number; sum?: number; alert?: boolean; href?: string; more?: boolean; children: ReactNode }) {
  return (
    <section id={`stage-${id}`} aria-label={title} className="flex w-[84vw] max-w-[300px] shrink-0 snap-start scroll-ml-4 flex-col rounded-[20px] bg-tile p-2.5">
      <header className={cn("rounded-[14px] px-3 py-2.5", alert && count > 0 ? "bg-red text-white" : "bg-white text-ink")}>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-bold leading-6">{title}</h2>
          <span className="text-[16px] font-bold tabular-nums">{formatNumber(count)}</span>
        </div>
        <p className={cn("text-[13px] leading-[18px]", alert && count > 0 ? "text-white" : "text-muted")}>
          {hint}
          {sum ? ` · ${som(sum)}` : ""}
        </p>
      </header>
      <div className="mt-2.5 flex flex-col gap-2.5">
        {count === 0 ? <p className="px-3 py-6 text-center text-[13px] text-muted">{t("Hozircha boʻsh")}</p> : children}
      </div>
      {href && more && (
        <Link href={href} className="mt-2 inline-flex min-h-11 items-center justify-center text-[14px] font-semibold text-ink underline underline-offset-4">
          {t("Hammasini koʻrish")}
        </Link>
      )}
    </section>
  );
}

function OrderCard({ o, board }: { o: BoardOrder; board: Board }) {
  const mark = PAYMENT_MARK[paymentMark(o)];
  const number = o.number ?? "";
  const next = NEXT_STATUS[o.status];
  const moved = board.movedBy.get(number);
  const carrier = board.carriers.get(number);
  const delivery = board.reminders.get(o.id);
  const reminder = reminderState(o, new Date(), delivery === "failed");
  const units = o.items.reduce((n, item) => n + item.quantity, 0);
  const first = o.items[0]?.name ?? "";
  return (
    <article aria-label={number} className={cn(cardClass, reminder !== "not_needed" && "border-red")}>
      <div className="flex items-center justify-between gap-2">
        <Link href={`/admin/orders/${number}`} className="inline-flex min-h-11 items-center text-[15px] font-bold text-ink underline-offset-4 hover:underline">{number}</Link>
        <Pill tone={mark.tone}>{t(mark.label)}</Pill>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 truncate text-[15px] font-semibold text-ink">{o.customer.name}</span>
        <span className="shrink-0 text-[15px] font-bold tabular-nums text-ink">{som(o.total)}</span>
      </div>
      <p className="truncate text-[13px] text-ink-2">
        {units > (o.items[0]?.quantity ?? 0) || (o.items[0]?.quantity ?? 0) > 1 ? t("{name} · jami {n} dona", { name: first, n: units }) : first}
      </p>
      <div className="flex items-center justify-between gap-2 text-[13px] text-muted">
        <PhoneLink phone={o.customer.phone}>{formatUzPhone(o.customer.phone)}</PhoneLink>
        <span className="shrink-0">{timeAgo(o.createdAt)}</span>
      </div>
      <p className="text-[13px] text-muted">
        {o.delivery.method === "pickup" ? t("Oʻzi olib ketadi") : regionName(o.delivery.region)}
        {carrier ? ` · ${carrier}` : ""}
      </p>
      {moved && <p className="text-[13px] text-ink-2">{t("Menejer: {name} · {time}", { name: moved.name, time: timeAgo(moved.at) })}</p>}

      {reminder !== "not_needed" ? (
        <>
          {o.paymentRemindedAt && (
            <p className="text-[13px] text-ink-2">
              {t("Eslatma {n}/{max}", { n: o.paymentReminders, max: REMINDER_LIMIT })} · {o.paymentRemindedVia === "sms" ? "SMS" : "Telegram"} · {delivery === "failed" ? t("yetib bormadi") : delivery === "sent" ? t("yuborildi") : t("navbatda")} · {timeAgo(o.paymentRemindedAt)}
            </p>
          )}
          {reminder === "ready" && (
            <ActionForm action={remindPayment} submitLabel={t("Toʻlovni eslatish")} className={formClass}>
              <input type="hidden" name="number" value={number} />
            </ActionForm>
          )}
          {reminder === "limit" && <p className="text-[13px] font-semibold text-ink">{t("Endi qoʻngʻiroq qiling")}</p>}
        </>
      ) : (
        next &&
        moveBlock(o, next.status) === null && (
          <ActionForm action={setOrderStatus} submitLabel={t(next.label)} className={formClass}>
            <input type="hidden" name="number" value={number} />
            <input type="hidden" name="status" value={next.status} />
          </ActionForm>
        )
      )}
    </article>
  );
}

function LeadCard({ lead, visitors }: { lead: WarmLead; visitors: boolean }) {
  const href = lead.kind === "request" || visitors ? lead.href : null;
  const name = lead.name || t("Ismi nomaʼlum");
  return (
    <article aria-label={name} className={cardClass}>
      <div className="flex items-center justify-between gap-2">
        <Pill tone={lead.kind === "viewed" ? "muted" : "neutral"}>{LEAD_LABEL[lead.kind]}</Pill>
        <span className="shrink-0 text-[13px] text-muted">{timeAgo(lead.at)}</span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 truncate text-[15px] font-semibold text-ink">{name}</span>
        {lead.value > 0 && <span className="shrink-0 text-[15px] font-bold tabular-nums text-ink">{som(lead.value)}</span>}
      </div>
      {lead.items.length > 0 && <p className="truncate text-[13px] text-ink-2">{lead.items.slice(0, 3).join(", ")}</p>}
      <div className="flex items-center justify-between gap-2">
        <PhoneLink phone={lead.phone9}>{formatUzPhone(lead.phone9)}</PhoneLink>
        {href && <Link href={href} className="inline-flex min-h-11 items-center text-[13px] font-semibold text-ink underline underline-offset-4">{lead.kind === "request" ? t("Ariza") : t("Nima qildi")}</Link>}
      </div>
      {(lead.kind === "cart" || lead.kind === "checkout") &&
        (lead.reminded ? (
          <p className="text-[13px] text-ink-2">{t("Eslatma yuborilgan")}</p>
        ) : (
          <ActionForm action={remindCart} submitLabel={t("Savatni eslatish")} className={formClass}>
            <input type="hidden" name="phone9" value={lead.phone9} />
          </ActionForm>
        ))}
    </article>
  );
}

const CLOSED = new Set<OrderStage>(["delivered", "cancelled"]);

export function OrderBoard({ board, leads, visitors }: { board: Board; leads: WarmLead[] | null; visitors: boolean }) {
  const jump = [
    ...(leads ? [{ id: "leads", label: t("Buyurtma bermadi"), count: leads.length, alert: false }] : []),
    ...board.columns.map((c) => ({ id: c.stage, label: STAGE_LABEL[c.stage], count: c.count, alert: c.stage === "unpaid" && c.count > 0 })),
  ];
  return (
    <>
      <nav aria-label={t("Bosqichlar")} className="mb-3 flex gap-2 overflow-x-auto pb-1 xl:hidden">
        {jump.map((j) => (
          <a key={j.id} href={`#stage-${j.id}`} className={cn("inline-flex h-11 shrink-0 items-center gap-2 rounded-[12px] px-3.5 text-[14px] font-semibold", j.alert ? "bg-red text-white" : "bg-tile text-ink")}>
            {j.label} <span className="tabular-nums">{formatNumber(j.count)}</span>
          </a>
        ))}
      </nav>
      <div role="region" aria-label={t("Buyurtmalar doskasi")} tabIndex={0} className="flex snap-x items-start gap-3 overflow-x-auto pb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30">
        {leads && (
          <Column id="leads" title={t("Buyurtma bermadi")} hint={t("Saytga kirdi, telefoni maʼlum")} count={leads.length}>
            {leads.slice(0, COLUMN_LIMIT).map((lead) => <LeadCard key={lead.key} lead={lead} visitors={visitors} />)}
          </Column>
        )}
        {board.columns.map((c) => (
          <Column
            key={c.stage}
            id={c.stage}
            title={STAGE_LABEL[c.stage]}
            hint={CLOSED.has(c.stage) ? t("Oxirgi {n} kun", { n: CLOSED_DAYS }) : STAGE_HINT[c.stage]}
            count={c.count}
            sum={c.sum}
            alert={c.stage === "unpaid"}
            href={`/admin/orders?view=list${c.stage === "unpaid" ? "&pay=unpaid" : `&status=${c.stage}`}`}
            more={CLOSED.has(c.stage) || c.count > c.rows.length}
          >
            {c.rows.map((o) => <OrderCard key={o.id} o={o} board={board} />)}
          </Column>
        ))}
      </div>
    </>
  );
}
