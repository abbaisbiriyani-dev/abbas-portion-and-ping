import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice, quickOrderMessage } from "@/lib/restaurant";
import { OrderLink } from "./shared";
import { Smoke, type SmokeVariant } from "./Smoke";
import hyderabadi from "@/assets/hyderabadi.webp";
import mandi from "@/assets/mandi.webp";
import biriyani from "@/assets/biriyani.webp";
import noodles from "@/assets/noodles.webp";
import burger from "@/assets/burger.webp";

type Slide = {
  dish: string;
  heading: string;
  description?: string;
  price?: number;
  image: string;
  alt: string;
  badge?: string;
  smoke: SmokeVariant;
};

const SLIDES: Slide[] = [
  {
    dish: "Hyderabadi Biryani",
    heading: "Authentic Hyderabadi Biryani",
    description: "Experience the royal taste of delicious biryani.",
    price: 180,
    image: hyderabadi,
    alt: "Steaming Hyderabadi chicken biryani in a copper pot",
    smoke: "steam",
  },
  {
    dish: "Mandi",
    heading: "The Ultimate Mandi Experience",
    description: "Rich flavours. Delicious moments.",
    price: 220,
    image: mandi,
    alt: "Chicken mandi platter with rice and grilled chicken",
    smoke: "thick",
  },
  {
    dish: "Biryani",
    heading: "Delicious Biriyani",
    description: "Your favourite taste, made memorable.",
    price: 140,
    image: biriyani,
    alt: "Chennai style chicken biriyani served on a banana leaf",
    smoke: "swirl",
  },
  {
    dish: "Noodles",
    heading: "Noodles That Hit Different",
    image: noodles,
    alt: "Noodles lifted from a hot wok",
    smoke: "subtle",
  },
  {
    dish: "Burger",
    heading: "Meet Your New Favourite Burger",
    image: burger,
    alt: "Juicy chicken burger with melting cheese",
    smoke: "cinematic",
    badge: "New Launch",
  },
];

const AUTOPLAY_MS = 4000;
const SWIPE_THRESHOLD = 50;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ startX: number; startY: number; active: boolean; moved: boolean } | null>(null);
  const count = SLIDES.length;

  const goTo = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const playing = !stopped && !engaged && !dragging && !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => goTo(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [playing, index, goTo]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = { startX: event.clientX, startY: event.clientY, active: false, moved: false };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      state.active = true;
      state.moved = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDragX(dx);
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    if (state.active) {
      const dx = event.clientX - state.startX;
      if (dx <= -SWIPE_THRESHOLD) goTo(index + 1);
      else if (dx >= SWIPE_THRESHOLD) goTo(index - 1);
    }
    setDragging(false);
    setDragX(0);
    // Keep "moved" for the click that follows a drag, then forget it.
    window.setTimeout(() => {
      drag.current = null;
    }, 0);
  };

  const swallowClickAfterDrag = (event: React.MouseEvent) => {
    if (drag.current?.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") goTo(index + 1);
    if (event.key === "ArrowLeft") goTo(index - 1);
  };

  const trackClass = cn(
    "absolute inset-0 flex will-change-transform",
    !dragging && "transition-transform duration-[900ms] ease-[cubic-bezier(0.65,0,0.2,1)]",
  );
  const trackStyle = { transform: `translate3d(calc(${-index * 100}% + ${dragX}px), 0, 0)` };

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured dishes"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-ember select-none"
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocusCapture={() => setEngaged(true)}
      onBlurCapture={() => setEngaged(false)}
      onKeyDown={onKeyDown}
    >
      <div
        className={cn("absolute inset-0 touch-pan-y", dragging ? "cursor-grabbing" : "cursor-grab")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={swallowClickAfterDrag}
      >
        {/* Back: the photos, each with the steam of its own dish. */}
        <div className={trackClass} style={trackStyle}>
          {SLIDES.map((slide, i) => {
            const active = i === index;
            // Only the slide on screen and its neighbours carry smoke, to keep it light.
            const distance = Math.abs(i - index);
            const near = Math.min(distance, count - distance) <= 1;
            return (
              <div key={slide.dish} aria-hidden={!active} className="relative h-full w-full shrink-0 overflow-hidden">
                {/* Parallax: the photo travels a little slower than its slide. */}
                <div
                  className={cn(
                    "absolute inset-y-0 -inset-x-[12%]",
                    !dragging && "transition-transform duration-[900ms] ease-[cubic-bezier(0.65,0,0.2,1)]",
                  )}
                  style={{ transform: `translate3d(${(i - index) * -10}%, 0, 0)` }}
                >
                  <img
                    key={active ? "on" : "off"}
                    src={slide.image}
                    alt={slide.alt}
                    draggable={false}
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    decoding="async"
                    className={cn(
                      "h-full w-full object-cover object-[68%_30%] lg:object-center",
                      active && "animate-kenburns",
                    )}
                  />
                </div>
                {near ? <Smoke variant={slide.smoke} focused glow /> : null}
                <div className="hero-shade absolute inset-0" />
              </div>
            );
          })}
        </div>

        {/* Middle: rolling smoke that frames the dish and keeps moving while the dishes change. */}
        <Smoke variant="frame" particles />

        {/* Front: headings, prices and order buttons, always above the smoke. */}
        <div className={trackClass} style={trackStyle}>
          {SLIDES.map((slide, i) => {
            const active = i === index;
            return (
              <div
                key={slide.dish}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${slide.dish}`}
                aria-hidden={!active}
                className="relative h-full w-full shrink-0 overflow-hidden"
              >
                {slide.badge ? (
                  <div className="animate-badge absolute top-24 right-4 flex size-24 -rotate-12 items-center justify-center rounded-full border-2 border-gold bg-primary text-center font-display text-sm leading-tight font-black tracking-wider text-gold uppercase shadow-[var(--shadow-gold)] sm:right-10 sm:size-32 sm:text-lg lg:top-32 lg:right-24">
                    {slide.badge}
                  </div>
                ) : null}

                <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-7xl flex-col px-5 pb-28 sm:px-8 lg:inset-y-0 lg:justify-center lg:pb-0">
                  <div key={active ? "on" : "off"} className={cn("text-scrim max-w-xl", !active && "opacity-0")}>
                    <p className={cn("mb-3 text-xs font-semibold tracking-[0.35em] text-gold uppercase", active && "animate-slide-in")}>
                      ABBAI'S · {slide.dish}
                    </p>
                    <h1
                      className={cn(
                        "text-4xl leading-[1.05] font-black text-foreground uppercase drop-shadow-lg sm:text-5xl lg:text-7xl",
                        active && "animate-slide-in [animation-delay:120ms]",
                      )}
                    >
                      {slide.heading}
                    </h1>
                    {slide.description ? (
                      <p className={cn("mt-4 text-base text-foreground/90 sm:text-xl", active && "animate-rise [animation-delay:260ms]")}>
                        {slide.description}
                      </p>
                    ) : null}
                    <div className={cn("mt-6 flex flex-wrap items-center gap-5", active && "animate-rise [animation-delay:400ms]")}>
                      {slide.price !== undefined ? (
                        <p className="font-display text-5xl font-black text-gold-gradient sm:text-6xl">
                          {formatPrice(slide.price)}
                        </p>
                      ) : null}
                      <OrderLink
                        message={quickOrderMessage(slide.dish, slide.price)}
                        ariaLabel={`Order ${slide.dish} on WhatsApp`}
                        className="px-8 text-base"
                        {...(active ? {} : { tabIndex: -1 })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        aria-label="Previous dish"
        onClick={() => goTo(index - 1)}
        className="absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-background/40 text-gold backdrop-blur-sm transition-colors hover:bg-gold hover:text-accent-foreground sm:flex lg:left-6"
      >
        <ChevronLeft className="size-6" />
      </button>
      <button
        type="button"
        aria-label="Next dish"
        onClick={() => goTo(index + 1)}
        className="absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-background/40 text-gold backdrop-blur-sm transition-colors hover:bg-gold hover:text-accent-foreground sm:flex lg:right-6"
      >
        <ChevronRight className="size-6" />
      </button>

      <div className="absolute inset-x-0 bottom-6 flex items-center justify-start gap-2 px-4 sm:bottom-8 sm:justify-center sm:gap-3">
        <button
          type="button"
          aria-label="Previous dish"
          onClick={() => goTo(index - 1)}
          className="flex size-11 items-center justify-center rounded-full border border-gold/60 bg-background/40 text-gold sm:hidden"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex items-center gap-2">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.dish}
              type="button"
              aria-label={`Show ${slide.dish}`}
              aria-current={i === index}
              onClick={() => goTo(i)}
              className="flex h-11 items-center"
            >
              <span
                className={cn(
                  "block h-1.5 overflow-hidden rounded-full bg-foreground/35 transition-all duration-500",
                  i === index ? "w-10 sm:w-14" : "w-3",
                )}
              >
                {i === index ? (
                  <span
                    key={`${index}-${playing}`}
                    className={cn("block h-full w-full bg-gold", playing && "animate-dot-fill")}
                  />
                ) : null}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Next dish"
          onClick={() => goTo(index + 1)}
          className="flex size-11 items-center justify-center rounded-full border border-gold/60 bg-background/40 text-gold sm:hidden"
        >
          <ChevronRight className="size-5" />
        </button>
        <button
          type="button"
          aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
          aria-pressed={stopped}
          onClick={() => setStopped((value) => !value)}
          className="flex size-11 items-center justify-center rounded-full border border-gold/60 bg-background/40 text-gold transition-colors hover:bg-gold hover:text-accent-foreground"
        >
          {stopped ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      </div>
    </section>
  );
}
