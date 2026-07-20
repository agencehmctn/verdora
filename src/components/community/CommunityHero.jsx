"use client";

// src/components/community/CommunityHero.jsx
// Hero minimaliste : fond clair, décor = fins traits corail.
// Animation : les traits se TRACENT puis S'EFFACENT ; seule la feuille
// corail (au bout) RESTE affichée. Courbes desktop conservées.
// Responsive : le SVG est descendu sur mobile (top plus grand) pour ne pas
// chevaucher la navbar, et rétréci.

import { useTranslations } from "next-intl";

export default function CommunityHero({ published = 0, members = 0 }) {
  const t = useTranslations("Community");

  return (
    <section className="relative overflow-hidden bg-background">
      {/* Trait fin corail décoratif. top-40 sur mobile (descendu), top-24 dès md. */}
      <svg
        aria-hidden="true"
      className="absolute top-56 md:top-24 right-0 w-[240px] md:w-[420px] h-auto pointer-events-none rtl:right-auto rtl:left-0 rtl:-scale-x-100"
        viewBox="0 0 400 200"
        fill="none"
      >
        <path
          className="hero-line"
          d="M10 120 C90 40 180 40 250 100 C300 142 350 130 390 70"
          stroke="var(--color-on-tertiary-container)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          className="hero-line hero-line--2"
          d="M30 150 C110 80 200 80 270 130"
          stroke="var(--color-on-tertiary-container)"
          strokeWidth="1"
          strokeLinecap="round"
        />
        {/* Feuille au bout du trait (≈ 390,70) — g extérieur positionne,
            g intérieur anime (pour que le translate ne soit pas écrasé). */}
        <g transform="translate(388 60)">
          <g className="hero-leaf">
            <path d="M0 8 C-10 -2 -16 -10 -12 -16 C-6 -14 0 -6 2 6 Z" fill="var(--color-on-tertiary-container)" opacity="0.7" />
            <path d="M2 6 C8 -4 20 -6 26 -2 C18 8 8 10 2 8 Z" fill="var(--color-on-tertiary-container)" opacity="0.55" />
            <path d="M2 6 L-4 18" stroke="var(--color-on-tertiary-container)" strokeWidth="1.25" strokeLinecap="round" opacity="0.6" />
          </g>
        </g>
      </svg>

      <div className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto pt-28 md:pt-32 pb-10 md:pb-14">
        {/* Pastille live corail */}
        <span className="inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-on-tertiary-container mb-5">
          <span className="relative flex w-2 h-2" aria-hidden="true">
            <span className="absolute inline-flex w-full h-full rounded-full bg-on-tertiary-container opacity-60 animate-spec-ping" />
            <span className="relative inline-flex rounded-full w-2 h-2 bg-on-tertiary-container animate-spec-breathe" />
          </span>
          {t("eyebrow")}
        </span>

        {/* Titre sobre */}
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary !leading-[1.08] mb-4 max-w-3xl">
          {t("wallTitle")}
        </h1>

        {/* Filet corail animé */}
        <div className="mb-5">
          <span className="hero-underline block h-px bg-on-tertiary-container" />
        </div>

        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed max-w-lg">
          {t("wallDescription")}
        </p>

        {/* Stats fines */}
        {(published > 0 || members > 0) && (
          <div className="flex items-stretch gap-8 md:gap-10 mt-7">
            <div className="flex flex-col">
              <span className="font-display-lg text-[1.6rem] md:text-[2rem] text-primary tabular-nums leading-none">
                {String(published).padStart(2, "0")}
              </span>
              <span className="mt-2 font-label-sm text-[9px] uppercase tracking-[0.2em] text-on-surface-variant">
                {t("statPosts")}
              </span>
            </div>
            <div className="w-px bg-outline-variant/60 self-stretch" />
            <div className="flex flex-col">
              <span className="font-display-lg text-[1.6rem] md:text-[2rem] text-primary tabular-nums leading-none">
                {String(members).padStart(2, "0")}
              </span>
              <span className="mt-2 font-label-sm text-[9px] uppercase tracking-[0.2em] text-on-surface-variant">
                {t("statMembers")}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Animations locales */}
      <style jsx>{`
        /* Le trait se TRACE (0→1.8s) puis s'EFFACE (2.0→3.4s) par l'autre bout */
        .hero-line {
          stroke-dasharray: 600;
          stroke-dashoffset: 600;
          animation: hero-draw 1.8s ease-out forwards,
            hero-erase 1.4s ease-in 2s forwards;
        }
        .hero-line--2 {
          animation: hero-draw 1.8s ease-out 0.35s forwards,
            hero-erase 1.4s ease-in 2.2s forwards;
        }
        /* La feuille apparaît quand le tracé atteint le bout et RESTE */
        .hero-leaf {
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
          animation: hero-leaf-in 0.6s ease-out 1.6s forwards;
        }
        .hero-underline {
          width: 0;
          animation: hero-grow 0.9s ease-out 0.3s forwards;
        }
        @keyframes hero-draw {
          from { stroke-dashoffset: 600; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes hero-erase {
          from { stroke-dashoffset: 0; }
          to   { stroke-dashoffset: -600; }
        }
        @keyframes hero-leaf-in {
          0%   { opacity: 0; transform: scale(0.6) rotate(-10deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes hero-grow {
          to { width: 3rem; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-line { animation: none; stroke-dashoffset: -600; }
          .hero-leaf { animation: none; opacity: 1; }
          .hero-underline { animation: none; width: 3rem; }
        }
      `}</style>
    </section>
  );
}