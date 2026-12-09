import { cn } from "@/lib/utils";

/* Soft Pantone tints in turn; the figure takes the tint's dark partner, the label stays ink. */
export const TILE_TONES = [
  { bg: "bg-tint-peach", fg: "text-on-tint-peach" },
  { bg: "bg-tint-peri", fg: "text-on-tint-peri" },
  { bg: "bg-tint-blue", fg: "text-pantone-blue" },
  { bg: "bg-tint-mocha", fg: "text-on-tint-mocha" },
];

/*
  The figures under a page head (brand, care, topic and ingredient pages), as
  tinted tiles rather than a ruled row of bare numbers. Every figure is one the
  page counted or read off the pack.
*/
export function FactTiles({ facts, large }: { facts: { value: string; label: string }[]; large?: boolean }) {
  if (facts.length === 0) return null;
  const cols = facts.length >= 4 ? "lg:grid-cols-4" : facts.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <ul className={cn("grid grid-cols-2 gap-2 lg:gap-3", cols)}>
      {facts.map((f, i) => {
        const tone = TILE_TONES[i % TILE_TONES.length];
        return (
          <li
            key={`${f.value}-${i}`}
            className={cn(
              "flex flex-col gap-1 rounded-[20px] p-4 lg:gap-1.5 lg:rounded-[24px] lg:p-6",
              tone.bg,
              facts.length % 2 === 1 && i === facts.length - 1 && "max-lg:col-span-2",
            )}
          >
            <span className={cn("text-[24px] font-extrabold leading-[30px] tracking-[-0.02em] lg:text-[34px] lg:leading-10", tone.fg)}>{f.value}</span>
            <span className={cn("text-ink-2", large ? "text-[15px] leading-[21px]" : "text-[13px] leading-[18px] lg:text-sm lg:leading-5")}>{f.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
