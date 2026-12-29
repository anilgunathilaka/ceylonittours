import { filterKey } from "@/lib/tour-filters";
import { destinationCoordinates } from "@/lib/weather";

/**
 * /images/sri-lanka-map.svg (viewBox 450 × 793) is drawn to scale, so a place's coordinates give its
 * exact spot. Measured from the island's tips: Point Pedro (north), Dondra Head (south) and
 * Sangaman Kanda (east).
 */
const MAP = { width: 450, height: 793, west: 79.646, north: 9.837, unitsPerLon: 201.3, unitsPerLat: 202.2 };

/** Position on the map image in %, or undefined for places whose coordinates we don't have */
export function mapPositionFor(name: string): { x: number; y: number } | undefined {
  const place = destinationCoordinates[filterKey(name)];
  if (!place) return undefined;
  return {
    x: (((place.lon - MAP.west) * MAP.unitsPerLon) / MAP.width) * 100,
    y: (((MAP.north - place.lat) * MAP.unitsPerLat) / MAP.height) * 100,
  };
}
