import { describe, expect, it } from "vitest";
import { subStopLines } from "@/lib/itinerary";

describe("itinerary sub-stops", () => {
  it("reads one place per line and removes typed bullets and blank lines", () => {
    expect(subStopLines("-Asgiriya Stupa\r\n  - Wood Carving Workshop\n\n• Tea Factory\nHalf-day safari")).toEqual([
      "Asgiriya Stupa",
      "Wood Carving Workshop",
      "Tea Factory",
      "Half-day safari",
    ]);
  });

  it("is empty for stops without places", () => {
    expect(subStopLines(undefined)).toEqual([]);
    expect(subStopLines(" \n ")).toEqual([]);
  });
});
