import type { GalleryImage, TourPackage } from "@/types";

const MAX_PHOTOS = 12;

/** Home page gallery: the main photo of each tour. Transfers are left out, as their photos show vehicles, not places. */
export function galleryFromPackages(packages: TourPackage[]): GalleryImage[] {
  const seen = new Set<string>();
  return packages
    .filter((pkg) => {
      if (pkg.category === "Transfers" || !pkg.image.url || seen.has(pkg.image.url)) return false;
      seen.add(pkg.image.url);
      return true;
    })
    .slice(0, MAX_PHOTOS)
    .map((pkg) => ({ image: { ...pkg.image, alt: pkg.image.alt || pkg.title }, caption: pkg.title, href: `/tour-packages/${pkg.slug}` }));
}
