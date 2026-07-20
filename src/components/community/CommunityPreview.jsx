"use client";

// src/components/community/CommunityPreview.jsx
// Aperçu du mur pour la home — même grammaire visuelle que la page
// complète (filigrane, pastille live, mosaïque). En mode aperçu, les cartes
// n'affichent que l'image (imageOnly). Textes via next-intl.

import { useTranslations } from "next-intl";
import CommunityWall from "./CommunityWall";

function Dot() {
  return (
    <span className="relative flex w-2.5 h-2.5" aria-hidden="true">
      <span className="absolute inline-flex w-full h-full rounded-full bg-on-tertiary-container opacity-60 animate-spec-ping" />
      <span className="relative inline-flex rounded-full w-2.5 h-2.5 bg-on-tertiary-container animate-spec-breathe shadow-[0_0_10px_rgba(255,85,70,0.55)]" />
    </span>
  );
}

export default function CommunityPreview({ posts = [], plants = [] }) {
  const t = useTranslations("Community");

  return (
    <section className="relative py-20 md:py-32 bg-surface-container-lowest overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(5,25,14,0.06) 1px, transparent 0)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <div className="flex items-end justify-between gap-5 flex-wrap mb-8 md:mb-10">
          <div>
            <span className="inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-secondary">
              <Dot />
              {t("eyebrow")}
            </span>
            <h2 className="font-display-lg text-[1.6rem] md:text-[2.4rem] font-light tracking-[-0.02em] text-primary mt-4 md:mt-5 max-w-2xl">
              {t("homeTitle")}
            </h2>
          </div>
          <div className="h-0.5 flex-grow min-w-[60px] bg-gradient-to-r from-on-tertiary-container/60 to-transparent rtl:bg-gradient-to-l hidden md:block mb-3" />
        </div>

        <CommunityWall initialPosts={posts} plants={plants} preview imageOnly />
      </div>
    </section>
  );
}