import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { trackingAvailable } from "@/lib/orders/track";
import { TrackForm } from "@/components/track/TrackForm";
import { BRAND } from "@/lib/brand";
import { buttonVariants } from "@/components/ui/Button";
import { Crumbs, Kicker } from "@/components/editorial/Editorial";
import { ORDER_STEPS } from "@/lib/account/orders";
import { cn } from "@/lib/utils";

/*
  Rendered per request: whether orders are in our database is a runtime fact,
  and the Docker build has no DATABASE_URL — a prerendered page would answer
  "no tracking" forever.
*/
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "track" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

/* Orders live in our own database only; without it the page says how to ask instead of offering a form. */
export default async function TrackPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tc, ts, th] = await Promise.all([
    getTranslations("track"),
    getTranslations("contact"),
    getTranslations("account.status"),
    getTranslations("pages.v3.nav"),
  ]);
  return (
    <div className="wrap flex flex-col gap-6 pb-12 pt-4 lg:pb-24 lg:pt-6">
      <Crumbs label={th("home")} items={[{ href: "/", label: th("home") }, { label: t("title") }]} />
      <div className={cn("grid items-start gap-4 lg:gap-5", trackingAvailable && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
        <section className={cn("flex flex-col gap-6 rounded-[24px] bg-tile p-5 lg:rounded-[32px] lg:p-10", !trackingAvailable && "max-w-[720px]")}>
          <div className="flex flex-col gap-3">
            <Kicker tone="blue">{t("v2.kicker")}</Kicker>
            <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.02em] lg:text-[56px] lg:leading-[58px] lg:tracking-[-0.035em]">{t("title")}</h1>
            {trackingAvailable && <p className="text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">{t("lead")}</p>}
          </div>
          {trackingAvailable ? (
            <TrackForm />
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-base leading-6 text-ink-1">{t("byOperator", { hours: tc("workHours") })}</p>
              <div className="flex flex-wrap gap-2.5">
                <a href={`tel:${BRAND.contact.phoneHref}`} className={buttonVariants("primary")}>{BRAND.contact.phone}</a>
                <a href={BRAND.social.telegram} target="_blank" rel="noopener noreferrer" className={buttonVariants("secondary")}>Telegram</a>
              </div>
            </div>
          )}
          {trackingAvailable && (
            <div className="flex flex-col gap-0.5 border-t border-line-strong pt-5 text-[15px]">
              <span>
                {t("v2.question")}{" "}
                <a href={`tel:${BRAND.contact.phoneHref}`} className="inline-flex min-h-11 items-center font-bold hover:underline">{BRAND.contact.phone}</a>
              </span>
              <span className="text-ink-2">{tc("workHours")}</span>
            </div>
          )}
        </section>

        {trackingAvailable && (
          <section aria-labelledby="track-preview" className="flex flex-col gap-6 rounded-[24px] border border-line p-5 lg:rounded-[32px] lg:p-10">
            <div className="flex flex-col gap-2">
              <Kicker>{t("v2.previewKicker")}</Kicker>
              <h2 id="track-preview" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-[40px]">{t("v2.previewTitle")}</h2>
            </div>
            <ol className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
              {ORDER_STEPS.map((s, i) => (
                <li key={s} className="flex flex-col gap-3">
                  <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-tile text-[15px] font-bold text-ink-2">{i + 1}</span>
                  <span aria-hidden className="h-[3px] rounded-full bg-chip-strong" />
                  <span className="text-[15px] font-bold lg:text-base">{ts(s)}</span>
                </li>
              ))}
            </ol>
            <p className="rounded-[16px] bg-tint-blue px-5 py-4 text-base leading-6">{t("v2.previewText")}</p>
            <p className="text-sm leading-[21px] text-ink-2">{t("v2.privacy")}</p>
          </section>
        )}
      </div>
    </div>
  );
}
