import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getDestinations, getFeaturedPackages } from "@/lib/content";
import { destinationToursHref } from "@/lib/tour-filters";

export const metadata: Metadata = {
  title: "Destinations",
  description: "See the places in Sri Lanka our tours visit, and find the tours that go to each one.",
  alternates: { canonical: "/destinations" },
};

export default async function DestinationsPage() {
  const [destinations, packages] = await Promise.all([getDestinations(), getFeaturedPackages()]);

  return (
    <>
      <section className="bg-primary py-20 text-white lg:py-24">
        <Container className="flex flex-col items-center gap-4 text-center">
          <h1 className="max-w-2xl font-serif text-4xl font-semibold text-balance sm:text-5xl">Where We Go in Sri Lanka</h1>
          <p className="max-w-xl text-balance text-white/75">Choose a place to see the tours that visit it.</p>
        </Container>
      </section>

      <section className="bg-ivory py-16 lg:py-24">
        <Container>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((destination) => {
              // Counted from the tours themselves; the destination's own tourCount is typed in by hand
              const count = packages.filter((pkg) => pkg.destinationSlugs.includes(destination.slug)).length;
              return (
                <li key={destination.slug}>
                  <Link
                    href={count > 0 ? destinationToursHref(destination.name) : "/contact"}
                    className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-3xl shadow-card transition-shadow hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
                  >
                    <Image
                      src={destination.image.url}
                      alt={destination.image.alt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/25 to-transparent" />
                    <div className="relative flex flex-col gap-1.5 p-6 text-white">
                      <span className="flex items-center gap-1.5 text-sm text-white/85">
                        <MapPin size={14} aria-hidden />
                        {destination.region}
                      </span>
                      <h2 className="font-serif text-2xl font-semibold sm:text-3xl">{destination.name}</h2>
                      <span className="mt-1 flex items-center gap-2 text-sm font-semibold">
                        {count > 0 ? `See ${count} ${count === 1 ? "trip" : "trips"}` : "Ask us about this place"}
                        <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-16 flex flex-col items-center gap-5 text-center">
            <p className="max-w-xl text-lg text-balance text-slate">Want to visit somewhere else, or join several places in one trip?</p>
            <Button href="/contact" size="lg">
              Ask us
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
