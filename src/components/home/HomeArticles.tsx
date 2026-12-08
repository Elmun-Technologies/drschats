import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { getArticles } from "@/lib/content/blog";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n/routing";
import { HomeHead, PHOTO_TILE, VEIL } from "./home-ui";

/*
  The blog's newest articles — real, dated, written for the site (approved
  2026-12-07: photo tiles, the title over the photo). Phones close the block
  with the supplement notice.
*/
export async function HomeArticles({ locale }: { locale: Locale }) {
  const t = await getTranslations("home.v3");
  const blog = await getTranslations("blog");
  const legal = await getTranslations("legal");
  const articles = getArticles(locale).slice(0, 4);
  if (articles.length < 2) return null;
  return (
    <section aria-labelledby="home-articles" className="wrap flex flex-col gap-4 lg:gap-5">
      <HomeHead id="home-articles" title={t("articles.title")} href="/blog" label={t("articles.all")} short={t("articles.short")} />
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-3 lg:overflow-visible lg:px-0">
        {articles.map((a) => (
          <li key={a.slug} className="w-[260px] shrink-0 snap-start lg:w-auto">
            <Link href={`/blog/${a.slug}`} className={cn(PHOTO_TILE, "group h-[280px] rounded-3xl lg:h-[320px] lg:rounded-[28px]")}>
              <Image src={a.image} alt="" fill sizes="(max-width: 1023px) 260px, 320px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              <span aria-hidden className={VEIL} />
              <span className="absolute left-4 top-4 max-w-[calc(100%-32px)] truncate rounded-full bg-ink/40 px-3 py-1 text-[13px] font-semibold lg:left-5 lg:top-5">
                {a.category} · {blog("minRead", { min: a.readingMinutes })}
              </span>
              <span className="absolute inset-x-4 bottom-4 line-clamp-4 text-lg font-bold leading-[23px] lg:inset-x-5 lg:bottom-5 lg:text-xl lg:leading-[25px]">{a.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="rounded-[20px] bg-tile p-4 text-[13px] leading-[19px] text-ink-2 lg:hidden">{legal("warning")}</p>
    </section>
  );
}
