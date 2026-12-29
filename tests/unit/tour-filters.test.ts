import { describe, expect, it } from "vitest";
import {
  countFilters,
  destinationToursHref,
  durationLabels,
  filterKey,
  filterOptions,
  matchesFilters,
  NO_FILTERS,
  readFilters,
  startTimeLabels,
  writeFilters,
  type TourFilters,
} from "@/lib/tour-filters";
import type { TourPackage } from "@/types";

const places = { ella: "Ella", kandy: "Kandy" };

const tour = (overrides: Partial<TourPackage>) =>
  ({ slug: "t", title: "T", category: "Day Trips", price: 50, groupSize: "", destinationSlugs: [], ...overrides }) as TourPackage;

const ella = tour({
  slug: "ella",
  price: 40,
  rating: 4.8,
  destinationSlugs: ["ella", "removed"],
  location: "from kandy",
  languages: ["English", "German"],
  durationLabel: "8 hours",
  filters: { interests: ["Nature"], startTimes: ["Morning (before 12 PM)"], durations: [], features: ["Private tour", "Hotel pickup"] },
});
const safari = tour({
  slug: "safari",
  price: 120,
  category: "Wildlife",
  destinationSlugs: ["kandy"],
  location: "Kandy",
  languages: ["English"],
  durationDays: 2,
  filters: { interests: [], startTimes: [], durations: [], features: ["Private tour"] },
});
const show = (filters: Partial<TourFilters>) =>
  [ella, safari].filter((t) => matchesFilters(t, { ...NO_FILTERS, ...filters }, places)).map((t) => t.slug);

describe("working out filters", () => {
  it.each([
    [undefined, "2 hours", "Up to 3 hours"],
    [undefined, "90 minutes", "Up to 3 hours"],
    [undefined, "3-5 hours", "3–5 hours"],
    [undefined, "3–5 hours", "3–5 hours"],
    [undefined, "6 hrs", "5–7 hours"],
    [undefined, "7.5–8 hours", "Full day (7+ hours)"],
    [undefined, "1 day (10 hours)", "Full day (7+ hours)"],
    [undefined, "Full day", "Full day (7+ hours)"],
    [1, undefined, "Full day (7+ hours)"],
    [1, "5 hours", "3–5 hours"],
    [undefined, "3 days 2 nights", "3 days"],
    [undefined, "4.5 days", "5+ days"],
    [4, "whatever", "4 days"],
    [9, undefined, "5+ days"],
  ])("reads duration %s / %s as %s", (days, label, expected) => {
    expect(durationLabels(days, label)).toEqual([expected]);
  });

  it("leaves an unknown duration out", () => {
    expect(durationLabels(undefined, undefined)).toEqual([]);
    expect(durationLabels(undefined, "Flexible")).toEqual([]);
  });

  it("groups start times", () => {
    expect(startTimeLabels(["17:00", "08:30", "09:00"])).toEqual(["Morning (before 12 PM)", "Evening (after 5 PM)"]);
    expect(startTimeLabels([])).toEqual([]);
  });

  it("makes keys that survive a URL", () => {
    expect(filterKey("Culture & history")).toBe("culture-history");
    expect(filterKey("සිංහල")).toBe("සිංහල");
  });
});

describe("filterOptions", () => {
  it("offers only what the tours have, once each", () => {
    const options = filterOptions([ella, safari], places);
    expect(options.place.map((o) => o.label)).toEqual(["Ella", "Kandy"]);
    expect(options.from).toEqual([{ value: "kandy", label: "Kandy" }]);
    expect(options.interest.map((o) => o.label)).toEqual(["Nature", "Wildlife"]);
    expect(options.duration.map((o) => o.label)).toEqual(["Full day (7+ hours)", "2 days"]);
  });
});

describe("matchesFilters", () => {
  it("shows everything without filters", () => expect(show({})).toEqual(["ella", "safari"]));

  it("matches any choice within a group, but every group", () => {
    expect(show({ place: ["ella", "kandy"] })).toEqual(["ella", "safari"]);
    expect(show({ place: ["ella", "kandy"], language: ["german"] })).toEqual(["ella"]);
  });

  it("needs every ticked feature", () => {
    expect(show({ feature: ["private-tour"] })).toEqual(["ella", "safari"]);
    expect(show({ feature: ["private-tour", "hotel-pickup"] })).toEqual(["ella"]);
  });

  it("filters by price (inclusive) and rating", () => {
    expect(show({ max: 40 })).toEqual(["ella"]);
    expect(show({ min: 41, max: 120 })).toEqual(["safari"]);
    expect(show({ rating: 4.5 })).toEqual(["ella"]);
  });
});

describe("filters in the URL", () => {
  it("round-trips and keeps the category", () => {
    const filters: TourFilters = { ...NO_FILTERS, place: ["ella", "kandy"], rating: 4.5, min: 20 };
    const params = new URLSearchParams("category=wildlife&max=90");
    writeFilters(params, filters);
    expect(params.get("category")).toBe("wildlife");
    expect(params.has("max")).toBe(false);
    expect(readFilters(new URLSearchParams(params.toString()))).toEqual(filters);
    expect(countFilters(filters)).toBe(4);

    writeFilters(params, NO_FILTERS);
    expect(params.toString()).toBe("category=wildlife");
  });

  it("ignores nonsense", () => {
    expect(readFilters(new URLSearchParams("min=abc&max=-5&rating=99&place=,,"))).toEqual(NO_FILTERS);
  });
});

describe("destinationToursHref", () => {
  it("opens the tours page showing only that destination's tours", () => {
    const names = { "nuwara-eliya": "Nuwara Eliya", kandy: "Kandy", ttest: "Sigiriya" };
    const tours = Object.keys(names).map((slug) => tour({ slug, destinationSlugs: [slug] }));
    for (const [slug, name] of Object.entries(names)) {
      const filters = readFilters(new URL(destinationToursHref(name), "https://example.com").searchParams);
      expect(tours.filter((t) => matchesFilters(t, filters, names)).map((t) => t.slug)).toEqual([slug]);
    }
  });
});
