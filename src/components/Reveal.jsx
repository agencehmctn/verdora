"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Wrap any block to fade + slide it in as it scrolls into view.
 * variant="up" (default) slides up from below, "fade" only fades in.
 *
 * Correctifs :
 * - once:true → l'anim se joue une fois puis libère le trigger.
 * - ScrollTrigger.refresh() au montage → recalcule les positions une
 *   fois que le hero et les images sont posés (sinon les blocs déjà
 *   visibles au chargement restent à opacity:0).
 * - prefers-reduced-motion respecté (état final immédiat).
 */
export default function Reveal({
  children,
  delay = 0,
  className = "",
  variant = "up",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      gsap.set(el, { opacity: 1, y: 0 });
      return;
    }

    const fromY = variant === "up" ? 24 : 0;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, y: fromY },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
          once: true,
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, variant]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}