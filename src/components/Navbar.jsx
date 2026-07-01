"use client";
import Image from "next/image";
import { useState, useEffect, useRef, useMemo } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Search, Heart, Menu, X, User } from "lucide-react";
import { gsap } from "gsap";
import LanguageSwitcher from "./LanguageSwitcher";
import { plants } from "@/lib/collection";
import CartIndicator from "@/components/CartIndicator";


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

export default function Navbar({ favoriteCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Navbar");

  const navRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const searchPanelRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileSearchInputRef = useRef(null);
  const searchWrapRef = useRef(null);
  const mobileSearchRef = useRef(null);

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

  useEffect(() => {
    const el = mobileMenuRef.current;
    if (!el) return;
    if (mobileOpen) {
      gsap.fromTo(el, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" });
    }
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
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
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

  // Fermer avec Échap
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeSearch();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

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
const links = [
  { href: "/", label: t("home") },
  { href: "/marketplace", label: t("marketplace") }, // ← nouveau
  { href: "/assistant", label: t("assistant") },     // ← nouveau
  { href: "/collection", label: t("collection") },
  { href: "/care", label: t("care") },
];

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
        scrolled
          ? "bg-white/80 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,0,0,.09)] border-b border-black/5"
          : "bg-gradient-to-b from-black/35 via-black/10 to-transparent",
      ].join(" ")}
    >
      <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop h-20 flex items-center justify-between gap-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity shrink-0">
          <VerdoraIcon
            className={`h-8 w-auto transition-colors duration-500 ${scrolled ? "text-primary" : "text-white"}`}
          />
          <span
            className={`font-display-lg text-headline-md tracking-tight transition-colors duration-500 ${
              scrolled ? "text-primary" : "text-white"
            }`}
          >
            Verdora
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-8">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={[
                    "font-label-sm text-label-sm uppercase tracking-[0.18em] transition-colors duration-200 relative group",
                    active
                      ? scrolled
                        ? "text-primary"
                        : "text-white"
                      : scrolled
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
        </ul>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-5">
          {/* Search wrap (bouton + panneau) */}
          <div ref={searchWrapRef} className="relative">
            <button
              type="button"
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => (searchOpen ? closeSearch() : openSearch())}
              className={`w-9 h-9 flex items-center justify-center transition-colors duration-500 ${
                scrolled ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
              }`}
            >
              {searchOpen ? <X size={18} /> : <Search size={18} />}
            </button>

            {/* Panneau de recherche desktop */}
            {searchOpen && (
              <div
                ref={searchPanelRef}
                className="absolute right-0 top-12 w-[360px] bg-white rounded-xl shadow-[0_24px_60px_rgba(0,0,0,.16)] border border-black/5 overflow-hidden"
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

          <Link
            href="/favorites"
            aria-label={`Favorites (${favoriteCount})`}
            className={`relative w-9 h-9 flex items-center justify-center transition-colors duration-500 ${
              scrolled ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
            }`}
          >
            <Heart size={18} />
            {favoriteCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {favoriteCount}
              </span>
            )}
          </Link>

          <span className="w-px h-5 bg-outline-variant/40" />
<CartIndicator variant={scrolled ? "dark" : "light"} />


          <LanguageSwitcher />
             <Link
            href="/login"
            aria-label="Espace pro"
            title="Espace pro"
            className={`w-9 h-9 flex items-center justify-center opacity-40 hover:opacity-100 transition-all duration-500 ${
              scrolled ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
            }`}
          >
            <User size={16} />
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="flex md:hidden items-center gap-3">
          <button
            type="button"
            aria-label="Search"
            onClick={() => (searchOpen ? closeSearch() : openSearch())}
            className="w-9 h-9 flex items-center justify-center text-on-surface-variant"
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>
          <Link
            href="/favorites"
            aria-label={`Favorites (${favoriteCount})`}
            className="relative w-9 h-9 flex items-center justify-center text-on-surface-variant"
          >
            <Heart size={18} />
            {favoriteCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-on-tertiary-container text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {favoriteCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="w-9 h-9 flex items-center justify-center text-primary"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Panneau de recherche mobile */}
      {searchOpen && (
        <div
          ref={mobileSearchRef}
          className="md:hidden bg-white border-t border-black/5 px-6 py-4"
        >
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

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          className="md:hidden bg-background/98 backdrop-blur-md border-t border-outline-variant/30 px-6 py-8 flex flex-col gap-6"
        >
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={[
                  "font-label-sm text-label-sm uppercase tracking-[0.2em] transition-colors",
                  active ? "text-primary" : "text-on-surface-variant",
                ].join(" ")}
              >
                {label}
              </Link>
            );
          })}

          <div className="pt-2 border-t border-outline-variant/20">
<CartIndicator variant="dark" />
            <LanguageSwitcher />
              <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 mt-6 text-on-surface-variant opacity-60 font-label-sm text-label-sm uppercase tracking-[0.2em]"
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