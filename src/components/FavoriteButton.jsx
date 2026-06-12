"use client";

import { useRef } from "react";
import { Heart } from "lucide-react";
import { gsap } from "gsap";

/**
 * A heart "favorite" toggle that replaces the old "add to cart" actions.
 *
 * variant:
 *  - "icon": small round button overlaid on a product image
 *  - "pill": full-width pill button with a text label (used for the
 *            navbar and hero CTA, replacing "Shop Now" / "Shop Collection")
 */
export default function FavoriteButton({
  active,
  onToggle,
  variant = "icon",
  labelOn = "Dans vos favoris",
  labelOff = "Ajouter aux favoris",
  className = "",
}) {
  const heartRef = useRef(null);
  const burstRef = useRef(null);

  const handleClick = () => {
    onToggle();

    const heart = heartRef.current;
    if (!heart) return;

    // Fluid "pop" animation on the heart itself
    gsap.fromTo(
      heart,
      { scale: 0.7, rotate: active ? 0 : -15 },
      {
        scale: 1,
        rotate: 0,
        duration: 0.5,
        ease: "elastic.out(1, 0.5)",
      }
    );

    // Soft radial burst the moment a product is favorited
    if (!active && burstRef.current) {
      gsap.fromTo(
        burstRef.current,
        { scale: 0.4, opacity: 0.5 },
        {
          scale: 1.8,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
        }
      );
    }
  };

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={active}
        className={`group relative inline-flex items-center gap-2 overflow-hidden border px-8 py-2.5 font-label-sm text-label-sm uppercase tracking-widest transition-all duration-300 active:scale-95 ${
          active
            ? "bg-on-tertiary-container text-white border-on-tertiary-container"
            : "bg-transparent text-primary border-primary hover:border-on-tertiary-container hover:text-on-tertiary-container"
        } ${className}`}
      >
        <Heart
          ref={heartRef}
          size={16}
          className="transition-colors duration-300"
          fill={active ? "currentColor" : "none"}
          strokeWidth={2}
        />
        <span>{active ? labelOn : labelOff}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active ? labelOn : labelOff}
      className={`relative flex items-center justify-center w-11 h-11 rounded-full bg-white/90 backdrop-blur-sm shadow-md transition-colors duration-300 hover:bg-white active:scale-90 ${className}`}
    >
      <span
        ref={burstRef}
        className="absolute inset-0 rounded-full bg-on-tertiary-container/30 opacity-0 pointer-events-none"
      />
      <Heart
        ref={heartRef}
        size={20}
        className={`transition-colors duration-300 ${
          active ? "text-on-tertiary-container" : "text-primary"
        }`}
        fill={active ? "currentColor" : "none"}
        strokeWidth={2}
      />
    </button>
  );
}
