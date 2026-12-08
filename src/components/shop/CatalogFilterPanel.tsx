"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/lib/i18n/navigation";
import { cn, formatNumber } from "@/lib/utils";
import { useDialog } from "@/lib/ui/useDialog";
import { chipClass } from "@/components/ui/Chip";
import {
  applyFilters,
  facetCounts,
  filtersToQuery,
  toggle,
  EMPTY_FILTERS,
  type CatalogFilters,
  type FacetOption,
  type ProductFacts,
} from "@/lib/shop/catalog-filters";
import { SORT_ORDER, sortKey, type CatalogSort } from "@/lib/shop/catalog-sort";

export interface PanelContext {
  facts: ProductFacts[];
  filters: CatalogFilters;
  sort: CatalogSort;
  basePath: string;
  /** Query that rides along unchanged (the search term). */
  keep: Record<string, string>;
  brandNames: Record<string, string>;
  goalNames: Record<string, string>;
}

function useCatalogNav({ basePath, keep }: Pick<PanelContext, "basePath" | "keep">) {
  const router = useRouter();
  return useCallback(
    (filters: CatalogFilters, sort: CatalogSort) => {
      const query: Record<string, string> = { ...keep, ...filtersToQuery(filters) };
      if (sort !== "popular") query.sort = sort;
      router.push({ pathname: basePath, query }, { scroll: false });
    },
    [router, basePath, keep],
  );
}

/*
  Design: CatalogV3 sidebar. Ticking a box navigates at once (filters are
  URLs); the price pair waits for the button, whose count is worked out here
  from the same facts the server filtered with.
*/
export function CatalogSidebar(ctx: PanelContext) {
  const t = useTranslations("shop.v3");
  const shop = useTranslations("shop");
  const go = useCatalogNav(ctx);
  const [draft, setDraft] = useState(ctx.filters);
  const update = (next: CatalogFilters) => {
    setDraft(next);
    go(next, ctx.sort);
  };
  const shown = applyFilters(ctx.facts, draft).length;
  const priceDirty = draft.min !== ctx.filters.min || draft.max !== ctx.filters.max;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b border-line pb-3.5">
        <h2 className="text-xl font-bold">{shop("filters")}</h2>
        <button type="button" onClick={() => update(EMPTY_FILTERS)} className="min-h-11 text-sm text-ink-2 underline underline-offset-2 hover:text-ink">
          {t("clear")}
        </button>
      </div>
      <FilterGroups
        ctx={ctx}
        draft={draft}
        onChange={update}
        onPrice={setDraft}
        priceAction={
          priceDirty && (
            <button
              type="button"
              onClick={() => go(draft, ctx.sort)}
              className="flex h-11 items-center justify-center rounded-sm bg-ink px-4 text-[15px] font-semibold text-white transition-colors hover:bg-black"
            >
              {t("show", { count: shown })}
            </button>
          )
        }
      />
    </div>
  );
}

/*
  Design: the sticky "Filtrlar / Ommabop" pair and FiltersMobileV3, the sheet
  they open. Nothing navigates until "N ta mahsulotni koʻrsatish".
*/
export function MobileFilterBar({ ctx, activeCount }: { ctx: PanelContext; activeCount: number }) {
  const t = useTranslations("shop");
  const v3 = useTranslations("shop.v3");
  const go = useCatalogNav(ctx);
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="no-scrollbar sticky top-0 z-20 -mx-4 flex gap-2 overflow-x-auto bg-bg px-4 py-1 lg:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className={cn(BAR_BUTTON, "bg-ink text-white hover:bg-black")}>
          <Icon d="M4 6h16M7 12h10M10 18h4" />
          {t("filters")}
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-yellow px-1.5 text-xs font-bold text-ink">{activeCount}</span>
          )}
        </button>
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className={cn(BAR_BUTTON, "border-[1.5px] border-line-strong bg-bg hover:bg-tile")}>
          <span className="font-normal text-muted">{v3("sortMenu")}:</span>
          {t(sortKey(ctx.sort))}
        </button>
        <button
          type="button"
          aria-pressed={ctx.filters.sale}
          onClick={() => go({ ...ctx.filters, sale: !ctx.filters.sale }, ctx.sort)}
          className={cn(BAR_BUTTON, ctx.filters.sale ? "bg-ink text-white" : "bg-tile")}
        >
          {v3("onSale")}
        </button>
      </div>
      {open && <FilterSheet ctx={ctx} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Design: the "Saralash: Ommabop ⌄" menu at the top right of the listing. */
export function SortMenu({ ctx }: { ctx: PanelContext }) {
  const t = useTranslations("shop");
  const v3 = useTranslations("shop.v3");
  const go = useCatalogNav(ctx);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 items-center gap-1.5 rounded-sm border-[1.5px] border-line-strong px-4 text-[15px] hover:border-ink"
      >
        <span className="text-muted">{v3("sortMenu")}:</span>
        <b className="font-bold">{t(sortKey(ctx.sort))}</b>
        <Icon d="M6 9l6 6 6-6" className="h-4 w-4" />
      </button>
      {open && <SortList ctx={ctx} onPick={(s) => { close(); go(ctx.filters, s); }} onClose={close} />}
    </div>
  );
}

function SortList({ ctx, onPick, onClose }: { ctx: PanelContext; onPick: (s: CatalogSort) => void; onClose: () => void }) {
  const t = useTranslations("shop");
  const v3 = useTranslations("shop.v3");
  const ref = useDialog<HTMLDivElement>(true, onClose);
  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-label={v3("sortMenu")}
        tabIndex={-1}
        className="absolute right-0 top-[calc(100%+6px)] z-40 flex min-w-[240px] flex-col rounded-[16px] border border-line bg-bg p-1.5 shadow-pop"
      >
        {SORT_ORDER.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === ctx.sort}
            onClick={() => onPick(s)}
            className={cn("flex min-h-11 items-center justify-between rounded-[10px] px-3 text-left text-[15px] hover:bg-tile", s === ctx.sort && "font-bold")}
          >
            {t(sortKey(s))}
            {s === ctx.sort && <Icon d="M5 12l5 5 9-10" className="h-4 w-4" />}
          </button>
        ))}
      </div>
    </>
  );
}

function FilterSheet({ ctx, onClose }: { ctx: PanelContext; onClose: () => void }) {
  const t = useTranslations("shop");
  const v3 = useTranslations("shop.v3");
  const go = useCatalogNav(ctx);
  const [draft, setDraft] = useState(ctx.filters);
  const [sort, setSort] = useState(ctx.sort);
  const close = useCallback(() => onClose(), [onClose]);
  const ref = useDialog<HTMLDivElement>(true, close);
  const shown = applyFilters(ctx.facts, draft).length;

  return (
    <div className="fixed inset-0 z-[60] bg-ink/45 lg:hidden" onClick={close}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-sheet-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 top-14 flex flex-col rounded-t-3xl bg-bg"
      >
        <div className="flex justify-center pt-2" aria-hidden>
          <span className="h-[5px] w-10 rounded-full bg-line-strong" />
        </div>
        <div className="flex items-center justify-between border-b border-line py-2 pl-4 pr-2">
          <h2 id="filter-sheet-title" className="text-[22px] font-bold">
            {t("filters")}
          </h2>
          <div className="flex items-center">
            <button type="button" onClick={() => setDraft(EMPTY_FILTERS)} className="h-11 px-3 text-[15px] font-medium text-ink-2">
              {v3("clear")}
            </button>
            <button type="button" onClick={close} aria-label={v3("close")} className="flex h-11 w-11 items-center justify-center">
              <Icon d="M6 6l12 12M18 6L6 18" className="h-6 w-6" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <Group title={t("sort")} sheet>
            <div className="flex flex-wrap gap-1.5">
              {SORT_ORDER.map((s) => (
                <button key={s} type="button" aria-pressed={s === sort} onClick={() => setSort(s)} className={chipClass(s === sort)}>
                  {t(sortKey(s))}
                </button>
              ))}
            </div>
          </Group>
          <FilterGroups ctx={ctx} draft={draft} onChange={setDraft} onPrice={setDraft} sheet />
        </div>
        <div className="border-t border-line px-4 pb-5 pt-3">
          <button
            type="button"
            onClick={() => {
              go(draft, sort);
              close();
            }}
            className="flex h-[52px] w-full items-center justify-center rounded-input bg-ink text-button font-semibold text-white"
          >
            {v3("show", { count: shown })}
          </button>
        </div>
      </div>
    </div>
  );
}

const GOALS_SHOWN = 6;

/** Goal dot colours — the same Pantone hues the goal pages use. */
const GOAL_DOT: Record<string, string> = {
  immunity: "bg-pantone-blue",
  sleep: "bg-pantone-peri",
  energy: "bg-pantone-flame",
  beauty: "bg-pantone-magenta",
  stress: "bg-pantone-peri",
  joints: "bg-pantone-mocha",
};

function FilterGroups({
  ctx,
  draft,
  onChange,
  onPrice,
  priceAction,
  sheet = false,
}: {
  ctx: PanelContext;
  draft: CatalogFilters;
  onChange: (f: CatalogFilters) => void;
  onPrice: (f: CatalogFilters) => void;
  priceAction?: ReactNode;
  sheet?: boolean;
}) {
  const t = useTranslations("shop.v3");
  const health = useTranslations("health");
  const counts = useMemo(() => facetCounts(ctx.facts, draft), [ctx.facts, draft]);
  const [allGoals, setAllGoals] = useState(false);
  const goals = allGoals ? counts.goals : counts.goals.filter((o, i) => i < GOALS_SHOWN || o.value === draft.goal);
  const prices = ctx.facts.map((f) => f.price);
  const low = prices.length ? Math.min(...prices) : 0;
  const high = prices.length ? Math.max(...prices) : 0;
  const formLabel: Record<string, string> = { capsule: t("formCapsule"), tablet: t("formTablet") };

  const facet = (key: "brands" | "forms" | "origins", title: string, options: FacetOption[], label: (v: string) => string) =>
    options.length > 1 && (
      <Group key={key} title={title} sheet={sheet}>
        {options.map((o) => (
          <Check
            key={o.value}
            checked={(draft[key] as string[]).includes(o.value)}
            count={o.count}
            onChange={() => onChange({ ...draft, [key]: toggle(draft[key] as string[], o.value) })}
          >
            {label(o.value)}
          </Check>
        ))}
      </Group>
    );

  return (
    <>
      <Group sheet={sheet}>
        <Switch checked={draft.sale} onChange={() => onChange({ ...draft, sale: !draft.sale })}>
          {t("onSale")}
        </Switch>
        <Switch checked={draft.stock} onChange={() => onChange({ ...draft, stock: !draft.stock })}>
          {t("inStock")}
        </Switch>
        {(counts.ending > 0 || draft.ending) && (
          <Switch checked={draft.ending} onChange={() => onChange({ ...draft, ending: !draft.ending })}>
            {t("endingSoon")}
          </Switch>
        )}
      </Group>
      {counts.goals.length > 0 && (
        <Group title={health("goal.plural")} sheet={sheet}>
          {goals.map((o) => (
            <Check
              key={o.value}
              checked={draft.goal === o.value}
              count={o.count}
              dot={GOAL_DOT[o.value] ?? "bg-muted"}
              onChange={() => onChange({ ...draft, goal: draft.goal === o.value ? null : o.value })}
            >
              {ctx.goalNames[o.value] ?? o.value}
            </Check>
          ))}
          {counts.goals.length > GOALS_SHOWN && (
            <button type="button" aria-expanded={allGoals} onClick={() => setAllGoals((v) => !v)} className="min-h-10 self-start text-sm font-semibold underline underline-offset-2">
              {allGoals ? t("less") : t("more", { count: counts.goals.length - goals.length })}
            </button>
          )}
        </Group>
      )}
      {facet("brands", t("brand"), counts.brands, (v) => ctx.brandNames[v] ?? v)}
      <Group title={t("price")} sheet={sheet}>
        <div className="grid grid-cols-2 gap-2">
          <PriceInput label={t("priceMin")} prefix={t("priceFrom")} placeholder={low} value={draft.min} onChange={(min) => onPrice({ ...draft, min })} />
          <PriceInput label={t("priceMax")} prefix={t("priceTo")} placeholder={high} value={draft.max} onChange={(max) => onPrice({ ...draft, max })} />
        </div>
        {priceAction}
      </Group>
      {facet("forms", t("form"), counts.forms, (v) => formLabel[v] ?? v)}
      {facet("origins", t("origin"), counts.origins, (v) => v)}
    </>
  );
}

function Group({ title, children, sheet = false }: { title?: string; children: ReactNode; sheet?: boolean }) {
  return (
    <fieldset className={cn("flex flex-col gap-2 border-b border-line", sheet ? "px-4 py-[18px]" : "py-5")}>
      {title && <legend className={cn("float-left mb-1.5 w-full font-bold", sheet ? "text-[17px]" : "text-base")}>{title}</legend>}
      {children}
    </fieldset>
  );
}

function Check({
  checked,
  count,
  onChange,
  dot,
  children,
}: {
  checked: boolean;
  count: number;
  onChange: () => void;
  dot?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("flex min-h-8 cursor-pointer items-center gap-2.5 text-[15px]", count === 0 && !checked && "text-muted")}>
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
          checked ? "border-ink bg-ink" : "border-control",
        )}
      >
        {checked && <Icon d="M5 12l5 5 9-10" className="h-3.5 w-3.5 text-white" strokeWidth={3} />}
      </span>
      {dot && <span aria-hidden className={cn("h-2.5 w-2.5 shrink-0 rounded-full", dot)} />}
      <span className="min-w-0 flex-1">{children}</span>
      <span className="text-sm font-normal text-muted">{count}</span>
    </label>
  );
}

function Switch({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 text-[15px]">
      <span>{children}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          "relative h-7 w-[46px] shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
          checked ? "bg-ink" : "bg-chip-strong",
        )}
      >
        <span className={cn("absolute top-[3px] h-[22px] w-[22px] rounded-full bg-bg shadow-sm transition-[left]", checked ? "left-[21px]" : "left-[3px]")} />
      </span>
    </label>
  );
}

function PriceInput({
  label,
  prefix,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  prefix: string;
  placeholder: number;
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <label className="flex h-11 min-w-0 items-center gap-1.5 rounded-sm border-[1.5px] border-line-strong bg-bg px-3 focus-within:border-ink">
      <span className="text-[13px] text-muted">{prefix}</span>
      <input
      type="text"
      inputMode="numeric"
      aria-label={label}
      placeholder={formatNumber(placeholder)}
      value={value == null ? "" : formatNumber(value)}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "");
        onChange(digits ? Number(digits) : null);
      }}
      className="h-full w-full min-w-0 bg-transparent text-[15px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted"
      />
    </label>
  );
}

const BAR_BUTTON =
  "flex h-11 shrink-0 items-center justify-center gap-2 rounded-sm px-4 text-[15px] font-semibold transition-colors";

function Icon({ d, className = "h-[18px] w-[18px]", strokeWidth = 1.75 }: { d: string; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
