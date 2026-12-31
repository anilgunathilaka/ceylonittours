/**
 * "Coming soon" mode: set COMING_SOON=true in the hosting settings to hide the public website behind
 * /coming-soon. Remove it (or set it to anything else) to open the site again.
 */
export const comingSoonEnabled = () => process.env.COMING_SOON?.trim().toLowerCase() === "true";

/** Still reachable while hidden, so admins can work, customers can see bookings they already made, and anyone can read the policies */
const OPEN_SECTIONS = [
  "/coming-soon",
  "/login",
  "/forgot-password",
  "/reset-password",
  "/profile",
  "/admin",
  "/privacy-policy",
  "/terms-and-conditions",
];

export const staysOpen = (pathname: string) =>
  OPEN_SECTIONS.some((section) => pathname === section || pathname.startsWith(`${section}/`));
