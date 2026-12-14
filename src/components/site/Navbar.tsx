import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SHORT_NAME } from "@/lib/restaurant";
import { Logo, OrderLink } from "./shared";

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  { label: "Menu", href: "#menu" },
  { label: "Biryani", href: "#biriyani" },
  { label: "Mandi", href: "#mandi" },
  { label: "Tandoor", href: "#tandoor" },
  { label: "Noodles", href: "#noodles" },
  { label: "Burgers", href: "#burgers" },
  { label: "Locations", href: "#locations" },
  { label: "Contact", href: "#contact" },
] as const;

const ORDER_MESSAGE = `Hello ${SHORT_NAME}! I would like to place an order.`;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled || open
          ? "border-b border-border bg-background/90 shadow-lg backdrop-blur-md"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-20">
        <a href="#home" aria-label="ABBAI'S home" onClick={() => setOpen(false)}>
          <Logo />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-5 xl:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-sm font-medium tracking-wide text-foreground/90 transition-colors after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform hover:text-gold hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <OrderLink
            message={ORDER_MESSAGE}
            ariaLabel="Order now on WhatsApp"
            className="hidden min-h-11 px-5 py-2 sm:inline-flex"
          />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-gold/50 text-gold transition-colors hover:bg-gold hover:text-accent-foreground xl:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-border bg-background/98 xl:hidden"
      >
        <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col px-4 py-4 sm:px-6">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="animate-rise border-b border-border/60 py-3.5 font-display text-lg tracking-wide text-foreground hover:text-gold"
              style={{ animationDelay: `${index * 35}ms` }}
            >
              {link.label}
            </a>
          ))}
          <OrderLink message={ORDER_MESSAGE} ariaLabel="Order now on WhatsApp" className="mt-5 w-full" />
        </nav>
      </div>
    </header>
  );
}
