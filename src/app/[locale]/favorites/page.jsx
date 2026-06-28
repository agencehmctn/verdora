"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Heart, ArrowRight, Leaf } from "lucide-react";
import { gsap } from "gsap";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CollectionCard from "@/components/CollectionCard";
import { useFavorites } from "@/context/FavoritesContext";
import { plants } from "@/lib/collection";
export const metadata = {
  title: "Favoris",
};
export default function FavoritesPage() {
  const { favorites, toggle, favoriteCount } = useFavorites();
  const gridRef = useRef(null);

  const favoritePlants = plants.filter((p) => !!favorites[p.id]);

  /* Animate cards on mount */
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll("[data-card]");
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }
    );
  }, [favorites]);

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />
      <main className="pt-32 pb-20 min-h-screen">

        {/* ── Header ── */}
        <header className="px-6 md:px-margin-desktop max-w-container-max mx-auto mb-16">
          <Reveal>
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary mb-4 block">
              Ma sélection
            </span>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-tight">
                Mes Favoris
              </h1>
              {favoritePlants.length > 0 && (
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
                  {favoritePlants.length} espèce{favoritePlants.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </Reveal>
        </header>

        {/* ── Grid or Empty state ── */}
        <section className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
          {favoritePlants.length > 0 ? (
            <div
              ref={gridRef}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-x-12"
            >
              {favoritePlants.map((plant) => (
                <div key={plant.id} data-card>
                  <CollectionCard
                    plant={plant}
                    isFavorite={true}
                    onToggleFavorite={() => toggle(plant.id)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
        </section>

        {/* ── CTA — discover more ── */}
        {favoritePlants.length > 0 && (
          <section className="mt-32 px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <Reveal>
              <div className="bg-surface-container-low p-12 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
                <div>
                  <h2 className="font-headline-lg text-headline-lg text-primary mb-3">
                    Découvrir plus d&apos;espèces
                  </h2>
                  <p className="font-body-lg text-on-surface-variant">
                    Explorez notre collection complète de plantes rares et exotiques.
                  </p>
                </div>
                <Link
                  href="/collection"
                  className="group flex items-center gap-4 bg-on-tertiary-container text-white font-label-sm text-label-sm uppercase tracking-widest px-10 py-5 hover:brightness-110 transition-all shadow-lg whitespace-nowrap"
                >
                  Voir la collection
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </Link>
              </div>
            </Reveal>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

/* ── Empty state ── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center gap-8">
      {/* Animated leaf icon */}
      <div className="w-24 h-24 rounded-full bg-surface-container-low flex items-center justify-center">
        <Heart size={32} className="text-outline-variant" />
      </div>
      <div>
        <h2 className="font-headline-lg text-headline-lg text-primary mb-4">
          Aucun favori pour l&apos;instant
        </h2>
        <p className="font-body-lg text-on-surface-variant max-w-sm mx-auto">
          Explorez notre collection et ajoutez les plantes qui vous inspirent en cliquant sur ♥.
        </p>
      </div>
      <Link
        href="/collection"
        className="group flex items-center gap-3 mt-4 bg-on-tertiary-container text-white font-label-sm text-label-sm uppercase tracking-widest px-10 py-5 hover:brightness-110 transition-all shadow-lg"
      >
        Explorer la collection
        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
}