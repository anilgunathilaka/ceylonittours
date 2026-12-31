"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatDisplayDate, getMonthGrid, toISODate, weekdayLabels } from "@/lib/date";
import { addDays, DATE_PATTERN, sriLankaToday } from "@/lib/products/slots";
import { Price } from "@/components/currency/Currency";
import { cn } from "@/lib/utils";
import type { ContentImage } from "@/types";

type Tour = { slug: string; title: string; price: number; durationLabel?: string; image: ContentImage };
/** Tours with space by date, from /api/availability/tours */
type OpenDates = Record<string, { slug: string; times: string[] }[]>;

const shiftMonth = (month: string, delta: number) => {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + delta, 1)).toISOString().slice(0, 7);
};

const isDate = (value: string) => DATE_PATTERN.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());

/**
 * Month calendar for a destination, from the tours' real schedules, bookings and blocked dates.
 * A date is open when at least one tour there still has space.
 */
export function AvailabilityCalendar({
  destination,
  tours,
  requestedDate,
}: {
  destination: { slug: string; name: string; region: string; tagline: string };
  tours: Tour[];
  requestedDate: string;
}) {
  const today = sriLankaToday();
  const wanted = isDate(requestedDate) && requestedDate >= today ? requestedDate : "";
  const [month, setMonth] = useState((wanted || today).slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(wanted);
  const [data, setData] = useState<{ month: string; dates: OpenDates } | null>(null);
  const [failedMonth, setFailedMonth] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const query = new URLSearchParams({ destination: destination.slug, from: `${month}-01`, to: addDays(`${shiftMonth(month, 1)}-01`, -1) });
    fetch(`/api/availability/tours?${query}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((body: { dates: OpenDates }) => {
        if (cancelled) return;
        setData({ month, dates: body.dates });
        setFailedMonth(null);
      })
      .catch(() => !cancelled && setFailedMonth(month));
    return () => {
      cancelled = true;
    };
  }, [destination.slug, month, attempt]);

  const dates = data?.month === month ? data.dates : null;
  const failed = !dates && failedMonth === month;
  const [year, monthNumber] = month.split("-").map(Number);
  const cells = getMonthGrid(year, monthNumber - 1);
  const monthLabel = new Date(year, monthNumber - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const selectedTours = (dates?.[selectedDate] ?? []).flatMap(({ slug, times }) => {
    const tour = tours.find((t) => t.slug === slug);
    return tour ? [{ ...tour, times }] : [];
  });

  function showMonth(next: string) {
    setMonth(next);
    setSelectedDate("");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/tour-packages" className="text-sm font-semibold text-slate transition-colors hover:text-primary">
        &larr; Back to all tours
      </Link>

      <div className="mt-4">
        {destination.region && (
          <p className="flex items-center gap-1.5 text-sm font-semibold tracking-wide text-accent uppercase">
            <MapPin size={14} aria-hidden /> {destination.region}
          </p>
        )}
        <h1 className="mt-1 font-display text-3xl font-bold text-midnight sm:text-4xl">Availability — {destination.name}</h1>
        <p className="mt-2 max-w-xl text-slate">Pick a date to see the tours you can book that day.</p>
      </div>

      <div className="mt-8 rounded-3xl border border-border bg-white p-6 shadow-card sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-midnight" aria-live="polite">
            {monthLabel}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous month"
              disabled={month <= today.slice(0, 7)}
              onClick={() => showMonth(shiftMonth(month, -1))}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate transition-colors hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => showMonth(shiftMonth(month, 1))}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate transition-colors hover:bg-ivory"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className={cn("mt-5 grid grid-cols-7 gap-1.5 sm:gap-2", !dates && !failed && "animate-pulse")} aria-busy={!dates && !failed}>
          {weekdayLabels.map((w) => (
            <span key={w} className="text-center text-xs font-semibold text-slate">
              {w}
            </span>
          ))}

          {cells.map(({ date: cellDate, inMonth }) => {
            const iso = toISODate(cellDate);
            const upcoming = inMonth && iso >= today;
            const available = upcoming && !!dates?.[iso];
            // Only once the real data is here: a loading or failed month must not look sold out
            const unavailable = upcoming && !!dates && !available;
            const isSelected = available && iso === selectedDate;

            return (
              <button
                key={iso}
                type="button"
                disabled={!available}
                aria-pressed={available ? isSelected : undefined}
                aria-label={inMonth ? `${formatDisplayDate(iso)}${available ? ", available" : unavailable ? ", not available" : ""}` : undefined}
                aria-hidden={!inMonth || undefined}
                onClick={() => setSelectedDate(iso)}
                className={cn(
                  "flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition-colors",
                  !inMonth && "text-slate/30",
                  inMonth && !available && !unavailable && "text-slate/40",
                  available && "cursor-pointer bg-nature/10 font-semibold text-nature hover:bg-nature/20",
                  unavailable && "cursor-not-allowed bg-accent/10 text-accent-dark/70 line-through",
                  isSelected && "ring-2 ring-primary ring-offset-2",
                  iso === today && inMonth && !isSelected && "border border-primary/40",
                )}
              >
                {cellDate.getDate()}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-border pt-5 text-sm text-slate">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-nature/60" /> Available
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-accent/60" /> Not available
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border border-primary/60" /> Today
          </span>
        </div>
      </div>

      <div className="mt-6" aria-live="polite">
        {failed ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary/5 p-6 text-sm text-midnight">
            We couldn’t load the available dates.
            <Button onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
          </div>
        ) : selectedTours.length > 0 ? (
          <>
            <h2 className="font-display text-xl font-semibold text-midnight">
              {`${selectedTours.length} ${selectedTours.length === 1 ? "tour" : "tours"} on ${formatDisplayDate(selectedDate)}`}
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {selectedTours.map((tour) => (
                <li key={tour.slug} className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-4 shadow-card sm:flex-row sm:items-center">
                  <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-midnight/5 sm:h-20 sm:w-28">
                    {tour.image.url && <Image src={tour.image.url} alt={tour.image.alt} fill sizes="(min-width: 640px) 112px, 100vw" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-midnight">{tour.title}</h3>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate">
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} aria-hidden /> Starts {tour.times.join(", ")}
                      </span>
                      {tour.durationLabel && <span>{tour.durationLabel}</span>}
                      <span className="font-semibold text-midnight">From <Price usd={tour.price} /></span>
                    </p>
                  </div>
                  <Button href={`/tour-packages/${tour.slug}?date=${selectedDate}`}>Book This Date</Button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="rounded-2xl bg-primary/5 p-6 text-sm text-midnight">
            {!dates
              ? "Loading available dates…"
              : Object.keys(dates).length === 0
                ? `No ${destination.name} tours are open for booking in ${monthLabel}. Try the next month.`
                : selectedDate
                  ? `No tours are available on ${formatDisplayDate(selectedDate)}. Pick a green date.`
                  : "Pick an available date to see its tours."}
          </p>
        )}
      </div>
    </div>
  );
}
