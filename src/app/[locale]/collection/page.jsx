"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowUpDown } from "lucide-react";
import { useTranslations } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CollectionCard from "@/components/CollectionCard";
import FilterPanel, { FilterToggleButton } from "@/components/FilterPanel";
import { plants } from "@/lib/collection";
import { useFavorites } from "@/context/FavoritesContext";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const emptyFilters = () => ({
  light: new Set(),
  watering: new Set(),
  care: new Set(),
});

// Combien de cartes afficher par "page" selon l'écran
const PAGE_DESKTOP = 9;
const PAGE_MOBILE = 5;

export default function CollectionPage() {
  const { favorites, toggle, favoriteCount } = useFavorites();
  const t = useTranslations("Collection");

  const [category, setCategory] = useState("all");
  const [filters, setFilters] = useState(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortAsc, setSortAsc] = useState(true);

  // Pagination
  const [pageSize, setPageSize] = useState(PAGE_DESKTOP);
  const [visibleCount, setVisibleCount] = useState(PAGE_DESKTOP);

  const gridRef = useRef(null);
  const sortIconRef = useRef(null);

  // Détecte mobile vs desktop pour fixer la taille de page
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => {
      const size = mq.matches ? PAGE_MOBILE : PAGE_DESKTOP;
      setPageSize(size);
      setVisibleCount(size); // réinitialise à une page quand on bascule
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const toggleFavorite = (id) => {
    toggle(id);
  };

  const toggleLevel = (group, level) => {
    setFilters((prev) => {
      const next = { ...prev, [group]: new Set(prev[group]) };
      if (next[group].has(level)) {
        next[group].delete(level);
      } else {
        next[group].add(level);
      }
      return next;
    });
  };

  const resetFilters = () => {
    setCategory("all");
    setFilters(emptyFilters());
  };

  const activeCount =
    (category !== "all" ? 1 : 0) +
    filters.light.size +
    filters.watering.size +
    filters.care.size;

  const visiblePlants = useMemo(() => {
    const list = plants.filter((plant) => {
      if (category !== "all" && plant.category !== category) return false;
      if (filters.light.size && !filters.light.has(plant.light.level))
        return false;
      if (
        filters.watering.size &&
        !filters.watering.has(plant.watering.level)
      )
        return false;
      if (filters.care.size && !filters.care.has(plant.care.level))
        return false;
      return true;
    });

    return [...list].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [category, filters, sortAsc]);

  // Quand les filtres/tri changent, on revient à la première page
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisibleCount(pageSize);
  }, [category, filters, sortAsc, pageSize]);

  // La tranche réellement affichée
  const shownPlants = visiblePlants.slice(0, visibleCount);
  const hasMore = visibleCount < visiblePlants.length;
  const canShowLess = visibleCount > pageSize;

  const visibleIds = shownPlants.map((p) => p.id).join("|");

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll("[data-card]");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.06,
      }
    );
  }, [visibleIds]);

  const toggleSort = () => {
    setSortAsc((v) => !v);
    if (sortIconRef.current) {
      gsap.to(sortIconRef.current, {
        rotate: sortAsc ? 180 : 0,
        duration: 0.4,
        ease: "back.out(2)",
      });
    }
  };

  const socials = [
    { href: "https://www.instagram.com/verdora.plant", icon: InstagramIcon, label: "Instagram" },
    { href: "#", icon: FacebookIcon, label: "Facebook" },
  ];

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />

      <main className="pt-32 pb-20">
        {/* Hero */}
        <header className="px-6 md:px-margin-desktop max-w-container-max mx-auto mb-12">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary mb-4 block">
                  {t("season")}
                </span>
                <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-tight">
                  {t("title")}
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant mt-4">
                  {t("description")}
                </p>
              </div>
              <div className="flex gap-4">
                <FilterToggleButton
                  open={filterOpen}
                  onClick={() => setFilterOpen((v) => !v)}
                  activeCount={activeCount}
                />
                <button
                  type="button"
                  onClick={toggleSort}
                  className="flex items-center gap-2 px-4 py-2 border border-outline-variant rounded-lg font-label-sm text-label-sm uppercase tracking-wider hover:bg-surface-container-low transition-colors"
                >
                  <span ref={sortIconRef} className="inline-flex">
                    <ArrowUpDown size={16} />
                  </span>
                  {sortAsc ? t("sortAsc") : t("sortDesc")}
                </button>
              </div>
            </div>
          </Reveal>
        </header>

        {/* Filters */}
        <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <FilterPanel
            open={filterOpen}
            category={category}
            onCategoryChange={setCategory}
            filters={filters}
            onToggleLevel={toggleLevel}
            onReset={resetFilters}
            activeCount={activeCount}
          />
        </div>

        {/* Plant Grid */}
        <section className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-8">
            {t("speciesCount", { count: visiblePlants.length })}
          </p>

          {visiblePlants.length > 0 ? (
            <>
              <div
                ref={gridRef}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-x-12"
              >
                {shownPlants.map((plant) => (
                  <div key={plant.id} data-card>
                    <CollectionCard
                      plant={plant}
                      isFavorite={!!favorites[plant.id]}
                      onToggleFavorite={() => toggleFavorite(plant.id)}
                    />
                  </div>
                ))}
              </div>

              {/* Pagination buttons */}
              {(hasMore || canShowLess) && (
                <div className="flex justify-center gap-4 mt-16">
                  {hasMore && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((c) =>
                          Math.min(c + pageSize, visiblePlants.length)
                        )
                      }
                      className="px-9 py-3.5 bg-on-tertiary-container text-white font-label-sm text-label-sm uppercase tracking-widest hover:brightness-110 transition-all shadow-md"
                    >
                      {t("loadMore")}
                    </button>
                  )}
                  {canShowLess && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount(pageSize)}
                      className="px-9 py-3.5 border border-outline-variant text-on-surface-variant font-label-sm text-label-sm uppercase tracking-widest hover:bg-surface-container-low transition-all"
                    >
                      {t("showLess")}
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-24">
              <p className="font-headline-md text-headline-md text-primary mb-4">
                {t("noResults")}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="font-label-sm text-label-sm uppercase tracking-widest text-on-tertiary-container hover:underline"
              >
                {t("resetFilters")}
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Subscription Section */}
      <section className="bg-primary-container text-on-primary-container py-24 mt-20">
        <Reveal
          variant="fade"
          className="px-6 md:px-margin-desktop max-w-container-max mx-auto text-center"
        >
          <h2 className="font-headline-lg text-headline-lg text-secondary-fixed mb-6">
            {t("joinSociety")}
          </h2>
          <div className="flex justify-center items-center gap-4 mt-6">
            {socials.map(({ href, icon: Icon, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="
                  w-10 h-10
                  flex items-center justify-center
                  border border-white/30
                  text-white
                  rounded-full
                  hover:bg-white
                  hover:text-black
                  transition-all duration-300
                "
              >
                <Icon />
              </a>
            ))}
          </div>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}