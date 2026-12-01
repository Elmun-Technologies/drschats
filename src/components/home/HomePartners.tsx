import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn, formatNumber } from "@/lib/utils";
import { getCommerceSettings } from "@/lib/commerce/server";
import { CARD_BRANDS, PAYMENT_BRANDS } from "@/lib/config/payment-brands";
import type { OnlineProviderId } from "@/lib/config/payments";
import { localizedOr } from "@/lib/commerce/settings";
import { CarrierMark } from "@/components/ui/CarrierMark";
import { PaymentMarks } from "@/components/ui/PaymentMarks";
import { getArticles } from "@/lib/content/blog";
import type { Locale } from "@/lib/i18n/routing";
import { ArrowCircle, SectionHead } from "./HomeBlocks";

/*
  How the order is paid and how it travels, with the partners' own marks:
  Payme and Click (only those switched on with keys in /admin/integrations),
  the cards they take, and BTS Express for the regions. Beside the hero when
  no weekly deal fills that column; under it otherwise and on phones.
*/
export async function HomePayDelivery({
  locale,
  providers,
  placement,
}: {
  locale: Locale;
  providers: readonly OnlineProviderId[];
  placement: "side" | "row";
}) {
  const t = await getTranslations("home.v3.payDelivery");
  const commerce = await getCommerceSettings();
  const regions = localizedOr(commerce.delivery.regionsNote, locale, t("regionsDefault"));
  const online = providers.length > 0;

  const side = placement === "side";
  const tile = cn(
    "group relative flex min-h-0 flex-col justify-between gap-3 overflow-hidden rounded-3xl bg-tile p-5 transition-colors hover:bg-tile-hover",
    side ? "lg:p-6" : "lg:p-7",
  );
  return (
    <section
      aria-label={t("label")}
      className={cn(
        "grid gap-3",
        // Beside the hero: pinned to the hero's height, so the column never makes the row taller.
        side ? "absolute inset-0 grid-rows-2 lg:gap-5" : "sm:grid-cols-2 lg:gap-5",
      )}
    >
      <Link href="/payment" className={tile}>
        <span className="flex flex-col gap-1.5">
          <span className={cn("text-lg font-bold leading-6", side ? "lg:text-xl" : "lg:text-[22px] lg:leading-7")}>{online ? t("payTitle") : t("cashTitle")}</span>
          <span className={cn("text-sm leading-5 text-ink-2", side ? "lg:line-clamp-3" : "lg:text-[15px] lg:leading-[22px]")}>{online ? t("payText", { providers: providers.map((id) => PAYMENT_BRANDS[id].label).join(` ${t("or")} `) }) : t("cashText")}</span>
        </span>
        <span className="flex items-end justify-between gap-3">
          {online ? (
            <span className="flex flex-wrap items-center gap-2">
              {providers.map((id) => {
                const brand = PAYMENT_BRANDS[id];
                return brand.src ? (
                  <span key={id} className="inline-flex h-11 items-center rounded-[12px] bg-bg px-3.5 lg:h-12">
                    <Image src={brand.src} alt={brand.label} width={Math.round(24 * brand.ratio)} height={24} unoptimized style={{ height: 24, width: "auto" }} />
                  </span>
                ) : null;
              })}
              {!side && <PaymentMarks ids={CARD_BRANDS} size="sm" label={t("cards")} className="hidden xl:flex" />}
            </span>
          ) : (
            <span className="inline-flex h-11 items-center rounded-[12px] bg-bg px-3.5 text-base font-bold">{t("cash")}</span>
          )}
          <ArrowCircle className="h-10 w-10 shrink-0 bg-bg lg:h-11 lg:w-11" />
        </span>
      </Link>

      <Link href="/delivery" className={tile}>
        <span className="flex flex-col gap-1.5">
          <span className={cn("text-lg font-bold leading-6", side ? "lg:text-xl" : "lg:text-[22px] lg:leading-7")}>{t("deliveryTitle")}</span>
          <span className={cn("text-sm leading-5 text-ink-2", side ? "lg:line-clamp-3" : "lg:text-[15px] lg:leading-[22px]")}>
            {t("deliveryText", { hours: commerce.delivery.tashkentHours, regions, free: formatNumber(commerce.delivery.freeShippingOver) })}
          </span>
        </span>
        <span className="flex items-end justify-between gap-3">
          <span className="inline-flex h-11 items-center rounded-[12px] bg-bg px-3 lg:h-12">
            <CarrierMark id="bts" height={32} />
          </span>
          <ArrowCircle className="h-10 w-10 shrink-0 bg-bg lg:h-11 lg:w-11" />
        </span>
      </Link>
    </section>
  );
}

/*
  The blog's newest articles — real, dated, written for the site — where
  the design had a news block that stays hidden until a real news item exists.
*/
export async function HomeArticles({ locale }: { locale: Locale }) {
  const t = await getTranslations("home.v3.articles");
  const blog = await getTranslations("blog");
  const articles = getArticles(locale).slice(0, 4);
  if (articles.length < 2) return null;
  return (
    <section aria-labelledby="home-articles" className="wrap flex flex-col gap-3.5 lg:gap-6">
      <SectionHead id="home-articles" title={t("title")} href="/blog" label={t("all")} shortLabel={t("short")} />
      <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0">
        {articles.map((a) => (
          <li key={a.slug} className="w-[260px] shrink-0 lg:w-auto">
            <Link href={`/blog/${a.slug}`} className="group flex h-full flex-col gap-2.5">
              <span className="relative block aspect-[3/2] overflow-hidden rounded-[20px] bg-tile">
                <Image src={a.image} alt="" fill sizes="(max-width: 1023px) 260px, 300px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              </span>
              <span className="flex items-center justify-between gap-2">
                <span className="inline-flex h-[26px] items-center truncate rounded-pill bg-chip-strong px-2.5 text-[13px] font-semibold">{a.category}</span>
                <span className="shrink-0 text-[13px] text-muted">{blog("minRead", { min: a.readingMinutes })}</span>
              </span>
              <span className="line-clamp-3 text-[17px] font-bold leading-[23px] group-hover:underline lg:text-lg lg:leading-6">{a.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
