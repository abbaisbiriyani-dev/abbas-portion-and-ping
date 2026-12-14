import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { RESTAURANT_NAME, whatsappUrl } from "@/lib/restaurant";
import logoAsset from "@/assets/abbais-logo.webp.asset.json";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn("size-5", className)}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.86 9.86 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23a7.4 7.4 0 0 1-1.38-1.72c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}

/** Gold ornamental divider drawn from the menu artwork's style. */
export function Ornament({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 24"
      aria-hidden="true"
      className={cn("h-5 w-48 text-gold", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M0 12h86M154 12h86" />
      <path d="M120 2l10 10-10 10-10-10z" fill="currentColor" />
      <path d="M98 12l8-6 8 6-8 6zM126 12l8-6 8 6-8 6z" />
      <circle cx="90" cy="12" r="2" fill="currentColor" />
      <circle cx="150" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, large = false }: { className?: string; large?: boolean }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <img
        src={logoAsset.url}
        alt=""
        width={large ? 96 : 52}
        height={large ? 96 : 52}
        draggable={false}
        className={cn(
          "shrink-0 rounded-full border border-gold/70 shadow-[var(--shadow-gold)]",
          large ? "size-24" : "size-11 md:size-13",
        )}
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-black tracking-wide text-gold-gradient sm:text-2xl">
          ABBAI'S
        </span>
        <span className="mt-1 text-[0.55rem] font-semibold tracking-[0.22em] text-foreground/90 sm:text-[0.6rem] sm:tracking-[0.28em]">
          BIRIYANI &amp; MANDI RESTAURANT
        </span>
      </span>
      <span className="sr-only">{RESTAURANT_NAME}</span>
    </span>
  );
}

/** Fades its children up the first time they scroll into view. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-shown={shown}
      className={cn("reveal", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <Reveal className="mx-auto mb-10 flex max-w-2xl flex-col items-center text-center md:mb-14">
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold tracking-[0.35em] text-gold uppercase">{eyebrow}</p>
      ) : null}
      <h2 className="text-3xl font-bold text-foreground sm:text-4xl md:text-5xl">{title}</h2>
      <Ornament className="mt-5" />
      {children ? <p className="mt-5 text-base text-muted-foreground md:text-lg">{children}</p> : null}
    </Reveal>
  );
}

/** Every order button is this link: it opens WhatsApp with the message typed. */
export function OrderLink({
  message,
  label = "Order Now",
  ariaLabel,
  className,
  variant = "gold",
}: {
  message: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
  variant?: "gold" | "outline";
}) {
  return (
    <a
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      draggable={false}
      className={cn(variant === "gold" ? "btn-gold" : "btn-outline-gold", className)}
    >
      <WhatsAppIcon />
      {label}
    </a>
  );
}
