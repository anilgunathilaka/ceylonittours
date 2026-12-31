"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, X } from "lucide-react";
import { FilterPanel } from "@/components/tour-packages/FilterPanel";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Rating } from "@/components/ui/Rating";
import { Button } from "@/components/ui/Button";
import {
  countFilters,
  FILTER_GROUPS,
  filterOptions,
  matchesFilters,
  NO_FILTERS,
  readFilters,
  writeFilters,
  type TourFilters,
} from "@/lib/tour-filters";
import { cn, formatCurrency } from "@/lib/utils";
import type { TourCategory, TourPackage } from "@/types";

const badgeTone = {
  "Best Seller": "accent",
  Luxury: "gold",
  New: "nature",
  "Family Friendly": "primary",
  "Top Pick": "accent",
  "Top Rated": "gold",
  "New Activity": "nature",
} as const;

/** Category buttons above the tours, in this order. Tours in other categories are under "All Tours" and the filters. */
const CATEGORY_BUTTONS: TourCategory[] = ["Day Trips", "City Tours", "Multi-Day Tours", "Transfers"];

/** URL-friendly category key, e.g. "Day Trips" -> "day-trips" (used as ?category=) */
export const categorySlug = (category: string) => category.toLowerCase().replace(/\s+/g, "-");

type CatalogProps = {
  packages: TourPackage[];
  /** Destination names by slug, for the "Places" filter */
  places: Record<string, string>;
};

/** Catalog whose category and filters live in the URL (?category=…&place=…), so links can open a filtered view. */
export function PackagesCatalog({ packages, places }: CatalogProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const slug = searchParams.get("category");
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);

  function update(change: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams);
    change(params);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function select(category: TourCategory | "All") {
    update((params) => {
      if (category === "All") params.delete("category");
      else params.set("category", categorySlug(category));
    });
  }

  return (
    <CatalogView
      packages={packages}
      places={places}
      activeSlug={slug}
      filters={filters}
      onSelect={select}
      onFilter={(next) => update((params) => writeFilters(params, next))}
    />
  );
}

/** Server-renderable fallback (all tours) shown in the static HTML before the URL is read. */
export function PackagesCatalogFallback({ packages, places }: CatalogProps) {
  return <CatalogView packages={packages} places={places} activeSlug={null} filters={NO_FILTERS} />;
}

function CatalogView({
  packages,
  places,
  activeSlug,
  filters,
  onSelect,
  onFilter,
}: CatalogProps & {
  activeSlug: string | null;
  filters: TourFilters;
  onSelect?: (category: TourCategory | "All") => void;
  onFilter?: (filters: TourFilters) => void;
}) {
  const categories = useMemo(() => {
    const seen = new Set<TourCategory>();
    for (const pkg of packages) seen.add(pkg.category);
    return Array.from(seen);
  }, [packages]);

  const active: TourCategory | "All" = categories.find((cat) => categorySlug(cat) === activeSlug) ?? "All";
  // A link such as ?category=wildlife still works: its button shows only while it is active
  const buttons = categories.filter((cat) => CATEGORY_BUTTONS.includes(cat) || cat === active);
  buttons.sort((a, b) => (CATEGORY_BUTTONS.indexOf(a) + 1 || Infinity) - (CATEGORY_BUTTONS.indexOf(b) + 1 || Infinity));
  const setActive = (category: TourCategory | "All") => onSelect?.(category);

  const inCategory = useMemo(() => (active === "All" ? packages : packages.filter((p) => p.category === active)), [packages, active]);
  const allOptions = useMemo(() => filterOptions(packages, places), [packages, places]);
  // What the category's tours have, plus anything already picked so it can always be unpicked
  const options = useMemo(() => {
    const available = filterOptions(inCategory, places);
    for (const { key } of FILTER_GROUPS) {
      const values = new Set([...available[key].map((option) => option.value), ...filters[key]]);
      available[key] = allOptions[key].filter((option) => values.has(option.value));
    }
    return available;
  }, [inCategory, places, allOptions, filters]);
  const prices = inCategory.map((p) => p.price);
  const filtered = inCategory.filter((p) => matchesFilters(p, filters, places));

  const chips = [
    ...FILTER_GROUPS.flatMap(({ key }) =>
      filters[key].map((value) => ({
        id: `${key}:${value}`,
        label: allOptions[key].find((option) => option.value === value)?.label ?? value,
        without: { ...filters, [key]: filters[key].filter((v) => v !== value) },
      })),
    ),
    ...(filters.min !== null || filters.max !== null
      ? [
          {
            id: "price",
            label:
              filters.min === null
                ? `Up to ${formatCurrency(filters.max!)}`
                : filters.max === null
                  ? `From ${formatCurrency(filters.min)}`
                  : `${formatCurrency(filters.min)}–${formatCurrency(filters.max)}`,
            without: { ...filters, min: null, max: null },
          },
        ]
      : []),
    ...(filters.rating !== null ? [{ id: "rating", label: `${filters.rating.toFixed(1)}+ stars`, without: { ...filters, rating: null } }] : []),
  ];

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2">
        <FilterPanel
          applied={filters}
          options={options}
          priceRange={{ min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) }}
          hasRatings={inCategory.some((p) => p.rating !== undefined)}
          count={(draft) => inCategory.filter((p) => matchesFilters(p, draft, places)).length}
          onApply={onFilter}
        />
        <button
          type="button"
          onClick={() => setActive("All")}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            active === "All" ? "bg-primary text-white" : "bg-surface text-slate ring-1 ring-border hover:text-midnight",
          )}
        >
          All Tours
        </button>
        {buttons.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActive(cat)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
              active === cat ? "bg-primary text-white" : "bg-surface text-slate ring-1 ring-border hover:text-midnight",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {chips.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 text-sm text-slate" role="status">
            {`${filtered.length} ${filtered.length === 1 ? "tour" : "tours"}`}
          </span>
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => onFilter?.(chip.without)}
              aria-label={`Remove filter: ${chip.label}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/15"
            >
              {chip.label}
              <X size={14} aria-hidden />
            </button>
          ))}
          <button
            type="button"
            onClick={() => onFilter?.(NO_FILTERS)}
            className="cursor-pointer px-2 text-sm font-semibold underline underline-offset-4 hover:text-primary"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((pkg) => (
          <Card key={pkg.slug} className="flex h-full flex-col">
            <Link href={`/tour-packages/${pkg.slug}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-border">
              <Image
                src={pkg.image.url}
                alt={pkg.image.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out-luxury group-hover:scale-105"
              />
              {pkg.badge && (
                <Badge tone={badgeTone[pkg.badge]} className="absolute top-4 left-4">
                  {pkg.badge}
                </Badge>
              )}
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-6">
              {(pkg.tourType || pkg.location) && (
                <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-secondary uppercase">
                  {pkg.location && (
                    <>
                      <MapPin size={13} />
                      {pkg.tourType ? `${pkg.tourType} · ${pkg.location}` : pkg.location}
                    </>
                  )}
                  {!pkg.location && pkg.tourType}
                </span>
              )}

              <h3 className="font-display text-lg font-semibold text-midnight">
                <Link href={`/tour-packages/${pkg.slug}`} className="hover:text-primary">
                  {pkg.title}
                </Link>
              </h3>
              <p className="line-clamp-2 text-sm text-slate">{pkg.summary}</p>

              {pkg.rating !== undefined && <Rating value={pkg.rating} reviewCount={pkg.reviewCount} />}

              <div className="flex items-center gap-1.5 text-sm text-slate">
                <Clock size={15} className="text-primary" />
                {pkg.durationLabel ?? `${pkg.durationDays}D / ${pkg.durationNights}N`}
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                <div className="flex items-baseline gap-2">
                  {pkg.originalPrice && (
                    <span className="text-sm text-slate line-through">{formatCurrency(pkg.originalPrice)}</span>
                  )}
                  <span className="text-lg font-semibold text-midnight">{formatCurrency(pkg.price)}</span>
                  <span className="text-xs text-slate">/ {pkg.priceUnit ?? "person"}</span>
                </div>
                <Button href={`/tour-packages/${pkg.slug}`} variant="outlineDark" size="sm">
                  View Details
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-16 text-center text-slate">
          {countFilters(filters) > 0 ? "No tours match these filters. Try removing one." : "No packages found in this category yet."}
        </p>
      )}
    </div>
  );
}
