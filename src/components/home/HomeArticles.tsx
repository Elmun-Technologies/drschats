import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { getArticles } from "@/lib/content/blog";
import type { Locale } from "@/lib/i18n/routing";
import { SectionHead } from "./HomeBlocks";

/*
  The blog's newest articles — real, dated, written for the site (design v2:
  photo cards on desktop, a list with thumbnails on phones). Phones close the
  block with the supplement notice, as the mobile artboard does.
*/
export async function HomeArticles({ locale }: { locale: Locale }) {
  const t = await getTranslations("home.v3");
  const blog = await getTranslations("blog");
  const legal = await getTranslations("legal");
  const articles = getArticles(locale).slice(0, 4);
  if (articles.length < 2) return null;
  return (
    <section aria-labelledby="home-articles" className="wrap flex flex-col gap-4 lg:gap-7">
      <SectionHead id="home-articles" kicker={t("kickers.articles")} title={t("articles.title")} href="/blog" label={t("articles.all")} shortLabel={t("articles.short")} />
      <ul className="flex flex-col gap-3 lg:grid lg:grid-cols-4 lg:gap-4">
        {articles.map((a, i) => (
          <li key={a.slug} className={i >= 3 ? "max-lg:hidden" : undefined}>
            <Link href={`/blog/${a.slug}`} className="group grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3.5 lg:flex lg:h-full lg:flex-col lg:items-stretch lg:gap-3">
              <span className="relative block h-[86px] overflow-hidden rounded-2xl bg-tile lg:h-[210px] lg:rounded-3xl">
                <Image src={a.image} alt="" fill sizes="(max-width: 1023px) 110px, 310px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              </span>
              <span className="flex min-w-0 flex-col gap-1 lg:gap-2">
                <span className="truncate text-xs font-bold uppercase tracking-[0.04em] text-muted lg:text-[13px]">
                  {a.category} · {blog("minRead", { min: a.readingMinutes })}
                </span>
                <span className="line-clamp-3 text-[15px] font-bold leading-5 group-hover:underline lg:text-[19px] lg:leading-[25px] lg:tracking-[-0.01em]">{a.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="rounded-[20px] bg-tile p-4 text-[13px] leading-[19px] text-ink-2 lg:hidden">{legal("warning")}</p>
    </section>
  );
}
