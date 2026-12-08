import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { CARE_PATH, CARE_PHOTO, HOME_CARE } from "@/lib/care/content";
import { CHILD_MAX_MONTHS, PREGNANCY_WEEKS } from "@/lib/care/stages";
import { cn } from "@/lib/utils";
import { SectionHead } from "./HomeBlocks";

/*
  The care hubs (design v2): two tinted cards on desktop — weeks of pregnancy,
  months of a child, each number the tracker's real range — and on phones one
  card with both doors.
*/
export function HomeCare({ locale }: { locale: Locale }) {
  const t = HOME_CARE[locale];
  const cards = [
    { kind: "mom" as const, tag: t.mom, big: PREGNANCY_WEEKS, unit: t.momUnit, text: t.momText, go: t.momGo, bg: "bg-tint-peach", num: "text-on-tint-peach" },
    { kind: "baby" as const, tag: t.baby, big: CHILD_MAX_MONTHS, unit: t.babyUnit, text: t.babyText, go: t.babyGo, bg: "bg-tint-peri", num: "text-pantone-peri" },
  ];
  return (
    <section aria-labelledby="home-care" className="wrap flex flex-col gap-4 lg:gap-7">
      <div className="hidden lg:block">
        <SectionHead id="home-care" kicker={t.badge} title={t.title} lead={t.text} />
      </div>

      <div className="hidden grid-cols-2 gap-4 lg:grid">
        {cards.map((c) => (
          <Link
            key={c.kind}
            href={CARE_PATH[c.kind]}
            className={cn("group grid min-h-[340px] grid-cols-[minmax(0,1fr)_200px] overflow-hidden rounded-[32px] xl:grid-cols-[minmax(0,1fr)_240px]", c.bg)}
          >
            <span className="flex flex-col gap-2.5 p-9">
              <span className="self-start rounded-pill bg-ink px-3 py-1.5 text-xs font-bold text-white">{c.tag}</span>
              <span className={cn("mt-2 text-[96px] font-extrabold leading-[90px] tracking-[-0.05em]", c.num)}>{c.big}</span>
              <span className="text-[26px] font-extrabold leading-8 tracking-[-0.02em]">{c.unit}</span>
              <span className="max-w-[340px] text-[15px] leading-[23px] text-ink-2">{c.text}</span>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-[15px] font-bold group-hover:underline">
                {c.go}
                <span aria-hidden>→</span>
              </span>
            </span>
            <span className="relative">
              <Image src={CARE_PHOTO[c.kind]} alt="" fill sizes="240px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
            </span>
          </Link>
        ))}
      </div>

      {/* Phones: one card, both doors. */}
      <div className="overflow-hidden rounded-3xl bg-tint-magenta lg:hidden">
        <span className="relative block h-[180px]">
          <Image src={CARE_PHOTO.mom} alt="" fill sizes="100vw" className="object-cover" />
        </span>
        <div className="flex flex-col gap-2.5 p-5">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-pantone-magenta">{t.badge}</span>
          <h2 className="text-[22px] font-extrabold leading-7 tracking-[-0.02em]">{t.title}</h2>
          <p className="text-[15px] leading-[22px] text-ink-2">{t.text}</p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {cards.map((c) => (
              <Link key={c.kind} href={CARE_PATH[c.kind]} className="flex h-12 items-center justify-center rounded-input bg-bg px-3 text-center text-[15px] font-bold">
                {c.tag}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
