import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/routing";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { getIngredients } from "@/lib/content/ingredients";
import { productCutout } from "@/lib/content/product-cutouts";
import { ARROW_RIGHT, HomeHead, Icon } from "./home-ui";

/*
  "Maqsad boʻyicha tanlang" (approved 2026-12-07): six goal guides on Pantone
  tints, each with its colour's icon, the ingredients its guide is built on
  and one real pack shot from the shelf that guide leads to. No published
  goal, no section — as in the menu.
*/
const LOOK: Record<string, { tint: string; dot: string; on: string; icon: string; pack: string }> = {
  immunity: {
    tint: "bg-tint-blue",
    dot: "bg-pantone-blue text-white",
    on: "text-pantone-blue",
    icon: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z",
    pack: "swiss-energy-immunovit-30",
  },
  sleep: { tint: "bg-tint-peri", dot: "bg-pantone-peri text-white", on: "text-pantone-peri", icon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z", pack: "dr-frei-antistress-magniy-20" },
  energy: { tint: "bg-tint-flame", dot: "bg-pantone-flame text-ink", on: "text-on-tint-flame", icon: "M13 2L4 14h7l-1 8 9-12h-7z", pack: "dr-frei-multivitamins-biotin-20" },
  beauty: {
    tint: "bg-tint-peach",
    dot: "bg-pantone-peach text-ink",
    on: "text-on-tint-peach",
    icon: "M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8",
    pack: "swiss-energy-hair-nail-skin-30",
  },
  stress: { tint: "bg-tint-magenta", dot: "bg-pantone-magenta text-white", on: "text-pantone-magenta", icon: "M3 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0", pack: "swiss-energy-neuroforce-30" },
  joints: { tint: "bg-tint-mocha", dot: "bg-pantone-mocha text-white", on: "text-on-tint-mocha", icon: "M7 4h10M7 20h10M9 4v6l3 2 3-2V4M9 20v-6l3-2 3 2v6", pack: "swiss-energy-calcivit-30" },
};
const ORDER = Object.keys(LOOK);
/* Tag names where the guide's full ingredient name would not fit a card line. */
const SHORT: Record<Locale, Record<string, string>> = {
  uz: { collagen: "Kollagen", probiotics: "Probiotiklar", "epa-dha": "Omega-3" },
  ru: { collagen: "Коллаген", probiotics: "Пробиотики", "epa-dha": "Омега-3" },
};

export async function HomeGoals({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.v3" });
  const all = await getHealthTopics(locale, "goal").catch(() => []);
  const shown = ORDER.map((slug) => all.find((g) => g.slug === slug)).filter((g) => g !== undefined);
  if (shown.length === 0) return null;
  const names = new Map(getIngredients(locale).map((i) => [i.slug, SHORT[locale][i.slug] ?? i.name.replace(/\s*\(.*\)\s*$/, "")]));

  return (
    <section aria-labelledby="home-goals" className="flex flex-col gap-3.5">
      <HomeHead id="home-goals" small title={t("goals.title")} href={TOPIC_BASE_PATH.goal} label={t("goals.all")} short={t("all")} />
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:gap-3 xl:grid-cols-6">
        {shown.map((g, i) => {
          const look = LOOK[g.slug];
          const pack = productCutout(look.pack);
          const tags = g.ingredientSlugs
            .map((s) => names.get(s))
            .filter((n): n is string => Boolean(n))
            .slice(0, 3);
          return (
            <li key={g.slug} className={cn(i >= 4 && "max-md:hidden")}>
              <Link href={`${TOPIC_BASE_PATH.goal}/${g.slug}`} className={cn("group relative block h-[230px] overflow-hidden rounded-[20px] p-4 lg:h-[300px] lg:rounded-3xl lg:p-[18px]", look.tint)}>
                <span aria-hidden className={cn("flex h-10 w-10 items-center justify-center rounded-full lg:h-11 lg:w-11", look.dot)}>
                  <Icon d={look.icon} className="h-5 w-5" />
                </span>
                <span className="mt-3 block text-[17px] font-bold leading-[21px] tracking-[-0.01em] lg:mt-3.5 lg:text-xl lg:leading-6">{g.name}</span>
                {tags.length > 0 && <span className="mt-1 block text-xs leading-4 text-ink-2 lg:text-[13px] lg:leading-[18px]">{tags.join(" · ")}</span>}
                {pack && (
                  <span className="pointer-events-none absolute bottom-1.5 right-1 h-[96px] w-[58%] lg:right-2 lg:h-[150px] lg:w-[62%]">
                    <Image src={pack} alt="" fill sizes="(max-width: 1023px) 110px, 150px" className="object-contain object-right-bottom transition-transform duration-300 group-hover:-translate-y-1" />
                  </span>
                )}
                <span aria-hidden className={cn("absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-bg lg:bottom-[18px] lg:left-[18px]", look.on)}>
                  <Icon d={ARROW_RIGHT} className="h-[18px] w-[18px]" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href={TOPIC_BASE_PATH.goal} className="inline-flex min-h-11 items-center justify-center gap-1.5 self-center text-[15px] font-bold md:hidden">
        {t("goals.allCount", { n: all.length })}
        <span aria-hidden>→</span>
      </Link>
    </section>
  );
}
