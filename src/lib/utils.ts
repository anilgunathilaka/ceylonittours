import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** A tour's duration as text, or undefined when none is saved */
export function formatDuration(pkg: { durationLabel?: string; durationDays?: number; durationNights?: number }) {
  if (pkg.durationLabel) return pkg.durationLabel;
  if (!pkg.durationDays) return undefined;
  const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  return pkg.durationNights ? `${count(pkg.durationDays, "day")} / ${count(pkg.durationNights, "night")}` : count(pkg.durationDays, "day");
}

/** Rupees, to the nearest ten: converted amounts are only a guide */
export function formatLkr(amount: number) {
  // Non-breaking space keeps the amount on one line
  return `LKR\u00a0${(Math.round(amount / 10) * 10).toLocaleString("en-US")}`;
}

export function formatCurrency(amount: number, currency: "USD" = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
