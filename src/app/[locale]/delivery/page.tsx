import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { JsonLd, faqLd } from "@/lib/seo/jsonld";
import Image from "next/image";
import { cn, formatMoney } from "@/lib/utils";
import { Link } from "@/lib/i18n/navigation";
import { ONLINE_PROVIDER_LABELS, PROVIDER_MARKS } from "@/lib/config/payments";
import { PAYMENT_BRANDS } from "@/lib/config/payment-brands";
import { PaymentMarks } from "@/components/ui/PaymentMarks";
import { HeadLink, Kicker, NoteBand, SectionHead2, TONES } from "@/components/editorial/Editorial";
import { thousands } from "@/lib/config/commerce";
import { getCommerceSettings } from "@/lib/commerce/server";
import { localizedOr } from "@/lib/commerce/settings";
import { getOnlineProviders } from "@/lib/payments/availability";
import { InfoFaq, InfoHeader, InfoShell } from "@/components/info/InfoShell";
import { CarrierMark } from "@/components/ui/CarrierMark";
import { RegionsDelivery } from "@/components/info/RegionsDelivery";
import { staticPageMetadata } from "@/lib/seo/page-meta";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "delivery", "/delivery");
}

export default async function DeliveryPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.v3");
  const pg = await getTranslations("pages");
  const commerce = await getCommerceSettings();
  const onlineProviders = await getOnlineProviders().catch(() => []);

  // One shipping rule: the admin's commerce rules (/admin/commerce).
  const vars = {
    amount: thousands(commerce.delivery.freeShippingOver),
    fee: thousands(commerce.delivery.courierFee),
    hours: commerce.delivery.tashkentHours,
  };
  const regionsTime = localizedOr(commerce.delivery.regionsNote, locale, t("delivery.postTime"));
  // Raw FAQ copy quotes the threshold as {amount}; filled here like the other strings.
  const faq = (pg.raw("deliveryFaq") as { question: string; answer: string }[]).map((item) => ({
    question: item.question,
    answer: item.answer.replaceAll("{amount}", vars.amount).replaceAll("{hours}", String(vars.hours)).replaceAll("{days}", regionsTime),
  }));
  const options = [
    { tone: "blue" as const, kicker: t("delivery.courierKicker"), value: t("delivery.hoursValue", vars), title: t("delivery.courierSub"), text: t("delivery.feeNote", vars) },
    { tone: "peach" as const, kicker: t("delivery.regionsKicker"), value: regionsTime, title: "BTS Express", carrier: "bts" as const, text: t("delivery.feeNote", vars) },
    { tone: "neutral" as const, kicker: t("delivery.pickupTitle"), value: t("free"), title: t("delivery.pickupText") },
  ];
  const rows = [
    { label: t("delivery.rowCourier"), below: formatMoney(commerce.delivery.courierFee, locale) },
    { label: t("delivery.rowPost"), below: formatMoney(commerce.delivery.courierFee, locale) },
    { label: t("delivery.rowPickup"), below: t("free") },
  ];
  // Only methods a customer can use today: the enabled online providers, then cash.
  const methods = [
    ...onlineProviders.map((id) => ({ id, title: ONLINE_PROVIDER_LABELS[id], text: t("payment.providerText", { name: ONLINE_PROVIDER_LABELS[id] }) })),
    { id: null, title: t("payment.codTitle"), text: t("payment.codText") },
  ];

  return (
    <InfoShell active="delivery" crumb={t("nav.delivery")}>
      <JsonLd data={faqLd(faq)} />
      <InfoHeader title={t("nav.delivery")} lead={t("delivery.lead")} leadShort={t("delivery.leadShort")} />

      <div className="-mt-2 flex flex-col gap-3 lg:-mt-6 lg:gap-4">
        <div className="grid gap-3 md:grid-cols-3 lg:gap-4">
          {options.map((o) => (
            <div key={o.kicker} className={cn("flex flex-col rounded-[24px] p-5 lg:rounded-[28px] lg:p-7", TONES[o.tone].tint)}>
              <Kicker tone={o.tone}>{o.kicker}</Kicker>
              <p className={cn("mt-1.5 text-[34px] font-extrabold leading-[38px] tracking-[-0.03em] lg:text-[46px] lg:leading-[50px]", o.tone === "neutral" ? "text-ink" : TONES[o.tone].text)}>
                {o.value}
              </p>
              <h2 className="mt-2 text-[17px] font-bold leading-6 lg:text-lg">{o.title}</h2>
              {"carrier" in o && o.carrier ? <CarrierMark id={o.carrier} height={28} className="mt-2 self-start" /> : null}
              {o.text && <p className="mt-auto pt-4 text-sm leading-[21px] text-ink-2 lg:pt-6 lg:text-[15px] lg:leading-[22px]">{o.text}</p>}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-1 rounded-[24px] bg-ink px-5 py-5 text-white lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:rounded-[28px] lg:px-7 lg:py-6">
          <p className="text-[22px] font-extrabold leading-7 tracking-[-0.01em] lg:text-[26px] lg:leading-8">{t("delivery.heroShort", vars)}</p>
          <p className="text-[15px] leading-[22px] text-on-dark-2">{t("delivery.heroText")}</p>
        </div>
      </div>

      <section aria-labelledby="delivery-prices" className="hidden flex-col gap-5 lg:flex">
        <SectionHead2 id="delivery-prices" eyebrow={t("delivery.pricesEyebrow")} title={t("delivery.pricesTitle")} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-t-2 border-ink text-left text-[15px] lg:text-base">
            <thead>
              <tr className="border-b border-line text-sm text-muted">
                <th scope="col" className="py-3 pr-4 font-semibold">{t("delivery.colMethod")}</th>
                <th scope="col" className="w-[28%] py-3 pr-4 font-semibold">{t("delivery.colBelow", vars)}</th>
                <th scope="col" className="w-[28%] py-3 font-semibold">{t("delivery.colAbove", vars)}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-line">
                  <th scope="row" className="py-4 pr-4 font-bold">{r.label}</th>
                  <td className="whitespace-nowrap py-4 pr-4">{r.below}</td>
                  <td className="py-4 font-bold">{t("free")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="delivery-pay" className="flex flex-col gap-5 lg:gap-7">
        <SectionHead2
          id="delivery-pay"
          eyebrow={t("nav.paymentShort")}
          title={t("delivery.payTitle")}
          aside={<HeadLink href="/payment">{t("nav.payment")}</HeadLink>}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {methods.map((m) => (
            <div key={m.title} className="flex flex-col gap-3 rounded-[24px] border border-line p-5 lg:p-6">
              <div className="flex h-[76px] items-center justify-center rounded-[16px] border border-line">
                {m.id ? (
                  <PaymentMarks ids={PROVIDER_MARKS[m.id]} size={PROVIDER_MARKS[m.id].length > 1 ? "md" : "lg"} chipClassName="bg-transparent" />
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2.5" y="6" width="19" height="12" rx="2" />
                    <circle cx="12" cy="12" r="2.6" />
                    <path d="M6 9.5v5M18 9.5v5" />
                  </svg>
                )}
              </div>
              <h3 className="mt-1 text-lg font-bold">{m.title}</h3>
              <p className="text-[15px] leading-[22px] text-ink-2">{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="delivery-track" className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <div className="relative hidden min-h-[340px] overflow-hidden rounded-[28px] lg:block">
          <Image src="/images/bank/woman-opening-parcel-smile.webp" alt="" fill sizes="(max-width: 1279px) 50vw, 520px" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-3 rounded-[24px] bg-tint-peach p-6 lg:rounded-[28px] lg:p-10">
          <Kicker tone="peach">{t("delivery.trackKicker")}</Kicker>
          <h2 id="delivery-track" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-[40px]">
            {t("delivery.trackTitle")}
          </h2>
          <p className="text-base leading-6 text-ink-2 lg:text-[17px] lg:leading-[26px]">{t("delivery.trackText")}</p>
          <Link
            href="/track"
            className="mt-2 inline-flex h-[52px] items-center justify-center self-start rounded-sm bg-ink px-6 text-base font-bold text-white hover:bg-ink-2"
          >
            {t("delivery.trackCta")}
          </Link>
        </div>
      </section>

      <RegionsDelivery locale={locale} id="delivery-regions" eyebrow={t("delivery.areaKicker")} title={t("delivery.areaTitle")} lead={t("delivery.areaLead")} />

      <InfoFaq eyebrow={t("faqTitle")} title={t("delivery.faqTitle")} items={faq} />

      <NoteBand>{onlineProviders.length ? t("delivery.noteOnline") : t("delivery.noteCall")}</NoteBand>
    </InfoShell>
  );
}
