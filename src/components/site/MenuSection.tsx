import { useMemo, useState } from "react";
import { Smoke } from "./Smoke";
import { Minus, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { MENU, formatPrice, menuOrderMessage, type MenuCategory, type MenuItem } from "@/lib/restaurant";
import { OrderLink, Ornament, Reveal, SectionHeading } from "./shared";
import tandoori from "@/assets/tandoori.webp";
import biriyani from "@/assets/biriyani.webp";
import mandi from "@/assets/mandi.webp";

const CATEGORY_IMAGE: Record<MenuCategory["id"], { src: string; alt: string }> = {
  tandoor: { src: tandoori, alt: "Tandoori chicken on a sizzler plate" },
  biriyani: { src: biriyani, alt: "Chennai style chicken biriyani" },
  mandi: { src: mandi, alt: "Chicken mandi platter" },
};

function MenuCard({ item }: { item: MenuItem }) {
  const [selected, setSelected] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const option = item.options[selected] ?? item.options[0];
  if (!option) return null;
  const hasPortions = item.options.length > 1;

  return (
    <article className="gold-frame h-full transition-transform duration-300 hover:-translate-y-1">
      <div className="flex h-full flex-col gap-4 rounded-[calc(var(--radius-xl)-1px)] bg-card p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <h4 className="min-w-0 font-display text-lg leading-snug font-bold text-foreground">{item.name}</h4>
          <p className="shrink-0 font-display text-2xl font-black text-gold" aria-live="polite">
            {formatPrice(option.price)}
          </p>
        </div>

        {hasPortions ? (
          <div role="radiogroup" aria-label={`Portion for ${item.name}`} className="grid grid-cols-3 gap-2">
            {item.options.map((choice, i) => (
              <button
                key={choice.portion}
                type="button"
                role="radio"
                aria-checked={i === selected}
                onClick={() => setSelected(i)}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center rounded-lg border px-1 py-1.5 text-xs font-semibold tracking-wide uppercase transition-colors",
                  i === selected
                    ? "border-gold bg-gold text-accent-foreground"
                    : "border-border text-muted-foreground hover:border-gold hover:text-gold",
                )}
              >
                {choice.portion}
                <span className="text-sm font-bold normal-case">{formatPrice(choice.price)}</span>
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center rounded-full border border-border">
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              disabled={quantity <= 1}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              className="flex size-11 items-center justify-center rounded-full text-gold transition-colors hover:bg-muted disabled:opacity-40"
            >
              <Minus className="size-4" />
            </button>
            <span className="w-8 text-center text-base font-bold" aria-label={`Quantity ${quantity}`}>
              {quantity}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              disabled={quantity >= 20}
              onClick={() => setQuantity((value) => Math.min(20, value + 1))}
              className="flex size-11 items-center justify-center rounded-full text-gold transition-colors hover:bg-muted disabled:opacity-40"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <OrderLink
            message={menuOrderMessage({
              name: item.name,
              portion: option.portion,
              price: option.price,
              quantity,
            })}
            ariaLabel={`Order ${item.name} on WhatsApp`}
            className="min-h-11 flex-1 px-4 py-2 text-xs"
          />
        </div>
      </div>
    </article>
  );
}

export function MenuSection() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();

  const categories = useMemo(
    () =>
      MENU.map((category) => ({
        ...category,
        visible: term
          ? category.items.filter((item) => item.name.toLowerCase().includes(term))
          : category.items,
      })),
    [term],
  );
  const totalVisible = categories.reduce((sum, category) => sum + category.visible.length, 0);

  return (
    <section id="menu" className="bg-crimson-gradient relative isolate overflow-hidden px-4 py-20 sm:px-6 md:py-28">
      {/* Smoke only behind the heading: the menu itself stays clear to read. */}
      <Smoke variant="mist" particles className="-z-10 bottom-auto h-[42rem]" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Digital Menu" title="Our Menu">
          Pick your dish, choose the portion and quantity, and order straight on WhatsApp.
        </SectionHeading>

        <Reveal className="mx-auto mb-12 flex max-w-3xl flex-col gap-4">
          <label className="relative block">
            <span className="sr-only">Search the menu</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gold" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the menu…"
              className="h-14 w-full rounded-full border border-input bg-background/60 pr-5 pl-12 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            />
          </label>
          <div className="flex flex-wrap justify-center gap-2">
            {MENU.map((category) => (
              <a key={category.id} href={`#${category.id}`} className="btn-outline-gold min-h-11 px-4 py-2 text-xs">
                {category.title}
              </a>
            ))}
          </div>
        </Reveal>

        {totalVisible === 0 ? (
          <p role="status" className="py-10 text-center text-lg text-muted-foreground">
            No dishes match “{query.trim()}”.
          </p>
        ) : null}

        <div className="flex flex-col gap-20">
          {categories.map((category) =>
            category.visible.length === 0 ? null : (
              <div key={category.id} id={category.id} className="scroll-mt-24">
                <Reveal>
                  <div className="relative mb-8 overflow-hidden rounded-2xl border border-border">
                    <img
                      src={CATEGORY_IMAGE[category.id].src}
                      alt={CATEGORY_IMAGE[category.id].alt}
                      loading="lazy"
                      decoding="async"
                      className="h-44 w-full object-cover sm:h-56"
                    />
                    <div className="absolute inset-0 bg-linear-to-r from-background via-background/75 to-transparent" />
                    <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10">
                      <h3 className="text-3xl font-black text-gold-gradient uppercase sm:text-5xl">
                        {category.title}
                      </h3>
                      <Ornament className="mt-3 w-40" />
                    </div>
                  </div>
                  {category.note ? (
                    <p className="mb-8 rounded-xl border-2 border-gold bg-primary px-4 py-4 text-center font-display text-lg font-black tracking-wider text-gold sm:text-2xl">
                      {category.note}
                    </p>
                  ) : null}
                </Reveal>
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {category.visible.map((item, i) => (
                    <li key={item.name}>
                      <Reveal className="h-full" delay={(i % 3) * 80}>
                        <MenuCard item={item} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
