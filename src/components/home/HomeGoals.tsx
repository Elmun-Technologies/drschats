import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/routing";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { TOPIC_BASE_PATH } from "@/lib/content/topic-paths";
import { topicImage, topicImageSrc } from "@/lib/content/topic-images";
import { getIngredients } from "@/lib/content/ingredients";
import { SectionHead } from "./HomeBlocks";

/*
  "Maqsad boʻyicha" (design v2): six goal guides as photo cards on Pantone
  tints, each with the ingredients its guide is built on. Only goals with a
  photo are drawn; no published goal, no section — as in the menu.
*/
const PREFERRED = ["immunity", "sleep", "energy", "beauty", "stress", "joints"];
const TINTS = ["bg-tint-blue", "bg-tint-peri", "bg-tint-flame", "bg-tint-peach", "bg-tint-magenta", "bg-tint-mocha"];
const SHOWN = 6;
/* Tag names where the guide's full ingredient name would not fit a card line. */
const SHORT: Record<Locale, Record<string, string>> = {
  uz: { collagen: "Kollagen", probiotics: "Probiotiklar", "epa-dha": "Omega-3" },
  ru: { collagen: "Коллаген", probiotics: "Пробиотики", "epa-dha": "Омега-3" },
};

export async function HomeGoals({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.v3" });
  const all = await getHealthTopics(locale, "goal").catch(() => []);
  const goals = all.filter((g) => topicImage("goal", g.slug));
  if (goals.length === 0) return null;
  const rank = (slug: string) => {
    const i = PREFERRED.indexOf(slug);
    return i === -1 ? PREFERRED.length : i;
  };
  const shown = [...goals].sort((a, b) => rank(a.slug) - rank(b.slug)).slice(0, SHOWN);
  const names = new Map(getIngredients(locale).map((i) => [i.slug, SHORT[locale][i.slug] ?? i.name.replace(/\s*\(.*\)\s*$/, "")]));

  return (
    <section aria-labelledby="home-goals" className="wrap flex flex-col gap-4 lg:gap-7">
      <SectionHead
        id="home-goals"
        kicker={t("kickers.goals")}
        title={t("goals.title")}
        href={TOPIC_BASE_PATH.goal}
        label={t("goals.all")}
        shortLabel={t("all")}
      />
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:gap-3.5 xl:grid-cols-6">
        {shown.map((g, i) => {
          const image = topicImage("goal", g.slug);
          const tags = g.ingredientSlugs
            .map((s) => names.get(s))
            .filter((n): n is string => Boolean(n))
            .slice(0, 3);
          return (
            <li key={g.slug} className={cn(i >= 4 && "max-md:hidden")}>
              <Link
                href={`${TOPIC_BASE_PATH.goal}/${g.slug}`}
                className={cn("group flex h-full flex-col overflow-hidden rounded-[20px] lg:rounded-3xl", TINTS[i % TINTS.length])}
              >
                <span className="relative block h-[112px] overflow-hidden lg:h-[200px]">
                  {image && (
                    <Image
                      src={topicImageSrc(image)}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 210px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      style={{ objectPosition: image.position }}
                    />
                  )}
                </span>
                <span className="flex flex-1 flex-col gap-1 p-3 lg:gap-1.5 lg:p-4 lg:pb-[18px]">
                  <span className="text-[15px] font-bold leading-5 lg:text-lg lg:leading-[23px]">{g.name}</span>
                  {tags.length > 0 && <span className="text-xs leading-4 text-ink-2 lg:text-[13px] lg:leading-[18px]">{tags.join(" · ")}</span>}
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
