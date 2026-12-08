import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatNumber } from "@/lib/utils";
import { getCommerceSettings } from "@/lib/commerce/server";
import { localizedOr } from "@/lib/commerce/settings";
import { getQuizQuestions } from "@/lib/quiz/questions";
import type { Locale } from "@/lib/i18n/routing";

/*
  The hero's right column (design v2): the consultant's first question, with
  its first three answers as doors straight into the quiz, and delivery in one
  line, its numbers from /admin/commerce. Phones get the quiz card further
  down the page; delivery is one of the service cards there.
*/
export async function HomeQuizCard({ locale, id, className }: { locale: Locale; id: string; className?: string }) {
  const t = await getTranslations("home.v3.quizCard");
  const who = getQuizQuestions(locale).find((q) => q.id === "who");
  if (!who) return null;
  const steps = 5;
  return (
    <section aria-labelledby={id} className={cn("flex flex-col gap-3 rounded-3xl bg-tint-peri p-5 lg:rounded-[28px] lg:p-6", className)}>
      <span className="text-xs font-bold uppercase tracking-[0.08em] text-on-tint-peri lg:text-[13px]">{t("kicker")}</span>
      <h2 id={id} className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] lg:text-[26px] lg:leading-[30px]">
        <Link href="/quiz" className="hover:underline">
          {t("title")}
        </Link>
      </h2>
      <div className="mt-auto rounded-[18px] bg-bg p-3.5">
        <span aria-hidden className="mb-2.5 flex gap-1">
          {Array.from({ length: steps }, (_, i) => (
            <span key={i} className={cn("h-1 flex-1 rounded-full", i === 0 ? "bg-pantone-peri" : "bg-line")} />
          ))}
        </span>
        <span className="mb-2.5 block text-[15px] font-bold">{who.question}</span>
        <span className="flex flex-wrap gap-1.5">
          {who.options.slice(0, 3).map((o, i) => (
            <Link
              key={o.id}
              href={{ pathname: "/quiz", query: { who: o.id } }}
              className={cn(
                "inline-flex h-11 items-center rounded-[10px] px-3.5 text-sm font-semibold transition-colors",
                i === 0 ? "bg-ink text-white" : "bg-tile hover:bg-tile-hover",
              )}
            >
              {o.label}
            </Link>
          ))}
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
    <Link href="/delivery" className="grid grid-cols-[minmax(0,1fr)_120px] overflow-hidden rounded-[28px] bg-tile transition-colors hover:bg-tile-hover 2xl:grid-cols-[minmax(0,1fr)_150px]">
      <span className="flex flex-col gap-2 p-6">
        <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">{t("deliveryKicker")}</span>
        <span className="text-2xl font-extrabold leading-7 tracking-[-0.02em]">{t("deliveryTitle")}</span>
        <span className="text-sm leading-[21px] text-ink-2">
          {t("deliveryText", { hours: commerce.delivery.tashkentHours, regions, free: formatNumber(commerce.delivery.freeShippingOver) })}
        </span>
      </span>
      <span className="relative">
        <Image src="/images/bank/courier-delivery.webp" alt="" fill sizes="150px" className="object-cover" />
      </span>
    </Link>
  );
}
