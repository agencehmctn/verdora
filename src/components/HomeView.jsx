"use client";

// src/components/HomeView.jsx
// Refonte visuelle « Herbier de terrain » : le sujet (l'encyclopédie vivante
// des plantes Verdora) devient le vocabulaire visuel.
// — Système d'étiquettes de spécimen (N° 01 · INDOOR) qui encode une
//   vraie info de section, pas de la décoration.
// — Pastille corail « live » (respire + halo) comme point de signature.
// — Hero asymétrique avec compteur d'espèces référencées.
//
// Juil. 2026 — Repositionnement produit :
// Verdora n'est plus un marketplace de pépinières par gouvernorat.
// C'est une encyclopédie vivante et une communauté pour les amoureux
// des plantes : assistant de diagnostic, jardin personnel, collections
// (indoor / outdoor / rares) et fiches d'information par espèce.
//
// Juil. 2026 — Ajout du bloc « Calendrier de plantation » (CalendarHint) :
// aperçu statique du mois courant (zone littoral par défaut) qui renvoie
// vers /calendar. Les sections produits suivantes sont renumérotées.

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Stethoscope,
  Sparkles,
  CalendarDays,
  Sprout,
  Flower2,
  Scissors,
  Package,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import FavoriteButton from "@/components/FavoriteButton";
import ProductCard from "@/components/ProductCard";
import OriginsGrid from "@/components/OriginsGrid";
import StatsBanner from "@/components/StatsBanner";
import { useFavorites } from "@/context/FavoritesContext";
import { Link } from "@/i18n/navigation";
import { CLIMATE_ZONES, getCalendarFor } from "@/lib/planting-calendar";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PAGE_DESKTOP = 4;
const PAGE_MOBILE = 4;

/* Icônes d'action — mêmes correspondances que PlantingCalendarView */
const ACTION_ICON = {
  semis: Sprout,
  plantation: Flower2,
  taille: Scissors,
  recolte: Package,
};

/* ──────────────────────────────────────────────────────────────
   Point de signature : pastille corail vivante.
   ────────────────────────────────────────────────────────────── */
function SpecDot({ className = "", tone = "coral" }) {
  const color =
    tone === "coral" ? "bg-on-tertiary-container" : "bg-secondary-fixed-dim";
  return (
    <span className={`relative flex w-2.5 h-2.5 ${className}`} aria-hidden="true">
      <span
        className={`absolute inline-flex w-full h-full rounded-full ${color} opacity-60 animate-spec-ping`}
      />
      <span
        className={`relative inline-flex rounded-full w-2.5 h-2.5 ${color} animate-spec-breathe shadow-[0_0_10px_rgba(255,85,70,0.55)]`}
      />
    </span>
  );
}

/* Étiquette de spécimen : N° 01 · LABEL. */
function SpecimenTag({ n, label, tone = "coral", light = false }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.3em] ${
        light ? "text-on-primary-container" : "text-secondary"
      }`}
    >
      <SpecDot tone={tone} />
      {n != null && (
        <span className="tabular-nums opacity-70">
          N° {String(n).padStart(2, "0")}
        </span>
      )}
      {n != null && <span className="w-4 h-px bg-current opacity-30" />}
      {label}
    </span>
  );
}

/* Galerie paginée réutilisable */
function ProductGallery({ items, favorites, toggle, t }) {
  const [pageSize, setPageSize] = useState(PAGE_DESKTOP);
  const [visibleCount, setVisibleCount] = useState(PAGE_DESKTOP);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => {
      const size = mq.matches ? PAGE_MOBILE : PAGE_DESKTOP;
      setPageSize(size);
      setVisibleCount(size);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const shown = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;
  const canShowLess = visibleCount > pageSize;

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-gutter gap-y-10 md:gap-y-14">
        {shown.map((product, index) => (
          <Reveal key={product.id} delay={index * 0.08} className="h-full">
            <Link href={`/plant/${product.id}`} className="block h-full">
              <ProductCard
                product={product}
                isFavorite={!!favorites[product.id]}
                onToggleFavorite={(e) => {
                  e.preventDefault();
                  toggle(product.id);
                }}
                FavoriteButton={FavoriteButton}
              />
            </Link>
          </Reveal>
        ))}
      </div>

      {(hasMore || canShowLess) && (
        <div className="flex justify-center gap-3 md:gap-4 mt-12 md:mt-16">
          {hasMore && (
            <button
              type="button"
              onClick={() =>
                setVisibleCount((c) => Math.min(c + pageSize, items.length))
              }
              className="group inline-flex items-center gap-2.5 px-7 md:px-9 py-3.5 min-h-[48px] bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.2em] hover:bg-on-tertiary-container transition-colors duration-300 shadow-[0_10px_30px_-12px_rgba(5,25,14,0.5)]"
            >
              {t("loadMore")}
              <span className="w-4 h-px bg-white/70 group-hover:w-6 transition-all" />
            </button>
          )}
          {canShowLess && (
            <button
              type="button"
              onClick={() => setVisibleCount(pageSize)}
              className="px-7 md:px-9 py-3.5 min-h-[48px] border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-all"
            >
              {t("showLess")}
            </button>
          )}
        </div>
      )}
    </>
  );
}

/* En-tête de section produits — planche d'herbier */
function SectionHeader({ n, eyebrow, title, href, ctaLabel, light = false }) {
  return (
    <Reveal className="mb-10 md:mb-14">
      <div className="flex items-end justify-between gap-5 md:gap-6 flex-wrap">
        <div>
          <SpecimenTag n={n} label={eyebrow} light={light} />
          <h2
            className={`font-display-lg text-[1.5rem] md:text-[2.4rem] font-light tracking-[-0.02em] mt-4 md:mt-5 ${
              light ? "text-primary-fixed" : "text-primary"
            }`}
          >
            {title}
          </h2>
        </div>
        <Link
          href={href}
          className={`group inline-flex items-center gap-2 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.2em] pb-2 border-b transition-colors whitespace-nowrap ${
            light
              ? "text-on-primary-container border-on-primary-container/40 hover:text-secondary-fixed hover:border-secondary-fixed"
              : "text-primary border-primary/30 hover:text-on-tertiary-container hover:border-on-tertiary-container"
          }`}
        >
          {ctaLabel}
          <ArrowRight size={13} aria-hidden="true" className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      <div className={`mt-5 md:mt-6 h-px w-full ${light ? "bg-on-primary-container/20" : "bg-outline-variant/60"}`} />
    </Reveal>
  );
}

/* ── Assistant : deux modes ── */
function AssistantBlock() {
  const t = useTranslations("Diagnose");
  const modes = [
    {
      href: "/assistant?mode=problem",
      icon: Stethoscope,
      ghostIcon: Stethoscope,
      title: t("modeProblemTitle"),
      desc: t("modeProblemDesc"),
      tag: t("problemStep"),
      accent: "text-on-tertiary-container",
      wash: "bg-tertiary-fixed",
    },
    {
      href: "/assistant?mode=recommend",
      icon: Sparkles,
      ghostIcon: Sparkles,
      title: t("modeRecommendTitle"),
      desc: t("modeRecommendDesc"),
      tag: t("recommendStep"),
      accent: "text-secondary",
      wash: "bg-secondary-fixed",
    },
  ];

  return (
    <section className="relative py-24 md:py-36 bg-primary overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <Reveal className="max-w-2xl mb-10 md:mb-14">
          <span className="inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-secondary-fixed-dim">
            <SpecDot />
            {t("eyebrow")}
          </span>
          <h2 className="font-display-lg text-[1.6rem] md:text-[2.6rem] font-light tracking-[-0.02em] text-white mt-4 md:mt-5 mb-5">
            {t("title")}
          </h2>
          <p className="text-primary-fixed/80 text-body-md leading-relaxed">
            {t("subtitle")}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-gutter">
          {modes.map((m, i) => (
            <Reveal key={m.href} delay={i * 0.12} className="h-full">
              <Link
                href={m.href}
                className="group relative flex flex-col h-full bg-surface-container-lowest p-8 md:p-11 overflow-hidden transition-all duration-500 hover:-translate-y-1.5 active:translate-y-0 hover:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]"
              >
                <m.ghostIcon
                  size={170}
                  strokeWidth={1}
                  className={`absolute -right-8 -top-8 ${m.accent} opacity-[0.06] group-hover:opacity-[0.12] group-hover:rotate-6 transition-all duration-700`}
                />
                <span
                  className={`relative inline-flex self-start items-center gap-1.5 font-label-sm text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 ${m.wash} ${m.accent}`}
                >
                  <m.icon size={13} aria-hidden="true" />
                  {m.tag}
                </span>
                <h3 className="relative font-headline-md text-[1.3rem] md:text-[1.4rem] font-light text-primary mt-6 mb-3">
                  {m.title}
                </h3>
                <p className="relative text-on-surface-variant font-body-md text-body-sm leading-relaxed mb-7 max-w-[92%]">
                  {m.desc}
                </p>
                <span className="relative mt-auto inline-flex self-start items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.2em] text-primary border-b border-primary pb-1 group-hover:gap-3 transition-all">
                  {t("start")}
                  <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Calendrier de plantation (aperçu) ──
   Reprend le vocabulaire de /calendar : mois courant, zone littoral par
   défaut, et les 3 premières entrées du mois. Aucun état : simple lien
   vers la page complète où l'utilisateur choisit sa zone et son mois. */
/* ── Calendrier de plantation (aperçu compact) ──
   Bandeau horizontal : mois courant + 3 entrées de la zone littoral,
   en simples pastilles. Renvoie vers /calendar pour le détail. */
/* ── Calendrier de plantation (bandeau pleine largeur) ──
   Bord corail en haut + contenu horizontal, sans carte interne :
   la section elle-même occupe toute la largeur de la page. */
function CalendarHint() {
  const t = useTranslations("Calendar");
  const th = useTranslations("Home");
  const month = new Date().getMonth() + 1;
  const zone = CLIMATE_ZONES[0];
  const preview = getCalendarFor(zone, month).slice(0, 3);

  return (
    <section className="border-y-2 border-on-tertiary-container bg-surface-container-lowest">
      <Link
        href="/calendrier"
        className="group block px-6 md:px-margin-desktop py-8 md:py-10 transition-colors duration-500 hover:bg-background"
      >
        <div className="max-w-container-max mx-auto flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-10">
          <span className="shrink-0 inline-flex items-center gap-2 self-start px-3.5 py-2 bg-on-tertiary-container text-white font-label-sm text-[10px] uppercase tracking-[0.14em]">
            <CalendarDays size={13} aria-hidden="true" />
            {t(`months.${month}`)}
          </span>

          <div className="flex-grow min-w-0">
            <div className="flex items-center gap-2.5 mb-2">
              <SpecDot />
              <span className="font-label-sm text-[10px] uppercase tracking-[0.28em] text-secondary">
                {t("eyebrow")}
              </span>
            </div>
            <h2 className="font-headline-md text-[1.15rem] md:text-[1.5rem] font-light tracking-[-0.02em] text-primary mb-3">
              {t("title")}
            </h2>
            {preview.length > 0 && (
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {preview.map((entry, i) => {
                  const Icon = ACTION_ICON[entry.action] || Sprout;
                  return (
                    <li
                      key={`${entry.key}-${i}`}
                      className="inline-flex items-center gap-2 text-on-surface-variant font-body-md text-body-sm"
                    >
                      <Icon size={14} aria-hidden="true" className="text-on-tertiary-container shrink-0" />
                      {t(`crops.${entry.key}.name`)}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <span className="shrink-0 inline-flex items-center gap-2 self-start lg:self-center font-label-sm text-[10px] uppercase tracking-[0.2em] text-primary border-b border-primary pb-1 group-hover:gap-3 transition-all">
            {th("viewCalendar")}
            <ArrowRight size={13} aria-hidden="true" className="rtl:-scale-x-100" />
          </span>
        </div>
      </Link>
    </section>
  );
}
export default function HomeView({
  allPlants = [],
  recentPlants = [],
}) {
  const { favorites, toggle, favoriteCount } = useFavorites();
  const heroRef = useRef(null);
  const t = useTranslations("Home");

  const newArrivals = recentPlants;
  const indoorPlants = allPlants.filter((p) => p.category === "indoor");
  const outdoorPlants = allPlants.filter((p) => p.category === "outdoor");
  const categoryCount = new Set(
    allPlants.map((p) => p.category).filter(Boolean)
  ).size;

  useEffect(() => {
    if (!heroRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.fromTo(
      heroRef.current.querySelectorAll("[data-hero-item]"),
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 1.1, stagger: 0.13 }
    );
    tl.fromTo(
      heroRef.current.querySelector("[data-hero-image]"),
      { opacity: 0, scale: 1.06 },
      { opacity: 1, scale: 1, duration: 1.8, ease: "power1.out" },
      0
    );

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      tl.kill();
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />
      <main>
        {/* ── Hero asymétrique ── */}
        <section
          ref={heroRef}
          className="relative min-h-[100svh] flex items-center justify-start pt-24 pb-20 md:py-28 overflow-hidden"
        >
          <div className="absolute inset-0 z-0" data-hero-image>
            <Image
              src="/images/heropicture.jpg"
              alt={t("heroImageAlt")}
              fill
              priority
              className="object-cover scale-105 brightness-[0.85]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-primary/35 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 px-6 md:px-margin-desktop max-w-container-max mx-auto w-full">
            <div className="max-w-xl lg:max-w-2xl">
              <span
                data-hero-item
                className="inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-white/90 mb-5 md:mb-7"
              >
                <SpecDot />
                {t("heroEyebrow")}
              </span>
              <h1
                data-hero-item
                className="font-display-lg text-[2rem] sm:text-[2.6rem] md:text-[4rem] font-light leading-[1.06] md:leading-[1.02] tracking-[-0.035em] mb-5 md:mb-7 text-white drop-shadow-[0_8px_30px_rgba(0,0,0,.45)]"
              >
                {t("heroTitle")}
              </h1>
              <p
                data-hero-item
                className="text-white/85 text-[0.95rem] md:text-lg leading-relaxed max-w-md mb-8 md:mb-10"
              >
                {t("heroDescription")}
              </p>
              <div
                data-hero-item
                className="flex flex-col sm:flex-row flex-wrap gap-3 md:gap-4 mb-10 md:mb-12"
              >
                <Link
                  href="/collection"
                  className="group inline-flex items-center justify-center gap-2.5 px-8 md:px-9 py-4 min-h-[52px] text-[11px] tracking-[0.22em] bg-on-tertiary-container text-white uppercase transition-colors hover:bg-white hover:text-primary shadow-[0_14px_40px_-14px_rgba(255,85,70,0.7)]"
                >
                  {t("heroPrimaryCta")}
                  <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/assistant"
                  className="inline-flex items-center justify-center px-8 md:px-9 py-4 min-h-[52px] text-[11px] tracking-[0.14em] border border-white/60 text-white normal-case font-label-sm transition hover:bg-white hover:text-primary"
                >
                  {t("heroSecondaryCta")}
                </Link>
              </div>

              <div
                data-hero-item
                className="flex items-center gap-6 md:gap-9 border-t border-white/25 pt-5 md:pt-6 max-w-md"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display-lg text-[1.75rem] md:text-4xl font-light text-white tabular-nums leading-none">
                    {String(allPlants.length).padStart(2, "0")}
                  </span>
                  <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/70 max-w-[7rem] md:max-w-[9rem] leading-tight">
                    {t("statsSpeciesLabel")}
                  </span>
                </div>
                <span className="h-8 w-px bg-white/25" />
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display-lg text-[1.75rem] md:text-4xl font-light text-white tabular-nums leading-none">
                    {String(categoryCount).padStart(2, "0")}
                  </span>
                  <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/70 max-w-[7rem] md:max-w-[9rem] leading-tight">
                    {t("statsCategoriesLabel")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-white/50">
            <span className="font-label-sm text-[9px] uppercase tracking-[0.3em]">01</span>
            <span className="h-10 w-px bg-white/30 overflow-hidden relative">
              <span className="absolute top-0 left-0 w-full h-1/2 bg-white/80 animate-scroll-hint" />
            </span>
          </div>
        </section>

        {/* ── N° 01 · Bento Grid ── */}
        <section className="py-20 md:py-36 px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-gutter">
            <Reveal className="md:col-span-7">
              <Link href="/collection?category=indoor" className="group cursor-pointer block">
                <div className="relative h-[380px] md:h-[560px] overflow-hidden">
                  <Image
                    src="/images/plante_indoor.webp"
                    alt={t("indoorImageAlt")}
                    fill
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-primary/5 to-transparent group-hover:from-primary/40 transition-colors duration-700" />
                  <span className="absolute top-6 start-6 font-label-sm text-[10px] uppercase tracking-[0.24em] text-white/90 tabular-nums">
                    N° 01
                  </span>
                  <div className="absolute bottom-8 md:bottom-10 left-6 right-6 md:left-10 md:right-10 flex justify-between items-end gap-4">
                    <div>
                      <h2 className="font-headline-lg text-[1.6rem] md:text-[1.9rem] font-light tracking-[-0.02em] text-white mb-1.5">
                        {t("luxuryIndoorTitle")}
                      </h2>
                      <p className="text-white/75 font-body-md text-body-sm">{t("luxuryIndoorDescription")}</p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="bg-white/95 text-primary w-12 h-12 rounded-full flex items-center justify-center group-hover:bg-on-tertiary-container group-hover:text-white transition-colors duration-500 shrink-0"
                    >
                      <ArrowRight size={18} className="rtl:-scale-x-100" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>

            <div className="md:col-span-5 grid grid-cols-2 md:grid-cols-1 gap-5 md:gap-gutter">
              <Reveal delay={0.1}>
                <Link href="/collection?category=outdoor" className="block group cursor-pointer">
                  <div className="relative h-[200px] md:h-[272px] overflow-hidden">
                    <Image
                      src="/images/plante_outdoor.webp"
                      alt={t("outdoorImageAlt")}
                      fill
                      sizes="(min-width: 768px) 40vw, 50vw"
                      className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-primary/35 group-hover:bg-primary/20 transition-colors duration-500 flex items-center justify-center">
                      <div className="text-center px-3">
                        <h3 className="font-headline-md text-[1.2rem] md:text-[1.4rem] font-light text-white mb-1.5">{t("exoticOutdoorTitle")}</h3>
                        <p className="text-white/75 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.22em]">{t("exploreVarieties")}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
              <Reveal delay={0.2}>
                <Link href="/collection/rare" className="block group cursor-pointer">
                  <div className="relative h-[200px] md:h-[272px] overflow-hidden">
                    <Image
                      src="/images/Black Orchid.webp"
                      alt={t("rareImageAlt")}
                      fill
                      sizes="(min-width: 768px) 40vw, 50vw"
                      className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-primary/35 group-hover:bg-primary/20 transition-colors duration-500 flex items-center justify-center">
                      <div className="text-center px-3">
                        <h3 className="font-headline-md text-[1.2rem] md:text-[1.4rem] font-light text-white mb-1.5">{t("rareSpeciesTitle")}</h3>
                        <p className="text-white/75 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.22em]">{t("exploreRare")}</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── N° 02 · Nouveautés ── */}
        <section className="py-20 md:py-28 bg-surface-container-lowest">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader n={2} eyebrow={t("newArrivals")} title={t("summerArchive")} href="/collection" ctaLabel={t("viewAllProducts")} />
            <ProductGallery items={newArrivals} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

        {/* ── Assistant (section signature verte) ── */}
        <AssistantBlock />

        {/* ── N° 03 · Calendrier de plantation ── */}
        <CalendarHint />

        {/* ── N° 04 · Intérieur ── */}
        <section className="py-20 md:py-36 bg-background">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader n={4} eyebrow={t("luxuryIndoorTitle")} title={t("luxuryIndoorDescription")} href="/collection?category=indoor" ctaLabel={t("viewAllProducts")} />
            <ProductGallery items={indoorPlants} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

        {/* ── N° 05 · Extérieur ── */}
        <section className="py-20 md:py-36 bg-surface-container-lowest">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader n={5} eyebrow={t("exoticOutdoorTitle")} title={t("exploreVarieties")} href="/collection?category=outdoor" ctaLabel={t("viewAllProducts")} />
            <ProductGallery items={outdoorPlants} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

        {/* ── Citation philosophie ── */}
        <section className="relative py-24 md:py-40 bg-primary text-center overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
          <Reveal variant="fade" className="relative px-6 md:px-margin-desktop max-w-3xl mx-auto z-10">
            <h2 className="font-display-lg text-[1.5rem] md:text-[2.6rem] font-light leading-[1.3] md:leading-[1.25] tracking-[-0.02em] text-white mb-8">
              &quot;{t("philosophyQuote")}&quot;
            </h2>
            <div className="flex items-center justify-center gap-3 mb-7">
              <span className="h-px w-10 bg-on-tertiary-container/50" />
              <SpecDot />
              <span className="h-px w-10 bg-on-tertiary-container/50" />
            </div>
            <p className="font-label-sm text-[11px] uppercase tracking-[0.32em] text-secondary-fixed-dim">
              {t("philosophyLabel")}
            </p>
          </Reveal>
        </section>

        <OriginsGrid />
      </main>
      <StatsBanner />
      <Footer />
    </>
  );
}