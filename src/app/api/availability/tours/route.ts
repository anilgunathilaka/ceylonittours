import { NextResponse } from "next/server";
import { getDestinations, getFeaturedPackages } from "@/lib/content";
import { findDestination } from "@/lib/destinations";
import { getOpenToursByDate } from "@/lib/products/options";
import { addDays, DATE_PATTERN, sriLankaToday } from "@/lib/products/slots";

/** Longest range one request may ask for */
const MAX_DAYS = 62;

/**
 * Tours to a destination that can still be booked, by date:
 * GET /api/availability/tours?destination=<slug>&from=YYYY-MM-DD&to=YYYY-MM-DD
 * Live data (never cached), so full and blocked dates are always current.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const today = sriLankaToday();
  const from = params.get("from") ?? today;
  const to = params.get("to") ?? addDays(from, 30);

  if (!DATE_PATTERN.test(from) || !DATE_PATTERN.test(to) || to < from || to > addDays(from, MAX_DAYS)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const destination = findDestination(await getDestinations(), params.get("destination"));
  if (!destination) return NextResponse.json({ error: "Destination not found" }, { status: 404 });

  const slugs = (await getFeaturedPackages()).filter((p) => p.destinationSlugs.includes(destination.slug)).map((p) => p.slug);
  // Past dates are never bookable
  const start = from < today ? today : from;
  const dates = start <= to ? await getOpenToursByDate(slugs, start, to) : {};

  return NextResponse.json({ dates }, { headers: { "Cache-Control": "no-store" } });
}
