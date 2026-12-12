import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { REGION_KEYS, REGION_NAMES } from "@/lib/checkout/regions";
import { REGION_CITIES } from "@/lib/content/region-cities";
import { getCommerceSettings } from "@/lib/commerce/server";
import { localizedOr } from "@/lib/commerce/settings";
import { SectionHead2 } from "@/components/editorial/Editorial";
import { cn } from "@/lib/utils";

/**
 * Every region with its towns and how an order gets there — Tashkent by our
 * courier, the rest by BTS. The terms are the admin's commerce rules, the same
 * ones the delivery page and the checkout quote.
 */
export async function RegionsDelivery({
  locale,
  id,
  eyebrow,
  title,
  lead,
  className,
}: {
  locale: Locale;
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  className?: string;
}) {
  const t = await getTranslations({ locale, namespace: "pages.v3.delivery" });
  const commerce = await getCommerceSettings();
  const hours = commerce.delivery.tashkentHours;
  const days = localizedOr(commerce.delivery.regionsNote, locale, t("postTime"));

  return (
    <section aria-labelledby={id} className={cn("flex flex-col gap-5 lg:gap-7", className)}>
      <div className="flex flex-col gap-2">
        <SectionHead2 id={id} eyebrow={eyebrow} title={title} />
        {lead && <p className="max-w-[760px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{lead}</p>}
      </div>
      <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        {REGION_KEYS.map((key) => {
          const tashkent = key === "tashkentCity";
          return (
            <li key={key} className={cn("flex flex-col gap-1 rounded-[16px] p-3.5 lg:gap-1.5 lg:rounded-[20px] lg:p-5", tashkent ? "bg-tint-blue" : "bg-tile")}>
              <h3 className="text-[15px] font-bold leading-5 first-letter:uppercase lg:text-[17px] lg:leading-6">{REGION_NAMES[key][locale]}</h3>
              <p className="text-[13px] leading-[18px] text-ink-2 lg:text-sm lg:leading-5">{REGION_CITIES[key][locale].join(", ")}</p>
              <p className="mt-auto pt-1.5 text-[13px] font-bold leading-[18px] lg:pt-2 lg:text-sm lg:leading-5">
                {tashkent ? t("areaCourier", { hours }) : t("areaBts", { days })}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
