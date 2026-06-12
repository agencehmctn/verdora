"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowUpDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CollectionCard from "@/components/CollectionCard";
import FilterPanel, { FilterToggleButton } from "@/components/FilterPanel";
import { plants } from "@/lib/collection";
import { useFavorites } from "@/context/FavoritesContext";


const emptyFilters = () => ({
  light: new Set(),
  watering: new Set(),
  care: new Set(),
});

export default function CollectionPage() {
  
const { favorites, toggle, favoriteCount } = useFavorites();
  const [category, setCategory] = useState("all");
  const [filters, setFilters] = useState(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortAsc, setSortAsc] = useState(true);

  const gridRef = useRef(null);
  const sortIconRef = useRef(null);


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

  const visibleIds = visiblePlants.map((p) => p.id).join("|");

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
                  Spring 2024
                </span>
                <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-tight">
                  Our Collection
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant mt-4">
                  A curated selection of rare and exotic species, chosen for
                  the refined interior. Every specimen is a living work of art.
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
                  Sort {sortAsc ? "A → Z" : "Z → A"}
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
            {visiblePlants.length} species
          </p>

          {visiblePlants.length > 0 ? (
            <div
              ref={gridRef}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-x-12"
            >
              {visiblePlants.map((plant) => (
                <div key={plant.id} data-card>
                  <CollectionCard
                    plant={plant}
                    isFavorite={!!favorites[plant.id]}
                    onToggleFavorite={() => toggleFavorite(plant.id)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24">
              <p className="font-headline-md text-headline-md text-primary mb-4">
                No plants match these filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="font-label-sm text-label-sm uppercase tracking-widest text-on-tertiary-container hover:underline"
              >
                Reset filters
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
            Join the Botanical Society
          </h2>
          <p className="font-body-lg text-body-lg max-w-xl mx-auto mb-10 opacity-80">
            Receive curated care guides, early access to rare drops, and
            botanical inspiration directly to your inbox.
          </p>
          <form className="max-w-md mx-auto flex gap-2">
            <input
              className="flex-1 bg-surface-container-lowest/10 border-none rounded-lg px-6 text-on-primary focus:ring-1 focus:ring-secondary-fixed placeholder:text-on-primary-container/50"
              placeholder="Email Address"
              type="email"
            />
            <button
              className="bg-on-tertiary-container text-on-tertiary px-8 py-4 rounded-lg font-label-sm text-label-sm uppercase tracking-widest hover:scale-105 transition-transform"
              type="submit"
            >
              Subscribe
            </button>
          </form>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}