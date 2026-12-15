import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import wisps from "@/assets/smoke-a.webp.asset.json";
import plume from "@/assets/smoke-b.webp.asset.json";
import haze from "@/assets/smoke-c.webp.asset.json";
import cloud from "@/assets/smoke-puff-1.webp.asset.json";
import ribbon from "@/assets/smoke-puff-2.webp.asset.json";
import billow from "@/assets/smoke-puff-3.webp.asset.json";
import fogBank from "@/assets/smoke-wave.webp.asset.json";

export type SmokeVariant = "steam" | "thick" | "swirl" | "subtle" | "cinematic" | "fog" | "mist" | "frame";

type Layer = {
  texture: string;
  /** Size of one repeat of the texture; the layer travels exactly this far per loop, so the loop is seamless. */
  tile: number;
  seconds: number;
  motion: "rise" | "drift";
  opacity: number;
  /** Seconds for one side-to-side curl. */
  sway: number;
  flip?: boolean;
};

const LAYERS: Record<SmokeVariant, Layer[]> = {
  steam: [
    { texture: wisps.url, tile: 620, seconds: 22, motion: "rise", opacity: 0.7, sway: 13 },
    { texture: haze.url, tile: 900, seconds: 34, motion: "rise", opacity: 0.6, sway: 19, flip: true },
  ],
  thick: [
    { texture: plume.url, tile: 820, seconds: 30, motion: "rise", opacity: 0.9, sway: 15 },
    { texture: haze.url, tile: 1100, seconds: 42, motion: "rise", opacity: 0.8, sway: 21, flip: true },
    { texture: wisps.url, tile: 1000, seconds: 70, motion: "drift", opacity: 0.5, sway: 17 },
  ],
  swirl: [
    { texture: wisps.url, tile: 700, seconds: 28, motion: "rise", opacity: 0.7, sway: 9, flip: true },
    { texture: plume.url, tile: 900, seconds: 55, motion: "drift", opacity: 0.65, sway: 11 },
    { texture: haze.url, tile: 1000, seconds: 38, motion: "rise", opacity: 0.6, sway: 14 },
  ],
  subtle: [
    { texture: wisps.url, tile: 560, seconds: 20, motion: "rise", opacity: 0.5, sway: 12 },
    { texture: haze.url, tile: 900, seconds: 36, motion: "rise", opacity: 0.45, sway: 18, flip: true },
  ],
  cinematic: [
    { texture: haze.url, tile: 1300, seconds: 80, motion: "drift", opacity: 0.6, sway: 23 },
    { texture: plume.url, tile: 1100, seconds: 60, motion: "rise", opacity: 0.45, sway: 19, flip: true },
  ],
  fog: [
    { texture: haze.url, tile: 1200, seconds: 90, motion: "drift", opacity: 0.4, sway: 25 },
    { texture: plume.url, tile: 1000, seconds: 50, motion: "rise", opacity: 0.32, sway: 19, flip: true },
  ],
  mist: [
    { texture: haze.url, tile: 1200, seconds: 90, motion: "drift", opacity: 0.4, sway: 25 },
    { texture: plume.url, tile: 1000, seconds: 50, motion: "rise", opacity: 0.32, sway: 19, flip: true },
  ],
  frame: [],
};

/** A photographed smoke cloud that drifts, turns, swells and fades, then forms again. */
type Puff = {
  texture: string;
  left: string;
  bottom: string;
  size: string;
  seconds: number;
  delay: number;
  dx: string;
  dy: string;
  spin: number;
  opacity: number;
  /** Lit by warm golden light. */
  gold?: boolean;
};

const BIG = "clamp(320px, 50vw, 720px)";
const MID = "clamp(240px, 36vw, 540px)";
const SMALL = "clamp(180px, 26vw, 400px)";
// Around the food on a hero slide.
const FOOD_X = "var(--smoke-x)";
const FOOD_Y = "calc(100% - var(--smoke-y))";

const PUFFS: Record<SmokeVariant, Puff[]> = {
  steam: [
    { texture: ribbon.url, left: FOOD_X, bottom: FOOD_Y, size: MID, seconds: 14, delay: 0, dx: "3vw", dy: "-26vh", spin: 14, opacity: 0.6 },
    { texture: ribbon.url, left: `calc(${FOOD_X} + 9%)`, bottom: FOOD_Y, size: SMALL, seconds: 17, delay: -8, dx: "-2vw", dy: "-30vh", spin: -18, opacity: 0.5 },
  ],
  thick: [
    { texture: cloud.url, left: FOOD_X, bottom: FOOD_Y, size: MID, seconds: 20, delay: 0, dx: "5vw", dy: "-28vh", spin: 40, opacity: 0.5 },
    { texture: billow.url, left: `calc(${FOOD_X} - 12%)`, bottom: `calc(${FOOD_Y} - 6%)`, size: MID, seconds: 24, delay: -11, dx: "-6vw", dy: "-24vh", spin: -50, opacity: 0.45 },
  ],
  swirl: [
    { texture: ribbon.url, left: FOOD_X, bottom: FOOD_Y, size: MID, seconds: 16, delay: 0, dx: "8vw", dy: "-22vh", spin: 120, opacity: 0.55 },
    { texture: billow.url, left: `calc(${FOOD_X} + 8%)`, bottom: FOOD_Y, size: SMALL, seconds: 21, delay: -9, dx: "-9vw", dy: "-26vh", spin: -140, opacity: 0.45 },
  ],
  subtle: [
    { texture: ribbon.url, left: FOOD_X, bottom: FOOD_Y, size: SMALL, seconds: 15, delay: 0, dx: "2vw", dy: "-24vh", spin: 10, opacity: 0.45 },
  ],
  cinematic: [
    { texture: billow.url, left: `calc(${FOOD_X} - 20%)`, bottom: `calc(${FOOD_Y} - 14%)`, size: MID, seconds: 26, delay: 0, dx: "24vw", dy: "-18vh", spin: 60, opacity: 0.45 },
    { texture: cloud.url, left: `calc(${FOOD_X} + 16%)`, bottom: `calc(${FOOD_Y} - 10%)`, size: MID, seconds: 30, delay: -14, dx: "-20vw", dy: "-22vh", spin: -45, opacity: 0.4, gold: true },
  ],
  fog: [
    { texture: cloud.url, left: "2%", bottom: "8%", size: MID, seconds: 30, delay: 0, dx: "16vw", dy: "-36vh", spin: 50, opacity: 0.4 },
    { texture: billow.url, left: "98%", bottom: "12%", size: MID, seconds: 36, delay: -16, dx: "-14vw", dy: "-40vh", spin: -60, opacity: 0.4 },
    { texture: ribbon.url, left: "50%", bottom: "4%", size: SMALL, seconds: 24, delay: -9, dx: "4vw", dy: "-34vh", spin: 25, opacity: 0.3, gold: true },
  ],
  mist: [
    { texture: billow.url, left: "0%", bottom: "30%", size: MID, seconds: 32, delay: 0, dx: "14vw", dy: "-18vh", spin: 45, opacity: 0.35 },
    { texture: cloud.url, left: "100%", bottom: "40%", size: MID, seconds: 38, delay: -17, dx: "-14vw", dy: "-20vh", spin: -55, opacity: 0.35 },
  ],
  frame: [
    { texture: cloud.url, left: "4%", bottom: "6%", size: BIG, seconds: 26, delay: 0, dx: "20vw", dy: "-46vh", spin: 55, opacity: 0.8 },
    { texture: billow.url, left: "96%", bottom: "4%", size: BIG, seconds: 30, delay: -11, dx: "-18vw", dy: "-52vh", spin: -65, opacity: 0.85 },
    { texture: cloud.url, left: "60%", bottom: "0%", size: MID, seconds: 24, delay: -6, dx: "7vw", dy: "-38vh", spin: 35, opacity: 0.55, gold: true },
    { texture: billow.url, left: "0%", bottom: "44%", size: MID, seconds: 34, delay: -20, dx: "13vw", dy: "-30vh", spin: -40, opacity: 0.45 },
    { texture: ribbon.url, left: "100%", bottom: "58%", size: MID, seconds: 32, delay: -15, dx: "-11vw", dy: "-26vh", spin: 30, opacity: 0.5 },
    { texture: billow.url, left: "22%", bottom: "2%", size: BIG, seconds: 28, delay: -14, dx: "-10vw", dy: "-40vh", spin: -50, opacity: 0.7 },
    { texture: cloud.url, left: "84%", bottom: "8%", size: BIG, seconds: 33, delay: -25, dx: "9vw", dy: "-44vh", spin: 70, opacity: 0.7 },
  ],
};

/** A bank of fog that rolls sideways along the bottom. */
type Wave = { height: string; seconds: number; opacity: number; flip?: boolean };

const SECTION_WAVES: Wave[] = [
  { height: "clamp(160px, 26vh, 300px)", seconds: 60, opacity: 0.4 },
  { height: "clamp(220px, 36vh, 420px)", seconds: 95, opacity: 0.25, flip: true },
];

const WAVES: Record<SmokeVariant, Wave[]> = {
  steam: [],
  thick: [],
  swirl: [],
  subtle: [],
  cinematic: SECTION_WAVES,
  fog: SECTION_WAVES,
  mist: [],
  frame: [
    { height: "clamp(200px, 34svh, 380px)", seconds: 46, opacity: 0.8 },
    { height: "clamp(280px, 48svh, 540px)", seconds: 78, opacity: 0.45, flip: true },
  ],
};

// Fixed values (not random) so the server and the browser draw the same particles.
/** One dial for how strong all smoke looks; the owner asked for it fainter. */
const STRENGTH = 0.5;

const PARTICLES = [
  { left: 6, bottom: 8, size: 3, seconds: 13, delay: -2, dx: 30 },
  { left: 14, bottom: 22, size: 2, seconds: 17, delay: -9, dx: -20 },
  { left: 23, bottom: 5, size: 4, seconds: 15, delay: -5, dx: 40 },
  { left: 31, bottom: 30, size: 2, seconds: 19, delay: -13, dx: 15 },
  { left: 42, bottom: 12, size: 3, seconds: 14, delay: -7, dx: -35 },
  { left: 51, bottom: 26, size: 2, seconds: 21, delay: -1, dx: 25 },
  { left: 60, bottom: 6, size: 4, seconds: 16, delay: -11, dx: -15 },
  { left: 68, bottom: 34, size: 2, seconds: 18, delay: -4, dx: 35 },
  { left: 76, bottom: 14, size: 3, seconds: 13, delay: -8, dx: -30 },
  { left: 84, bottom: 24, size: 2, seconds: 20, delay: -15, dx: 20 },
  { left: 91, bottom: 9, size: 3, seconds: 15, delay: -3, dx: -25 },
  { left: 96, bottom: 28, size: 2, seconds: 22, delay: -17, dx: 10 },
];

/**
 * Looping smoke, steam and gold dust. Purely decorative: it never takes
 * clicks or swipes, and it rests while it is scrolled out of view.
 */
export function Smoke({
  variant = "fog",
  particles = false,
  glow = false,
  focused = false,
  className,
}: {
  variant?: SmokeVariant;
  particles?: boolean;
  glow?: boolean;
  /** Gather the smoke around the food instead of filling the whole area. */
  focused?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) setPaused(!entry.isIntersecting);
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-paused={paused}
      data-smoke={variant}
      className={cn("smoke-field", focused && "smoke-focus", className)}
    >
      {glow ? <div className="smoke-glow" /> : null}
      <div className="smoke-mask">
        {LAYERS[variant].map((layer, i) => (
          <div key={i} className={cn("absolute inset-0", layer.flip && "-scale-x-100")}>
            <div
              className="smoke-sway"
              style={{ animationDuration: `${layer.sway}s`, animationDelay: `${-i * 4}s` }}
            >
              <div
                className={layer.motion === "rise" ? "smoke-rise" : "smoke-drift"}
                style={
                  {
                    "--tile": `${layer.tile}px`,
                    "--speed": `${layer.seconds}s`,
                    backgroundImage: `url(${layer.texture})`,
                    opacity: layer.opacity * STRENGTH,
                  } as CSSProperties
                }
              />
            </div>
          </div>
        ))}
      </div>
      {WAVES[variant].map((wave, i) => (
        <div
          key={i}
          className={cn("smoke-wave", wave.flip && "-scale-x-100")}
          style={{ "--wave-h": wave.height, "--speed": `${wave.seconds}s`, opacity: wave.opacity * STRENGTH } as CSSProperties}
        >
          <div style={{ backgroundImage: `url(${fogBank.url})` }} />
        </div>
      ))}
      {WAVES[variant].length > 0 ? <div className="smoke-gold-light" /> : null}
      {PUFFS[variant].map((puff, i) => (
        <div
          key={i}
          className={cn("smoke-puff", puff.gold && "smoke-puff-gold")}
          style={
            {
              left: puff.left,
              bottom: puff.bottom,
              width: puff.size,
              backgroundImage: `url(${puff.texture})`,
              animationDuration: `${puff.seconds}s`,
              animationDelay: `${puff.delay}s`,
              "--dx": puff.dx,
              "--dy": puff.dy,
              "--spin": `${puff.spin}deg`,
              "--o": puff.opacity * STRENGTH,
            } as CSSProperties
          }
        />
      ))}
      {particles
        ? PARTICLES.map((p) => (
            <span
              key={p.left}
              className="gold-particle"
              style={
                {
                  left: `${p.left}%`,
                  bottom: `${p.bottom}%`,
                  width: p.size,
                  height: p.size,
                  animationDuration: `${p.seconds}s`,
                  animationDelay: `${p.delay}s`,
                  "--dx": `${p.dx}px`,
                } as CSSProperties
              }
            />
          ))
        : null}
    </div>
  );
}

/** Gold filigree in the four corners of a section, as on the printed menu. */
export function GoldCorners() {
  const corner = (className: string) => (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={cn("absolute size-14 text-gold/70 sm:size-20", className)}
    >
      <path d="M2 78V14C2 7 7 2 14 2h64" />
      <path d="M10 70V22c0-7 5-12 12-12h48" opacity="0.5" />
      <path d="M2 34c16 0 32-16 32-32" />
      <path d="M18 46c0-14 12-28 28-28" opacity="0.5" />
      <circle cx="19" cy="19" r="3" fill="currentColor" />
    </svg>
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {corner("top-3 left-3")}
      {corner("top-3 right-3 -scale-x-100")}
      {corner("bottom-3 left-3 -scale-y-100")}
      {corner("right-3 bottom-3 -scale-100")}
    </div>
  );
}
