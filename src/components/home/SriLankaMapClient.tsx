"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Price } from "@/components/currency/Currency";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { mapPositionFor } from "@/lib/destination-map";
import { destinationToursHref } from "@/lib/tour-filters";
import type { Destination } from "@/types";

export function SriLankaMapClient({ destinations }: { destinations: Destination[] }) {
  const initial =
    destinations.find((d) => d.name === "Sigiriya")?.slug ?? destinations[0]?.slug ?? "";
  const [activeSlug, setActiveSlug] = useState(initial);
  const active = destinations.find((d) => d.slug === activeSlug) ?? destinations[0];

  if (!active) return null;

  return (
    <section className="relative bg-white py-24 lg:py-32">
      <Container className="relative z-10">
        {/* Row 1 — centered title */}
        <div className="mx-auto flex flex-col items-center gap-5 text-center">
          <SectionHeading eyebrow="Your Trip, Your Way" title="Discover Destinations Across Ceylon" className="lg:[&_h2]:max-w-none" />
        </div>

        {/* Row 2 — centered map + selected location */}
        <div className="mx-auto mt-14 flex w-full max-w-4xl flex-col items-center justify-center gap-8 sm:flex-row sm:items-stretch sm:gap-10">
          <div className="relative w-full max-w-[260px] shrink-0 sm:max-w-[280px]">
            <div className="relative aspect-[450/793] w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/sri-lanka-map.svg"
                alt="Map of Sri Lanka"
                className="absolute inset-0 h-full w-full object-contain"
                draggable={false}
              />

              {destinations.map((d) => {
                const pos = mapPositionFor(d.name) ?? d.mapPosition;
                const isActive = activeSlug === d.slug;
                return (
                  <button
                    key={d.slug}
                    type="button"
                    onMouseEnter={() => setActiveSlug(d.slug)}
                    onFocus={() => setActiveSlug(d.slug)}
                    onClick={() => setActiveSlug(d.slug)}
                    // Southern pins sit in front of northern ones; the selected pin is in front of all
                    style={{ left: `${pos.x}%`, top: `${pos.y}%`, zIndex: isActive ? 200 : Math.round(pos.y) }}
                    // The tip of the pin, not its middle, marks the place
                    className="group/pin absolute h-6 w-[18px] -translate-x-1/2 -translate-y-full cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
                    aria-label={`Show details for ${d.name}`}
                    aria-pressed={isActive}
                  >
                    {/* Drawn larger without growing the button, so close neighbours stay easy to reach */}
                    <span className="pointer-events-none absolute inset-0">
                      {isActive && (
                        <span className="absolute bottom-0 left-1/2 h-5 w-5 -translate-x-1/2 translate-y-1/2 animate-ping rounded-full bg-accent/60" />
                      )}
                      <svg
                        viewBox="0 0 24 32"
                        aria-hidden
                        className={cn(
                          "absolute inset-0 h-full w-full origin-bottom overflow-visible drop-shadow-md transition-all duration-300",
                          isActive ? "scale-150 text-accent" : "text-primary group-hover/pin:scale-125",
                        )}
                      >
                        <path
                          d="M12 1C5.9 1 1 5.9 1 12c0 7.6 11 19 11 19s11-11.4 11-19C23 5.9 18.1 1 12 1Z"
                          fill="currentColor"
                          stroke="#fff"
                          strokeWidth={1.75}
                          strokeLinejoin="round"
                        />
                        <circle cx="12" cy="12" r="4.25" fill="#fff" />
                      </svg>
                      {isActive && (
                        <span className="absolute bottom-[calc(100%+15px)] left-1/2 -translate-x-1/2 rounded-full bg-midnight px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-white shadow-card">
                          {d.name}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Only fades in: waiting for the old card to fade out could leave it stuck when moving quickly over the pins */}
          <motion.div
            key={active.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="group relative flex min-h-[360px] w-full max-w-md flex-col overflow-hidden rounded-3xl shadow-elevated ring-1 ring-black/5 sm:min-h-[420px] sm:max-w-none sm:flex-1"
          >
            <Image
              src={active.image.url}
              alt={active.image.alt}
              fill
              sizes="(min-width: 640px) 40vw, 90vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/35 to-transparent" />

            <div className="relative mt-auto flex flex-col gap-2 p-6 sm:p-7">
              <span className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-secondary uppercase">
                <MapPin size={12} />
                {active.region}
              </span>
              <h3 className="font-serif text-2xl font-semibold tracking-wide text-white uppercase sm:text-3xl">
                {active.name}
              </h3>
              <p className="line-clamp-3 text-sm leading-relaxed text-white/85">{active.description}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm text-white/80">
                  From{" "}
                  <span className="font-bold text-white"><Price usd={active.startingPrice} /></span>
                </span>
                <Link
                  href={destinationToursHref(active.name)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-white transition-colors hover:bg-secondary-dark"
                  aria-label={`Tours to ${active.name}`}
                >
                  <ArrowUpRight size={18} strokeWidth={2.5} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
