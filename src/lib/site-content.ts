import { BRANCHES, MENU, WHATSAPP_NUMBER, type Portion } from "@/lib/restaurant";
import hyderabadi from "@/assets/hyderabadi.webp";
import mandi from "@/assets/mandi.webp";
import biriyani from "@/assets/biriyani.webp";
import noodles from "@/assets/noodles.webp";
import burger from "@/assets/burger.webp";
import tandoori from "@/assets/tandoori.webp";
import alfaham from "@/assets/alfaham.webp";

export type SlideSmoke = "steam" | "thick" | "swirl" | "subtle" | "cinematic";

export type SiteMenuOption = {
  id: string;
  portion: Portion | null;
  price: number;
  sortOrder: number;
};

export type SiteMenuItem = {
  id: string;
  name: string;
  visible: boolean;
  sortOrder: number;
  options: SiteMenuOption[];
};

export type SiteMenuCategory = {
  id: string;
  slug: string;
  title: string;
  note: string | null;
  visible: boolean;
  sortOrder: number;
  items: SiteMenuItem[];
};

export type SiteBranch = {
  id: string;
  name: string;
  address: string | null;
  mapsUrl: string;
  visible: boolean;
  sortOrder: number;
};

export type SiteSlide = {
  id: string;
  dish: string;
  heading: string;
  description: string | null;
  price: number | null;
  /** Built-in image key or private storage path; retained when editing other fields. */
  image: string;
  /** A bundled image URL or a temporary signed URL for a stored upload. */
  imageUrl: string;
  alt: string;
  badge: string | null;
  smoke: SlideSmoke;
  visible: boolean;
  sortOrder: number;
};

export type SiteGalleryImage = {
  id: string;
  image: string;
  imageUrl: string;
  label: string;
  visible: boolean;
  sortOrder: number;
};

export type SiteContent = {
  whatsappNumber: string;
  menu: SiteMenuCategory[];
  branches: SiteBranch[];
  slides: SiteSlide[];
  gallery: SiteGalleryImage[];
};

const BUILTIN_IMAGES: Record<string, string> = {
  hyderabadi,
  mandi,
  biriyani,
  noodles,
  burger,
  tandoori,
  alfaham,
};

export function isBuiltinImage(image: string): boolean {
  return image.startsWith("builtin:");
}

export function resolveSiteImage(image: string): string {
  if (!isBuiltinImage(image)) return image;
  const key = image.slice("builtin:".length);
  return BUILTIN_IMAGES[key] ?? hyderabadi;
}

const FALLBACK_SLIDES: Array<Omit<SiteSlide, "id" | "imageUrl" | "visible" | "sortOrder">> = [
  {
    dish: "Hyderabadi Biryani",
    heading: "Authentic Hyderabadi Biryani",
    description: "Experience the royal taste of delicious biryani.",
    price: 180,
    image: "builtin:hyderabadi",
    alt: "Steaming Hyderabadi chicken biryani in a copper pot",
    badge: null,
    smoke: "steam",
  },
  {
    dish: "Mandi",
    heading: "The Ultimate Mandi Experience",
    description: "Rich flavours. Delicious moments.",
    price: 220,
    image: "builtin:mandi",
    alt: "Chicken mandi platter with rice and grilled chicken",
    badge: null,
    smoke: "thick",
  },
  {
    dish: "Biryani",
    heading: "Delicious Biriyani",
    description: "Your favourite taste, made memorable.",
    price: 140,
    image: "builtin:biriyani",
    alt: "Chennai style chicken biriyani served on a banana leaf",
    badge: null,
    smoke: "swirl",
  },
  {
    dish: "Noodles",
    heading: "Noodles That Hit Different",
    description: null,
    price: null,
    image: "builtin:noodles",
    alt: "Noodles lifted from a hot wok",
    badge: null,
    smoke: "subtle",
  },
  {
    dish: "Burger",
    heading: "Meet Your New Favourite Burger",
    description: null,
    price: null,
    image: "builtin:burger",
    alt: "Juicy chicken burger with melting cheese",
    badge: "New Launch",
    smoke: "cinematic",
  },
];

const GALLERY_SEED = [
  ["builtin:hyderabadi", "Hyderabadi Biryani"],
  ["builtin:mandi", "Chicken Mandi"],
  ["builtin:tandoori", "Tandoori Chicken"],
  ["builtin:alfaham", "Alfaham"],
  ["builtin:biriyani", "Chennai Style Biriyani"],
  ["builtin:noodles", "Noodles"],
  ["builtin:burger", "Burgers"],
] as const;

/** Keeps the public restaurant page available if the content service is temporarily unavailable. */
export const FALLBACK_SITE_CONTENT: SiteContent = {
  whatsappNumber: WHATSAPP_NUMBER,
  menu: MENU.map((category, categoryIndex) => ({
    id: `fallback-${category.id}`,
    slug: category.id,
    title: category.title,
    note: category.note ?? null,
    visible: true,
    sortOrder: categoryIndex * 100,
    items: category.items.map((item, itemIndex) => ({
      id: `fallback-${category.id}-${itemIndex}`,
      name: item.name,
      visible: true,
      sortOrder: itemIndex * 10,
      options: item.options.map((option, optionIndex) => ({
        id: `fallback-option-${category.id}-${itemIndex}-${optionIndex}`,
        portion: option.portion,
        price: option.price,
        sortOrder: optionIndex * 10,
      })),
    })),
  })),
  branches: BRANCHES.map((branch, index) => ({
    id: `fallback-branch-${index}`,
    name: branch.name,
    address: branch.address,
    mapsUrl: branch.mapsUrl,
    visible: true,
    sortOrder: index * 10,
  })),
  slides: FALLBACK_SLIDES.map((slide, index) => ({
    ...slide,
    id: `fallback-slide-${index}`,
    imageUrl: resolveSiteImage(slide.image),
    visible: true,
    sortOrder: index * 10,
  })),
  gallery: GALLERY_SEED.map(([image, label], index) => ({
    id: `fallback-gallery-${index}`,
    image,
    imageUrl: resolveSiteImage(image),
    label,
    visible: true,
    sortOrder: index * 10,
  })),
};
