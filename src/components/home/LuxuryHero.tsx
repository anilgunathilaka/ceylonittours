import { getDestinations, getFeaturedPackages } from "@/lib/content";
import { LuxuryHeroClient } from "@/components/home/LuxuryHeroClient";

export async function LuxuryHero() {
  const [packages, destinations] = await Promise.all([getFeaturedPackages(), getDestinations()]);
  const floatingPackages = [packages[2], packages[3]].filter(Boolean);
  // Only places with a tour: the search opens that destination's availability calendar
  const places = destinations
    .filter((d) => packages.some((p) => p.destinationSlugs.includes(d.slug)))
    .map(({ slug, name }) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return <LuxuryHeroClient floatingPackages={floatingPackages} destinations={places} />;
}
