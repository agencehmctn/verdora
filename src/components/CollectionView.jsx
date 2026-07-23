"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ArrowUpDown } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CollectionCard from "@/components/CollectionCard";
import FilterPanel, { FilterToggleButton } from "@/components/FilterPanel";
import Pagination from "@/components/Pagination";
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

// Nombre de cartes par page selon l'écran
const PER_PAGE_DESKTOP = 9;
const PER_PAGE_MOBILE = 6;

// Niveaux valides par groupe
const VALID_LEVELS = {
  light: ["low", "medium", "high"],
  watering: ["low", "medium", "high"],
  care: ["easy", "moderate", "expert"],
};

export default function CollectionView({ plants = [] }) {
  const { favorites, toggle, favoriteCount } = useFavorites();
  const t = useTranslations("Collection");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const tc = useTranslations("Card");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Nom utilisé pour l'affichage et le tri : arabe si dispo en locale ar.
  const nameOf = (p) => (isRtl && p.nameAr ? p.nameAr : p.name);

  // Valeurs initiales lues depuis l'URL — persistent au refresh / lien direct
  const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  // ── "edible" ajouté : plantes potagères / fruitières ──
  const VALID_CATEGORIES = ["all", "indoor", "outdoor", "edible"];
  const urlCategory = searchParams.get("category");
  const initialCategory = VALID_CATEGORIES.includes(urlCategory) ? urlCategory : "all";

  const VALID_FLOWERING = ["all", "flowering", "foliage"];
  const urlFlowering = searchParams.get("flowering");
  const initialFlowering = VALID_FLOWERING.includes(urlFlowering) ? urlFlowering : "all";

  const urlOrigin = searchParams.get("origin") || null;

  // Construit un Set à partir d'un param multi-valeurs (ex. ?light=low,high)
  const readLevelParam = (group) => {
    const raw = searchParams.get(group);
    if (!raw) return new Set();
    const valid = raw
      .split(",")
      .map((v) => v.trim())
      .filter((v) => VALID_LEVELS[group].includes(v));
    return new Set(valid);
  };

  const initialFilters = {
    light: readLevelParam("light"),
    watering: readLevelParam("watering"),
    care: readLevelParam("care"),
  };

  const [category, setCategory] = useState(initialCategory);
  const [flowering, setFlowering] = useState(initialFlowering);
  const [filters, setFilters] = useState(initialFilters);
  const [origin, setOrigin] = useState(urlOrigin);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortAsc, setSortAsc] = useState(true);

  // Pagination par pages
  const [perPage, setPerPage] = useState(PER_PAGE_DESKTOP);
  const [page, setPage] = useState(initialPage);
  // évite de réinitialiser la page lors du tout premier rendu (refresh)
  const firstRunRef = useRef(true);

  const gridRef = useRef(null);
  const sortIconRef = useRef(null);
  const sectionRef = useRef(null);

  // Écrit l'état complet des filtres dans l'URL (remplace l'historique)
  const syncUrl = (p, overrides = {}) => {
    const state = {
      category,
      flowering,
      filters,
      origin,
      ...overrides,
    };

    const params = new URLSearchParams();

    if (p > 1) params.set("page", String(p));
    if (state.category && state.category !== "all")
      params.set("category", state.category);
    if (state.flowering && state.flowering !== "all")
      params.set("flowering", state.flowering);
    if (state.origin) params.set("origin", state.origin);

    ["light", "watering", "care"].forEach((group) => {
      const set = state.filters[group];
      if (set && set.size) params.set(group, [...set].join(","));
    });

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Changement de catégorie via les filtres (sync URL + retour page 1)
  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setPage(1);
    syncUrl(1, { category: cat });
  };

  // Détecte mobile vs desktop pour fixer le nombre par page
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => {
      setPerPage(mq.matches ? PER_PAGE_MOBILE : PER_PAGE_DESKTOP);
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
    setFlowering("all");
    setFilters(emptyFilters());
    setOrigin(null);
    setPage(1);
    syncUrl(1, {
      category: "all",
      flowering: "all",
      filters: emptyFilters(),
      origin: null,
    });
  };

  // Retire uniquement le filtre d'origine
  const clearOrigin = () => {
    setOrigin(null);
    setPage(1);
    syncUrl(1, { origin: null });
  };

  const activeCount =
    (category !== "all" ? 1 : 0) +
    (origin ? 1 : 0) +
    (flowering !== "all" ? 1 : 0) +
    filters.light.size +
    filters.watering.size +
    filters.care.size;

  const filteredPlants = useMemo(() => {
    const list = plants.filter((plant) => {
      if (category !== "all" && plant.category !== category) return false;
      if (origin && plant.origin !== origin) return false;
      if (flowering === "flowering" && !plant.flowering) return false;
      if (flowering === "foliage" && plant.flowering) return false;
      if (filters.light.size && !filters.light.has(plant.light.level))
        return false;
      if (filters.watering.size && !filters.watering.has(plant.watering.level))
        return false;
      if (filters.care.size && !filters.care.has(plant.care.level))
        return false;
      return true;
    });

    // Tri sur le nom AFFICHÉ, avec la locale courante :
    // en arabe, localeCompare("ar") ordonne correctement l'alphabet arabe.
    return [...list].sort((a, b) =>
      sortAsc
        ? nameOf(a).localeCompare(nameOf(b), locale)
        : nameOf(b).localeCompare(nameOf(a), locale)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plants, category, origin, flowering, filters, sortAsc, locale, isRtl]);

  const pageCount = Math.max(1, Math.ceil(filteredPlants.length / perPage));

  // Revenir page 1 quand les filtres/tri changent — sauf au tout premier rendu
  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }
    setPage(1);
    syncUrl(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, origin, flowering, filters, sortAsc, perPage]);

  // Sécurité : si la page courante dépasse le total (ex. après filtrage ou URL trafiquée)
  useEffect(() => {
    if (page > pageCount) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPage(pageCount);
      syncUrl(pageCount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageCount]);

  // La tranche affichée
  const start = (page - 1) * perPage;
  const shownPlants = filteredPlants.slice(start, start + perPage);
  const visibleIds = shownPlants.map((p) => p.id).join("|");

  // Animation d'apparition des cartes à chaque changement de page/filtre
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = grid.querySelectorAll("[data-card]");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.06 }
    );
  }, [visibleIds]);

  // Changement de page : met à jour l'URL + remonte en haut de la grille
  const handlePageChange = (p) => {
    setPage(p);
    syncUrl(p);
    if (sectionRef.current) {
      const top =
        sectionRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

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
    { href: "https://www.instagram.com/verdora.tn", icon: InstagramIcon, label: "Instagram" },
    { href: "https://www.facebook.com/profile.php?id=61591510781985", icon: FacebookIcon, label: "Facebook" },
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
            onCategoryChange={handleCategoryChange}
            flowering={flowering}
            onFloweringChange={setFlowering}
            filters={filters}
            onToggleLevel={toggleLevel}
            onReset={resetFilters}
            activeCount={activeCount}
          />
        </div>

        {/* Plant Grid */}
        <section ref={sectionRef} className="px-6 md:px-margin-desktop max-w-container-max mx-auto scroll-mt-32">
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
              {t("speciesCount", { count: filteredPlants.length })}
            </p>

            {/* Chip origine amovible */}
           {origin && (
  <button
    type="button"
    onClick={clearOrigin}
    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-tertiary-container font-label-sm text-[10px] uppercase tracking-widest hover:opacity-80 transition-opacity"
  >
    {tc(`origins.${origin}`)}
    <span aria-hidden="true">✕</span>
  </button>
)}
          </div>

          {filteredPlants.length > 0 ? (
            <>
              <div
                ref={gridRef}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-12"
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

              <Pagination
                page={page}
                pageCount={pageCount}
                onChange={handlePageChange}
                rtl={isRtl}
              />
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