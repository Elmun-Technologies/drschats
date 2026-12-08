import { getTranslations } from "next-intl/server";
import { formatNumber } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import { getCommerceSettings } from "@/lib/commerce/server";
import type { Locale } from "@/lib/i18n/routing";

/*
  What the shop is, in words, and four facts under it (design v2). Every
  number is read, not written: the brands the catalogue really carries and
  the delivery hours and free-delivery threshold from /admin/commerce.
*/
export async function HomeIntro({ locale, brandCount }: { locale: Locale; brandCount: number }) {
  const t = await getTranslations({ locale, namespace: "home.v3" });
  const commerce = await getCommerceSettings();
  const hours = commerce.delivery.tashkentHours;
  const facts = [
    { value: t("facts.official"), text: t("facts.officialText", { importer: BRAND.legal.importer }) },
    ...(brandCount > 0 ? [{ value: String(brandCount), text: t("facts.brands") }] : []),
    { value: t("facts.hours", { hours }), text: t("facts.hoursText") },
    ...(commerce.delivery.freeShippingOver > 0 ? [{ value: formatNumber(commerce.delivery.freeShippingOver), text: t("facts.freeText") }] : []),
  ];
  return (
    <section aria-labelledby="home-title" className="wrap flex flex-col gap-5 lg:gap-7">
      <div className="grid gap-2.5 lg:grid-cols-2 lg:items-end lg:gap-12">
        <h1 id="home-title" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[46px] lg:leading-[52px] lg:tracking-[-0.03em]">
          {t("intro.title")}
        </h1>
        <p className="text-[15px] leading-[22px] text-ink-2 lg:text-lg lg:leading-7">{t("intro.lead", { hours: String(hours) })}</p>
      </div>
      <ul aria-label={t("facts.label")} className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-0 lg:border-y lg:border-line">
        {facts.map((f) => (
          <li
            key={f.text}
            className="flex flex-col gap-1 rounded-[20px] bg-tile p-4 lg:rounded-none lg:border-l lg:border-line lg:bg-transparent lg:px-6 lg:py-[22px] lg:first:border-l-0 lg:first:pl-0"
          >
            <span className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] lg:text-[30px] lg:leading-9">{f.value}</span>
            <span className="text-[13px] leading-[18px] text-ink-2 lg:text-sm lg:leading-5 lg:text-muted">{f.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
