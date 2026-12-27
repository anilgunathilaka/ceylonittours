import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { findDestination } from "@/lib/destinations";
import { addDays, sriLankaToday } from "@/lib/products/slots";
import { makeUser, resetDatabase } from "../helpers";

// Outside Next.js there is no cache store: run the wrapped function directly
vi.mock("next/cache", () => ({ unstable_cache: <T extends (...args: never[]) => unknown>(fn: T) => fn }));

const { GET } = await import("@/app/api/availability/tours/route");

const TODAY = sriLankaToday();
const DAY = addDays(TODAY, 10);
const dbDate = (value: string) => new Date(`${value}T00:00:00Z`);

async function open(destination: string, from = DAY, to = DAY) {
  const res = await GET(new Request(`http://localhost/api/availability/tours?destination=${destination}&from=${from}&to=${to}`));
  return { status: res.status, dates: (await res.json()).dates as Record<string, { slug: string; times: string[] }[]> };
}

async function makeTour(slug: string, destinationSlugs: string[], option: object = {}, rule: object = {}) {
  await prisma.tourPackage.create({
    data: { slug, title: slug, status: "PUBLISHED", category: "Day Trips", summary: "s", imageUrl: "", price: 50, destinationSlugs },
  });
  return prisma.tourOption.create({
    data: {
      packageSlug: slug,
      title: "Standard",
      prices: [{ category: "adult", label: "Adult", price: 50 }],
      ...option,
      rules: { create: { startDate: dbDate(TODAY), startTimes: ["14:00", "08:00"], capacity: 4, ...rule } },
    },
  });
}

async function book(option: { id: string; packageSlug: string }, startTime: string, guests: number, status: "PENDING" | "CANCELLED" = "PENDING") {
  const user = await makeUser(`${crypto.randomUUID()}@example.test`);
  await prisma.booking.create({
    data: {
      userId: user.id,
      packageSlug: option.packageSlug,
      packageTitle: "T",
      optionId: option.id,
      travelDate: dbDate(DAY),
      startTime,
      totalParticipants: guests,
      status,
      message: "",
      customerName: "Guest",
      customerEmail: user.email,
    },
  });
}

beforeEach(async () => {
  await resetDatabase();
  for (const [slug, name] of [["kandy", "Kandy"], ["ttest", "Sigiriya"]]) {
    await prisma.destination.create({ data: { slug, name, status: "PUBLISHED", imageUrl: "" } });
  }
});

describe("GET /api/availability/tours", () => {
  it("lists only the destination's tours, with their start times", async () => {
    await makeTour("city", ["kandy"]);
    await makeTour("rock", ["ttest"]);
    expect((await open("kandy")).dates).toEqual({ [DAY]: [{ slug: "city", times: ["08:00", "14:00"] }] });
  });

  it("closes a date only when every tour is full, and reopens it after a cancellation", async () => {
    const option = await makeTour("city", ["kandy"], {}, { startTimes: ["08:00"] });
    await book(option, "08:00", 4, "CANCELLED");
    await book(option, "08:00", 3);
    expect((await open("kandy")).dates[DAY]).toHaveLength(1);
    await book(option, "08:00", 1);
    expect((await open("kandy")).dates).toEqual({});

    await makeTour("lake", ["kandy"]);
    expect((await open("kandy")).dates[DAY].map((t) => t.slug)).toEqual(["lake"]);
  });

  it("needs room for the option's smallest group", async () => {
    const option = await makeTour("city", ["kandy"], { minParticipants: 3 }, { startTimes: ["08:00"] });
    await book(option, "08:00", 2);
    expect((await open("kandy")).dates).toEqual({});
  });

  it("respects blocked dates and times, weekdays, inactive options and missing prices", async () => {
    const option = await makeTour("city", ["kandy"]);
    await prisma.availabilityBlock.create({ data: { optionId: option.id, date: dbDate(DAY), startTime: "08:00" } });
    expect((await open("kandy")).dates[DAY]).toEqual([{ slug: "city", times: ["14:00"] }]);
    await prisma.availabilityBlock.create({ data: { optionId: option.id, date: dbDate(DAY) } });
    expect((await open("kandy")).dates).toEqual({});

    const otherDay = (dbDate(DAY).getUTCDay() + 1) % 7;
    await makeTour("weekday", ["kandy"], {}, { weekdays: [otherDay] });
    await makeTour("inactive", ["kandy"], { active: false });
    await makeTour("unpriced", ["kandy"], { prices: [] });
    expect((await open("kandy")).dates).toEqual({});
  });

  it("leaves out past days and draft tours", async () => {
    await makeTour("city", ["kandy"], { cutoffHours: 0 }, { startDate: dbDate(addDays(TODAY, -30)) });
    await makeTour("draft", ["kandy"]);
    await prisma.tourPackage.update({ where: { slug: "draft" }, data: { status: "DRAFT" } });
    const { dates } = await open("kandy", addDays(TODAY, -5), addDays(TODAY, 1));
    expect(Object.keys(dates).every((date) => date >= TODAY)).toBe(true);
    expect(dates[addDays(TODAY, 1)].map((t) => t.slug)).toEqual(["city"]);
  });

  it("finds a destination by name when its slug differs, and rejects bad requests", async () => {
    await makeTour("rock", ["ttest"]);
    expect((await open("sigiriya")).dates[DAY]).toHaveLength(1);
    expect((await open("atlantis")).status).toBe(404);
    expect((await open("kandy", DAY, addDays(DAY, 100))).status).toBe(400);
    expect((await open("kandy", "nonsense")).status).toBe(400);
    expect(findDestination([{ slug: "a", name: "A" }], undefined)).toBeUndefined();
  });
});
