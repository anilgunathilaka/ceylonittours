import { experiencePhoto, unsplash } from "@/lib/images";
import type { Experience } from "@/types";

export const experiences: Experience[] = [
  {
    slug: "wildlife-safaris",
    name: "Wildlife Safaris",
    category: "Wildlife",
    description: "Leopards, elephants, and sloth bears across Sri Lanka's national parks.",
    image: {
      url: unsplash(experiencePhoto.safariElephant, 1200, 900),
      alt: "Wild elephant walking past a safari jeep in Sri Lanka",
      width: 1200,
      height: 900,
    },
    tourCount: 22,
  },
  {
    slug: "hill-country-tea",
    name: "Hill Country & Tea",
    category: "Hill Country",
    description: "Misty highland estates, scenic rail, and the world's finest Ceylon tea.",
    image: {
      url: unsplash(experiencePhoto.teaPlantation, 1200, 900),
      alt: "Winding road through green tea plantations in the Sri Lankan hills",
      width: 1200,
      height: 900,
    },
    tourCount: 19,
  },
  {
    slug: "cultural-triangle",
    name: "Cultural Triangle",
    category: "Culture",
    description: "Ancient citadels, sacred temples, and 2,000 years of living heritage.",
    image: {
      url: unsplash(experiencePhoto.sigiriyaAerial, 1200, 900),
      alt: "Sigiriya rock fortress rising above the forest",
      width: 1200,
      height: 900,
    },
    tourCount: 27,
  },
  {
    slug: "beaches-surfing",
    name: "Beaches & Surfing",
    category: "Beaches",
    description: "Palm-fringed coastlines, whale watching, and world-class surf breaks.",
    image: {
      url: unsplash(experiencePhoto.mataraBeach, 1200, 900),
      alt: "Waves, rocks and palm trees on the coast at Matara",
      width: 1200,
      height: 900,
    },
    tourCount: 24,
  },
  {
    slug: "adventure-hiking",
    name: "Adventure & Hiking",
    category: "Adventure",
    description: "Sunrise summit hikes, white-water rafting, and jungle trekking.",
    image: {
      url: unsplash(experiencePhoto.ellaViewpoint, 1200, 900),
      alt: "Hiker resting on a rock above the green mountains of Ella",
      width: 1200,
      height: 900,
    },
    tourCount: 15,
  },
  {
    slug: "ayurveda-wellness",
    name: "Ayurveda & Wellness",
    category: "Wellness",
    description: "Traditional healing, sunrise yoga, and beachfront restoration retreats.",
    image: {
      url: unsplash(experiencePhoto.herbalSpa, 1200, 900),
      alt: "Tray with a herbal massage compress, oils and flowers",
      width: 1200,
      height: 900,
    },
    tourCount: 11,
  },
];
