import { describe, expect, it } from "vitest";
import { MENU, menuOrderMessage, quickOrderMessage, whatsappUrl } from "@/lib/restaurant";

const prices = (category: string, item: string) =>
  MENU.find((c) => c.id === category)
    ?.items.find((i) => i.name === item)
    ?.options.map((o) => [o.portion, o.price]);

describe("menu prices match the restaurant's menu", () => {
  it("tandoor portions", () => {
    expect(prices("tandoor", "Tandoori Chicken")).toEqual([["Qtr", 100], ["Half", 200], ["Full", 400]]);
    expect(prices("tandoor", "Chicken Kanthari")).toEqual([["Qtr", 150], ["Half", 280], ["Full", 550]]);
    expect(prices("tandoor", "Peri Peri Alfaham")).toEqual([["Qtr", 140], ["Half", 270], ["Full", 520]]);
  });

  it("Tandoori Tikka has a single price and no portions", () => {
    expect(prices("tandoor", "Tandoori Tikka (6 pcs)")).toEqual([[null, 220]]);
  });

  it("biriyani prices", () => {
    expect(prices("biriyani", "Chicken Biriyani Mini")).toEqual([[null, 110]]);
    expect(prices("biriyani", "1kg Chicken 65 Biriyani")).toEqual([[null, 199]]);
    expect(prices("biriyani", "Plain Biriyani")).toEqual([[null, 80]]);
  });

  it("mandi portions and the rice statement", () => {
    expect(prices("mandi", "Alfaham Chicken Mandi")).toEqual([["Qtr", 220], ["Half", 420], ["Full", 850]]);
    expect(prices("mandi", "Kanthari Chicken Mandi")).toEqual([["Qtr", 250], ["Half", 480], ["Full", 920]]);
    expect(MENU.find((c) => c.id === "mandi")?.note).toBe("RICE IS UNLIMITED BUT NO SHARING");
  });

  it("has every item from the three menus", () => {
    expect(MENU.map((c) => c.items.length)).toEqual([14, 8, 7]);
  });
});

describe("WhatsApp order messages", () => {
  it("promotional dishes use the owner's wording", () => {
    expect(quickOrderMessage("Hyderabadi Biryani", 180)).toBe(
      "Hello ABBAI'S! I would like to order Hyderabadi Biryani – ₹180.",
    );
    expect(quickOrderMessage("Noodles")).toBe("Hello ABBAI'S! I would like to order Noodles.");
  });

  it("menu orders carry dish, portion, quantity, price and restaurant name", () => {
    const message = menuOrderMessage({ name: "Juicy Chicken Mandi", portion: "Half", price: 480, quantity: 2 });
    expect(message).toContain("ABBAI'S BIRIYANI & MANDI RESTAURANT");
    expect(message).toContain("Juicy Chicken Mandi (Half) × 2 – ₹480 each");
    expect(message).toContain("Total: ₹960");
  });

  it("links use WhatsApp click-to-chat with the message encoded", () => {
    const url = whatsappUrl("Hello & welcome");
    expect(url.startsWith("https://wa.me/919003873266?")).toBe(true);
    expect(url.endsWith("?text=Hello%20%26%20welcome")).toBe(true);
  });
});
