import type { TourPackage } from "@/types";

/**
 * Filters on the tour packages page. Shared by the page (client), the content loader and the
 * admin form, so it must not import anything server-only.
 */

export const START_TIMES = ["Morning (before 12 PM)", "Afternoon (12–5 PM)", "Evening (after 5 PM)"] as const;
export const DURATIONS = ["Up to 3 hours", "3–5 hours", "5–7 hours", "Full day (7+ hours)", "2 days", "3 days", "4 days", "5+ days"] as const;
export const FEATURES = ["Private tour", "Small group", "Hotel pickup", "Wheelchair accessible", "Skip the line", "Family friendly"] as const;
export const INTERESTS = [
  "Nature",
  "Wildlife",
  "Culture & history",
  "Temples",
  "Tea country",
  "Waterfalls",
  "Hiking",
  "Adventure",
  "Water sports",
  "Beaches",
  "Food",
  "Train rides",
  "Wellness",
  "Photography",
] as const;

export const FILTER_GROUPS = [
  { key: "start", label: "Start time" },
  { key: "place", label: "Places" },
  { key: "interest", label: "Interests" },
  { key: "language", label: "Languages" },
  { key: "duration", label: "Duration" },
  { key: "feature", label: "Features" },
  { key: "from", label: "Departs from" },
] as const;
export type FilterGroup = (typeof FILTER_GROUPS)[number]["key"];

export const RATINGS = [3, 3.5, 4, 4.5] as const;

/** What the visitor picked. Group values are filter keys (see filterKey). */
export type TourFilters = Record<FilterGroup, string[]> & { rating: number | null; min: number | null; max: number | null };

export const NO_FILTERS: TourFilters = {
  start: [],
  place: [],
  interest: [],
  language: [],
  duration: [],
  feature: [],
  from: [],
  rating: null,
  min: null,
  max: null,
};

export type FilterOption = { value: string; label: string };

/** URL-friendly key for a label, e.g. "Nuwara Eliya" -> "nuwara-eliya". Works for any script. */
export const filterKey = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

/** The tour packages page showing only tours that visit this destination */
export const destinationToursHref = (name: string) => `/tour-packages?place=${encodeURIComponent(filterKey(name))}`;

// --- Working out a tour's filters from its other details ---------------------

/** "HH:MM" start times -> start time labels */
export function startTimeLabels(times: string[]): string[] {
  const hours = times.map((time) => Number(time.slice(0, 2))).filter((hour) => Number.isInteger(hour));
  return START_TIMES.filter((_, i) => hours.some((hour) => (hour < 12 ? 0 : hour < 17 ? 1 : 2) === i));
}

/** e.g. (undefined, "7.5–8 hours") -> ["Full day (7+ hours)"]; the longest time in a range counts */
export function durationLabels(days: number | undefined, label: string | undefined): string[] {
  const text = label?.toLowerCase() ?? "";
  // The longest number written directly before the unit: "1 day (7.5–8 hours)" is 1 day and 8 hours
  const longest = (unit: string) =>
    Math.max(0, ...[...text.matchAll(new RegExp(`(\\d+(?:\\.\\d+)?)[\\s-]*${unit}`, "g"))].map((match) => Number(match[1])));

  const totalDays = Math.ceil((days ?? 0) >= 2 ? days! : longest("day") || days || (/full[\s-]day/.test(text) ? 1 : 0));
  if (totalDays >= 5) return ["5+ days"];
  if (totalDays >= 2) return [`${totalDays} days`];

  const hours = longest("h(?:ou)?rs?\\b") || longest("h\\b") || longest("min") / 60;
  if (hours > 0) return [hours <= 3 ? DURATIONS[0] : hours <= 5 ? DURATIONS[1] : hours <= 7 ? DURATIONS[2] : DURATIONS[3]];
  return totalDays === 1 ? [DURATIONS[3]] : [];
}

const CATEGORY_INTERESTS: Partial<Record<TourPackage["category"], (typeof INTERESTS)[number]>> = {
  Wildlife: "Wildlife",
  "Hill Country": "Tea country",
  Culture: "Culture & history",
  Beaches: "Beaches",
  Adventure: "Adventure",
  Wellness: "Wellness",
  Watersports: "Water sports",
};

function derivedInterests(pkg: TourPackage): string[] {
  const keywords = new Set((pkg.keywords ?? []).map(filterKey));
  return INTERESTS.filter((interest) => CATEGORY_INTERESTS[pkg.category] === interest || keywords.has(filterKey(interest)));
}

function derivedFeatures(pkg: TourPackage): string[] {
  const has: Partial<Record<(typeof FEATURES)[number], boolean>> = {
    "Private tour": /private/i.test(pkg.groupSize),
    "Small group": /small group/i.test(pkg.groupSize),
    "Hotel pickup": pkg.meetingPoint?.type === "pickup" || pkg.meetingPoint?.type === "both",
  };
  return FEATURES.filter((feature) => has[feature]);
}

/** "from kandy" -> "Kandy" */
const departure = (location: string) =>
  location
    .trim()
    .replace(/^from\s+/i, "")
    .replace(/(^|\s)\p{Ll}/gu, (letter) => letter.toUpperCase());

const firstFilled = (...lists: (string[] | undefined)[]) => lists.find((list) => list && list.length > 0) ?? [];

/** The labels a tour has in each group. `places` maps destination slugs to names. */
export function filterLabels(pkg: TourPackage, places: Record<string, string>): Record<FilterGroup, string[]> {
  return {
    start: pkg.filters?.startTimes ?? [],
    place: pkg.destinationSlugs.map((slug) => places[slug]).filter(Boolean),
    interest: firstFilled(pkg.filters?.interests, derivedInterests(pkg)),
    language: (pkg.languages ?? []).map((language) => language.trim()).filter(Boolean),
    duration: firstFilled(pkg.filters?.durations, durationLabels(pkg.durationDays, pkg.durationLabel)),
    feature: firstFilled(pkg.filters?.features, derivedFeatures(pkg)),
    from: pkg.location?.trim() ? [departure(pkg.location)] : [],
  };
}

// --- Filtering ---------------------------------------------------------------

const FIXED_ORDER: Partial<Record<FilterGroup, readonly string[]>> = {
  start: START_TIMES,
  interest: INTERESTS,
  duration: DURATIONS,
  feature: FEATURES,
};

/** The choices to show in each group: only those at least one of the tours has */
export function filterOptions(packages: TourPackage[], places: Record<string, string>): Record<FilterGroup, FilterOption[]> {
  const found = Object.fromEntries(FILTER_GROUPS.map(({ key }) => [key, new Map<string, string>()])) as Record<FilterGroup, Map<string, string>>;
  for (const pkg of packages) {
    const labels = filterLabels(pkg, places);
    for (const { key } of FILTER_GROUPS) {
      for (const label of labels[key]) if (!found[key].has(filterKey(label))) found[key].set(filterKey(label), label);
    }
  }
  return Object.fromEntries(
    FILTER_GROUPS.map(({ key }) => {
      const order = FIXED_ORDER[key];
      const options = [...found[key]].map(([value, label]) => ({ value, label }));
      options.sort((a, b) => (order ? order.indexOf(a.label) - order.indexOf(b.label) : a.label.localeCompare(b.label)));
      return [key, options];
    }),
  ) as Record<FilterGroup, FilterOption[]>;
}

/** Any choice within a group matches, except features: a tour must have all of those */
export function matchesFilters(pkg: TourPackage, filters: TourFilters, places: Record<string, string>) {
  if (filters.min !== null && pkg.price < filters.min) return false;
  if (filters.max !== null && pkg.price > filters.max) return false;
  if (filters.rating !== null && (pkg.rating ?? 0) < filters.rating) return false;

  const labels = filterLabels(pkg, places);
  return FILTER_GROUPS.every(({ key }) => {
    const wanted = filters[key];
    if (wanted.length === 0) return true;
    const has = new Set(labels[key].map(filterKey));
    return key === "feature" ? wanted.every((value) => has.has(value)) : wanted.some((value) => has.has(value));
  });
}

export function countFilters(filters: TourFilters) {
  const picked = FILTER_GROUPS.reduce((total, { key }) => total + filters[key].length, 0);
  return picked + (filters.rating !== null ? 1 : 0) + (filters.min !== null || filters.max !== null ? 1 : 0);
}

// --- URL -----------------------------------------------------------------------

function readNumber(value: string | null, max = Infinity) {
  const number = value ? Number(value) : NaN;
  return Number.isFinite(number) && number >= 0 && number <= max ? number : null;
}

export function readFilters(params: { get(name: string): string | null }): TourFilters {
  const groups = Object.fromEntries(
    FILTER_GROUPS.map(({ key }) => [key, [...new Set((params.get(key) ?? "").split(",").map(filterKey).filter(Boolean))]]),
  ) as Record<FilterGroup, string[]>;
  return { ...groups, rating: readNumber(params.get("rating"), 5), min: readNumber(params.get("min")), max: readNumber(params.get("max")) };
}

/** Writes the filters into `params`, leaving other parameters (such as category) alone */
export function writeFilters(params: URLSearchParams, filters: TourFilters) {
  for (const { key } of FILTER_GROUPS) {
    if (filters[key].length > 0) params.set(key, filters[key].join(","));
    else params.delete(key);
  }
  for (const key of ["rating", "min", "max"] as const) {
    if (filters[key] !== null) params.set(key, String(filters[key]));
    else params.delete(key);
  }
}
