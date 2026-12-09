import { getTranslations } from "next-intl/server";
import { getCommerceSettings } from "@/lib/commerce/server";
import type { Locale } from "@/lib/i18n/routing";
import { MARK, Marked } from "./home-ui";

/* What the shop is, in one heading and one line (approved 2026-12-07). */
export async function HomeIntro({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.v3.intro" });
  const commerce = await getCommerceSettings();
  return (
    <div className="flex flex-col gap-2.5">
      <h1 id="home-title" className="text-[26px] font-bold leading-[34px] tracking-[-0.025em] lg:text-[34px] lg:leading-[44px]">
        <Marked text={t("title")} part={t("titleHl")} className={MARK} />
      </h1>
      <p className="max-w-[820px] text-[15px] leading-[23px] text-ink-2 lg:text-[17px] lg:leading-[26px]">
        {t("lead", { hours: String(commerce.delivery.tashkentHours) })}
      </p>
    </div>
  );
}
