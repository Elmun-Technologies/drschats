import type { ReactNode } from "react";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { requireAdmin } from "@/lib/admin/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { logout } from "@/app/admin/_actions/auth";
import { AdminLocaleProvider } from "@/lib/admin/i18n/client";
import { readAdminLocale, t } from "@/lib/admin/i18n/server";

/* Work waiting in each section, shown next to its menu item. */
async function navBadges(): Promise<Record<string, number>> {
  try {
    const [row] = (await getDb().execute(sql`
      select (select count(*) from orders where status = 'new') as orders,
             (select count(distinct chat_id) from bot_tickets where status = 'open') as tickets,
             (select count(*) from restock_requests where status = 'waiting') as waitlist,
             (select count(*) from reviews where status = 'pending') as reviews`)) as unknown as { orders: string; tickets: string; waitlist: string; reviews: string }[];
    return {
      "/admin/orders": Number(row?.orders ?? 0),
      // The owner's menu has the club, an operator's only its conversations (AdminNav).
      "/admin/bot": Number(row?.tickets ?? 0),
      "/admin/bot/tickets": Number(row?.tickets ?? 0),
      "/admin/waitlist": Number(row?.waitlist ?? 0),
      "/admin/reviews": Number(row?.reviews ?? 0),
    };
  } catch {
    return {};
  }
}

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const [badges, locale] = await Promise.all([navBadges(), readAdminLocale()]);
  return (
    <AdminLocaleProvider locale={locale}>
    <AdminShell
      admin={{ name: admin.name, email: admin.email, role: admin.role }}
      badges={badges}
      logout={
        <form action={logout}>
          <button type="submit" aria-label={t("Chiqish")} title={t("Chiqish")} className="grid h-11 w-11 place-items-center rounded-[12px] text-muted transition-colors hover:bg-tile hover:text-ink">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5"><path d="M10 17l5-5-5-5M15 12H4" /><path d="M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" /></svg>
          </button>
        </form>
      }
    >
      {children}
    </AdminShell>
    </AdminLocaleProvider>
  );
}
