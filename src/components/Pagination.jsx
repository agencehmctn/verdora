"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Pagination minimaliste : flèche ‹ · · · › + dots.
 * Le dot actif s'allonge en barre. Animation GSAP au changement de page.
 *
 * @param {number} page        - page courante (1-indexée)
 * @param {number} pageCount   - nombre total de pages
 * @param {(p:number)=>void} onChange
 * @param {boolean} rtl        - sens de lecture (inverse les flèches en arabe)
 */
export default function Pagination({ page, pageCount, onChange, rtl = false }) {
  const dotsRef = useRef(null);

  // Anime le dot actif à chaque changement de page
  useEffect(() => {
    const container = dotsRef.current;
    if (!container) return;
    const active = container.querySelector('[data-active="true"]');
    if (active) {
      gsap.fromTo(
        active,
        { scaleX: 0.4, opacity: 0.5 },
        { scaleX: 1, opacity: 1, duration: 0.4, ease: "back.out(2.5)" }
      );
    }
  }, [page]);

  if (pageCount <= 1) return null;

  const go = (p) => {
    if (p < 1 || p > pageCount || p === page) return;
    onChange(p);
  };

  const Prev = rtl ? ChevronRight : ChevronLeft;
  const Next = rtl ? ChevronLeft : ChevronRight;

  const arrowBase =
    "cursor-pointer w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200";
  const arrowIdle =
    "text-on-surface-variant hover:bg-surface-container-low hover:text-primary";
  const arrowDisabled = "text-outline-variant pointer-events-none opacity-40";

  return (
    <nav
      className="flex items-center justify-center gap-4 mt-16 select-none"
      aria-label="Pagination"
    >
      {/* Précédent */}
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className={`${arrowBase} ${page === 1 ? arrowDisabled : arrowIdle}`}
      >
        <Prev size={18} />
      </button>

      {/* Dots */}
      <div ref={dotsRef} className="flex items-center gap-2">
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => {
          const isActive = p === page;
          return (
            <button
              key={p}
              type="button"
              onClick={() => go(p)}
              data-active={isActive}
              aria-label={`Page ${p}`}
              aria-current={isActive ? "page" : undefined}
              className={[
                "rounded-full transition-all duration-300 origin-center cursor-pointer h-2",
                isActive
                  ? "w-7 bg-on-tertiary-container"
                  : "w-2 bg-outline-variant hover:bg-on-surface-variant",
              ].join(" ")}
            />
          );
        })}
      </div>

      {/* Suivant */}
      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page === pageCount}
        aria-label="Next page"
        className={`${arrowBase} ${page === pageCount ? arrowDisabled : arrowIdle}`}
      >
        <Next size={18} />
      </button>
    </nav>
  );
}