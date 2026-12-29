import { describe, expect, it } from "vitest";
import { galleryFromPackages } from "@/lib/gallery";
import type { TourPackage } from "@/types";

const tour = (slug: string, overrides: Partial<TourPackage> = {}) =>
  ({ slug, title: `Tour ${slug}`, category: "Day Trips", image: { url: `https://example.com/${slug}.jpg`, alt: "", width: 4, height: 3 }, ...overrides }) as TourPackage;

describe("home page gallery", () => {
  it("shows each tour's main photo and links to the tour", () => {
    expect(galleryFromPackages([tour("ella")])).toEqual([
      { image: { url: "https://example.com/ella.jpg", alt: "Tour ella", width: 4, height: 3 }, caption: "Tour ella", href: "/tour-packages/ella" },
    ]);
  });

  it("leaves out transfers and repeated photos, and stops at 12", () => {
    const same = tour("copy", { image: tour("ella").image });
    expect(galleryFromPackages([tour("ella"), same, tour("taxi", { category: "Transfers" })]).map((g) => g.href)).toEqual(["/tour-packages/ella"]);
    expect(galleryFromPackages(Array.from({ length: 20 }, (_, i) => tour(String(i))))).toHaveLength(12);
  });
});
