"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { CareStageTile, CareTrackerCopy, CareV2Copy } from "@/lib/care/content";
import {
  CHILD_MAX_MONTHS,
  CHILD_STAGES,
  PREGNANCY_WEEKS,
  ageInMonths,
  childStageIndex,
  parseIsoDate,
  trimesterOf,
  weekFromDueDate,
} from "@/lib/care/stages";
import { MAX_CHILDREN, readCare, writeCare, type CareChild, type CareStore } from "@/lib/care/storage";

const DEMO_WEEK = 24;
const DEMO_MONTHS = 8;

/* Roadmap geometry. Pregnancy: 40 weeks, then 6 weeks after birth and the
   rest of the first year (56 "weeks" of scale). Child: seven equal stages. */
const MOM_WEIGHTS = [13, 14, 13, 6, 10];
const MOM_SCALE = 56;
const MOM_TICKS = [0, 13, 27, 40, 46, 56];
const TRIMESTER_START = [1, 14, 28];
const MOM_TONE = ["bg-tint-peach", "bg-pantone-peach/60", "bg-pantone-peach", "bg-tint-peri", "bg-pantone-peri/30"];
const MOM_EDGE = ["border-pantone-peach/40", "border-pantone-peach/70", "border-pantone-peach", "border-pantone-peri/30", "border-pantone-peri/50"];
const BABY_TONE = [
  "bg-pantone-peri/10",
  "bg-pantone-peri/15",
  "bg-pantone-peri/25",
  "bg-pantone-peri/35",
  "bg-pantone-peri/45",
  "bg-pantone-peri/55",
  "bg-pantone-peri/65",
];
const BABY_EDGE = [
  "border-pantone-peri/20",
  "border-pantone-peri/25",
  "border-pantone-peri/35",
  "border-pantone-peri/45",
  "border-pantone-peri/55",
  "border-pantone-peri/65",
  "border-pantone-peri/75",
];

const KICKER = "text-xs font-bold uppercase tracking-[0.08em] lg:text-sm";
const H2 = "text-[24px] font-extrabold leading-[28px] tracking-[-0.02em] lg:text-[40px] lg:leading-[46px]";

/*
  The interactive heart of /care/mom and /care/baby: the roadmap over all
  stages and the week / month panel. The roadmap's marker is a slider — drag
  it, tap the scale, or use the arrow keys — and the panel below follows.
  Until the visitor types a date it shows a labelled sample; afterwards it
  shows their own week or age. The first render is always the sample, and the
  stored date is read in an effect, so the server HTML and the first client
  render match.
*/
export function CareTracker({
  mode,
  copy,
  v2,
  legend,
  clubHref,
  clubLabel,
}: {
  mode: "pregnancy" | "child";
  copy: CareTrackerCopy;
  v2: Pick<CareV2Copy, "roadmap" | "trackerKicker" | "savedLabel">;
  /** The roadmap's stages, in order: five for pregnancy, seven for a child. */
  legend: CareStageTile[];
  clubHref?: string;
  clubLabel?: string;
}) {
  const [store, setStore] = useState<CareStore>({});
  const [view, setView] = useState(mode === "pregnancy" ? DEMO_WEEK : DEMO_MONTHS);
  const [selected, setSelected] = useState<string | null>(null);
  /* The visitor's own week or age, once a date is known; and whether they have moved the marker themselves. */
  const [mine, setMine] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ids = { date: useId(), name: useId(), range: useId(), map: useId(), title: useId() };
  const nameRef = useRef<HTMLInputElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const pregnancy = mode === "pregnancy";

  useEffect(() => {
    const s = readCare();
    setStore(s);
    const now = new Date();
    if (mode === "pregnancy" && s.due) {
      const w = weekFromDueDate(parseIsoDate(s.due)!, now);
      if (w) {
        setMine(Math.min(w, PREGNANCY_WEEKS));
        setView(Math.min(w, PREGNANCY_WEEKS));
      }
    }
    if (mode === "child" && s.children?.length) {
      const first = s.children[0];
      setSelected(first.id);
      const m = ageInMonths(parseIsoDate(first.birth)!, now);
      if (m !== null && m < CHILD_MAX_MONTHS) {
        setMine(m);
        setView(m);
      }
    }
  }, [mode]);

  const save = (next: CareStore) => {
    setStore(next);
    writeCare(next);
  };

  const max = pregnancy ? PREGNANCY_WEEKS : CHILD_MAX_MONTHS - 1;
  const min = pregnancy ? 1 : 0;
  const clamp = (n: number) => Math.max(min, Math.min(max, n));

  const children = store.children ?? [];
  const child = children.find((c) => c.id === selected);
  const known = pregnancy ? Boolean(store.due) : Boolean(child);
  /* `showOwn` puts the marker on the visitor's own place; `move` is them exploring away from it. */
  const showOwn = (n: number) => {
    setMine(n);
    setView(n);
  };
  const move = (n: number) => {
    setTouched(true);
    setView(clamp(n));
  };

  const stageIdx = pregnancy ? trimesterOf(view) - 1 : (childStageIndex(view) ?? CHILD_STAGES.length - 1);
  const checklist = copy.checklist[stageIdx] ?? [];

  const bigNumber = pregnancy ? String(view) : view < 12 ? String(view) : String(Math.floor(view / 12));
  const unitLabel = pregnancy
    ? copy.unit
    : view < 12
      ? copy.unit
      : `${copy.unitYears ?? ""}${view % 12 ? ` ${view % 12} ${copy.unitMonths ?? ""}` : ""}`;
  const stepLabel = (n: number) => (pregnancy ? String(n) : shortAge(n, copy));

  /* Where the marker sits on the roadmap, 0..1. */
  const pos = pregnancy
    ? (view - 0.5) / MOM_SCALE
    : (() => {
        const s = CHILD_STAGES[stageIdx];
        return (stageIdx + Math.min(1, (view + 0.5 - s.from) / (s.to - s.from))) / CHILD_STAGES.length;
      })();
  const viewLabel = pregnancy ? v2.roadmap.at.replace("{n}", String(view)) : shortAge(view, copy);
  const markerPrefix =
    known && view === mine ? (pregnancy ? v2.roadmap.here : child?.name || v2.roadmap.here) : !known && !touched ? v2.roadmap.sample : null;
  const markerLabel = markerPrefix ? `${markerPrefix} · ${viewLabel}` : viewLabel;
  const weights = pregnancy ? MOM_WEIGHTS : legend.map(() => 1);
  const total = weights.reduce((a, b) => a + b, 0);
  const ticks = pregnancy ? MOM_TICKS.map((t) => t / MOM_SCALE) : v2.roadmap.ticks.map((_, i) => i / CHILD_STAGES.length);
  const tone = pregnancy ? MOM_TONE : BABY_TONE;
  const edge = pregnancy ? MOM_EDGE : BABY_EDGE;
  const panelTint = pregnancy ? "bg-tint-peach" : "bg-tint-peri";
  const onTint = pregnancy ? "text-on-tint-peach" : "text-on-tint-peri";

  function pickStage(i: number) {
    if (pregnancy) {
      if (i < TRIMESTER_START.length) move(TRIMESTER_START[i]);
    } else {
      move(CHILD_STAGES[i].from);
    }
  }

  /* A point on the scale (0..1) back to a week or a month — the inverse of `pos`. */
  function valueAt(fraction: number): number {
    if (pregnancy) return Math.round(fraction * MOM_SCALE + 0.5);
    const scaled = Math.max(0, Math.min(0.9999, fraction)) * CHILD_STAGES.length;
    const i = Math.floor(scaled);
    const stage = CHILD_STAGES[i];
    return Math.max(stage.from, Math.min(stage.to - 1, Math.round(stage.from + (scaled - i) * (stage.to - stage.from) - 0.5)));
  }

  function moveToPointer(e: React.PointerEvent<HTMLDivElement>) {
    const box = scaleRef.current?.getBoundingClientRect();
    if (box && box.width > 0) move(valueAt((e.clientX - box.left) / box.width));
  }

  function onMarkerKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const big = pregnancy ? 4 : 3;
    const to: Record<string, number> = {
      ArrowRight: view + 1,
      ArrowUp: view + 1,
      ArrowLeft: view - 1,
      ArrowDown: view - 1,
      PageUp: view + big,
      PageDown: view - big,
      Home: min,
      End: max,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    move(to[e.key]);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const date = String(form.get("date") ?? "");
    const parsed = parseIsoDate(date);
    const now = new Date();
    if (!parsed) return setError(copy.outOfRange);

    if (pregnancy) {
      const w = weekFromDueDate(parsed, now);
      if (!w) return setError(copy.outOfRange);
      setError(null);
      save({ ...store, due: date });
      showOwn(Math.min(w, PREGNANCY_WEEKS));
      return;
    }

    const m = ageInMonths(parsed, now);
    if (m === null || m >= CHILD_MAX_MONTHS) return setError(copy.outOfRange);
    if (children.length >= MAX_CHILDREN) return;
    const name = String(form.get("name") ?? "").trim().slice(0, 40);
    const next: CareChild = { id: `c${Date.now().toString(36)}`, name, birth: date };
    setError(null);
    save({ ...store, children: [...children, next] });
    setSelected(next.id);
    showOwn(m);
    e.currentTarget.reset();
  }

  function pickChild(c: CareChild) {
    setSelected(c.id);
    const m = ageInMonths(parseIsoDate(c.birth)!, new Date());
    if (m !== null) showOwn(clamp(m));
  }

  function clearAll() {
    setError(null);
    setMine(null);
    setTouched(false);
    if (pregnancy) {
      const { due: _due, ...rest } = store;
      void _due;
      save(rest);
      setView(DEMO_WEEK);
    } else {
      const { children: _c, ...rest } = store;
      void _c;
      save(rest);
      setSelected(null);
      setView(DEMO_MONTHS);
    }
  }

  const showForm = pregnancy ? !store.due : children.length < MAX_CHILDREN;

  return (
    <>
      <section aria-labelledby={ids.map} className="flex flex-col gap-4 lg:gap-7">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="flex flex-col gap-1.5 lg:gap-2">
            <span className={cn(KICKER, "text-muted")}>{v2.roadmap.kicker}</span>
            <h2 id={ids.map} className={H2}>{v2.roadmap.title}</h2>
          </div>
          <p className="max-w-[420px] text-[15px] leading-[22px] text-ink-2 lg:text-base lg:leading-6">{v2.roadmap.lead}</p>
        </div>

        <div className="rounded-[24px] border border-line px-4 pb-5 pt-4 lg:rounded-[32px] lg:px-10 lg:pb-8 lg:pt-10">
          <div
            ref={scaleRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
              moveToPointer(e);
            }}
            onPointerMove={(e) => dragging && moveToPointer(e)}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            className={cn("relative h-[84px] touch-pan-y select-none lg:h-[104px]", dragging ? "cursor-grabbing" : "cursor-pointer")}
          >
            {weights.map((w, i) => {
              const left = weights.slice(0, i).reduce((a, b) => a + b, 0) / total;
              return (
                <span
                  key={i}
                  aria-hidden
                  className={cn(
                    "absolute top-[44px] h-4 lg:h-5",
                    tone[i],
                    i === 0 && "rounded-l-full",
                    i === weights.length - 1 && "rounded-r-full",
                  )}
                  style={{ left: `${left * 100}%`, width: `calc(${(w / total) * 100}% - 3px)` }}
                />
              );
            })}
            {v2.roadmap.ticks.map((label, i) => (
              <span
                key={label}
                aria-hidden
                className="absolute top-[72px] hidden whitespace-nowrap text-xs text-muted lg:block"
                style={{ left: `${ticks[i] * 100}%`, transform: `translateX(${i === 0 ? "0" : i === ticks.length - 1 ? "-100%" : "-50%"})` }}
              >
                {label}
              </span>
            ))}
            <span aria-hidden className="absolute top-[30px] h-2.5 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${pos * 100}%` }} />
            {/* The handle: 44px to land a thumb on, a 32px knob with a grip drawn inside. */}
            <div
              role="slider"
              tabIndex={0}
              aria-labelledby={ids.map}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={view}
              aria-valuetext={markerLabel}
              onKeyDown={onMarkerKey}
              className={cn(
                "group absolute top-[30px] flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink lg:top-[32px]",
                dragging ? "cursor-grabbing" : "cursor-grab",
              )}
              style={{ left: `${pos * 100}%` }}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-ink bg-bg text-ink shadow-arrow transition-transform group-hover:scale-110",
                  dragging && "scale-110",
                )}
              >
                <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 7l-4 5 4 5M15 7l4 5-4 5" />
                </svg>
              </span>
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute top-0 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[13px] font-bold leading-[18px] text-white"
              style={{ left: `${pos * 100}%`, transform: `translateX(-${pos * 100}%)` }}
            >
              {markerLabel}
            </span>
          </div>

          <ol
            className="mt-1 grid grid-cols-2 gap-x-3 gap-y-4 lg:mt-0 lg:gap-x-0 lg:[grid-template-columns:var(--cols)]"
            style={{ "--cols": weights.map((w) => `${w}fr`).join(" ") } as CSSProperties}
          >
            {legend.map((s, i) => {
              const pickable = !pregnancy || i < TRIMESTER_START.length;
              const active = pickable && i === stageIdx;
              const body = (
                <>
                  <span className="text-[13px] font-bold">{`${s.big} ${s.small}`}</span>
                  <span className="text-[15px] font-bold leading-5 lg:text-[17px] lg:leading-[22px]">{s.title}</span>
                  <span className="text-[13px] leading-[18px] text-ink-2 lg:text-sm lg:leading-5">{s.sub}</span>
                </>
              );
              return (
                <li key={s.title} className={cn("border-t-2 pt-3 lg:pr-4 lg:pt-4", edge[i])}>
                  {pickable ? (
                    <button
                      type="button"
                      onClick={() => pickStage(i)}
                      aria-pressed={active}
                      className={cn(
                        "-mx-2 flex min-h-11 w-[calc(100%+16px)] flex-col items-start gap-1 rounded-sm px-2 py-1 text-left transition-colors hover:bg-tile",
                        active && "bg-tile",
                      )}
                    >
                      {body}
                    </button>
                  ) : (
                    <span className="flex flex-col gap-1 py-1">{body}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section id="kuzatuv" aria-labelledby={ids.title} className="flex scroll-mt-[calc(var(--header-sticky)+16px)] flex-col gap-4 lg:gap-7">
        <div className="flex flex-col gap-1.5 lg:gap-2">
          <span className={cn(KICKER, "text-muted")}>{v2.trackerKicker}</span>
          <h2 id={ids.title} className={H2}>{copy.title}</h2>
          <p className="text-[15px] leading-[22px] text-ink-2">{copy.lead}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-5">
          <div className="flex flex-col gap-4 rounded-[24px] border border-line p-4 lg:rounded-[28px] lg:p-7">
            {!pregnancy && children.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <span className="text-sm font-bold">{copy.childrenTitle}</span>
                <div className="flex flex-wrap gap-2">
                  {children.map((c) => {
                    const m = ageInMonths(parseIsoDate(c.birth)!, new Date());
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => pickChild(c)}
                        aria-pressed={c.id === selected}
                        className={cn(
                          "flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold transition-colors",
                          c.id === selected ? "bg-ink text-white" : "bg-tile hover:bg-tile-hover",
                        )}
                      >
                        {c.name || copy.childDefault}
                        {m !== null && ` · ${shortAge(m, copy)}`}
                      </button>
                    );
                  })}
                  {showForm && (
                    <button
                      type="button"
                      onClick={() => nameRef.current?.focus()}
                      className="flex min-h-11 items-center rounded-full border border-line-strong px-4 text-[15px] font-semibold transition-colors hover:bg-tile"
                    >
                      + {copy.addChild}
                    </button>
                  )}
                </div>
              </div>
            )}

            {pregnancy && store.due && (
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-bold">{v2.savedLabel}</span>
                <span className="flex h-12 items-center rounded-sm bg-tile px-4 text-base font-semibold">{dotted(store.due)}</span>
              </div>
            )}

            {showForm && (
              <form onSubmit={onSubmit} className="flex flex-col gap-3">
                {!pregnancy && (
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={ids.name} className="text-sm font-bold">
                      {copy.nameLabel}
                    </label>
                    <input
                      ref={nameRef}
                      id={ids.name}
                      name="name"
                      type="text"
                      maxLength={40}
                      autoComplete="off"
                      className="h-12 rounded-sm border border-line-strong bg-bg px-4 text-base outline-none focus-visible:border-ink"
                    />
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={ids.date} className="text-sm font-bold">
                    {copy.dateLabel}
                  </label>
                  <input
                    id={ids.date}
                    name="date"
                    type="date"
                    required
                    aria-describedby={`${ids.date}-hint`}
                    className="h-12 rounded-sm border border-line-strong bg-bg px-4 text-base outline-none focus-visible:border-ink"
                  />
                  <span id={`${ids.date}-hint`} className="text-[13px] text-muted">
                    {copy.dateHint}
                  </span>
                </div>
                {error && (
                  <p role="alert" className="text-sm font-medium text-ink">
                    {error}
                  </p>
                )}
                <button type="submit" className="h-12 rounded-sm bg-ink px-5 text-base font-semibold text-white transition-opacity hover:opacity-90">
                  {pregnancy ? copy.save : copy.addChild}
                </button>
              </form>
            )}

            {known && (
              <button
                type="button"
                onClick={clearAll}
                className="min-h-11 self-start text-[15px] font-semibold underline underline-offset-2 hover:no-underline"
              >
                {copy.clear}
              </button>
            )}

            <p className="flex gap-3 rounded-2xl bg-tile p-4 text-[13px] leading-[18px] text-ink-2">
              <LockIcon className="mt-px h-[18px] w-[18px] shrink-0" />
              {copy.stored}
            </p>

            {clubHref && clubLabel && (
              <a
                href={clubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-semibold hover:underline"
              >
                {clubLabel}
                <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            )}
          </div>

          <div className={cn("grid gap-6 rounded-[24px] p-5 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-10 lg:rounded-[32px] lg:p-10", panelTint)}>
            <div className="flex flex-col gap-3">
              <span className={cn(KICKER, onTint)}>{copy.stageNames[stageIdx]}</span>
              <p className="flex flex-col">
                <span className="text-[96px] font-extrabold leading-[88px] tracking-[-0.05em] lg:text-[150px] lg:leading-[132px]">{bigNumber}</span>
                <span className="text-lg font-bold lg:text-xl">{unitLabel}</span>
              </p>
              {!known && <span className="self-start rounded-full bg-bg px-3 py-1.5 text-xs font-semibold">{copy.demo}</span>}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => move(view - 1)}
                  disabled={view <= min}
                  className="flex h-11 min-w-11 items-center justify-center gap-1 rounded-sm bg-bg px-3.5 text-[15px] font-bold transition-colors hover:bg-tile disabled:opacity-40"
                >
                  <span className="sr-only">{copy.prev}: </span>
                  <span aria-hidden>‹</span>
                  {view > min ? stepLabel(view - 1) : ""}
                </button>
                <button
                  type="button"
                  onClick={() => move(view + 1)}
                  disabled={view >= max}
                  className="flex h-11 min-w-11 items-center justify-center gap-1 rounded-sm bg-bg px-3.5 text-[15px] font-bold transition-colors hover:bg-tile disabled:opacity-40"
                >
                  <span className="sr-only">{copy.next}: </span>
                  {view < max ? stepLabel(view + 1) : ""}
                  <span aria-hidden>›</span>
                </button>
              </div>
              <label htmlFor={ids.range} className="sr-only">
                {copy.title}
              </label>
              <input
                id={ids.range}
                type="range"
                min={min}
                max={max}
                step={1}
                value={view}
                onChange={(e) => move(Number(e.target.value))}
                className="h-7 w-full accent-ink"
              />
            </div>

            <div className="flex flex-col">
              <ol className="flex flex-col">
                {checklist.map(([tag, text]) => (
                  <li key={text} className="grid grid-cols-1 gap-1 border-t border-ink/10 py-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4 lg:py-5">
                    <span className="pt-0.5 text-xs font-bold uppercase tracking-[0.06em]">{tag}</span>
                    <span className="text-base font-semibold leading-6 lg:text-[17px]">{text}</span>
                  </li>
                ))}
              </ol>
              <p className="border-t border-ink/10 pt-4 text-[13px] leading-[18px] text-ink-2">{copy.note}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function shortAge(m: number, copy: CareTrackerCopy): string {
  if (m < 12) return `${m} ${copy.unitMonths ?? copy.unit}`;
  const y = Math.floor(m / 12);
  const rest = m % 12;
  return `${y} ${copy.unitYears ?? ""}${rest ? ` ${rest} ${copy.unitMonths ?? ""}` : ""}`;
}

function dotted(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}.${m}.${y}` : iso;
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
