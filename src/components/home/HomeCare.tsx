import Image from "next/image";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { CARE_PATH, CARE_PHOTO, HOME_CARE } from "@/lib/care/content";
import { productCutout } from "@/lib/content/product-cutouts";
import { cn } from "@/lib/utils";
import { ARROW_UP_RIGHT, ArrowDot, Marked, PACK, PHOTO_TILE } from "./home-ui";

/*
  The care hubs (approved 2026-12-07): what the section is on a peach card,
  then one photo door each for pregnancy and the first three years.
*/
export function HomeCare({ locale }: { locale: Locale }) {
  const t = HOME_CARE[locale];
  const prenatal = productCutout("swiss-energy-prenatal-forte-60");
  const doors = [
    { kind: "mom" as const, label: t.mom, mark: t.momHl, veil: "bg-ink/35", pack: prenatal },
    { kind: "baby" as const, label: t.baby, mark: t.babyHl, veil: "bg-ink/30", pack: undefined },
  ];
  return (
    <section aria-labelledby="home-care" className="wrap grid grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-4">
      <div className="col-span-2 flex min-h-[220px] flex-col justify-between gap-6 rounded-3xl bg-tint-peach p-6 lg:col-span-1 lg:h-[340px] lg:rounded-[28px] lg:p-8">
        <span className="self-start rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white">{t.badge}</span>
        <div className="flex flex-col gap-2.5">
          <h2 id="home-care" className="text-[26px] font-bold leading-[30px] tracking-[-0.025em] lg:text-[34px] lg:leading-9">
            {t.title}
          </h2>
          <p className="text-[15px] leading-[22px] text-ink-2">{t.text}</p>
        </div>
      </div>
      {doors.map((d) => (
        <Link key={d.kind} href={CARE_PATH[d.kind]} className={cn(PHOTO_TILE, "group h-[200px] rounded-3xl lg:h-[340px] lg:rounded-[28px]")}>
          <Image src={CARE_PHOTO[d.kind]} alt="" fill sizes="(max-width: 1023px) 50vw, 420px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span aria-hidden className={cn("pointer-events-none absolute inset-0", d.veil)} />
          <ArrowDot d={ARROW_UP_RIGHT} className="absolute right-3 top-3 h-11 w-11 lg:right-5 lg:top-5 lg:h-[52px] lg:w-[52px]" />
          <span className="absolute bottom-4 left-4 right-4 text-[22px] font-bold leading-[26px] tracking-[-0.02em] lg:bottom-[22px] lg:left-6 lg:right-[130px] lg:text-[30px] lg:leading-[34px]">
            <Marked text={d.label} part={d.mark} className="text-pantone-peach" />
          </span>
          {d.pack && (
            <span className={cn(PACK, "bottom-5 right-5 hidden h-24 w-24 lg:flex")}>
              <span className="relative h-[82%] w-[82%]">
                <Image src={d.pack} alt="" fill sizes="80px" className="object-contain" />
              </span>
            </span>
          )}
        </Link>
      ))}
    </section>
  );
}
