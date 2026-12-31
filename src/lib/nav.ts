export const navLinks = [
  { label: "Home", short: "Home", href: "/" },
  { label: "Destinations", short: "Destinations", href: "/destinations" },
  { label: "Tour Packages", short: "Packages", href: "/tour-packages" },
  { label: "Custom Tour Builder", short: "Tour Builder", href: "/custom-tour-builder" },
  { label: "Airport Transfers", short: "Transfers", href: "/airport-transfers" },
  { label: "Private Drivers", short: "Drivers", href: "/private-drivers" },
  { label: "Experiences", short: "Experiences", href: "/experiences" },
  { label: "Blog", short: "Blog", href: "/blog" },
  { label: "About", short: "About", href: "/about" },
  { label: "Contact", short: "Contact", href: "/contact" },
] as const;

/** Shown at the bottom of the footer */
export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
] as const;

/** Temporarily hidden from main/mobile nav — remove entries to restore */
const HIDDEN_NAV_HREFS = new Set([
  "/custom-tour-builder",
  "/airport-transfers",
  "/private-drivers",
  "/experiences",
]);

export const visibleNavLinks = navLinks.filter((link) => !HIDDEN_NAV_HREFS.has(link.href));

export const primaryNavLinks = visibleNavLinks.filter(
  (link) => link.href !== "/" && link.href !== "/contact",
);

/** Header shortcuts into the tour catalog, pre-filtered by category (?category=) */
export const tourTypeLinks = [
  { label: "Round Tour", href: "/tour-packages?category=multi-day-tours" },
  { label: "Day Tour", href: "/tour-packages?category=day-trips" },
  { label: "Ride", href: "/tour-packages?category=transfers" },
] as const;
