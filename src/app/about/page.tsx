import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDestinations, getFeaturedPackages } from "@/lib/content";
import type { TourCategory } from "@/types";

export const metadata: Metadata = {
  title: "About Us",
  description: "Ceylon IT Tours is a locally-run travel company offering round tours, day tours and rides across Sri Lanka with a driver guide.",
  alternates: { canonical: "/about" },
};

const tourTypes: { title: string; text: string; category: TourCategory; href: string }[] = [
  {
    title: "Round tours",
    text: "Several days on the road, with the main sights joined into one journey.",
    category: "Multi-Day Tours",
    href: "/tour-packages?category=multi-day-tours",
  },
  {
    title: "Day tours",
    text: "One day out to see a city, a temple, a waterfall or the hills.",
    category: "Day Trips",
    href: "/tour-packages?category=day-trips",
  },
  {
    title: "Rides",
    text: "A private car or van with a driver, from Kandy to places around the island.",
    category: "Transfers",
    href: "/tour-packages?category=transfers",
  },
];

const steps = [
  { title: "Choose a tour", text: "Every tour page shows the stops, how long it takes and what is included." },
  { title: "Pick your date", text: "The calendar shows which days are open. Add your group size and send your booking." },
  { title: "Meet your driver guide", text: "Your tour page shows where the trip starts." },
];

export default async function AboutPage() {
  const [destinations, packages] = await Promise.all([getDestinations(), getFeaturedPackages()]);
  const photo = (destinations.find((d) => d.name === "Sigiriya") ?? destinations[0])?.image;
  const types = tourTypes.flatMap((type) => {
    const example = packages.find((pkg) => pkg.category === type.category);
    return example ? [{ ...type, image: example.image }] : [];
  });

  return (
    <>
      <section className="bg-primary py-20 text-white lg:py-24">
        <Container className="flex flex-col items-center gap-4 text-center">
          <h1 className="max-w-3xl font-serif text-4xl font-semibold text-balance sm:text-5xl">About Ceylon IT Tours</h1>
          <p className="max-w-xl text-balance text-white/75">A locally-run travel company showing visitors around Sri Lanka by road.</p>
        </Container>
      </section>

      <section className="bg-ivory py-16 lg:py-24">
        <Container className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {photo && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-card">
              <Image src={photo.url} alt={photo.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          )}
          <div className="flex flex-col gap-5">
            <SectionHeading title="See Sri Lanka With a Driver Guide" align="left" />
            <p className="text-lg text-slate">
              Your driver guide takes you between places and shows you around on the way. Depending on the tour, you travel by tuk tuk, car or van.
            </p>
            <p className="text-lg text-slate">
              Many of our trips start in Kandy. Right now you can choose from {packages.length} tours and rides, visiting{" "}
              <Link href="/destinations" className="font-semibold text-primary underline underline-offset-4">
                {destinations.length} destinations
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>

      {types.length > 0 && (
        <section className="bg-surface py-16 lg:py-24">
          <Container>
            <SectionHeading title="Ways to Travel With Us" />
            <ul className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {types.map((type) => (
                <li key={type.title}>
                  <Link href={type.href} className="group flex flex-col gap-4">
                    <div className="relative aspect-video overflow-hidden rounded-3xl">
                      <Image
                        src={type.image.url}
                        alt={type.image.alt}
                        fill
                        sizes="(min-width: 768px) 33vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-midnight">
                      {type.title}
                      <ArrowRight size={20} aria-hidden className="transition-transform group-hover:translate-x-1" />
                    </h3>
                    <p className="text-slate">{type.text}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section className="bg-ivory py-16 lg:py-24">
        <Container>
          <SectionHeading title="How Booking Works" />
          <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2 border-t border-midnight/15 pt-6">
                <h3 className="font-serif text-2xl font-semibold text-midnight">
                  {i + 1}. {step.title}
                </h3>
                <p className="text-slate">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap justify-center gap-4">
            <Button href="/tour-packages" variant="accent" size="lg">
              View tour packages
            </Button>
            <Button href="/contact" variant="outlineDark" size="lg">
              Contact us
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
