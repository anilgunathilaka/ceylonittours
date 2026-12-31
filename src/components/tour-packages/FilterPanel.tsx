"use client";

import { useRef, useState } from "react";
import { SlidersHorizontal, Star, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { countFilters, FILTER_GROUPS, NO_FILTERS, RATINGS, type FilterGroup, type FilterOption, type TourFilters } from "@/lib/tour-filters";
import { cn } from "@/lib/utils";

/** Choices shown before "Show more" */
const VISIBLE_OPTIONS = 10;

/**
 * "Filters" button and the panel it slides in from the right. Changes are a draft until the
 * visitor presses "Show tours"; closing the panel any other way discards them.
 */
export function FilterPanel({
  applied,
  options,
  priceRange,
  hasRatings,
  count,
  onApply,
}: {
  applied: TourFilters;
  options: Record<FilterGroup, FilterOption[]>;
  priceRange: { min: number; max: number };
  hasRatings: boolean;
  /** Number of tours a set of filters would show */
  count: (filters: TourFilters) => number;
  /** Missing in the static HTML, before the page is interactive */
  onApply?: (filters: TourFilters) => void;
}) {
  // A native modal dialog: focus stays inside, Esc closes it and the page behind is inert
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(applied);
  const appliedCount = countFilters(applied);
  const results = count(draft);

  const close = () => dialog.current?.close();

  function toggle(group: FilterGroup, value: string) {
    setDraft((current) => ({
      ...current,
      [group]: current[group].includes(value) ? current[group].filter((v) => v !== value) : [...current[group], value],
    }));
  }

  return (
    <>
      <button
        type="button"
        disabled={!onApply}
        aria-haspopup="dialog"
        onClick={() => {
          setDraft(applied);
          dialog.current?.showModal();
        }}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold text-midnight ring-1 ring-midnight/30 transition-colors hover:bg-midnight/5"
      >
        <SlidersHorizontal size={16} aria-hidden />
        Filters
        {appliedCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs text-white">
            {appliedCount}
            <span className="sr-only"> applied</span>
          </span>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="filter-panel-title"
        // A click on the dialog element itself is a click on the backdrop
        onClick={(event) => event.target === event.currentTarget && close()}
        className={cn(
          "fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-lg translate-x-full overflow-hidden bg-surface p-0 text-left text-midnight shadow-elevated",
          "transition-[translate,display,overlay] transition-discrete duration-300 ease-out-luxury motion-reduce:transition-none",
          "open:translate-x-0 starting:open:translate-x-full",
          "backdrop:bg-midnight/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-300",
          "open:backdrop:bg-midnight/50 starting:open:backdrop:bg-midnight/0",
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 id="filter-panel-title" className="text-lg font-semibold">
              Filters
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close filters"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-midnight/5"
            >
              <X size={20} aria-hidden />
            </button>
          </div>

          <div className="relative flex-1 space-y-8 overflow-y-auto overscroll-contain px-6 py-6">
            {FILTER_GROUPS.slice(0, 3).map(({ key, label }) => (
              <OptionGroup key={key} label={label} options={options[key]} selected={draft[key]} onToggle={(value) => toggle(key, value)} />
            ))}

            {priceRange.max > priceRange.min && (
              <PriceFilter
                range={priceRange}
                min={draft.min}
                max={draft.max}
                onChange={(price) => setDraft((current) => ({ ...current, ...price }))}
              />
            )}

            {FILTER_GROUPS.slice(3).map(({ key, label }) => (
              <OptionGroup key={key} label={label} options={options[key]} selected={draft[key]} onToggle={(value) => toggle(key, value)} />
            ))}

            {hasRatings && (
              <Group label="Star rating">
                {RATINGS.map((rating) => (
                  <Chip
                    key={rating}
                    pressed={draft.rating === rating}
                    onClick={() => setDraft((current) => ({ ...current, rating: current.rating === rating ? null : rating }))}
                  >
                    <Star size={14} className="fill-current" aria-hidden />
                    {rating.toFixed(1)}+<span className="sr-only"> stars</span>
                  </Chip>
                ))}
              </Group>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border px-6 py-4">
            <button
              type="button"
              onClick={() => setDraft(NO_FILTERS)}
              disabled={countFilters(draft) === 0}
              className="cursor-pointer text-sm font-semibold underline underline-offset-4 hover:text-primary disabled:cursor-default disabled:text-slate/60 disabled:no-underline"
            >
              Reset all
            </button>
            <Button
              onClick={() => {
                onApply?.(draft);
                close();
              }}
            >
              <span aria-live="polite">{`Show ${results} ${results === 1 ? "tour" : "tours"}`}</span>
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors",
        pressed ? "bg-primary text-white hover:bg-primary-dark" : "bg-midnight/[0.06] hover:bg-midnight/10",
      )}
    >
      {children}
    </button>
  );
}

function OptionGroup({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  if (options.length === 0) return null;
  // A picked choice stays visible even when it is past the cut
  const visible = showAll ? options : options.filter((option, i) => i < VISIBLE_OPTIONS || selected.includes(option.value));

  return (
    <div>
      <Group label={label}>
        {visible.map((option) => (
          <Chip key={option.value} pressed={selected.includes(option.value)} onClick={() => onToggle(option.value)}>
            {option.label}
          </Chip>
        ))}
      </Group>
      {options.length > VISIBLE_OPTIONS && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="mt-3 cursor-pointer text-sm font-semibold underline underline-offset-4 hover:text-primary"
        >
          {showAll ? "Show less" : `Show more ${label.toLowerCase()}`}
        </button>
      )}
    </div>
  );
}

const thumb = cn(
  "pointer-events-none absolute inset-x-0 top-0 h-6 w-full appearance-none bg-transparent",
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white",
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white",
);

/** Two-handled slider plus number boxes. A handle at its end of the scale means "no limit" (null). */
function PriceFilter({
  range,
  min,
  max,
  onChange,
}: {
  range: { min: number; max: number };
  min: number | null;
  max: number | null;
  onChange: (price: { min: number | null; max: number | null }) => void;
}) {
  const clamp = (value: number) => Math.min(range.max, Math.max(range.min, value));
  const low = clamp(min ?? range.min);
  const high = clamp(max ?? range.max);
  const percent = (value: number) => ((value - range.min) / (range.max - range.min)) * 100;

  const setLow = (value: number) => {
    const next = Math.min(clamp(value), high);
    onChange({ min: next <= range.min ? null : next, max });
  };
  const setHigh = (value: number) => {
    const next = Math.max(clamp(value), low);
    onChange({ min, max: next >= range.max ? null : next });
  };

  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">Price (USD)</legend>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-border" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
        />
        <input
          type="range"
          aria-label="Minimum price"
          min={range.min}
          max={range.max}
          value={low}
          onChange={(event) => setLow(Number(event.target.value))}
          // When both handles meet at the top, the lower one must stay reachable
          className={cn(thumb, percent(low) > 50 && "z-10")}
        />
        <input
          type="range"
          aria-label="Maximum price"
          min={range.min}
          max={range.max}
          value={high}
          onChange={(event) => setHigh(Number(event.target.value))}
          className={thumb}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <PriceBox label="Min. price" value={low} onCommit={setLow} />
        <PriceBox label="Max. price" value={high} onCommit={setHigh} />
      </div>
    </fieldset>
  );
}

/** Applies the typed price on blur or Enter, so half-typed numbers don't move the slider */
function PriceBox({ label, value, onCommit }: { label: string; value: number; onCommit: (value: number) => void }) {
  const [typed, setTyped] = useState<string | null>(null);

  function commit() {
    if (typed !== null && typed.trim() !== "" && Number.isFinite(Number(typed))) onCommit(Math.round(Number(typed)));
    setTyped(null);
  }

  return (
    <label className="block rounded-xl border border-border px-3.5 py-2 focus-within:border-secondary">
      <span className="block text-xs font-medium text-slate">{label}</span>
      <span className="flex items-center gap-1 text-sm">
        <span className="text-slate" aria-hidden>
          $
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={typed ?? String(value)}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => event.key === "Enter" && commit()}
          className="w-full bg-transparent outline-none"
        />
      </span>
    </label>
  );
}
