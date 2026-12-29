import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { BotTabs } from "@/components/admin/BotTabs";
import { ChipNav, EmptyState, PageHeader, Pill, timeAgo } from "@/components/admin/ui";
import { THREAD_STATE } from "@/lib/admin/order-labels";
import { REMIND_AFTER_MIN, listThreads, messagePreview } from "@/lib/bot/support";
import { formatUzPhone } from "@/lib/phone";
import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, t } from "@/lib/admin/i18n/server";

export const generateMetadata = () => adminTitle("Murojaatlar");

export default async function BotTicketsPage({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  await requireAdmin();
  const all = (await searchParams).all === "1";
  const rows = await listThreads(all ? "all" : "open");
  const now = Date.now();

  return (
    <>
      <AutoRefresh seconds={30} />
      <PageHeader title={t("Murojaatlar")} lead={t("Mijozlar botga yozgan xabarlar. Javob shu botdan boradi.")} />
      <BotTabs active="/admin/bot/tickets" />
      <ChipNav
        label={t("Filtr")}
        className="mb-4"
        items={[
          { href: "/admin/bot/tickets", label: t("Javob kutmoqda"), active: !all, count: all ? undefined : rows.length },
          { href: "/admin/bot/tickets?all=1", label: t("Hammasi"), active: all },
        ]}
      />
      {rows.length === 0 ? (
        <EmptyState title={all ? t("Murojaat yoʻq.") : t("Hammaga javob berilgan")} />
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => {
            const late = r.waitingSince !== null && now - r.waitingSince.getTime() >= REMIND_AFTER_MIN * 60_000;
            return (
              <li key={r.chatId}>
                <Link
                  href={`/admin/bot/tickets/${r.ticketId}`}
                  className="block rounded-[20px] border border-line bg-white p-4 transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-[16px] font-bold text-ink">{r.name || (r.username ? `@${r.username}` : t("Nomaʼlum"))}</span>
                    <span className="flex items-center gap-2">
                      {r.conflict && <Pill tone="outline">{t("Raqam ziddiyati")}</Pill>}
                      {r.state === "open" ? (
                        <Pill tone={late ? "dark" : "outline"}>{t("Yozgan: {time}", { time: timeAgo(r.waitingSince, now) })}</Pill>
                      ) : (
                        <Pill>{THREAD_STATE[r.state]}</Pill>
                      )}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 whitespace-pre-line text-[15px] leading-6 text-ink-2">
                    {r.lastDirection === "out" && <span className="text-muted">{t("Siz:")} </span>}
                    {r.lastDirection === "bot" && <span className="text-muted">{t("Bot:")} </span>}
                    {messagePreview(r.last, t)}
                  </p>
                  <p className="mt-1.5 text-[13px] text-muted">
                    {r.phone ? formatUzPhone(r.phone) : t("raqam bogʻlanmagan")} · {timeAgo(r.lastAt, now)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
