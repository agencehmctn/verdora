"use client";

import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Illustration SVG
function FertilizerBagIllustration({ accent = "#639922" }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      className="w-12 h-12 fertilizer-icon"
    >
      <path
        d="M22 26 C22 22, 26 20, 30 20 L50 20 C54 20, 58 22, 58 26 L58 64 C58 67, 56 68, 53 68 L27 68 C24 68, 22 67, 22 64 Z"
        fill={accent}
        opacity="0.14"
      />
      <path
        d="M22 26 C22 22, 26 20, 30 20 L50 20 C54 20, 58 22, 58 26 L58 64 C58 67, 56 68, 53 68 L27 68 C24 68, 22 67, 22 64 Z"
        stroke={accent}
        strokeWidth="2"
      />

      <path
        d="M30 20 L40 14 L50 20"
        stroke={accent}
        strokeWidth="2"
      />

      <path
        d="M40 34 C35 38, 35 46, 40 50 C45 46, 45 38, 40 34 Z"
        fill={accent}
      />

      <line
        x1="40"
        y1="36"
        x2="40"
        y2="49"
        stroke="#fff"
        strokeWidth="1.2"
      />

      <circle cx="33" cy="58" r="2" fill={accent} />
      <circle cx="40" cy="60" r="2" fill={accent} />
      <circle cx="47" cy="58" r="2" fill={accent} />
    </svg>
  );
}

export default function FertilizerCard({
  number,
  title,
  subtitle,
  npk,
  note,
  accentClass = "bg-primary-container",
  accentColor = "#639922",
}) {
  const cardRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        opacity: 0,
        y: 80,
        scale: 0.95,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.to(".fertilizer-icon", {
        rotate: 6,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={cardRef}
      className="
      bg-white
      border border-outline-variant/60
      rounded-2xl
      p-7
      h-full
      flex flex-col
      hover:-translate-y-1
      transition-all
      duration-500
      hover:shadow-[0_18px_40px_rgba(0,0,0,.07)]
      "
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span
            className={`
              w-8 h-8 rounded-full
              ${accentClass}
              text-on-tertiary-container
              flex items-center justify-center
            `}
          >
            {number}
          </span>

          <h3 className="text-[1.25rem] font-light text-primary">
            {title}
          </h3>
        </div>

        <FertilizerBagIllustration accent={accentColor} />
      </div>

      <p className="text-body-sm text-on-surface-variant mb-4">
        {subtitle}
      </p>

      {npk && (
        <span className="self-start bg-on-tertiary-container text-white px-4 py-1 rounded-lg mb-4">
          {npk}
        </span>
      )}

      <p className="text-body-sm text-secondary mt-auto">
        {note}
      </p>
    </div>
  );
}