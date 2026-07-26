"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Reveal from "@/components/Reveal";
import { Link } from "@/i18n/navigation";

/* ── Floating leaf particle (pure CSS, no deps) ── */
function Leaf({ style }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      style={style}
      className="absolute opacity-[0.06] text-primary-fixed pointer-events-none select-none"
    >
      <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-8 2 0-2 8-2 8-2S21 8 17 8z" />
    </svg>
  );
}

/* ── Animated counter hook ── */
function useCountUp(target, duration = 1800, active = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [active, target, duration]);
  return value;
}

/* ── Single stat block ── */
function Stat({ prefix = "", value, suffix = "", label, sublabel, active, delay = 0 }) {
  const count = useCountUp(value, 1600 + delay * 200, active);
  return (
    <div className="flex flex-col items-center text-center px-6 md:px-10">
      <span
        className="font-display-lg text-[3.5rem] md:text-[4rem] font-light leading-none tracking-[-0.03em] text-primary-fixed"
        aria-label={`${prefix}${value}${suffix}`}
      >
        <span className="text-on-tertiary-container text-[2.5rem] md:text-[3.5rem] mr-0.5 font-light">
          {prefix}
        </span>
        {count}
        <span className="text-on-tertiary-container text-[2rem] md:text-[2.75rem] ml-0.5 font-light">
          {suffix}
        </span>
      </span>
      <p className="mt-3 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.28em] text-on-primary-container">
        {label}
      </p>
      {sublabel && (
        <p className="mt-1.5 font-body-md text-[12px] text-on-primary-container/60 max-w-[160px] leading-snug">
          {sublabel}
        </p>
      )}
    </div>
  );
}

/* ── Botanical divider ── */
function Divider() {
  return (
    <div className="flex flex-col items-center gap-2 py-4 md:py-0 md:flex-col">
      <div className="w-px h-10 md:h-16 bg-primary-fixed/15" />
      <svg
        aria-hidden="true"
        viewBox="0 0 16 24"
        fill="none"
        className="w-3 h-4 text-on-primary-container/40"
      >
        <path
          d="M8 2 C8 2, 14 8, 8 14 C2 8, 8 2, 8 2Z"
          fill="currentColor"
          opacity="0.6"
        />
        <line x1="8" y1="14" x2="8" y2="22" stroke="currentColor" strokeWidth="1" />
      </svg>
      <div className="w-px h-10 md:h-16 bg-primary-fixed/15" />
    </div>
  );
}

/* ── Main Banner ── */
export default function StatsBanner() {
  const ref = useRef(null);
  const [active, setActive] = useState(false);
  const t = useTranslations("StatsBanner");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setActive(true); obs.disconnect(); } },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Scattered leaf particles */
  const leaves = [
    { width: 56, top: "8%",  left: "4%",  transform: "rotate(-25deg)" },
    { width: 40, top: "65%", left: "9%",  transform: "rotate(40deg)" },
    { width: 72, top: "20%", left: "22%", transform: "rotate(10deg)" },
    { width: 44, top: "75%", left: "35%", transform: "rotate(-50deg)" },
    { width: 60, top: "10%", right: "18%",transform: "rotate(30deg)" },
    { width: 36, top: "60%", right: "8%", transform: "rotate(-15deg)" },
    { width: 80, top: "30%", right: "3%", transform: "rotate(55deg)" },
    { width: 50, top: "85%", right: "28%",transform: "rotate(-35deg)" },
  ];

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-primary-container py-14 md:py-12"
    >
      {/* Ambient leaf particles */}
      {leaves.map((l, i) => (
        <Leaf
          key={i}
          style={{
            width: l.width,
            height: l.width * 1.4,
            top: l.top,
            left: l.left,
            right: l.right,
            transform: l.transform,
          }}
        />
      ))}

      {/* Top ruled line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary-fixed/20 to-transparent" />

      <div className="relative z-10 px-6 md:px-margin-desktop max-w-container-max mx-auto">

        {/* Eyebrow */}
        <Reveal variant="fade" className="text-center mb-14">
          <span className="inline-flex items-center gap-3 font-label-sm text-[10px] uppercase tracking-[0.32em] text-on-primary-container/60">
            <span className="block w-8 h-px bg-on-primary-container/30" />
            {t("eyebrow")}
            <span className="block w-8 h-px bg-on-primary-container/30" />
          </span>
          <h2 className="mt-5 font-display-lg text-[1.4rem] md:text-[1.875rem] font-light tracking-[-0.01em] text-primary-fixed leading-snug text-balance">
            {t("title")}
          </h2>
        </Reveal>

        {/* Stats row */}
        <div className="flex flex-col md:flex-row items-center justify-center md:divide-x-0 gap-0">
          <Stat
            prefix="+"
            value={200}
            label={t("stat1Label")}
            sublabel={t("stat1Sub")}
            active={active}
            delay={0}
          />
          <Divider />
          <Stat
            prefix="+"
            value={20}
            label={t("stat2Label")}
            sublabel={t("stat2Sub")}
            active={active}
            delay={1}
          />
          <Divider />
          <Stat
            value={100}
            suffix="%"
            label={t("stat3Label")}
            sublabel={t("stat3Sub")}
            active={active}
            delay={2}
          />
        </div>

        {/* Bottom CTA strip */}
        <Reveal variant="fade" className="mt-16 text-center">
          <div className="inline-flex flex-col items-center gap-5">
            <div className="w-px h-8 bg-primary-fixed/20" />
            <Link
              href="/collection/rare"
              className="group inline-flex items-center gap-3 font-label-sm text-[10px] uppercase tracking-[0.24em] text-primary-fixed border border-primary-fixed/25 px-8 py-3.5 hover:bg-primary-fixed/10 transition-all duration-300"
            >
              {t("cta")}
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="w-3.5 h-3.5 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform duration-200"
              >
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </Reveal>
      </div>

      {/* Bottom ruled line */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary-fixed/20 to-transparent" />
    </section>
  );
}