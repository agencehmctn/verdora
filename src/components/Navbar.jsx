"use client";
import Image from "next/image";
import { useState, useEffect, useRef, useMemo } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Search, Heart, Menu, X, User, ChevronDown, Sprout } from "lucide-react";
import { gsap } from "gsap";
import LanguageSwitcher from "./LanguageSwitcher";
import { plants } from "@/lib/collection";
import CartIndicator from "@/components/CartIndicator";
import { useGarden } from "@/hooks/useGarden";
import { getWateringStatus } from "@/lib/garden-storage";

function VerdoraIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M24 18 C18 10, 8 8, 10 2 C10 2, 22 4, 26 16" fill="#6B7F5E" opacity="0.85" />
      <path d="M25 22 C30 14, 40 14, 38 8 C38 8, 28 10, 24 20" fill="#8A9E78" opacity="0.9" />
      <line x1="24" y1="38" x2="24" y2="20" stroke="#6B7F5E" strokeWidth="1.2" strokeLinecap="round" />
      <polyline
        points="6,8 24,38 42,8"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function CalendarLeafIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Corps du calendrier */}
      <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Ligne d'en-tête */}
      <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Reliure gauche qui devient tige + feuille */}
      <path d="M8 5.5 V2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8 3 C6 2.2, 5 1, 5.4 0.4 C5.4 0.4, 7.4 1, 8 2.8" fill="#8A9E78" opacity="0.9" />
      {/* Reliure droite */}
      <path d="M16 5.5 V2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Petite pousse au centre du calendrier */}
      <path d="M12 17.5 V13.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M12 14.5 C10.4 13.6, 9.6 12.4, 10 11.6 C10 11.6, 11.6 12.2, 12 13.8" fill="#6B7F5E" opacity="0.85" />
      <path d="M12 15.5 C13.6 14.4, 14.6 14.4, 14.2 13.4 C14.2 13.4, 12.8 13.8, 12 15" fill="#8A9E78" opacity="0.9" />
    </svg>
  );
}

export default function Navbar({ favoriteCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Navbar");

  const { garden } = useGarden();

  // ────────────────────────────────────────────────────────────
  // Mode couleur de la navbar selon la page
  // Seules les pages listées ci-dessous possèdent un grand hero
  // sombre qui justifie une navbar transparente (texte blanc).
  // Sur toutes les autres pages (fond clair), la navbar démarre
  // directement en mode opaque (texte foncé) pour rester lisible.
  // NB : avec next-intl, `pathname` est déjà délocalisé ("/" et non "/fr").
  // ────────────────────────────────────────────────────────────
  const darkHeroRoutes = ["/"]; // ← ajoutez ici les autres pages à hero sombre
  const hasDarkHero = darkHeroRoutes.includes(pathname);

  // Nombre de plantes à arroser (aujourd'hui + en retard)
  const dueCount = garden.filter((e) => {
    const { status } = getWateringStatus(e);
    return status === "today" || status === "overdue";
  }).length;

  const navRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const searchPanelRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileSearchInputRef = useRef(null);
  const searchWrapRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const resourcesRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!navRef.current) return;
    gsap.fromTo(
      navRef.current,
      { opacity: 0, y: -12 },
      { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", delay: 0.1 }
    );
  }, []);

  // Animation menu mobile : conteneur + liens en cascade
  useEffect(() => {
    const el = mobileMenuRef.current;
    if (!el || !mobileOpen) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" });
      gsap.fromTo(
        el.querySelectorAll("[data-menu-item]"),
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.06, ease: "power3.out", delay: 0.08 }
      );
    }, el);
    return () => ctx.revert();
  }, [mobileOpen]);

  // Filtrage des plantes
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return plants.filter((p) => p.name.toLowerCase().includes(q));
  }, [query]);

  // Ouvre la recherche
  const openSearch = () => {
    setSearchOpen(true);
    setActiveIndex(-1);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setActiveIndex(-1);
  };

  useEffect(() => {
    if (searchOpen) {
      // focus après le rendu (desktop ou mobile selon le viewport)
      requestAnimationFrame(() => {
        const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
        if (isDesktop) {
          searchInputRef.current?.focus();
        } else {
          mobileSearchInputRef.current?.focus();
        }
      });
      if (searchPanelRef.current) {
        gsap.fromTo(
          searchPanelRef.current,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }
        );
      }
    }
  }, [searchOpen]);

  // Fermer au clic extérieur (prend en compte desktop ET mobile)
  useEffect(() => {
    if (!searchOpen) return;
    const onClickOutside = (e) => {
      const inDesktop = searchWrapRef.current?.contains(e.target);
      const inMobile = mobileSearchRef.current?.contains(e.target);
      if (!inDesktop && !inMobile) {
        closeSearch();
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [searchOpen]);

  // Fermer avec Échap (recherche)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeSearch();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Dropdown Ressources : fermeture au clic extérieur + Échap
  useEffect(() => {
    if (!resourcesOpen) return;
    const onClickOutside = (e) => {
      if (!resourcesRef.current?.contains(e.target)) setResourcesOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setResourcesOpen(false);
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [resourcesOpen]);

  // Ferme le dropdown au changement de page
  useEffect(() => {
    setResourcesOpen(false);
  }, [pathname]);

  const goToPlant = (id) => {
    closeSearch();
    router.push(`/plant/${id}`);
  };

  // Navigation clavier dans les résultats
  const onSearchKeyDown = (e) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = activeIndex >= 0 ? results[activeIndex] : results[0];
      if (target) goToPlant(target.id);
    }
  };

  // Liens simples de la barre
  const links = [
    { href: "/", label: t("home") },
    { href: "/marketplace", label: t("marketplace") },
    { href: "/assistant", label: t("assistant") },
    { href: "/collection", label: t("collection") },
  ];

  // Liens regroupés sous « Ressources »
  const resourceLinks = [
    { href: "/care", label: t("care") },
    { href: "/calendrier", label: t("calendar"), icon: CalendarLeafIcon },
  ];

  const resourcesActive = resourceLinks.some((l) => pathname === l.href);

  // ────────────────────────────────────────────────────────────
  // État visuel réel de la navbar.
  //   isTransparent → navbar transparente, texte blanc (hero sombre en haut)
  //   solid         → navbar opaque, texte foncé (par scroll OU page claire)
  // ────────────────────────────────────────────────────────────
  const isTransparent = hasDarkHero && !scrolled;
  const solid = !isTransparent;

  // Vignette de résultat réutilisable (desktop + mobile)
  const ResultItem = ({ plant, index }) => (
    <button
      type="button"
      onMouseEnter={() => setActiveIndex(index)}
      onClick={() => goToPlant(plant.id)}
      className={[
        "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
        activeIndex === index ? "bg-surface-container-low" : "hover:bg-surface-container-low",
      ].join(" ")}
    >
      <span className="w-10 h-10 rounded-md overflow-hidden bg-surface-container-low shrink-0 relative">
        <Image
          src={`/images/${plant.image}.webp`}
          alt={plant.name}
          fill
          sizes="40px"
          className="object-cover"
        />
      </span>
      <span className="flex flex-col min-w-0">
        <span className="font-label-sm text-sm text-primary truncate">{plant.name}</span>
        <span className="font-label-sm text-[11px] uppercase tracking-wider text-on-surface-variant">
          {plant.category}
          {plant.badge ? ` · ${plant.badge}` : ""}
        </span>
      </span>
    </button>
  );

  return (
    <nav
      ref={navRef}
      className={[
        "fixed top-0 inset-x-0 z-50 transition-all duration-500",
        solid
          ? "bg-white/80 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,.09)] border-b border-black/5"
          : "bg-gradient-to-b from-black/35 via-black/10 to-transparent",
      ].join(" ")}
    >
      <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop h-20 flex items-center justify-between gap-4 lg:gap-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0">
          <VerdoraIcon
            className={`h-8 w-auto transition-colors duration-500 ${solid ? "text-primary" : "text-white"}`}
          />
          <span
            className={`font-display-lg text-headline-md tracking-tight transition-colors duration-500 ${
              solid ? "text-primary" : "text-white"
            }`}
          >
            Verdora
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden lg:flex items-center gap-3.5 lg:gap-5 xl:gap-6">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={[
                    "text-[10px] lg:text-[11px] font-label-sm uppercase tracking-[0.1em] lg:tracking-[0.14em] whitespace-nowrap transition-colors duration-200 relative group",
                    active
                      ? solid ? "text-primary" : "text-white"
                      : solid
                      ? "text-neutral-600 hover:text-primary"
                      : "text-white/80 hover:text-white",
                  ].join(" ")}
                >
                  {label}
                  <span
                    className={[
                      "absolute -bottom-1 left-0 h-px bg-on-tertiary-container transition-all duration-300",
                      active ? "w-full" : "w-0 group-hover:w-full",
                    ].join(" ")}
                  />
                </Link>
              </li>
            );
          })}

          {/* Dropdown Ressources */}
          <li ref={resourcesRef} className="relative">
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={resourcesOpen}
              onClick={() => setResourcesOpen((v) => !v)}
              className={[
                "text-[10px] lg:text-[11px] font-label-sm uppercase tracking-[0.1em] lg:tracking-[0.14em] whitespace-nowrap transition-colors duration-200 relative group inline-flex items-center gap-1",
                resourcesActive
                  ? solid ? "text-primary" : "text-white"
                  : solid
                  ? "text-neutral-600 hover:text-primary"
                  : "text-white/80 hover:text-white",
              ].join(" ")}
            >
              {t("resources")}
              <ChevronDown
                size={12}
                aria-hidden="true"
                className={`transition-transform duration-300 ${resourcesOpen ? "rotate-180" : ""}`}
              />
              <span
                className={[
                  "absolute -bottom-1 left-0 h-px bg-on-tertiary-container transition-all duration-300",
                  resourcesActive ? "w-full" : "w-0 group-hover:w-full",
                ].join(" ")}
              />
            </button>

            {resourcesOpen && (
              <div className="absolute right-0 rtl:right-auto rtl:left-0 top-9 min-w-[220px] bg-white rounded-xl shadow-[0_24px_60px_rgba(0,0,0,.16)] border border-black/5 overflow-hidden py-1.5 z-50">
                {resourceLinks.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setResourcesOpen(false)}
                      className={[
                        "flex items-center gap-3 px-4 py-3 transition-colors font-label-sm text-[11px] uppercase tracking-[0.14em]",
                        active
                          ? "bg-surface-container-low text-primary"
                          : "text-on-surface-variant hover:bg-surface-container-low hover:text-primary",
                      ].join(" ")}
                    >
                      {Icon ? (
                        <Icon className="h-4 w-auto shrink-0" />
                      ) : (
                        <span className="w-4 shrink-0" />
                      )}
                      {label}
                    </Link>
                  );
                })}
              </div>
            )}
          </li>
        </ul>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-2 lg:gap-3 xl:gap-4">
          {/* Search wrap (bouton + panneau) */}
          <div ref={searchWrapRef} className="relative">
            <button
              type="button"
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => (searchOpen ? closeSearch() : openSearch())}
              className={`w-9 h-9 flex items-center justify-center transition-colors duration-500 ${
                solid ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
              }`}
            >
              {searchOpen ? <X size={18} /> : <Search size={18} />}
            </button>

            {/* Panneau de recherche desktop */}
            {searchOpen && (
              <div
                ref={searchPanelRef}
                className="absolute right-0 rtl:right-auto rtl:left-0 top-12 w-[360px] bg-white rounded-xl shadow-[0_24px_60px_rgba(0,0,0,.16)] border border-black/5 overflow-hidden"
              >
                <div className="flex items-center gap-2 px-4 py-3 border-b border-black/5">
                  <Search size={16} className="text-on-surface-variant shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveIndex(-1);
                    }}
                    onKeyDown={onSearchKeyDown}
                    placeholder={t("searchPlaceholder")}
                    className="flex-grow bg-transparent border-none outline-none text-sm text-primary placeholder:text-on-surface-variant"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear"
                      onClick={() => {
                        setQuery("");
                        searchInputRef.current?.focus();
                      }}
                      className="text-on-surface-variant hover:text-primary"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                {/* Résultats */}
                <div className="max-h-[320px] overflow-y-auto">
                  {query.trim() === "" ? (
                    <p className="px-4 py-6 text-center font-body-md text-sm text-on-surface-variant">
                      {t("searchHint")}
                    </p>
                  ) : results.length > 0 ? (
                    results.map((plant, index) => (
                      <ResultItem key={plant.id} plant={plant} index={index} />
                    ))
                  ) : (
                    <p className="px-4 py-6 text-center font-body-md text-sm text-on-surface-variant">
                      {t("searchNoResults")}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Favoris */}
          <Link
            href="/favorites"
            aria-label={`Favorites (${favoriteCount})`}
            className={`relative w-9 h-9 flex items-center justify-center transition-colors duration-500 ${
              solid ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
            }`}
          >
            <Heart size={18} />
            {favoriteCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {favoriteCount}
              </span>
            )}
          </Link>

          {/* Mon jardin */}
          <Link
            href="/jardin"
            aria-label={`${t("garden")} (${dueCount})`}
            className={`relative w-9 h-9 flex items-center justify-center transition-colors duration-500 ${
              solid ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
            }`}
          >
            <Sprout size={18} />
            {dueCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {dueCount}
              </span>
            )}
          </Link>

          <span className="w-px h-5 bg-outline-variant/40" />
          <CartIndicator variant={solid ? "dark" : "light"} />

          <LanguageSwitcher variant={solid ? "dark" : "light"} />

          <Link
            href="/login"
            aria-label="Espace pro"
            title="Espace pro"
            className={`w-9 h-9 flex items-center justify-center opacity-40 hover:opacity-100 transition-all duration-500 ${
              solid ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
            }`}
          >
            <User size={16} />
          </Link>
        </div>

        {/* Mobile toggle (< lg) — recherche + panier + burger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            aria-label="Search"
            onClick={() => (searchOpen ? closeSearch() : openSearch())}
            className={`w-9 h-9 flex items-center justify-center transition-colors duration-500 ${
              solid ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
            }`}
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>
          <CartIndicator variant={solid ? "dark" : "light"} />
          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className={`relative w-9 h-9 flex items-center justify-center transition-colors duration-500 ${
              solid ? "text-primary" : "text-white"
            }`}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            {/* Pastille : des tâches jardin sont dues */}
            {!mobileOpen && dueCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container w-2.5 h-2.5 rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* Panneau de recherche mobile (< lg) */}
      {searchOpen && (
        <div ref={mobileSearchRef} className="lg:hidden bg-white border-t border-black/5 px-6 py-4">
          <div className="flex items-center gap-2 px-3 py-2.5 bg-surface-container-low rounded-lg">
            <Search size={16} className="text-on-surface-variant shrink-0" />
            <input
              ref={mobileSearchInputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder={t("searchPlaceholder")}
              className="flex-grow bg-transparent border-none outline-none text-sm text-primary placeholder:text-on-surface-variant"
            />
            {query && (
              <button type="button" aria-label="Clear" onClick={() => setQuery("")}>
                <X size={15} className="text-on-surface-variant" />
              </button>
            )}
          </div>

          <div className="mt-2 max-h-[50vh] overflow-y-auto">
            {query.trim() === "" ? null : results.length > 0 ? (
              results.map((plant, index) => (
                <ResultItem key={plant.id} plant={plant} index={index} />
              ))
            ) : (
              <p className="px-2 py-4 text-center font-body-md text-sm text-on-surface-variant">
                {t("searchNoResults")}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mobile menu (< lg) */}
      {mobileOpen && (
      <div
  ref={mobileMenuRef}
  className="lg:hidden bg-background/98 backdrop-blur-md border-t border-outline-variant/30 px-6 pt-6 pb-10 flex flex-col max-h-[calc(100vh-5rem)] overflow-y-auto"
>
          {/* Liens simples */}
          <div className="flex flex-col">
            {links.map(({ href, label }, i) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  data-menu-item
                  onClick={() => setMobileOpen(false)}
                  className={[
                    "group flex items-center justify-between py-4 border-b border-outline-variant/15",
                    "font-label-sm text-label-md uppercase tracking-[0.2em] transition-colors",
                    active ? "text-primary" : "text-on-surface-variant hover:text-primary",
                  ].join(" ")}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={[
                        "h-px transition-all duration-300",
                        active
                          ? "w-6 bg-on-tertiary-container"
                          : "w-0 bg-on-tertiary-container group-hover:w-6",
                      ].join(" ")}
                    />
                    {label}
                  </span>
                  <span className="text-[11px] text-outline-variant tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </Link>
              );
            })}

            {/* Favoris */}
            <Link
              href="/favorites"
              data-menu-item
              onClick={() => setMobileOpen(false)}
              className={[
                "group flex items-center justify-between py-4 border-b border-outline-variant/15",
                "font-label-sm text-label-md uppercase tracking-[0.2em] transition-colors",
                pathname === "/favorites" ? "text-primary" : "text-on-surface-variant hover:text-primary",
              ].join(" ")}
            >
              <span className="flex items-center gap-3">
                <Heart size={16} className="shrink-0" />
                {t("favorites")}
              </span>
              {favoriteCount > 0 && (
                <span className="bg-on-tertiary-container text-white text-[10px] font-bold min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center">
                  {favoriteCount}
                </span>
              )}
            </Link>

            {/* Mon jardin */}
            <Link
              href="/jardin"
              data-menu-item
              onClick={() => setMobileOpen(false)}
              className={[
                "group flex items-center justify-between py-4 border-b border-outline-variant/15",
                "font-label-sm text-label-md uppercase tracking-[0.2em] transition-colors",
                pathname === "/jardin" ? "text-primary" : "text-on-surface-variant hover:text-primary",
              ].join(" ")}
            >
              <span className="flex items-center gap-3">
                <Sprout size={16} className="shrink-0" />
                {t("garden")}
              </span>
              {dueCount > 0 && (
                <span className="bg-on-tertiary-container text-white text-[10px] font-bold min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center">
                  {dueCount}
                </span>
              )}
            </Link>

            {/* Groupe Ressources (accordéon) */}
            <div data-menu-item className="border-b border-outline-variant/15">
              <button
                type="button"
                aria-expanded={mobileResourcesOpen}
                onClick={() => setMobileResourcesOpen((v) => !v)}
                className={[
                  "w-full flex items-center justify-between py-4",
                  "font-label-sm text-label-md uppercase tracking-[0.2em] transition-colors",
                  resourcesActive ? "text-primary" : "text-on-surface-variant hover:text-primary",
                ].join(" ")}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={[
                      "h-px transition-all duration-300",
                      resourcesActive
                        ? "w-6 bg-on-tertiary-container"
                        : "w-0 bg-on-tertiary-container",
                    ].join(" ")}
                  />
                  {t("resources")}
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={`transition-transform duration-300 ${mobileResourcesOpen ? "rotate-180" : ""}`}
                />
              </button>

              {mobileResourcesOpen && (
                <div className="pb-2 pl-9 rtl:pl-0 rtl:pr-9 flex flex-col">
                  {resourceLinks.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href;
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMobileOpen(false)}
                        className={[
                          "flex items-center gap-3 py-3 transition-colors",
                          "font-label-sm text-label-sm uppercase tracking-[0.16em]",
                          active ? "text-primary" : "text-on-surface-variant hover:text-primary",
                        ].join(" ")}
                      >
                        {Icon ? (
                          <Icon className="h-4 w-auto shrink-0" />
                        ) : (
                          <span className="w-4 shrink-0" />
                        )}
                        {label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div data-menu-item className="mt-8 pt-6 border-t border-outline-variant/20 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
            <LanguageSwitcher variant="dark" inline  />
            </div>
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity font-label-sm text-label-sm uppercase tracking-[0.2em]"
            >
              <User size={14} />
              Espace pro
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}