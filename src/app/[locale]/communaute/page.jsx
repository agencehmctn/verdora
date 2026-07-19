// src/app/[locale]/communaute/page.jsx
// Page complète du mur. Navbar dans le FLUX (pas fixe) comme les autres
// pages : donc PAS de pt-28, sinon elle chevauche le header. Grille
// centrée à largeur max — belle même avec 1 seul post.

import { getTranslations } from "next-intl/server";
import { getCommunityPosts, getCommunityStats } from "@/lib/community-data";
import { getPublishedPlants } from "@/lib/plants-data";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CommunityWall from "@/components/community/CommunityWall";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getTranslations("Community");
  return { title: t("wallTitle"), description: t("wallDescription") };
}

export default async function CommunautePage() {
  const t = await getTranslations("Community");

  const [{ posts, total }, plants, stats] = await Promise.all([
    getCommunityPosts(0, 18),
    getPublishedPlants(),
    getCommunityStats(),
  ]);

  const plantOptions = plants.map((p) => ({ id: p.id, name: p.name }));

  return (
    <>
      <Navbar />

      <main className="relative bg-background pb-24">
        {/* Bandeau d'en-tête — fond légèrement distinct + filigrane */}
        <div className="relative bg-surface-container-lowest border-b border-outline-variant/40 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.5] pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(5,25,14,0.05) 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto py-14 md:py-20">
            <span className="inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-secondary mb-4">
              <span className="relative flex w-2.5 h-2.5" aria-hidden="true">
                <span className="absolute inline-flex w-full h-full rounded-full bg-on-tertiary-container opacity-60 animate-spec-ping" />
                <span className="relative inline-flex rounded-full w-2.5 h-2.5 bg-on-tertiary-container animate-spec-breathe" />
              </span>
              {t("eyebrow")}
            </span>

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div className="max-w-2xl">
                <h1 className="font-display-lg text-[2.2rem] md:text-[3.2rem] font-light tracking-[-0.025em] text-primary leading-[1.05] mb-4">
                  {t("wallTitle")}
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {t("wallDescription")}
                </p>
              </div>

              {(stats.published > 0 || stats.members > 0) && (
                <div className="flex items-stretch gap-6 md:gap-8 shrink-0">
                  <div>
                    <span className="block font-display-lg text-[2rem] md:text-[2.6rem] font-light text-primary tabular-nums leading-none">
                      {String(stats.published).padStart(2, "0")}
                    </span>
                    <span className="block mt-1.5 font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
                      {t("statPosts")}
                    </span>
                  </div>
                  <div className="w-px bg-outline-variant/50" />
                  <div>
                    <span className="block font-display-lg text-[2rem] md:text-[2.6rem] font-light text-primary tabular-nums leading-none">
                      {String(stats.members).padStart(2, "0")}
                    </span>
                    <span className="block mt-1.5 font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
                      {t("statMembers")}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Corps : mur */}
        <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto pt-10 md:pt-14">
          <CommunityWall initialPosts={posts} plants={plantOptions} total={total} />
        </div>
      </main>

      <Footer />
    </>
  );
}