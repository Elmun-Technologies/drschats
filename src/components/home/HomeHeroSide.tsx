import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatNumber } from "@/lib/utils";
import { getCommerceSettings } from "@/lib/commerce/server";
import { localizedOr } from "@/lib/commerce/settings";
import { getQuizQuestions } from "@/lib/quiz/questions";
import type { Locale } from "@/lib/i18n/routing";
import { ARROW_RIGHT, ARROW_UP_RIGHT, ArrowDot, Icon, Marked } from "./home-ui";

/*
  The hero's right column (approved 2026-12-07): two photo cards. The quiz
  card carries the consultant's first question, its first three answers as
  doors straight into the quiz; the delivery card its numbers from
  /admin/commerce. Phones get the quiz card further down the page.
*/
export async function HomeQuizCard({ locale, id, className }: { locale: Locale; id: string; className?: string }) {
  const t = await getTranslations("home.v3.quizCard");
  const who = getQuizQuestions(locale).find((q) => q.id === "who");
  if (!who) return null;
  const steps = 5;
  return (
    <section aria-labelledby={id} className={cn("flex flex-col rounded-3xl bg-tint-peri p-3.5 text-ink lg:rounded-[32px]", className)}>
      <div className="flex items-start justify-between gap-3 px-2.5 pb-4 pt-2">
        <h2 id={id} className="text-[26px] font-bold leading-7 tracking-[-0.025em] lg:text-[28px] lg:leading-[30px]">
          <Link href="/quiz" className="hover:underline">
            <Marked text={t("title")} part={t("titleHl")} className="text-on-tint-peri" />
          </Link>
        </h2>
        <span className="mt-1 shrink-0 whitespace-nowrap rounded-full bg-bg px-2.5 py-1 text-xs font-bold text-ink">{t("kicker")}</span>
      </div>
      <div className="relative min-h-[230px] flex-1 overflow-hidden rounded-t-[20px]">
        <Image src="/images/bank/woman-mug-pink-sweater.webp" alt="" fill sizes="(max-width: 767px) 100vw, 620px" className="object-cover" style={{ objectPosition: "60% 20%" }} />
      </div>
      <div className="rounded-b-[20px] bg-bg p-3.5">
        <span aria-hidden className="flex gap-1">
          {Array.from({ length: steps }, (_, i) => (
            <span key={i} className={cn("h-1 flex-1 rounded-full", i === 0 ? "bg-pantone-peri" : "bg-line")} />
          ))}
        </span>
        <span className="mt-2.5 flex items-center justify-between gap-2">
          <span className="text-[15px] font-bold">{who.question}</span>
          <span className="text-xs text-muted">1 / {steps}</span>
        </span>
        <span className="mt-2.5 flex items-center gap-1.5">
          {who.options.slice(0, 2).map((o, i) => (
            <Link
              key={o.id}
              href={{ pathname: "/quiz", query: { who: o.id } }}
              className={cn(
                "inline-flex h-11 min-w-0 items-center rounded-[10px] px-3.5 text-[13px] transition-colors",
                i === 0 ? "bg-tint-peri font-bold hover:bg-chip-strong" : "bg-tile font-semibold hover:bg-tile-hover",
              )}
            >
              <span className="truncate">{o.label}</span>
            </Link>
          ))}
          <Link href="/quiz" aria-label={t("start")} className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <Icon d={ARROW_RIGHT} className="h-[18px] w-[18px]" />
          </Link>
        </span>
      </div>
    </section>
  );
}

export async function HomeDeliveryCard({ locale }: { locale: Locale }) {
  const t = await getTranslations("home.v3.payDelivery");
  const commerce = await getCommerceSettings();
  const regions = localizedOr(commerce.delivery.regionsNote, locale, t("regionsDefault"));
  return (
    <Link href="/delivery" className="group relative flex flex-col overflow-hidden rounded-3xl bg-tint-peach text-ink lg:rounded-[32px]">
      <span className="relative block min-h-[230px] flex-1 overflow-hidden">
        <Image src="/images/bank/courier-smiling-customer.webp" alt="" fill sizes="(max-width: 767px) 100vw, 620px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ objectPosition: "50% 25%" }} />
      </span>
      <ArrowDot d={ARROW_UP_RIGHT} className="absolute right-5 top-5 h-12 w-12" />
      <span className="flex flex-col gap-1.5 p-5 lg:px-7 lg:py-6">
        <span className="text-[30px] font-bold leading-8 tracking-[-0.025em]">
          <Marked text={t("deliveryTitle")} part={t("deliveryHl")} className="text-on-tint-peach" />
        </span>
        <span className="text-sm leading-5 text-ink-2">
          {t("deliveryText", { hours: commerce.delivery.tashkentHours, regions, free: formatNumber(commerce.delivery.freeShippingOver) })}
        </span>
      </span>
    </Link>
  );
}
