import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  isBuiltinImage,
  resolveSiteImage,
  type SiteContent,
  type SiteMenuCategory,
  type SlideSmoke,
} from "@/lib/site-content";

type Client = SupabaseClient<Database>;
type ContentRow = {
  settings: Database["public"]["Tables"]["restaurant_settings"]["Row"] | null;
  categories: Database["public"]["Tables"]["menu_categories"]["Row"][];
  items: Database["public"]["Tables"]["menu_items"]["Row"][];
  options: Database["public"]["Tables"]["menu_item_options"]["Row"][];
  branches: Database["public"]["Tables"]["branches"]["Row"][];
  slides: Database["public"]["Tables"]["hero_slides"]["Row"][];
  gallery: Database["public"]["Tables"]["gallery_images"]["Row"][];
};

export function createPublicContentClient(): Client {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Content service is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function readRows(client: Client): Promise<ContentRow> {
  const [settings, categories, items, options, branches, slides, gallery] = await Promise.all([
    client.from("restaurant_settings").select("*").eq("id", true).maybeSingle(),
    client.from("menu_categories").select("*").order("sort_order").order("id"),
    client.from("menu_items").select("*").order("sort_order").order("id"),
    client.from("menu_item_options").select("*").order("sort_order").order("id"),
    client.from("branches").select("*").order("sort_order").order("id"),
    client.from("hero_slides").select("*").order("sort_order").order("id"),
    client.from("gallery_images").select("*").order("sort_order").order("id"),
  ]);
  const result = { settings, categories, items, options, branches, slides, gallery };
  for (const query of Object.values(result)) {
    if (query.error) throw query.error;
  }
  return {
    settings: settings.data,
    categories: categories.data ?? [],
    items: items.data ?? [],
    options: options.data ?? [],
    branches: branches.data ?? [],
    slides: slides.data ?? [],
    gallery: gallery.data ?? [],
  };
}

async function signStoredImages(client: Client, rows: ContentRow): Promise<Map<string, string>> {
  const paths = [...rows.slides, ...rows.gallery]
    .map((row) => row.image)
    .filter((image) => !isBuiltinImage(image));
  const uniquePaths = [...new Set(paths)];
  const urls = new Map<string, string>();
  if (uniquePaths.length === 0) return urls;
  const { data, error } = await client.storage.from("site-images").createSignedUrls(uniquePaths, 60 * 60);
  if (error) throw error;
  for (const entry of data ?? []) {
    if (entry.path && entry.signedUrl) urls.set(entry.path, entry.signedUrl);
  }
  return urls;
}

export async function loadSiteContent(client: Client): Promise<SiteContent> {
  const rows = await readRows(client);
  if (!rows.settings) throw new Error("Restaurant settings are missing");
  const signedUrls = await signStoredImages(client, rows);
  const imageUrl = (image: string) => isBuiltinImage(image) ? resolveSiteImage(image) : signedUrls.get(image) ?? "";

  const menu: SiteMenuCategory[] = rows.categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    title: category.title,
    note: category.note,
    visible: category.visible,
    sortOrder: category.sort_order,
    items: rows.items
      .filter((item) => item.category_id === category.id)
      .map((item) => ({
        id: item.id,
        name: item.name,
        visible: item.visible,
        sortOrder: item.sort_order,
        options: rows.options
          .filter((option) => option.item_id === item.id)
          .map((option) => ({
            id: option.id,
            portion: option.portion === "" ? null : option.portion as "Qtr" | "Half" | "Full",
            price: option.price,
            sortOrder: option.sort_order,
          })),
      })),
  }));

  return {
    whatsappNumber: rows.settings.whatsapp_number,
    menu,
    branches: rows.branches.map((branch) => ({
      id: branch.id,
      name: branch.name,
      address: branch.address,
      mapsUrl: branch.maps_url,
      visible: branch.visible,
      sortOrder: branch.sort_order,
    })),
    slides: rows.slides.map((slide) => ({
      id: slide.id,
      dish: slide.dish,
      heading: slide.heading,
      description: slide.description,
      price: slide.price,
      image: slide.image,
      imageUrl: imageUrl(slide.image),
      alt: slide.alt,
      badge: slide.badge,
      smoke: slide.smoke as SlideSmoke,
      visible: slide.visible,
      sortOrder: slide.sort_order,
    })),
    gallery: rows.gallery.map((photo) => ({
      id: photo.id,
      image: photo.image,
      imageUrl: imageUrl(photo.image),
      label: photo.label,
      visible: photo.visible,
      sortOrder: photo.sort_order,
    })),
  };
}
