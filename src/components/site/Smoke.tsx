import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import wisps from "@/assets/smoke-a.webp.asset.json";
import plume from "@/assets/smoke-b.webp.asset.json";
import haze from "@/assets/smoke-c.webp.asset.json";

export type SmokeVariant = "steam" | "thick" | "swirl" | "subtle" | "cinematic" | "fog";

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
};

// Fixed values (not random) so the server and the browser draw the same particles.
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
                    opacity: layer.opacity,
                  } as CSSProperties
                }
              />
            </div>
          </div>
        ))}
      </div>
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
