/**
 * Website content comes from the tables managed in /admin/content. If a query fails, or a
 * content type has no published entries yet, the sample data in src/lib/data is shown instead.
 */
import { destinations } from "@/lib/data/destinations";
import { packages } from "@/lib/data/packages";
import { experiences } from "@/lib/data/experiences";
import { testimonials } from "@/lib/data/testimonials";
import { blogPosts } from "@/lib/data/blog";
import { galleryFromPackages } from "@/lib/gallery";
import { stats, whyChooseUs, travelProcess } from "@/lib/data/stats";
import {
  getDatabaseBlogPosts,
  getDatabaseDestinations,
  getDatabaseExperiences,
  getDatabasePackages,
  getDatabaseTestimonials,
} from "@/lib/content/database";
import type { BlogPost, Destination, Experience, TourPackage, Testimonial } from "@/types";

async function fromDatabase<T>(load: () => Promise<T[]>, fallback: T[]): Promise<T[]> {
  try {
    const result = await load();
    return result.length > 0 ? result : fallback;
  } catch (error) {
    console.error("Content database query failed, using local fallback data:", error);
    return fallback;
  }
}

export async function getDestinations() {
  return fromDatabase<Destination>(getDatabaseDestinations, destinations);
}

export async function getFeaturedDestinations() {
  const all = await getDestinations();
  return all.filter((d) => d.featured);
}

export async function getFeaturedPackages() {
  return fromDatabase<TourPackage>(getDatabasePackages, packages);
}

export async function getPackageBySlug(slug: string) {
  const all = await getFeaturedPackages();
  return all.find((p) => p.slug === slug);
}

export async function getExperiences() {
  return fromDatabase<Experience>(getDatabaseExperiences, experiences);
}

export async function getTestimonials() {
  return fromDatabase<Testimonial>(getDatabaseTestimonials, testimonials);
}

export async function getLatestBlogPosts(limit = 3) {
  const all = await fromDatabase<BlogPost>(getDatabaseBlogPosts, blogPosts);
  return all.slice(0, limit);
}

export async function getGalleryImages() {
  return galleryFromPackages(await getFeaturedPackages());
}

// Not managed in the admin area — local data only.
export async function getStats() {
  return stats;
}

export async function getWhyChooseUs() {
  return whyChooseUs;
}

export async function getTravelProcess() {
  return travelProcess;
}
