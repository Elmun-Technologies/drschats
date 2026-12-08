"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { categoryCutout } from "@/lib/content/product-cutouts";
import { buttonVariants } from "@/components/ui/Button";
import { Kicker, SectionHead2, TONES, type Tone } from "@/components/editorial/Editorial";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { trackPageNotFound } from "@/lib/analytics/events";

/*
  Design: the v2 NotFound board — a grey card with the big 404 and search on
  the left, four tinted ways back into the site and a dark help tile on the
  right, popular shelves under it. Client-only: the 404 cannot read the
  locale on the server (see app/[locale]/not-found.tsx), so nothing here is
  counted — the board's "22 mavzu" style numbers are left out.
*/
const POPULAR = ["vitamins", "immunity", "beauty", "kids", "effervescent"] as const;
const WAYS: { key: "vitamins" | "goals" | "quiz" | "programs"; href: string; tone: Tone }[] = [
  { key: "vitamins", href: "/vitamins", tone: "blue" },
  { key: "goals", href: "/goals", tone: "peach" },
  { key: "quiz", href: "/quiz", tone: "peri" },
  { key: "programs", href: "/programs", tone: "mocha" },
];

export function NotFoundView() {
  const t = useTranslations("common");
  const header = useTranslations("header");
  const names = useTranslations("categoryNames");
  const contact = useTranslations("contact");
  const locale = useLocale();

  useEffect(() => {
    trackPageNotFound();
  }, []);

  return (
    <div className="wrap flex flex-col gap-12 pb-12 pt-4 lg:gap-20 lg:pb-24 lg:pt-8">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-5">
        <div className="flex flex-col gap-4 rounded-[24px] bg-tile p-6 lg:rounded-[32px] lg:p-12">
          <p aria-hidden className="relative self-start text-[112px] font-extrabold leading-[0.9] tracking-[-0.06em] lg:text-[184px]">
            404
            <span className="absolute -right-5 bottom-2 h-5 w-5 rounded-full bg-yellow lg:-right-9 lg:bottom-3 lg:h-9 lg:w-9" />
          </p>
          <h1 className="mt-2 text-[30px] font-extrabold leading-9 tracking-[-0.02em] lg:mt-6 lg:text-[44px] lg:leading-[50px]">{t("notFoundTitle")}</h1>
          <p className="max-w-[460px] text-base leading-6 text-ink-2 lg:text-[17px] lg:leading-[26px]">{t("notFoundLead")}</p>
          <form
            action={`/${locale}/search`}
            role="search"
            className="mt-1 flex h-14 w-full items-center gap-2 rounded-[14px] border-[1.5px] border-ink bg-bg pl-4 pr-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink"
          >
            <label htmlFor="nf-search" className="sr-only">{header("searchShort")}</label>
            <input
              id="nf-search"
              name="q"
              type="search"
              placeholder={header("searchShort")}
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
            />
            <button type="submit" aria-label={t("search")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-ink text-white">
              <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
            </button>
          </form>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/" className={cn(buttonVariants("primary", "lg"), "font-bold")}>{t("notFoundHome")}</Link>
            <Link href="/products" className={cn(buttonVariants("light", "lg"), "bg-bg font-bold hover:bg-tile-hover")}>{t("notFoundShop")}</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-rows-[1fr_1fr_auto] lg:gap-4">
          {WAYS.map((w) => (
            <Link
              key={w.key}
              href={w.href}
              className={cn("flex min-h-[150px] flex-col justify-end gap-1 rounded-[24px] p-4 transition-opacity hover:opacity-90 lg:min-h-[190px] lg:rounded-[28px] lg:p-6", TONES[w.tone].tint)}
            >
              <Kicker tone={w.tone}>{t(`nf.${w.key}.kicker`)}</Kicker>
              <span className="text-[17px] font-extrabold leading-6 lg:text-[22px] lg:leading-7">{t(`nf.${w.key}.title`)}</span>
              <span className="text-sm leading-5 text-ink-2">{t(`nf.${w.key}.text`)}</span>
            </Link>
          ))}
          <div className="col-span-2 flex flex-col gap-1 rounded-[24px] bg-ink p-5 text-white lg:rounded-[28px] lg:px-6 lg:py-6">
            <span className="text-lg font-extrabold lg:text-[22px]">
              {t("nf.help")}{" "}
              <a href={`tel:${BRAND.contact.phoneHref}`} className="inline-flex min-h-11 items-center hover:underline">{BRAND.contact.phone}</a>
            </span>
            <span className="text-sm text-on-dark-2">
              {contact("workHours")} ·{" "}
              <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">
                {t("nf.telegram")}
              </a>
            </span>
          </div>
        </div>
      </div>

      <section aria-labelledby="nf-popular" className="flex flex-col gap-5 lg:gap-7">
        <SectionHead2 id="nf-popular" eyebrow={t("nf.popularEyebrow")} title={t("notFoundPopular")} />
        <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0">
          {POPULAR.map((slug) => {
            const image = categoryCutout(slug);
            return (
              <li key={slug} className="w-[160px] shrink-0 lg:w-auto">
                <Link href={`/products/${slug}`} className="relative flex h-[150px] flex-col rounded-[24px] bg-tile p-4 transition-colors hover:bg-tile-hover lg:h-[200px] lg:p-5">
                  <span className="relative z-[1] text-base font-extrabold lg:text-lg">{names(slug)}</span>
                  {image && (
                    <span className="absolute bottom-3 right-3 h-[90px] w-[90px] lg:h-[130px] lg:w-[130px]">
                      <Image src={image} alt="" fill sizes="130px" className="object-contain" />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
