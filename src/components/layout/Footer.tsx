import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import { isApiConfigured } from "@/lib/api/client";
import { cabinetAvailable } from "@/lib/config/telegram-login";
import { paymentMarks, type OnlineProviderId } from "@/lib/config/payments";
import { PaymentMarks } from "@/components/ui/PaymentMarks";
import { CarrierMark } from "@/components/ui/CarrierMark";
import { isNavigable } from "@/lib/content/nav-visibility";
import type { Category } from "@/lib/shopflow/types";
import { HEALTH_LINKS, SALE_HREF } from "./nav-links";
import { ICONS } from "./header-item";
import { Logo } from "./Logo";
import { isStocked } from "@/lib/shop/categories";

interface FooterLink {
  href: string;
  label: string;
}

/*
  Design: FooterV3 (md and up). On a phone the footer is deliberately short
  (2026-12): contact, one row of the links a buyer needs and the legal line —
  no accordions, club card, payment pills or social row, so nobody scrolls
  through a footer while ordering. The full link columns stay on md and up.

  Payment pills list only providers that can take a payment today
  (lib/config/payments) plus cash on delivery, and the club card goes to
  the bot when one is configured, the channel otherwise — the same rule the
  home page's club block follows.
*/
export function Footer({
  categories = [],
  topicPaths = [],
  onlineProviders = [],
}: {
  categories?: Category[];
  topicPaths?: string[];
  /** Payme / Click when switched on with keys (lib/payments/availability.ts). */
  onlineProviders?: OnlineProviderId[];
}) {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const news = useTranslations("pages.news");
  const hasNews = (news.raw("items") as unknown[]).length > 0;
  const header = useTranslations("header");
  const contact = useTranslations("contact");
  const track = useTranslations("track");
  const legal = useTranslations("legal");
  // Static year avoids a hydration mismatch at the New Year boundary (server at 23:59, client at 00:00).
  // The legal line is refreshed each deploy; an exact midnight rollover is not worth client JavaScript.
  const year = new Date().getFullYear();

  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, "");
  const clubHref = bot ? `https://t.me/${bot}` : BRAND.social.telegram;

  const quick: FooterLink[] = [
    { href: "/delivery", label: t("delivery") },
    { href: "/payment", label: t("paymentMethods") },
    { href: "/track", label: track("cta") },
    { href: "/contact", label: nav("contact") },
  ];

  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: t("catalog"),
      links: [
        ...categories.filter(isStocked).slice(0, 6).map((c) => ({ href: `/products/${c.slug}`, label: c.name })),
        { href: SALE_HREF, label: nav("topDeals") },
        { href: "/brands", label: nav("brands") },
        { href: "/ingredients", label: nav("ingredients") },
      ],
    },
    {
      title: t("customers"),
      links: [
        { href: "/delivery", label: t("delivery") },
        { href: "/track", label: track("cta") },
        { href: "/payment", label: t("paymentMethods") },
        { href: "/guarantee", label: header("guarantee") },
        { href: "/loyalty", label: header("loyalty") },
        // The design lists the quiz here; the other health journeys follow it.
        ...HEALTH_LINKS.filter((l) => isNavigable(l.href, topicPaths)).map((l) => ({ href: l.href, label: nav(l.key) })),
        ...(cabinetAvailable(isApiConfigured()) ? [{ href: "/account", label: nav("account") }] : []),
        { href: "/profile", label: nav("profile") },
      ],
    },
    {
      title: nav("about"),
      links: [
        { href: "/about", label: nav("aboutUs") },
        { href: "/licenses", label: nav("licenses") },
        { href: "/blog", label: nav("blog") },
        ...(hasNews ? [{ href: "/news", label: nav("news") }] : []),
        { href: "/partners", label: header("forPharmacies") },
        { href: "/where-to-buy", label: nav("whereToBuy") },
        { href: "/contact", label: nav("contact") },
      ],
    },
  ];

  return (
    <footer className="bg-ink pb-[var(--bottom-nav)] text-white">
      {/* pb-20 on phones clears the back-to-top button (44px, 0.75rem above the tab bar) with room
          to spare: when the legal links wrap differently (font, language) the last row still sits
          above it. Desktop has no tab bar and keeps pb-16. */}
      <div className="wrap flex flex-col gap-6 pb-20 pt-7 md:gap-10 md:pt-12 lg:pb-16">
        <div className="grid gap-6 md:gap-12 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)]">
          <div className="flex flex-col gap-5">
            <Link href="/" aria-label={header("homeLabel")} className="self-start">
              <Logo onDark className="h-10 md:h-12" />
            </Link>
            <p className="hidden max-w-[340px] text-body text-on-dark-2 md:block">{t("about")}</p>
            <div className="flex flex-col gap-1">
              <a href={`tel:${BRAND.contact.phoneHref}`} className="text-[26px] font-bold leading-8 md:text-[28px] md:leading-[34px]">
                {BRAND.contact.phone}
              </a>
              <span className="text-[15px] text-on-dark-2">{contact("workHours")}</span>
            </div>
            <nav aria-label={t("customers")} className="-mx-2 flex flex-wrap gap-x-1 md:hidden">
              {quick.map((l) => (
                <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center rounded-[10px] px-2 text-[15px] text-on-dark-2 hover:text-white">
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="flex flex-wrap gap-2">
              <a
                href={BRAND.social.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-sm bg-bg px-6 text-button font-semibold text-ink transition-colors hover:bg-tile md:flex-none"
              >
                <Icon d={ICONS.telegram} />
                {t("writeTelegram")}
              </a>
              <Link
                href="/contact"
                className="hidden h-12 items-center justify-center rounded-sm border-[1.5px] border-white/30 px-[22px] text-button font-semibold transition-colors hover:border-white md:inline-flex"
              >
                {t("allContacts")}
              </Link>
            </div>
          </div>

          <div data-miniapp-hide className="hidden gap-6 md:grid md:grid-cols-2 md:gap-8 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.2fr)]">
            <ClubCard
              href={clubHref}
              eyebrow={t("clubEyebrow")}
              title={t("clubTitle")}
              text={t("clubText")}
              cta={t("clubCta")}
              className="order-first md:order-last"
            />
            {columns.map((col) => (
              <FooterColumn key={col.title} title={col.title} links={col.links} />
            ))}
          </div>
        </div>

        <div data-miniapp-hide className="hidden flex-col gap-5 border-white/15 md:flex md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-10 md:border-t md:pt-7">
          <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center md:gap-3">
            <span className="text-[15px] font-semibold md:mr-1">{t("paymentMethods")}</span>
            <div className="flex flex-wrap gap-2 md:gap-3">
              <PaymentMarks ids={paymentMarks(onlineProviders)} label={t("paymentMethods")} />
              <span className="inline-flex h-10 items-center rounded-[10px] bg-bg px-3 text-[15px] font-bold text-ink">{t("cash")}</span>
            </div>
            <span className="text-[15px] font-semibold md:ml-4 md:mr-1">{t("deliveryBy")}</span>
            <span className="inline-flex h-10 w-fit items-center rounded-[10px] bg-bg px-2.5">
              <CarrierMark id="bts" height={30} />
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="mr-1.5 hidden text-[15px] font-semibold md:inline">{t("social")}</span>
            <SocialLink href={BRAND.social.telegram} label="Telegram" d={ICONS.telegram} />
            <SocialLink href={BRAND.social.instagram} label="Instagram" d="M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 7h.01" />
            <SocialLink href={BRAND.social.facebook} label="Facebook" d="M14 21v-8h3l.5-3.5H14V7.5c0-1 .4-1.7 1.8-1.7H18V2.7A24 24 0 0 0 15.4 2.5C12.9 2.5 11 4 11 6.9v2.6H8V13h3v8" />
          </div>
        </div>

        <div className="flex flex-col gap-3 text-[13px] leading-[19px] text-on-dark-2 md:flex-row md:flex-wrap md:items-start md:justify-between md:gap-x-8 md:text-sm md:leading-5">
          <p suppressHydrationWarning className="max-w-[760px] md:flex-[1_1_520px]">
            © {year} govita. {t("importer", { name: BRAND.legal.importer })} {legal("footer")}
          </p>
          <span className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/offer" className="underline-offset-2 hover:underline">{t("offer")}</Link>
            <Link href="/privacy" className="underline-offset-2 hover:underline">{t("privacy")}</Link>
            <Link href="/requisites" className="underline-offset-2 hover:underline">{nav("requisites")}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <nav aria-label={title} className="hidden flex-col gap-3.5 md:flex">
      <span className="text-[17px] font-bold">{title}</span>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="text-[15px] leading-5 text-on-dark-2 hover:text-white hover:underline">
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

function ClubCard({
  href,
  eyebrow,
  title,
  text,
  cta,
  className,
}: {
  href: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("flex flex-col gap-2.5 self-start rounded-[20px] bg-tint-peri p-5 text-ink md:p-[22px]", className)}
    >
      <span className="text-xs font-semibold uppercase tracking-[0.04em] text-on-tint-peri md:text-[13px]">
        {eyebrow}
      </span>
      <span className="text-lg font-bold leading-[23px] md:text-[19px] md:leading-6">{title}</span>
      <span className="text-sm leading-5 text-ink-2">{text}</span>
      <span className="mt-1 hidden h-11 items-center self-start whitespace-nowrap rounded-input bg-ink px-[18px] text-[15px] font-semibold text-white md:inline-flex">
        {cta}
      </span>
    </a>
  );
}

function SocialLink({ href, label, d }: { href: string; label: string; d: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-bg hover:text-ink"
    >
      <Icon d={d} />
    </a>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
