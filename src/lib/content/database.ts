import { unstable_cache } from "next/cache";
import { applyDiscount, cardPriceUnit, type TourDiscount } from "@/lib/products/pricing";
import { sriLankaToday } from "@/lib/products/slots";
import { durationLabels, FEATURES, startTimeLabels } from "@/lib/tour-filters";
import { prisma } from "@/lib/db";
import type { BlogPost, Destination, Experience, ContentImage, Testimonial, TourCategory, TourPackage } from "@/types";

/**
 * Website reads from the admin-managed content tables. Only PUBLISHED rows are returned,
 * converted to the shapes the components expect.
 *
 * Results are cached under CONTENT_CACHE_TAG: saving in /admin/content expires the tag so the
 * site updates immediately; the hourly revalidate is only a safety net.
 */
export const CONTENT_CACHE_TAG = "cms-content";
const CACHE = { tags: [CONTENT_CACHE_TAG], revalidate: 3600 };

const published = { status: "PUBLISHED" } as const;

function image(url: string | null, alt: string, width?: number | null, height?: number | null): ContentImage {
  return { url: url ?? "", alt, width: width ?? 1600, height: height ?? 1067 };
}

/** Shown price and crossed-out price, after the tour's own discount */
function discountedPrice(price: number, originalPrice: number | null, type: string | null, value: number | null) {
  const discount: TourDiscount | undefined = value && (type === "percent" || type === "amount") ? { type, value } : undefined;
  const now = applyDiscount(price, discount);
  const was = Math.max(originalPrice ?? 0, now < price ? price : 0);
  return { price: now, originalPrice: was > now ? was : undefined };
}

const asArray = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

export const getDatabaseDestinations = unstable_cache(
  async (): Promise<Destination[]> => {
    const rows = await prisma.destination.findMany({ where: published, orderBy: [{ featured: "desc" }, { name: "asc" }] });
    return rows.map((d) => ({
      slug: d.slug,
      name: d.name,
      region: d.region,
      tagline: d.tagline,
      description: d.description,
      image: image(d.imageUrl, d.imageAlt, d.imageWidth, d.imageHeight),
      tourCount: d.tourCount,
      startingPrice: d.startingPrice,
      featured: d.featured,
      mapPosition: { x: d.mapX, y: d.mapY },
    }));
  },
  ["cms-destinations"],
  CACHE,
);

type OptionFacts = {
  durationLabel: string | null;
  isPrivate: boolean;
  pickupIncluded: boolean;
  wheelchairAccessible: boolean;
  skipTheLine: boolean;
  rules: { startTimes: string[] }[];
};

/** The admin's filter choices, or what the tour's bookable options say when a filter was left empty */
function packageFilters(
  p: { filterInterests: string[]; filterStartTimes: string[]; filterDurations: string[]; filterFeatures: string[]; groupSize: string; meetingType: string | null; durationDays: number | null; durationLabel: string | null },
  options: OptionFacts[],
): NonNullable<TourPackage["filters"]> {
  const or = (chosen: string[], fallback: () => string[]) => (chosen.length > 0 ? chosen : fallback());
  const has: Partial<Record<(typeof FEATURES)[number], boolean>> = {
    "Private tour": /private/i.test(p.groupSize) || options.some((o) => o.isPrivate),
    "Small group": /small group/i.test(p.groupSize),
    "Hotel pickup": p.meetingType === "pickup" || p.meetingType === "both" || options.some((o) => o.pickupIncluded),
    "Wheelchair accessible": options.some((o) => o.wheelchairAccessible),
    "Skip the line": options.some((o) => o.skipTheLine),
  };
  return {
    interests: p.filterInterests,
    startTimes: or(p.filterStartTimes, () => startTimeLabels(options.flatMap((o) => o.rules.flatMap((r) => r.startTimes)))),
    durations: or(p.filterDurations, () => {
      const own = durationLabels(p.durationDays ?? undefined, p.durationLabel ?? undefined);
      return own.length > 0 ? own : [...new Set(options.flatMap((o) => durationLabels(undefined, o.durationLabel ?? undefined)))];
    }),
    features: or(p.filterFeatures, () => FEATURES.filter((feature) => has[feature])),
  };
}

export const getDatabasePackages = unstable_cache(
  async (): Promise<TourPackage[]> => {
    const today = new Date(`${sriLankaToday()}T00:00:00.000Z`);
    const [rows, options] = await Promise.all([
      prisma.tourPackage.findMany({ where: published, orderBy: { createdAt: "asc" } }),
      prisma.tourOption.findMany({
        where: { active: true },
        select: {
          packageSlug: true,
          pricingMode: true,
          durationLabel: true,
          isPrivate: true,
          pickupIncluded: true,
          wheelchairAccessible: true,
          skipTheLine: true,
          rules: { where: { OR: [{ endDate: null }, { endDate: { gte: today } }] }, select: { startTimes: true } },
        },
      }),
    ]);
    return rows.map((p) => ({
      filters: packageFilters(p, options.filter((o) => o.packageSlug === p.slug)),
      priceUnit: cardPriceUnit(options.filter((o) => o.packageSlug === p.slug)),
      slug: p.slug,
      productNumber: p.productNumber,
      title: p.title,
      tourType: p.tourType ?? undefined,
      location: p.location ?? undefined,
      destinationSlugs: p.destinationSlugs,
      category: p.category as TourCategory,
      image: image(p.imageUrl, p.imageAlt, p.imageWidth, p.imageHeight),
      durationDays: p.durationDays ?? undefined,
      durationNights: p.durationNights ?? undefined,
      durationLabel: p.durationLabel ?? undefined,
      ...discountedPrice(p.price, p.originalPrice, p.discountType, p.discountValue),
      rating: p.rating ?? undefined,
      reviewCount: p.reviewCount ?? undefined,
      groupSize: p.groupSize,
      badge: (p.badge ?? undefined) as TourPackage["badge"],
      summary: p.summary,
      provider: p.provider ?? undefined,
      description: p.description ?? undefined,
      languages: p.languages,
      freeCancellation: p.freeCancellation,
      payLater: p.payLater,
      highlights: p.highlights,
      routeSummary: p.routeSummary ?? undefined,
      itinerary: asArray<NonNullable<TourPackage["itinerary"]>[number]>(p.itinerary),
      includes: p.includes,
      excludes: p.excludes,
      notSuitableFor: p.notSuitableFor,
      whatToBring: p.whatToBring,
      notAllowed: p.notAllowed,
      knowBeforeYouGo: p.knowBeforeYouGo,
      reviewBreakdown: asArray<NonNullable<TourPackage["reviewBreakdown"]>[number]>(p.reviewBreakdown),
      aiReviewSummary: p.aiReviewSummary ?? undefined,
      reviewHighlights: asArray<NonNullable<TourPackage["reviewHighlights"]>[number]>(p.reviewHighlights),
      gallery: asArray<{ url?: string; alt?: string; width?: number; height?: number }>(p.gallery)
        .filter((g) => g.url)
        .map((g) => image(g.url!, g.alt ?? "", g.width, g.height)),
      meetingPoint: p.meetingType
        ? {
            type: p.meetingType as NonNullable<TourPackage["meetingPoint"]>["type"],
            name: p.meetingPointName ?? undefined,
            address: p.meetingPointAddress ?? undefined,
            lat: p.meetingLat ?? undefined,
            lng: p.meetingLng ?? undefined,
            instructions: p.meetingInstructions ?? undefined,
            pickupAreas: p.pickupAreas,
          }
        : undefined,
      cancellationPolicy: (p.cancellationPolicy ?? undefined) as TourPackage["cancellationPolicy"],
      cancellationNotes: p.cancellationNotes ?? undefined,
      keywords: p.keywords,
      foodIncluded: (p.foodIncluded ?? undefined) as TourPackage["foodIncluded"],
      foodDetails: p.foodDetails,
      transportTypes: p.transportTypes,
      guideType: (p.guideType ?? undefined) as TourPackage["guideType"],
      petFriendly: p.petFriendly,
      petPolicy: p.petPolicy ?? undefined,
      guideCertifications: p.guideCertifications,
      bookingQuestions: asArray<{ question?: string; required?: boolean }>(p.bookingQuestions)
        .filter((q) => q.question)
        .map((q) => ({ question: q.question!, required: q.required === true })),
    }));
  },
  ["cms-tour-packages-v3"],
  CACHE,
);

export const getDatabaseExperiences = unstable_cache(
  async (): Promise<Experience[]> => {
    const rows = await prisma.experience.findMany({ where: published, orderBy: { name: "asc" } });
    return rows.map((e) => ({
      slug: e.slug,
      name: e.name,
      category: e.category as TourCategory,
      description: e.description,
      image: image(e.imageUrl, e.imageAlt, e.imageWidth, e.imageHeight),
      tourCount: e.tourCount,
    }));
  },
  ["cms-experiences"],
  CACHE,
);

export const getDatabaseTestimonials = unstable_cache(
  async (): Promise<Testimonial[]> => {
    const rows = await prisma.testimonial.findMany({
      where: published,
      orderBy: { createdAt: "asc" },
      include: { tourPackage: { select: { title: true } } },
    });
    return rows.map((t) => ({
      id: t.id,
      name: t.name,
      country: t.country,
      countryFlag: t.countryFlag,
      avatar: image(t.avatarUrl, t.avatarAlt || t.name, 256, 256),
      quote: t.quote,
      rating: t.rating,
      tripName: t.tourPackage?.title ?? "",
    }));
  },
  ["cms-testimonials"],
  CACHE,
);

export const getDatabaseBlogPosts = unstable_cache(
  async (): Promise<BlogPost[]> => {
    const rows = await prisma.blogPost.findMany({ where: published, orderBy: { publishedAt: "desc" } });
    return rows.map((b) => ({
      slug: b.slug,
      title: b.title,
      excerpt: b.excerpt,
      image: image(b.imageUrl, b.imageAlt, b.imageWidth, b.imageHeight),
      category: b.category,
      readTimeMinutes: b.readTimeMinutes,
      publishedAt: b.publishedAt.toISOString().slice(0, 10),
    }));
  },
  ["cms-blog-posts"],
  CACHE,
);
