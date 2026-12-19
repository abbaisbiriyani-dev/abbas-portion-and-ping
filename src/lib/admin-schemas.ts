import { z } from "zod";

const id = z.string().uuid();
const optionalId = z.string().uuid().optional();
const requiredText = z.string().trim().min(1).max(180);
const optionalText = z.string().trim().max(1000);
const sortOrder = z.number().int().min(0).max(100000);

export const settingsSchema = z.object({
  whatsappNumber: z.string().trim().regex(/^\d{8,15}$/, "Use 8–15 digits, including the country code"),
});

export const categorySchema = z.object({
  id,
  title: requiredText,
  note: optionalText,
  visible: z.boolean(),
});

export const menuOptionSchema = z.object({
  portion: z.enum(["", "Qtr", "Half", "Full"]),
  price: z.number().int().min(0).max(1000000),
});

export const menuItemSchema = z.object({
  id: optionalId,
  categoryId: id,
  name: requiredText,
  visible: z.boolean(),
  sortOrder,
  options: z.array(menuOptionSchema).min(1).max(4),
});

export const branchSchema = z.object({
  id: optionalId,
  name: requiredText,
  address: optionalText,
  mapsUrl: z.string().trim().url().max(1000),
  visible: z.boolean(),
  sortOrder,
});

export const slideSchema = z.object({
  id: optionalId,
  dish: requiredText,
  heading: requiredText,
  description: optionalText,
  price: z.number().int().min(0).max(1000000).nullable(),
  image: z.string().trim().min(1).max(1000),
  alt: requiredText,
  badge: z.string().trim().max(80),
  smoke: z.enum(["steam", "thick", "swirl", "subtle", "cinematic"]),
  visible: z.boolean(),
  sortOrder,
});

export const galleryImageSchema = z.object({
  id: optionalId,
  image: z.string().trim().min(1).max(1000),
  label: requiredText,
  visible: z.boolean(),
  sortOrder,
});

export const deleteSchema = z.object({ id });

export type SettingsInput = z.infer<typeof settingsSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type MenuItemInput = z.infer<typeof menuItemSchema>;
export type BranchInput = z.infer<typeof branchSchema>;
export type SlideInput = z.infer<typeof slideSchema>;
export type GalleryImageInput = z.infer<typeof galleryImageSchema>;
