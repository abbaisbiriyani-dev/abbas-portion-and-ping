import { MapPin, Navigation } from "lucide-react";
import {
  BRANCHES,
  RESTAURANT_NAME,
  SHORT_NAME,
  TAGLINE,
  branchOrderMessage,
  quickOrderMessage,
  whatsappUrl,
  MENU,
} from "@/lib/restaurant";
import { Logo, OrderLink, Ornament, Reveal, SectionHeading, WhatsAppIcon } from "./shared";
import { NAV_LINKS } from "./Navbar";
import { GoldCorners, Smoke } from "./Smoke";
import hyderabadi from "@/assets/hyderabadi.webp";
import mandi from "@/assets/mandi.webp";
import biriyani from "@/assets/biriyani.webp";
import noodles from "@/assets/noodles.webp";
import burger from "@/assets/burger.webp";
import tandoori from "@/assets/tandoori.webp";
import alfaham from "@/assets/alfaham.webp";

const GENERAL_MESSAGE = `Hello ${SHORT_NAME}! I would like to place an order.`;

export function About() {
  return (
    <section id="about" className="relative isolate overflow-hidden px-4 py-20 sm:px-6 md:py-28">
      <Smoke variant="fog" particles className="-z-10" />
      <GoldCorners />
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        <Reveal className="relative mx-auto w-full max-w-lg">
          <div className="gold-frame">
            <img
              src={alfaham}
              alt="Alfaham grilled chicken with dips"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full rounded-[calc(var(--radius-xl)-1px)] object-cover"
            />
          </div>
          <div className="gold-frame animate-float absolute -right-3 -bottom-8 w-2/5 shadow-[var(--shadow-deep)] sm:-right-8">
            <img
              src={hyderabadi}
              alt="Hyderabadi biryani"
              loading="lazy"
              decoding="async"
              className="aspect-square w-full rounded-[calc(var(--radius-xl)-1px)] object-cover"
            />
          </div>
        </Reveal>
        <Reveal className="flex flex-col items-center text-center lg:items-start lg:text-left" delay={120}>
          <p className="mb-3 text-xs font-semibold tracking-[0.35em] text-gold uppercase">About Us</p>
          <h2 className="text-3xl font-bold sm:text-4xl md:text-5xl">ABOUT ABBAI'S</h2>
          <Ornament className="mt-5" />
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/90">
            Welcome to {RESTAURANT_NAME}, where delicious flavours and memorable food experiences come
            together.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a href="#menu" className="btn-outline-gold">
              View Menu
            </a>
            <OrderLink message={GENERAL_MESSAGE} ariaLabel="Order now on WhatsApp" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Noodles() {
  return (
    <section id="noodles" className="relative isolate overflow-hidden px-4 py-20 sm:px-6 md:py-28">
      <Smoke variant="subtle" className="-z-10" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Wok Fresh" title="Noodles" />
        <Reveal>
          <div className="gold-frame">
            <div className="grid overflow-hidden rounded-[calc(var(--radius-xl)-1px)] bg-card md:grid-cols-2">
              <div className="overflow-hidden">
                <img
                  src={noodles}
                  alt="Noodles lifted from a hot wok"
                  loading="lazy"
                  decoding="async"
                  className="h-64 w-full object-cover object-right transition-transform duration-700 hover:scale-110 md:h-full"
                />
              </div>
              <div className="flex flex-col items-start justify-center gap-5 p-7 sm:p-12">
                <h3 className="text-3xl font-black uppercase sm:text-4xl">Noodles That Hit Different</h3>
                <p className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground">
                  Varieties and prices to be added soon.
                </p>
                <OrderLink message={quickOrderMessage("Noodles")} ariaLabel="Order Noodles on WhatsApp" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Burgers() {
  return (
    <section id="burgers" className="bg-ember-gradient relative isolate overflow-hidden px-4 py-20 sm:px-6 md:py-28">
      <Smoke variant="cinematic" particles className="-z-10" />
      <GoldCorners />
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
        <Reveal className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
          <span className="animate-badge mb-6 inline-flex -rotate-3 items-center rounded-full border-2 border-gold bg-primary px-6 py-2 font-display text-lg font-black tracking-[0.2em] text-gold uppercase shadow-[var(--shadow-gold)]">
            New Launch
          </span>
          <h2 className="text-4xl leading-tight font-black uppercase sm:text-5xl lg:text-6xl">
            Meet Your New <span className="text-gold-gradient">Favourite Burger</span>
          </h2>
          <div className="mt-6 h-1 w-24 bg-gold" />
          <p className="mt-6 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground">
            Burger varieties and prices to be added soon.
          </p>
          <OrderLink
            message={quickOrderMessage("Burger")}
            ariaLabel="Order Burger on WhatsApp"
            className="mt-8 px-10 text-base"
          />
        </Reveal>
        <Reveal className="order-1 lg:order-2" delay={120}>
          <div className="animate-float overflow-hidden rounded-3xl border-2 border-gold shadow-[var(--shadow-deep)]">
            <img
              src={burger}
              alt="Juicy chicken burger with melting cheese"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover object-left transition-transform duration-700 hover:scale-110"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const GALLERY = [
  { src: hyderabadi, label: "Hyderabadi Biryani", className: "sm:col-span-2 sm:row-span-2" },
  { src: mandi, label: "Chicken Mandi", className: "" },
  { src: tandoori, label: "Tandoori Chicken", className: "" },
  { src: alfaham, label: "Alfaham", className: "" },
  { src: biriyani, label: "Chennai Style Biriyani", className: "" },
  { src: noodles, label: "Noodles", className: "" },
  { src: burger, label: "Burgers", className: "sm:col-span-2 lg:col-span-1" },
];

export function Gallery() {
  return (
    <section id="gallery" className="relative isolate overflow-hidden px-4 py-20 sm:px-6 md:py-28">
      <Smoke variant="fog" className="-z-10" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Crave It" title="Food Gallery" />
        <ul className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {GALLERY.map((photo, i) => (
            <li key={photo.label} className={photo.className}>
              <Reveal className="h-full" delay={(i % 4) * 70}>
                <figure className="group relative h-full overflow-hidden rounded-xl border border-border">
                  <img
                    src={photo.src}
                    alt={photo.label}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-115"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-background/90 via-transparent to-transparent" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-3 font-display text-sm font-bold tracking-wide text-foreground transition-colors group-hover:text-gold sm:p-4 sm:text-base">
                    {photo.label}
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Locations() {
  return (
    <section id="locations" className="bg-crimson-gradient relative isolate overflow-hidden px-4 py-20 sm:px-6 md:py-28">
      <Smoke variant="fog" particles className="-z-10" />
      <GoldCorners />
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="Find Us" title="Our Locations">
          Two branches, ready to serve you.
        </SectionHeading>
        <ul className="grid gap-6 md:grid-cols-2">
          {BRANCHES.map((branch, i) => (
            <li key={branch.name}>
              <Reveal delay={i * 120} className="h-full">
                <article className="gold-frame h-full">
                  <div className="flex h-full flex-col gap-5 rounded-[calc(var(--radius-xl)-1px)] bg-card p-7">
                    <div className="flex items-center gap-4">
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-gold">
                        <MapPin className="size-6" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-2xl font-bold text-gold">{branch.name}</h3>
                        <p className="text-sm text-muted-foreground">{RESTAURANT_NAME}</p>
                      </div>
                    </div>
                    <p className="text-foreground/90">
                      {branch.address ?? "Address to be added. Open the map for the exact location."}
                    </p>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-sm text-gold underline underline-offset-4 hover:text-foreground"
                    >
                      {branch.mapsUrl}
                    </a>
                    <div className="mt-auto flex flex-col gap-3">
                      <a
                        href={branch.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Get directions to ${branch.name}`}
                        className="btn-outline-gold w-full"
                      >
                        <Navigation className="size-4" />
                        Get Directions
                      </a>
                      <OrderLink
                        message={branchOrderMessage(branch.name)}
                        label="Order From This Branch"
                        ariaLabel={`Order from ${branch.name} on WhatsApp`}
                        className="w-full whitespace-normal text-center"
                      />
                    </div>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="border-t border-border bg-ember px-4 pt-16 pb-28 sm:px-6 sm:pb-12">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col items-start gap-5">
          <Logo large />
          <p className="font-display text-lg text-gold">{TAGLINE}</p>
          <a
            href={whatsappUrl(GENERAL_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-whatsapp px-5 font-semibold text-whatsapp-foreground transition-transform hover:-translate-y-0.5"
          >
            <WhatsAppIcon />
            Chat on WhatsApp
          </a>
        </div>
        <nav aria-label="Quick links">
          <h3 className="mb-4 text-base font-bold text-gold">Quick Links</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="inline-block py-1 text-foreground/85 hover:text-gold">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Food categories">
          <h3 className="mb-4 text-base font-bold text-gold">Food Categories</h3>
          <ul className="flex flex-col gap-2 text-sm">
            {MENU.map((category) => (
              <li key={category.id}>
                <a href={`#${category.id}`} className="inline-block py-1 text-foreground/85 hover:text-gold">
                  {category.title}
                </a>
              </li>
            ))}
            <li>
              <a href="#noodles" className="inline-block py-1 text-foreground/85 hover:text-gold">
                Noodles
              </a>
            </li>
            <li>
              <a href="#burgers" className="inline-block py-1 text-foreground/85 hover:text-gold">
                Burgers
              </a>
            </li>
          </ul>
        </nav>
        <div>
          <h3 className="mb-4 text-base font-bold text-gold">Our Locations</h3>
          <ul className="flex flex-col gap-3 text-sm">
            {BRANCHES.map((branch) => (
              <li key={branch.name}>
                <a
                  href={branch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 py-1 text-foreground/85 hover:text-gold"
                >
                  <MapPin className="size-4 shrink-0 text-gold" />
                  {branch.name} on Google Maps
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center gap-4 border-t border-border pt-8 text-center">
        <Ornament />
        <p className="text-xs tracking-wider text-muted-foreground">
          © {RESTAURANT_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export function FloatingWhatsApp() {
  return (
    <a
      href={whatsappUrl(GENERAL_MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ABBAI'S on WhatsApp"
      className="fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-[var(--shadow-deep)] transition-transform hover:scale-110 sm:right-6 sm:bottom-6 sm:size-16"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-whatsapp opacity-30" />
      <WhatsAppIcon className="relative size-7 sm:size-8" />
    </a>
  );
}
