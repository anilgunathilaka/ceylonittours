import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { AvailabilityCalendar } from "@/components/tour-packages/AvailabilityCalendar";
import { getDestinations, getFeaturedPackages } from "@/lib/content";
import { findDestination } from "@/lib/destinations";

export const metadata: Metadata = {
  title: "Check Availability",
  description: "See which dates have tours available for your chosen Sri Lanka destination.",
  alternates: { canonical: "/tour-packages/availability" },
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function AvailabilityPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, destinations, packages] = await Promise.all([searchParams, getDestinations(), getFeaturedPackages()]);
  const destination = findDestination(destinations, first(params.destination));
  const withTours = destinations.filter((d) => packages.some((p) => p.destinationSlugs.includes(d.slug)));

  return (
    <section className="bg-ivory py-16 lg:py-24">
      <Container>
        {destination ? (
          <AvailabilityCalendar
            key={destination.slug}
            destination={{ slug: destination.slug, name: destination.name, region: destination.region, tagline: destination.tagline }}
            tours={packages
              .filter((p) => p.destinationSlugs.includes(destination.slug))
              .map((p) => ({ slug: p.slug, title: p.title, price: p.price, durationLabel: p.durationLabel, image: p.image }))}
            requestedDate={first(params.date) ?? ""}
          />
        ) : (
          <div className="mx-auto max-w-lg py-16 text-center">
            <h1 className="font-display text-2xl font-semibold text-midnight">Choose a destination</h1>
            <p className="mt-3 text-slate">Pick where you want to go to see the dates with tours available.</p>
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {withTours.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/tour-packages/availability?destination=${encodeURIComponent(d.slug)}`}
                    className="inline-block rounded-full bg-surface px-4 py-2 text-sm font-medium text-midnight ring-1 ring-border hover:ring-primary"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
