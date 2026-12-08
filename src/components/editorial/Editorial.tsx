import Image from "next/image";
import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

/*
  Shared pieces of the v2 editorial pages (blog, sale, search, info pages,
  tracking, wishlist, 404): breadcrumb, uppercase kicker, the "eyebrow + big
  title" section head, the grey note band and the dark call-to-action band.
  Server-safe — no hooks, no "use client".
*/

/** Pantone tones the v2 boards use for kickers and tinted tiles. */
export const TONES = {
  blue: { tint: "bg-tint-blue", text: "text-pantone-blue" },
  peach: { tint: "bg-tint-peach", text: "text-on-tint-peach" },
  peri: { tint: "bg-tint-peri", text: "text-pantone-peri" },
  mocha: { tint: "bg-tint-mocha", text: "text-on-tint-mocha" },
  magenta: { tint: "bg-tint-magenta", text: "text-pantone-magenta" },
  neutral: { tint: "bg-tile", text: "text-ink-2" },
} as const;

export type Tone = keyof typeof TONES;

export function Crumbs({ label, items }: { label: string; items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label={label} className="hidden text-sm text-muted lg:block">
      <ol className="flex min-w-0 items-center gap-1.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className={cn("flex min-w-0 items-center gap-1.5", last && "min-w-0")}>
              {i > 0 && <span aria-hidden>/</span>}
              {item.href && !last ? (
                <Link href={item.href} className="whitespace-nowrap hover:text-ink">{item.label}</Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="truncate font-semibold text-ink">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Kicker({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cn("text-[13px] font-extrabold uppercase leading-[17px] tracking-[0.08em]", TONES[tone].text, className)}>
      {children}
    </span>
  );
}

/** Board `.hd2`: small grey eyebrow, 40px title, optional link or note on the right. */
export function SectionHead2({
  id,
  eyebrow,
  title,
  aside,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-3", className)}>
      <div className="flex min-w-0 flex-col gap-1.5 lg:gap-2">
        {eyebrow && <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted lg:text-sm">{eyebrow}</span>}
        <h2 id={id} className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px] lg:tracking-[-0.025em]">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}

/** A "see all" link for the right side of a section head. */
export function HeadLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-[15px] font-bold hover:underline">
      {children}
      <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

/** Board `.disc`: grey band with a round "i" — the BAD warning and similar notes. */
export function NoteBand({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="note" className={cn("flex items-center gap-3.5 rounded-[20px] bg-tile px-4 py-4 text-sm leading-[21px] text-ink-2 lg:px-6 lg:py-5", className)}>
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-[15px] font-extrabold text-ink">i</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Board `.band`: dark panel, big title, text, actions; a photo on the right from `lg`. */
export function DarkBand({
  id,
  title,
  text,
  image,
  children,
}: {
  id?: string;
  title: string;
  text?: ReactNode;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "grid overflow-hidden rounded-[24px] bg-ink text-white lg:min-h-[300px] lg:rounded-[32px]",
        image && "lg:grid-cols-[minmax(0,1fr)_420px]",
      )}
    >
      <div className="flex flex-col justify-center gap-3 p-6 lg:gap-3.5 lg:p-12">
        <h2 id={id} className="text-2xl font-extrabold leading-[30px] tracking-[-0.02em] lg:text-4xl lg:leading-[42px]">{title}</h2>
        {text && <div className="max-w-[560px] text-base leading-6 text-on-dark-2 lg:text-[17px] lg:leading-[26px]">{text}</div>}
        {children && <div className="mt-2 flex flex-wrap gap-3">{children}</div>}
      </div>
      {image && (
        <div className="relative hidden lg:block">
          <Image src={image} alt="" fill sizes="420px" className="object-cover" />
        </div>
      )}
    </section>
  );
}

/** White button on the dark band. */
export const ON_DARK_BUTTON =
  "inline-flex h-[52px] items-center justify-center whitespace-nowrap rounded-sm bg-bg px-6 text-base font-bold text-ink transition-colors hover:bg-tile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink";
