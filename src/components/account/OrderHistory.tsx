"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { api, ApiError, type AccountOrder } from "@/lib/api/client";
import { useSession } from "@/lib/auth/store";
import { cn, formatDate, formatMoney } from "@/lib/utils";
import { productCutout } from "@/lib/content/product-cutouts";
import { isOrderActive, KNOWN_ORDER_STATUSES } from "@/lib/account/orders";
import { buttonVariants } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { SectionHead2 } from "@/components/editorial/Editorial";
import type { Locale } from "@/lib/i18n/routing";

type State =
  | { phase: "loading" }
  | { phase: "ready"; orders: AccountOrder[] }
  | { phase: "error"; message: string };

type Filter = "all" | "active" | "done";

/** Loads the signed-in customer's orders; an expired token ends the session. */
export function useMyOrders(): State {
  const t = useTranslations("account");
  const token = useSession((s) => s.token);
  const signOut = useSession((s) => s.signOut);
  const [state, setState] = useState<State>({ phase: "loading" });

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    api
      .myOrders(token, controller.signal)
      .then((orders) => setState({ phase: "ready", orders }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 401) {
          signOut();
          return;
        }
        setState({ phase: "error", message: t("errorOrders") });
      });
    return () => controller.abort();
  }, [token, signOut, t]);

  return state;
}

/* Design: the v2 Account board "Soʻnggi buyurtmalar" — filter chips and one table row per order. */
export function OrderHistory() {
  const t = useTranslations("account");
  const tv = useTranslations("account.v3");
  const state = useMyOrders();
  const [filter, setFilter] = useState<Filter>("all");

  const orders = state.phase === "ready" ? state.orders : [];
  const shown = orders.filter((o) => (filter === "all" ? true : filter === "active" ? isOrderActive(o.status) : o.status === "delivered"));

  return (
    <section aria-labelledby="account-orders" className="flex flex-col gap-4 lg:gap-6">
      <SectionHead2
        id="account-orders"
        eyebrow={t("orders")}
        title={tv("recentOrders")}
        aside={
          orders.length > 1 ? (
            <div role="group" aria-label={t("orders")} className="flex gap-1.5">
              <Chip active={filter === "all"} onClick={() => setFilter("all")} className="h-11">{tv("filterAll")}</Chip>
              <Chip active={filter === "active"} onClick={() => setFilter("active")} className="h-11">{tv("filterActive")}</Chip>
              <Chip active={filter === "done"} onClick={() => setFilter("done")} className="h-11">{tv("filterDone")}</Chip>
            </div>
          ) : null
        }
      />

      {state.phase === "loading" && (
        <div aria-busy="true" className="flex flex-col gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-[20px] bg-tile" />
          ))}
        </div>
      )}
      {state.phase === "error" && (
        <p role="alert" className="rounded-[20px] bg-red/10 px-4 py-3 text-sm font-medium text-red">{state.message}</p>
      )}
      {state.phase === "ready" && orders.length === 0 && (
        <div className="flex flex-col items-start gap-4 rounded-[24px] bg-tile p-6 lg:p-10">
          <p className="text-lg font-bold">{t("noOrders")}</p>
          <Link href="/products" className={buttonVariants("primary")}>{t("noOrdersCta")}</Link>
        </div>
      )}
      {shown.length > 0 && (
        <div className="overflow-hidden rounded-[24px] border border-line">
          <div aria-hidden className="hidden grid-cols-[150px_150px_minmax(0,1fr)_130px_170px] gap-4 bg-tile px-6 py-3.5 text-[13px] font-bold uppercase tracking-[0.06em] text-muted lg:grid">
            <span>{tv("colNumber")}</span>
            <span>{tv("colDate")}</span>
            <span>{tv("colItems")}</span>
            <span>{tv("colStatus")}</span>
            <span className="text-right">{tv("total")}</span>
          </div>
          <ul>
            {shown.map((order) => (
              <li key={order.orderId} className="border-t border-line first:border-t-0 lg:first:border-t">
                <OrderRow order={order} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function OrderRow({ order }: { order: AccountOrder }) {
  const tv = useTranslations("account.v3");
  const locale = useLocale() as Locale;
  const images = order.items.map((i) => productCutout(i.slug)).filter((s): s is string => Boolean(s)).slice(0, 4);

  return (
    <Link
      href={`/account/orders/${encodeURIComponent(order.orderId)}`}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-4 py-4 transition-colors hover:bg-tile/60 lg:grid-cols-[150px_150px_minmax(0,1fr)_130px_170px] lg:gap-4 lg:px-6 lg:py-5"
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-base font-bold">№ {order.orderId}</span>
        <span className="text-[13px] text-muted lg:hidden">{formatDate(order.createdAt, locale)}</span>
      </span>
      <span className="hidden text-[15px] lg:block">{formatDate(order.createdAt, locale)}</span>
      <span className="order-last col-span-2 flex gap-1.5 lg:order-none lg:col-span-1 lg:gap-2">
        {images.map((src) => (
          <span key={src} className="relative h-11 w-11 rounded-[10px] bg-tile lg:h-12 lg:w-12 lg:rounded-sm">
            <Image src={src} alt="" fill sizes="48px" className="object-contain p-1" />
          </span>
        ))}
      </span>
      <span className="justify-self-end lg:justify-self-start">
        <StatusBadge status={order.status} />
      </span>
      <span className="col-span-2 flex items-center justify-between gap-3 lg:col-span-1 lg:flex-col lg:items-end lg:gap-0.5">
        <span className="text-[17px] font-bold lg:text-lg">{formatMoney(order.total, locale)}</span>
        <span className="inline-flex items-center gap-1 text-sm font-bold underline underline-offset-4">
          {tv("details")}
        </span>
      </span>
    </Link>
  );
}

export function StatusBadge({ status, large = false }: { status: string; large?: boolean }) {
  const t = useTranslations("account.status");
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-pill font-bold",
        large ? "h-9 px-4 text-[15px]" : "h-[28px] px-3 text-[13px]",
        status === "shipped" ? "bg-tint-blue text-pantone-blue" : status === "cancelled" ? "bg-tile text-ink-2" : "bg-chip-strong text-ink",
      )}
    >
      {KNOWN_ORDER_STATUSES.has(status) ? t(status as "new") : status}
    </span>
  );
}
