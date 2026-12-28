import { cache } from "react";
import { Link } from "@/lib/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, faqLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { ONLINE_PROVIDER_LABELS, PROVIDER_MARKS, type OnlineProviderId } from "@/lib/config/payments";
import { readOnlineProviders } from "@/lib/payments/availability";
import { CARD_BRANDS, SOON_CARD_BRANDS } from "@/lib/config/payment-brands";
import { PaymentMark, PaymentMarks } from "@/components/ui/PaymentMarks";
import { InfoFaq, InfoHeader, InfoShell } from "@/components/info/InfoShell";
import { cn } from "@/lib/utils";
import { staticPageMetadata } from "@/lib/seo/page-meta";

export const dynamic = "force-dynamic";
const getOnlineProviders = cache(readOnlineProviders);

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  // The cash-only title said «online payment is not available» while Payme and Click were live.
  const online = (await getOnlineProviders().catch(() => [])).length > 0;
  return staticPageMetadata(locale, online ? "paymentOnline" : "payment", "/payment");
}

export default async function PaymentPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.v3");
  const onlineProviders: OnlineProviderId[] = await getOnlineProviders().catch(() => []);
  const hasOnlinePayment = onlineProviders.length > 0;
  // Visa and Mastercard stop being «tez orada» the moment Octobank is switched on.
  const visa = onlineProviders.includes("octo");
  const faq = t.raw(hasOnlinePayment ? "payment.faqOnline" : "payment.faq") as { question: string; answer: string }[];

  // List only methods customers can actually use. Merchant IDs alone never
  // enable online payment; see lib/config/payments.ts for the readiness gate.
  const methods = [
    ...onlineProviders.map((id) => ({
      id,
      title: ONLINE_PROVIDER_LABELS[id],
      badge: t("online"),
      text: t("payment.providerText", { name: ONLINE_PROVIDER_LABELS[id] }),
      muted: false,
    })),
    { id: null, title: t("payment.codTitle"), badge: t("onDelivery"), text: t("payment.codText"), muted: false },
  ];

  return (
    <InfoShell active="payment" crumb={t("nav.paymentShort")}>
      <JsonLd data={faqLd(faq)} />
      <JsonLd data={breadcrumbLd([{ name: t("nav.payment"), url: `${SITE_URL}/${locale}/payment` }])} />
      <InfoHeader title={t("nav.payment")} lead={t(hasOnlinePayment ? "payment.leadOnline" : "payment.lead")} />

      {hasOnlinePayment && <p className="rounded-xl bg-tint-peach px-4 py-3 text-sm text-ink">{t("payment.cashOnlyGuide")}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
        {methods.map((method) => (
          <div key={method.title} className="flex min-h-[150px] flex-col justify-between gap-6 rounded-[20px] bg-tile p-5 lg:min-h-[180px] lg:p-7">
            <div className="flex items-start justify-between gap-3">
              {method.id ? (
                <h2 className="flex items-center gap-4">
                  {PROVIDER_MARKS[method.id].map((mark) => (
                    <PaymentMark key={mark} id={mark} size="lg" className="bg-transparent px-0" />
                  ))}
                </h2>
              ) : (
                <h2 className="text-2xl font-bold lg:text-[30px] lg:leading-9">{method.title}</h2>
              )}
              <span className={cn("inline-flex h-7 items-center rounded-pill bg-bg px-2.5 text-[13px] font-semibold", method.muted && "text-ink-2")}>
                {method.badge}
              </span>
            </div>
            <p className="text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{method.text}</p>
            {method.id && (
              <Link href="/cart#cart-payment" className="inline-flex min-h-11 items-center self-start rounded-full bg-yellow px-5 text-sm font-bold text-ink hover:underline">
                {t("payment.selectProvider")} →
              </Link>
            )}
          </div>
        ))}
      </div>

      {hasOnlinePayment && (
        <>
          <section aria-labelledby="cards-title" className="flex flex-col gap-4 rounded-[20px] border border-line p-5 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-7">
            <div className="flex flex-col gap-1">
              <h2 id="cards-title" className="text-lg font-bold lg:text-xl">{t("payment.cardsTitle")}</h2>
              <p className="text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{t(visa ? "payment.cardsTextVisa" : "payment.cardsText")}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-2.5 lg:items-end">
              <PaymentMarks ids={visa ? [...CARD_BRANDS, ...SOON_CARD_BRANDS] : CARD_BRANDS} label={t("payment.cardsTitle")} chipClassName="bg-tile" />
              {!visa && (
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-semibold text-muted">{t("payment.cardsSoon")}</span>
                  <PaymentMarks ids={SOON_CARD_BRANDS} label={t("payment.cardsSoon")} chipClassName="bg-tile opacity-60 grayscale-[30%]" />
                </div>
              )}
            </div>
          </section>

          <div className="flex items-start gap-4 rounded-[20px] border border-line p-5 lg:items-center lg:gap-5 lg:px-8 lg:py-7">
            <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tile lg:h-14 lg:w-14">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold lg:text-xl">{t("payment.safeTitle")}</h2>
              <p className="text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{t("payment.safeText")}</p>
            </div>
          </div>
        </>
      )}

      <InfoFaq title={t("faqTitle")} items={faq} />
    </InfoShell>
  );
}
