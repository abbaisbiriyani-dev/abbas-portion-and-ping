// Everything the restaurant owner supplied lives here: name, WhatsApp number, menu, branches.
// Nothing in this file is invented; items still waiting on the owner are marked as such.

export const RESTAURANT_NAME = "ABBAI'S BIRIYANI & MANDI RESTAURANT";
export const SHORT_NAME = "ABBAI'S";
/** Tagline printed on the restaurant's menus. */
export const TAGLINE = "Good Food... Great Mood...";

/** WhatsApp number with country code, digits only. */
export const WHATSAPP_NUMBER = "919003873266";

export type Portion = "Qtr" | "Half" | "Full";

export type PriceOption = {
  /** null means the dish has one price and no portion choice. */
  portion: Portion | null;
  price: number;
};

export type MenuItem = {
  name: string;
  options: PriceOption[];
};

export type MenuCategory = {
  id: "tandoor" | "biriyani" | "mandi";
  title: string;
  note?: string;
  items: MenuItem[];
};

const portions = (qtr: number, half: number, full: number): PriceOption[] => [
  { portion: "Qtr", price: qtr },
  { portion: "Half", price: half },
  { portion: "Full", price: full },
];

const single = (price: number): PriceOption[] => [{ portion: null, price }];

export const MENU: MenuCategory[] = [
  {
    id: "tandoor",
    title: "Tandoor Items",
    items: [
      { name: "Tandoori Chicken", options: portions(100, 200, 400) },
      { name: "Green Chicken Tandoori", options: portions(130, 260, 480) },
      { name: "Malai Chicken Tandoori", options: portions(130, 260, 480) },
      { name: "Alfaham Chicken", options: portions(130, 260, 480) },
      { name: "Pepper Alfaham Chicken", options: portions(130, 260, 480) },
      { name: "Red Chilli Alfaham", options: portions(130, 260, 480) },
      { name: "Honey Garlic Alfaham", options: portions(150, 280, 520) },
      { name: "Garlic Alfaham", options: portions(150, 280, 520) },
      { name: "Juicy Alfaham", options: portions(150, 280, 520) },
      { name: "Kanthari Chicken", options: portions(150, 280, 520) },
      { name: "Grilled Chicken", options: portions(120, 240, 440) },
      { name: "Tandoori Tikka (6 pcs)", options: single(220) },
      { name: "Chicken Kanthari", options: portions(150, 280, 550) },
      { name: "Peri Peri Alfaham", options: portions(140, 270, 520) },
    ],
  },
  {
    id: "biriyani",
    title: "Chennai Style Biriyani",
    items: [
      { name: "Chicken Biriyani Mini", options: single(110) },
      { name: "Chicken Biriyani Regular", options: single(150) },
      { name: "Mixed Chicken Biriyani", options: single(150) },
      { name: "1kg Chicken Biriyani", options: single(180) },
      { name: "1kg Chicken 65 Biriyani", options: single(199) },
      { name: "Chicken 65 Biriyani", options: single(130) },
      { name: "Egg Biriyani", options: single(90) },
      { name: "Plain Biriyani", options: single(80) },
    ],
  },
  {
    id: "mandi",
    title: "Mandi",
    note: "RICE IS UNLIMITED BUT NO SHARING",
    items: [
      { name: "Alfaham Chicken Mandi", options: portions(220, 420, 850) },
      { name: "Tandoori Chicken Mandi", options: portions(220, 420, 850) },
      { name: "Shawaya Chicken Mandi", options: portions(220, 420, 850) },
      { name: "Barbecue Chicken Mandi", options: portions(220, 420, 850) },
      { name: "Honey Alfaham Chicken Mandi", options: portions(240, 450, 900) },
      { name: "Juicy Chicken Mandi", options: portions(250, 480, 920) },
      { name: "Kanthari Chicken Mandi", options: portions(250, 480, 920) },
    ],
  },
];

export type Branch = {
  name: string;
  /** null until the owner supplies it. */
  address: string | null;
  mapsUrl: string;
};

export const BRANCHES: Branch[] = [
  { name: "Branch 1", address: null, mapsUrl: "https://share.google/Cxipz5F3yePz2l5LC" },
  { name: "Branch 2", address: null, mapsUrl: "https://share.google/1J8x6HNl8mi2JxEZV" },
];

export const formatPrice = (price: number) => `₹${price}`;

/** Official WhatsApp click-to-chat link with the message already typed. */
export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Message for the big promotional buttons: one dish, optional price. */
export function quickOrderMessage(dish: string, price?: number): string {
  const priced = price === undefined ? dish : `${dish} – ${formatPrice(price)}`;
  return `Hello ${SHORT_NAME}! I would like to order ${priced}.`;
}

/** Message for a menu card: dish, portion, quantity, price and restaurant name. */
export function menuOrderMessage(order: {
  name: string;
  portion: Portion | null;
  price: number;
  quantity: number;
}): string {
  const dish = order.portion ? `${order.name} (${order.portion})` : order.name;
  const lines = [
    `Hello ${RESTAURANT_NAME}! I would like to order:`,
    `${dish} × ${order.quantity} – ${formatPrice(order.price)} each`,
  ];
  if (order.quantity > 1) lines.push(`Total: ${formatPrice(order.price * order.quantity)}`);
  return lines.join("\n");
}

export function branchOrderMessage(branch: string): string {
  return `Hello ${SHORT_NAME}! I would like to order from ${branch}.`;
}
