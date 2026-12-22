import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

/*
  The approved home page (2026-12-07): headings with a soft peach marker on
  their key words, photo tiles with a warm scrim under the text, round arrow buttons. No
  "use client": server blocks and the client hero both use these.
*/

export const ARROW_RIGHT = "M5 12h14M13 6l6 6-6 6";
export const ARROW_UP_RIGHT = "M7 17L17 7M9 7h8v8";

/** The peach marker behind a heading's key words. */
export const MARK = "rounded-[10px] bg-hl-peach px-1.5 [box-decoration-break:clone] lg:px-2";

export function Icon({ d, className, strokeWidth = 2 }: { d: string; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** `text` with its last occurrence of `part` wrapped in `className`; the plain text when `part` is not in it. */
export function Marked({ text, part, className }: { text: string; part?: string; className: string }) {
  const at = part ? text.lastIndexOf(part) : -1;
  if (!part || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className={className}>{part}</span>
      {text.slice(at + part.length)}
    </>
  );
}

/** A round arrow, drawn inside a link that already has a name. */
export function ArrowDot({ className, d = ARROW_RIGHT }: { className?: string; d?: string }) {
  return (
    <span aria-hidden className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pantone-cloud text-ink", className)}>
      <Icon d={d} className="h-[18px] w-[18px]" />
    </span>
  );
}

export const H2 = "text-[24px] font-bold leading-[30px] tracking-[-0.025em] lg:text-[34px] lg:leading-10";

export function MoreLink({ href, label, short }: { href: string; label: string; short?: string }) {
  return (
    <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap text-[15px] font-bold">
      <span className="lg:hidden">{short ?? label}</span>
      <span className="hidden lg:inline">{label}</span>
      <ArrowDot className="transition-colors group-hover:bg-chip-strong" />
    </Link>
  );
}

export function HomeHead({
  id,
  title,
  mark,
  sub,
  href,
  label,
  short,
  children,
  small = false,
}: {
  id?: string;
  title: string;
  mark?: string;
  sub?: string;
  href?: string;
  label?: string;
  short?: string;
  children?: ReactNode;
  small?: boolean;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 id={id} className={small ? "text-[20px] font-bold leading-7 tracking-[-0.02em] lg:text-[22px]" : H2}>
            <Marked text={title} part={mark} className={MARK} />
          </h2>
          {sub && <p className="text-sm text-muted lg:text-[15px]">{sub}</p>}
        </div>
        {children}
      </div>
      {href && label && <MoreLink href={href} label={label} short={short} />}
    </div>
  );
}

/** A photo tile: the parent paints the warm veil colour, so white text measures against a dark ground while the photo loads. */
export const PHOTO_TILE = "relative block overflow-hidden bg-veil text-white";
/**
 * A warm scrim that belongs to the text block, not to the tile: it follows the text's own height, so white text keeps
 * 4.5:1 on any photo and the faces beside it stay as bright as they were shot. The tile must be `isolate`, and the
 * caller sets how far it reaches past the text (`before:-inset-*`).
 */
export const TEXT_VEIL = "before:pointer-events-none before:absolute before:-z-10 before:bg-veil/85";

/** The white square a pack shot sits on over a photo. */
export const PACK = "pointer-events-none absolute flex items-center justify-center rounded-[20px] bg-bg";
