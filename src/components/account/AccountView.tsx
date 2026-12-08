"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { useSession } from "@/lib/auth/store";
import { useWishlist } from "@/lib/wishlist/store";
import { AuthForm } from "./AuthForm";
import { OrderHistory } from "./OrderHistory";
import { AccountShell } from "./AccountShell";
import { Crumbs, SectionHead2, TONES, type Tone } from "@/components/editorial/Editorial";
import { cn } from "@/lib/utils";

/*
  Design: LoginV3 / LoginMobileV3 when signed out, AccountV3 / AccountMobileV3
  when signed in. One route for both: the customer's question is "where are my
  orders", and answering it should not depend on guessing which URL they
  belong on. The session is restored from localStorage after mount, so the
  first render does not decide that nobody is signed in.
*/
export function AccountView() {
  const user = useSession((s) => s.user);
  const token = useSession((s) => s.token);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  if (!hydrated) return <SignedOut pending />;
  if (!token || !user) return <SignedOut />;

  return <Dashboard name={user.name} phone={user.phone} />;
}

function SignedOut({ pending = false }: { pending?: boolean }) {
  const t = useTranslations("account");
  const tv = useTranslations("account.v3");
  const tp = useTranslations("product");
  const perks: { title: string; text: string; d: string; tone: Tone }[] = [
    { title: t("orders"), text: tv("perkOrders"), d: ICON.bag, tone: "blue" },
    { title: tv("subs"), text: tv("perkSubs"), d: ICON.repeat, tone: "peach" },
    { title: t("shortcut.wishlist.title"), text: tv("perkFav"), d: ICON.heart, tone: "peri" },
    { title: tv("reminders"), text: tv("perkReminders"), d: ICON.bell, tone: "mocha" },
  ];

  return (
    <div className="wrap flex flex-col gap-6 pb-12 pt-3 lg:pb-24 lg:pt-6">
      <Crumbs label={tp("breadcrumbHome")} items={[{ href: "/", label: tp("breadcrumbHome") }, { label: t("title") }]} />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-12">
        {pending ? (
          <div className="flex flex-col gap-5 lg:rounded-[20px] lg:border lg:border-line lg:p-10">
            <h1 className="text-[28px] font-bold leading-[34px] lg:text-[32px] lg:leading-[38px]">{t("title")}</h1>
            <div className="h-56 animate-pulse rounded-[20px] bg-tile" />
          </div>
        ) : (
          <AuthForm />
        )}
        <div className="flex flex-col gap-5 lg:pt-3">
          <SectionHead2 eyebrow={tv("perksEyebrow")} title={tv("perksTitle")} className="hidden lg:flex" />
          <p className="hidden text-lg leading-7 text-ink-2 lg:block">{t("subtitle")}</p>
          <div className="hidden grid-cols-2 gap-3 lg:grid lg:gap-4">
            {perks.map((p) => (
              <div key={p.title} className={cn("flex flex-col gap-2 rounded-[24px] p-6", TONES[p.tone].tint)}>
                <Icon d={p.d} className="h-[26px] w-[26px]" />
                <span className="mt-2 text-lg font-extrabold">{p.title}</span>
                <span className="text-[15px] leading-[23px] text-ink-2">{p.text}</span>
              </div>
            ))}
          </div>
          <p className="text-sm leading-5 text-muted">{t("guestNote")}</p>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ name, phone }: { name: string; phone: string }) {
  const t = useTranslations("account");
  const tv = useTranslations("account.v3");
  const favCount = useWishlist((s) => s.items.length);
  const tiles: { href: string; title: string; text: string; d: string; tone: Tone }[] = [
    { href: "/wishlist", title: t("shortcut.wishlist.title"), text: tv("favCount", { count: favCount }), d: ICON.heart, tone: "blue" },
    { href: "/account/subscriptions", title: tv("subs"), text: tv("subsHint"), d: ICON.repeat, tone: "peach" },
    { href: "/quiz", title: tv("quiz"), text: tv("quizHint"), d: ICON.check, tone: "peri" },
    { href: "/profile", title: tv("profile"), text: tv("profileHint"), d: ICON.user, tone: "mocha" },
  ];

  return (
    <AccountShell active="orders" crumb={t("title")}>
      <div className="flex flex-col gap-5 lg:gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.02em] lg:text-[56px] lg:leading-[60px] lg:tracking-[-0.035em]">
            {tv("welcome", { name })}
          </h1>
          <p className="text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">
            <span className="lg:hidden">{phone} · </span>
            {t("subtitle")}
          </p>
        </div>
        <nav aria-label={t("shortcuts")} className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {tiles.map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              className={cn("flex min-h-[132px] flex-col gap-1 rounded-[24px] p-4 transition-opacity hover:opacity-90 lg:min-h-[168px] lg:p-6", TONES[tile.tone].tint)}
            >
              <Icon d={tile.d} className="h-6 w-6 lg:h-[26px] lg:w-[26px]" />
              <span className="mt-auto text-base font-extrabold lg:text-lg">{tile.title}</span>
              <span className="text-[13px] leading-[18px] text-ink-2 lg:text-sm">{tile.text}</span>
            </Link>
          ))}
        </nav>
      </div>
      <OrderHistory />
    </AccountShell>
  );
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const ICON = {
  bag: "M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2",
  repeat: "M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4",
  check: "M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
};
