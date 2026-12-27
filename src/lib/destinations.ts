import { filterKey } from "@/lib/tour-filters";

/** Finds a destination by its slug, or by its name for links made before the slug was changed */
export function findDestination<T extends { slug: string; name: string }>(destinations: T[], value: string | null | undefined): T | undefined {
  if (!value) return undefined;
  return destinations.find((d) => d.slug === value) ?? destinations.find((d) => filterKey(d.name) === value);
}
