import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import type { HealthTopic, HealthTopicKind } from "@/lib/content/health-topics";
import { TOPIC_BASE_PATH, TOPIC_KINDS } from "@/lib/content/topic-paths";
import { getHealthTopics } from "@/lib/content/health-topics.sanity";
import { getIngredients } from "@/lib/content/ingredients.sanity";
import { topicImage, topicImageSrc } from "@/lib/content/topic-images";
import { Link } from "@/lib/i18n/navigation";
import { COUPLES_HREF } from "@/lib/catalog/adult";
import { adultCopy } from "@/lib/content/adult";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { cn } from "@/lib/utils";
import { ArrowDot } from "@/components/home/home-ui";
import { Arrow, Breadcrumbs, Head, KICKER, KIND_TINT, QuizBanner, TINTS, type TintName, splitIngredientName } from "./v2";

/* The audience goals that open /goals as photo doors (TopicsIndex board, "Kim uchun"). */
const AUDIENCE = ["women", "men", "kids", "pregnancy", "seniors", "sport", "teens", "eyes"];
const DOOR_TINTS: TintName[] = ["magenta", "blue", "peach", "peach", "mocha", "flame", "peri", "blue"];
const CARD_TINTS: TintName[] = ["flame", "peri", "magenta", "peach"];
const FEATURED = 4;
const CROSS_CHIPS = 10;

/*
  /goals, /symptoms and /vitamins on the v2 TopicsIndex board: a big title
  with the three families as count tiles, (goals only) the audience doors,
  four topics as photo cards and the rest as a numbered list, the other two
  families as chip panels, the quiz band.
*/
export async function TopicIndex({
  kind,
  title,
  subtitle,
  emptyLabel,
  topics,
}: {
  kind: HealthTopicKind;
  eyebrow?: string;
  title: string;
  subtitle: string;
  emptyLabel?: string;
  topics: HealthTopic[];
}) {
  const locale = (await getLocale()) as Locale;
  const health = await getTranslations("health");
  const prod = await getTranslations("product");
  const [all, ingredients] = await Promise.all([getHealthTopics(locale).catch(() => []), getIngredients(locale).catch(() => [])]);
  const byKind = (k: HealthTopicKind) => (k === kind ? topics : all.filter((t) => t.kind === k));
  const ingName = new Map(ingredients.map((i) => [i.slug, splitIngredientName(i.name).name]));
  const tags = (topic: HealthTopic) => topic.ingredientSlugs.map((s) => ingName.get(s)).filter((n): n is string => Boolean(n));
  const tint = TINTS[KIND_TINT[kind]];
  const href = (topic: HealthTopic) => `${TOPIC_BASE_PATH[topic.kind]}/${topic.slug}`;

  const couples = adultCopy(locale as Locale);
  const doors = kind === "goal" ? AUDIENCE.map((slug) => topics.find((t) => t.slug === slug)).filter((t): t is HealthTopic => !!t && !!topicImage("goal", t.slug)) : [];
  const doorSlugs = new Set(doors.map((d) => d.slug));
  const rest = topics.filter((t) => !doorSlugs.has(t.slug));
  const featured = rest.filter((t) => topicImage(t.kind, t.slug)).slice(0, FEATURED);
  const featuredSlugs = new Set(featured.map((t) => t.slug));
  const listed = rest.filter((t) => !featuredSlugs.has(t.slug));
  const others = TOPIC_KINDS.filter((k) => k !== kind && byKind(k).length > 0);

  return (
    <div className="wrap flex flex-col gap-12 pb-10 pt-1 lg:gap-[88px] lg:pb-[72px] lg:pt-5">
      <div className="flex flex-col gap-4 lg:gap-6">
        <Breadcrumbs label={prod("breadcrumb")} items={[{ name: prod("breadcrumbHome"), href: "/" }, { name: health(`${kind}.plural`) }]} />
        <header className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
          <div className="flex flex-col gap-3 lg:gap-5">
            <h1 className="text-[36px] font-extrabold leading-[40px] tracking-[-0.035em] lg:text-[72px] lg:leading-[74px]">{title}</h1>
            <p className="max-w-[640px] text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">{subtitle}</p>
          </div>
          <ul className="grid grid-cols-3 gap-2 lg:gap-2.5">
            {TOPIC_KINDS.map((k) => {
              const n = byKind(k).length;
              const active = k === kind;
              const inner = (
                <>
                  <span className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[34px] lg:leading-10">{n}</span>
                  <span className={cn("text-[13px] font-medium leading-[17px] lg:text-sm", active ? "text-on-dark-2" : "text-ink-2")}>{health(`${k}.plural`)}</span>
                </>
              );
              const box = cn("flex h-full flex-col gap-1 rounded-[20px] p-3.5 lg:min-w-[180px] lg:p-5", active ? "bg-ink text-white" : "bg-tile");
              return (
                <li key={k}>
                  {active || n === 0 ? (
                    <div className={box} aria-current={active ? "page" : undefined}>
                      {inner}
                    </div>
                  ) : (
                    <Link href={TOPIC_BASE_PATH[k]} className={cn(box, "transition-colors hover:bg-tile-hover")}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </header>
      </div>

      {doors.length > 0 && (
        <section aria-labelledby="topic-doors" className="flex flex-col gap-5 lg:gap-8">
          <Head id="topic-doors" kicker={health("v2.index.audienceKicker")} title={health("v2.index.audienceTitle")} />
          <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-6">
            {doors.map((d, i) => {
              const image = topicImage("goal", d.slug)!;
              return (
                <li key={d.slug}>
                  <Link href={href(d)} className="group relative block aspect-[4/5] overflow-hidden rounded-[20px] bg-tile lg:aspect-[5/4] lg:rounded-[24px]">
                    <Image
                      src={topicImageSrc(image)}
                      alt=""
                      fill
                      sizes="(min-width: 1296px) 300px, (min-width: 1024px) 24vw, 50vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      style={image.position ? { objectPosition: image.position } : undefined}
                    />
                    <span
                      className={cn(
                        "absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-[14px] px-3 py-2.5 lg:inset-x-3 lg:bottom-3 lg:rounded-[16px] lg:px-4 lg:py-3",
                        TINTS[DOOR_TINTS[i % DOOR_TINTS.length]].bg,
                      )}
                    >
                      <span className="min-w-0 text-[15px] font-bold leading-5 lg:text-lg lg:leading-6">{d.name}</span>
                      <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg lg:h-9 lg:w-9">
                        <Arrow />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href={COUPLES_HREF}
            className="group relative block overflow-hidden rounded-[20px] bg-tile lg:rounded-[24px]"
          >
            <div className="relative aspect-[16/9] lg:aspect-[21/7]">
              <Image
                src="/images/bank/couple-sofa-coffee.webp"
                alt=""
                fill
                sizes="(min-width: 1296px) 1248px, 100vw"
                className="object-cover object-[50%_45%] transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <span className={cn("flex items-center justify-between gap-3 px-4 py-3.5 lg:px-6 lg:py-4", TINTS.magenta.bg)}>
              <span className="min-w-0">
                <span className="block text-[12px] font-bold uppercase tracking-wide">{couples.eyebrow}</span>
                <span className="block text-[15px] font-bold leading-5 lg:text-lg lg:leading-6">{`${couples.titleLead} ${couples.titleAccent} ${couples.titleTail}`}</span>
              </span>
              <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg">
                <Arrow />
              </span>
            </span>
          </Link>
        </section>
      )}

      {topics.length === 0 ? (
        emptyLabel && <p className="text-base text-ink-2">{emptyLabel}</p>
      ) : (
        <section aria-labelledby="topic-list" className="flex flex-col gap-5 lg:gap-8">
          <Head
            id="topic-list"
            kicker={health("topicIndex.directionsCount", { count: topics.length })}
            title={health("topicIndex.chooseDirection")}
            lead={health("v2.index.listLead")}
          />
          {featured.length > 0 && (
            <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
              {featured.map((topic, i) => {
                const image = topicImage(topic.kind, topic.slug)!;
                const names = tags(topic).slice(0, 4);
                return (
                  <li key={topic.slug} className="h-full">
                    <Link href={href(topic)} className={cn("group flex h-full flex-col overflow-hidden rounded-[20px] lg:rounded-[24px]", TINTS[CARD_TINTS[i % CARD_TINTS.length]].bg)}>
                      <span className="relative block aspect-[4/3] overflow-hidden lg:aspect-[5/4]">
                        <Image
                          src={topicImageSrc(image)}
                          alt=""
                          fill
                          sizes="(min-width: 1296px) 300px, (min-width: 1024px) 24vw, 50vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          style={image.position ? { objectPosition: image.position } : undefined}
                        />
                      </span>
                      <span className="flex flex-1 flex-col gap-2.5 p-3.5 lg:gap-3 lg:p-5">
                        <span className="text-[16px] font-bold leading-[21px] lg:text-xl lg:leading-[26px]">{topic.name}</span>
                        {names.length > 0 && (
                          <span className="flex flex-wrap gap-1.5">
                            {names.map((n) => (
                              <span key={n} className="rounded-full bg-bg px-2.5 py-1 text-xs font-semibold lg:text-[13px]">
                                {n}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {listed.length > 0 && (
            <ul className="grid gap-2 md:grid-cols-2 lg:gap-3">
              {listed.map((topic) => {
                const image = topicImage(topic.kind, topic.slug);
                const names = tags(topic).slice(0, 4);
                return (
                  <li key={topic.slug}>
                    <Link href={href(topic)} className="group flex h-full min-h-[76px] items-center gap-3.5 rounded-[20px] bg-tile p-2.5 pr-3.5 transition-colors hover:bg-tile-hover lg:gap-4 lg:rounded-3xl lg:p-3 lg:pr-4">
                      {image && (
                        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[14px] bg-bg lg:h-[68px] lg:w-[68px] lg:rounded-[18px]">
                          <Image src={topicImageSrc(image)} alt="" fill sizes="68px" className="object-cover" style={image.position ? { objectPosition: image.position } : undefined} />
                        </span>
                      )}
                      <span className={cn("flex min-w-0 flex-1 flex-col gap-0.5", !image && "pl-2")}>
                        <span className="text-[16px] font-bold leading-[22px] lg:text-[19px] lg:leading-[25px]">{topic.name}</span>
                        {names.length > 0 && <span className="text-[13px] leading-[18px] text-ink-2 lg:text-sm">{names.join(" · ")}</span>}
                      </span>
                      <ArrowDot className="bg-bg" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {others.length > 0 && (
        <div className={cn("grid gap-3 lg:gap-5", others.length > 1 && "lg:grid-cols-2")}>
          {others.map((k) => {
            const list = byKind(k);
            const t = TINTS[KIND_TINT[k]];
            return (
              <section key={k} aria-labelledby={`cross-${k}`} className={cn("flex flex-col gap-4 rounded-[24px] p-5 lg:gap-5 lg:rounded-[32px] lg:p-9", t.bg)}>
                <div className="flex flex-col gap-1.5 lg:gap-2">
                  <span className={cn(KICKER, t.fg)}>
                    {health(`${k}.plural`)} · {list.length}
                  </span>
                  <h2 id={`cross-${k}`} className="text-[22px] font-extrabold leading-7 tracking-[-0.02em] lg:text-[32px] lg:leading-[38px]">
                    {health(`v2.index.cross.${k}`)}
                  </h2>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {list.slice(0, CROSS_CHIPS).map((topic) => (
                    <li key={topic.slug}>
                      <Link href={href(topic)} className="inline-flex min-h-11 items-center rounded-[12px] bg-bg px-4 text-[15px] font-semibold transition-colors hover:bg-tile">
                        {topic.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href={TOPIC_BASE_PATH[k]} className="inline-flex min-h-11 items-center gap-1.5 rounded-[12px] bg-ink px-4 text-[15px] font-semibold text-white transition-colors hover:bg-black">
                      {health("v2.index.all")}
                      <Arrow />
                    </Link>
                  </li>
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <QuizBanner />

      <Disclaimer variant="product" />
    </div>
  );
}
