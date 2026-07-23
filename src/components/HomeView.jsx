"use client";

// src/components/HomeView.jsx
// Refonte visuelle « Herbier de terrain » : le sujet (l'encyclopédie vivante
// des plantes Verdora) devient le vocabulaire visuel.
// — Système d'étiquettes de spécimen (N° 01 · INDOOR) qui encode une
//   vraie info de section, pas de la décoration.
// — Pastille corail « live » (respire + halo) comme point de signature.
//
// Juil. 2026 — Hero glassmorphisme :
// Image plein cadre nette + panneau de verre flottant qui contient la
// Navbar (prop `embedded`) et le contenu du hero. Une seconde Navbar en
// `fixed` (prop `floating`) prend le relais dès que le hero sort du champ.
//
// Juil. 2026 — Repositionnement produit :
// Verdora est une encyclopédie vivante et une communauté pour les amoureux
// des plantes : assistant de diagnostic, jardin personnel, collections et
// fiches d'information par espèce.
//
// Juil. 2026 — Bloc « Calendrier de plantation » (CalendarHint) : aperçu
// statique du mois courant (zone littoral) qui renvoie vers /calendrier.
//
// Juil. 2026 — Catégorie « edible » (potager & fruitiers) :
// — 4e tuile dans le Bento, colonne droite passée à 3 lignes.
// — Section N° 06 en fin de parcours, avec galerie paginée.
// — La tuile et la section ne s'affichent QUE si des plantes edible
//   existent : tant que la catégorie est vide, la home reste inchangée.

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
import { useTranslations, useLocale } from "next-intl";
import Navbar, { CalendarLeafIcon } from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import FavoriteButton from "@/components/FavoriteButton";
import ProductCard from "@/components/ProductCard";
import OriginsGrid from "@/components/OriginsGrid";
import StatsBanner from "@/components/StatsBanner";
import CommunityPreview from "@/components/community/CommunityPreview";
import { useFavorites } from "@/context/FavoritesContext";
import { Link } from "@/i18n/navigation";
import { CLIMATE_ZONES, getCalendarFor } from "@/lib/planting-calendar";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Une seule taille de page — mobile et desktop affichent 4 cartes.
// Si un jour les deux divergent, réintroduire un matchMedia ici.
const PAGE_SIZE = 4;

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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const shown = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;
  const canShowLess = visibleCount > PAGE_SIZE;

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
                setVisibleCount((c) => Math.min(c + PAGE_SIZE, items.length))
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
              onClick={() => setVisibleCount(PAGE_SIZE)}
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

/* ── Calendrier de plantation ──
   Carte « planche d'herbier » pensée mobile-first : ruban des 12 mois
   scrollable (mois courant surligné), puis carte compacte — étiquette du
   mois + cultures du moment. Empilé et resserré sur mobile, deux colonnes
   aérées dès lg. Texture de points + bord corail. Renvoie vers /calendrier. */
function CalendarHint() {
  const t = useTranslations("Calendar");
  const th = useTranslations("Home");
  const month = new Date().getMonth() + 1;
  const zone = CLIMATE_ZONES[0];
  const preview = getCalendarFor(zone, month).slice(0, 3);
  const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <section className="relative py-14 md:py-28 lg:py-32 bg-background overflow-hidden">
      {/* Filigrane de points */}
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
        {/* En-tête façon planche */}
        <Reveal className="mb-6 md:mb-10">
          <SpecimenTag n={3} label={t("eyebrow")} />
          <h2 className="font-display-lg text-[1.35rem] sm:text-[1.6rem] md:text-[2.4rem] font-light tracking-[-0.02em] text-primary mt-3 md:mt-5 max-w-2xl">
            {t("title")}
          </h2>
        </Reveal>

        {/* Ruban des 12 mois — scrollable sur mobile, mois courant surligné.
            -mx-6 / px-6 pour laisser le scroll filer bord à bord sur petit écran. */}
        <Reveal delay={0.05}>
          <ul
            className="flex gap-1.5 md:gap-2 mb-6 md:mb-10 overflow-x-auto md:flex-wrap -mx-6 px-6 md:mx-0 md:px-0 pb-1 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {MONTHS.map((m) => {
              const isCurrent = m === month;
              const isPast = m < month;
              return (
                <li key={m} className="shrink-0">
                  <span
                    aria-current={isCurrent ? "date" : undefined}
                    className={[
                      "relative inline-flex items-center gap-1.5 px-3 md:px-3.5 py-1.5 md:py-2 rounded-full font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.1em] md:tracking-[0.12em] whitespace-nowrap transition-colors",
                      isCurrent
                        ? "bg-on-tertiary-container text-white shadow-[0_10px_26px_-10px_rgba(255,85,70,0.7)]"
                        : isPast
                        ? "bg-surface-container-low text-outline-variant"
                        : "bg-surface-container-lowest text-on-surface-variant border border-outline-variant/50",
                    ].join(" ")}
                  >
                    {isCurrent && <SpecDot className="scale-90" />}
                    {t(`months.${m}`)}
                  </span>
                </li>
              );
            })}
          </ul>
        </Reveal>

        {/* Carte principale — empilée sur mobile, 2 colonnes dès lg */}
        <Reveal delay={0.1}>
          <Link
            href="/calendrier"
            className="group relative flex flex-col lg:flex-row bg-surface-container-lowest border-t-2 border-on-tertiary-container overflow-hidden shadow-[0_24px_60px_-40px_rgba(5,25,14,0.4)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_40px_90px_-40px_rgba(5,25,14,0.5)]"
          >
            {/* Colonne / bandeau du mois — compact sur mobile */}
            <div className="relative shrink-0 lg:w-[300px] bg-primary text-white p-6 md:p-8 lg:p-10 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
                  backgroundSize: "24px 24px",
                }}
              />
              {/* Mobile : mois + zone sur une ligne compacte. lg : bloc vertical. */}
              <div className="relative flex items-center justify-between gap-4 lg:block">
                <div>
                  <span className="inline-flex items-center gap-2 font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.24em] md:tracking-[0.28em] text-secondary-fixed-dim">
                    <CalendarDays size={12} aria-hidden="true" />
                    {t("zones.littoral")}
                  </span>
                  <p className="font-display-lg text-[1.9rem] md:text-[2.4rem] lg:text-[3rem] font-light leading-none tracking-[-0.03em] mt-2 lg:mt-5 mb-1">
                    {t(`months.${month}`)}
                  </p>
                  <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-primary-fixed/70 tabular-nums">
                    N° {String(month).padStart(2, "0")} / 12
                  </span>
                </div>
              </div>
            </div>

            {/* Cultures du moment */}
            <div className="relative flex-grow p-6 md:p-8 lg:p-10">
              {preview.length > 0 ? (
                <>
                  <span className="block font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.22em] md:tracking-[0.24em] text-secondary mb-4 md:mb-6">
                    {t("actions.semis")} · {t("actions.plantation")} · {t("actions.taille")}
                  </span>
                  {/* Mobile : rangée compacte icône + nom. sm+ : vignettes en grille. */}
                  <ul className="flex flex-col sm:grid sm:grid-cols-3 gap-3 md:gap-5">
                    {preview.map((entry, i) => {
                      const Icon = ACTION_ICON[entry.action] || Sprout;
                      return (
                        <li
                          key={`${entry.key}-${i}`}
                          className="flex items-center sm:flex-col sm:items-start gap-3 sm:gap-3 p-3 sm:p-5 bg-background border border-outline-variant/40 transition-colors duration-300 hover:border-on-tertiary-container"
                        >
                          <span className="inline-flex w-9 h-9 md:w-10 md:h-10 rounded-full bg-tertiary-fixed items-center justify-center shrink-0">
                            <Icon size={17} aria-hidden="true" className="text-on-tertiary-container" />
                          </span>
                          <span className="flex flex-col min-w-0">
                            <span className="font-headline-md text-[0.95rem] md:text-[1.05rem] font-light text-primary leading-tight truncate">
                              {t(`crops.${entry.key}.name`)}
                            </span>
                            <span className="font-label-sm text-[9px] uppercase tracking-[0.18em] md:tracking-[0.2em] text-on-surface-variant mt-0.5">
                              {t(`actions.${entry.action}`)}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {t("empty")}
                </p>
              )}

              {/* CTA en pied de carte — hors du panneau vert pour ne pas
                  gonfler sa hauteur sur mobile. */}
              <span className="mt-5 md:mt-8 inline-flex items-center gap-2 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-primary border-b border-primary pb-1 group-hover:gap-3 transition-all">
                {th("viewCalendar")}
                <ArrowRight size={13} aria-hidden="true" className="rtl:-scale-x-100" />
              </span>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export default function HomeView({
  allPlants = [],
  recentPlants = [],
  communityPosts = [],
}) {
  const { favorites, toggle, favoriteCount } = useFavorites();
  const heroRef = useRef(null);
  const t = useTranslations("Home");
  const tc = useTranslations("Calendar");
  const td = useTranslations("Diagnose");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const currentMonth = new Date().getMonth() + 1;

  // Liste légère pour le select d'espèce du modal communauté.
  // On y passe le nom AFFICHÉ : en arabe, `nameAr` si la plante l'a,
  // sinon repli sur le nom français.
  const plantOptions = allPlants.map((p) => ({
    id: p.id,
    name: isRtl && p.nameAr ? p.nameAr : p.name,
  }));

  // Navbar collante : apparaît quand le hero quitte le champ.
  const [pastHero, setPastHero] = useState(false);

  const indoorPlants = allPlants.filter((p) => p.category === "indoor");
  const outdoorPlants = allPlants.filter((p) => p.category === "outdoor");
  const ediblePlants = allPlants.filter((p) => p.category === "edible");
  // Tant qu'aucune plante potagère n'est publiée, on n'affiche ni la tuile
  // du Bento ni la section — la home reste exactement comme avant.
  const hasEdible = ediblePlants.length > 0;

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
      { opacity: 0, scale: 1.12 },
      { opacity: 1, scale: 1.05, duration: 1.8, ease: "power1.out" },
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

  // Bascule vers la navbar flottante une fois le hero dépassé.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setPastHero(!entry.isIntersecting),
      { rootMargin: "-80px 0px 0px 0px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* Navbar collante — hors du verre, uniquement après le hero.
          Tant qu'elle est hors champ (!pastHero), on la retire de l'arbre
          d'accessibilité (aria-hidden) et du parcours clavier (inert) pour
          qu'une seule navigation soit active à la fois et qu'on ne puisse
          pas tabuler dans une barre invisible. */}
      <div
        aria-hidden={!pastHero}
        inert={!pastHero}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          pastHero ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <Navbar favoriteCount={favoriteCount} floating />
      </div>

      <main>
        {/* ── Hero glassmorphisme (Navbar incluse dans le verre) ── */}
        <section
          ref={heroRef}
          className="relative min-h-[100svh] flex items-center justify-center px-4 md:px-6 py-3 md:py-5 overflow-hidden"
        >
          {/* Image plein cadre, nette */}
          <div className="absolute inset-0 z-0" data-hero-image>
            <Image
              src="/images/heropicture.jpg"
              alt={t("heroImageAlt")}
              fill
              priority
              className="object-cover scale-105"
            />
            <div className="absolute inset-0 bg-primary/20" />
          </div>

          {/* Panneau de verre */}
          <div
            data-hero-item
            className="relative z-10 w-full max-w-[1600px] min-h-[88svh]
               rounded-[12px] md:rounded-[24px]
               border border-white/20
               bg-black/[0.06] backdrop-blur-2xl backdrop-saturate-120
               shadow-[0_40px_120px_-30px_rgba(5,25,14,0.6)]
               overflow-hidden transform-gpu
               flex flex-col"
          >
            {/* Reflet supérieur */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/15 to-transparent"
            />
            {/* Voile léger pour la lisibilité */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/25 via-primary/10 to-transparent"
            />

            {/* Navbar dans le verre */}
            <div className="relative z-20 border-b border-white/15">
              <Navbar favoriteCount={favoriteCount} embedded />
            </div>

            {/* Contenu du hero */}
            <div className="relative flex-grow flex flex-col justify-center px-6 py-10 md:px-12 md:py-14 lg:px-16 lg:py-16">
              <span
                data-hero-item
                className="inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-white/90 mb-5 md:mb-7"
              >
                <SpecDot />
                {t("heroEyebrow")}
              </span>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 items-end">
                <h1
                  data-hero-item
                  className="font-display-lg text-[2rem] sm:text-[2.6rem] md:text-[3.4rem] lg:text-[4rem] font-light leading-[1.05] tracking-[-0.035em] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,.45)]"
                >
                  {t("heroTitle")}
                </h1>

                <div>
                  <p
                    data-hero-item
                    className="text-white/85 font-display-lg text-[1rem] md:text-[1.15rem] font-light leading-relaxed tracking-[-0.01em] mb-6 md:mb-8"
                  >
                    {t("heroDescription")}
                  </p>
                  <div data-hero-item className="flex flex-col sm:flex-row flex-wrap gap-3">
                    <Link
                      href="/collection"
                      className="group inline-flex items-center justify-center gap-2.5 px-7 md:px-8 py-3.5 min-h-[48px] rounded-full text-[11px] tracking-[0.22em] bg-white/90 text-primary uppercase backdrop-blur-sm transition-colors hover:bg-on-tertiary-container hover:text-white shadow-[0_14px_40px_-14px_rgba(0,0,0,0.5)]"
                    >
                      {t("heroPrimaryCta")}
                      <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                      href="/assistant"
                      className="inline-flex items-center justify-center px-7 md:px-8 py-3.5 min-h-[48px] rounded-full text-[11px] tracking-[0.14em] bg-on-tertiary-container text-white normal-case font-label-sm transition-colors hover:bg-on-tertiary-container/85 shadow-[0_14px_40px_-14px_rgba(255,85,70,0.6)]"
                    >
                      {t("heroSecondaryCta")}
                    </Link>
                  </div>
                </div>
              </div>

              {/* Compteurs + raccourcis */}
              <div
                data-hero-item
                className="flex flex-wrap items-center gap-x-8 md:gap-x-10 gap-y-6 border-t border-white/20 pt-5 mt-10 md:mt-12"
              >
                {/* Espèces référencées */}
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display-lg text-[1.6rem] md:text-3xl font-light text-white tabular-nums leading-none">
                    {String(allPlants.length).padStart(2, "0")}
                  </span>
                  <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/70 max-w-[7rem] md:max-w-[9rem] leading-tight">
                    {t("statsSpeciesLabel")}
                  </span>
                </div>

                <span className="h-8 w-px bg-white/25" />

                {/* Univers explorés */}
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display-lg text-[1.6rem] md:text-3xl font-light text-white tabular-nums leading-none">
                    {String(categoryCount).padStart(2, "0")}
                  </span>
                  <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/70 max-w-[7rem] md:max-w-[9rem] leading-tight">
                    {t("statsCategoriesLabel")}
                  </span>
                </div>

                <span className="hidden md:block h-8 w-px bg-white/25" />

                {/* Raccourci — Calendrier de semis (mois courant) */}
                <Link
                  href="/calendrier"
                  className="group flex items-center gap-3 text-white/80 hover:text-white transition-colors"
                >
                  <span className="relative shrink-0 w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:border-on-tertiary-container group-hover:bg-on-tertiary-container/20">
                    <CalendarLeafIcon className="h-5 w-auto text-white" />
                    <span className="absolute -bottom-px inset-x-0 h-3.5 bg-on-tertiary-container flex items-center justify-center">
                      <span className="font-label-sm text-[7px] font-bold text-white tabular-nums leading-none">
                        {String(currentMonth).padStart(2, "0")}
                      </span>
                    </span>
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/55">
                      {tc("eyebrow")}
                    </span>
                    <span className="font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5">
                      {tc(`months.${currentMonth}`)}
                      <ArrowRight
                        size={11}
                        aria-hidden="true"
                        className="rtl:-scale-x-100 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                      />
                    </span>
                  </span>
                </Link>

                {/* Raccourci — Assistant (diagnostic) */}
                <Link
                  href="/assistant?mode=problem"
                  className="group flex items-center gap-3 text-white/80 hover:text-white transition-colors"
                >
                  <span className="relative shrink-0 w-11 h-11 rounded-full border border-white/25 bg-white/[0.06] flex items-center justify-center transition-all duration-500 group-hover:border-on-tertiary-container group-hover:bg-on-tertiary-container/20">
                    <Stethoscope size={17} aria-hidden="true" className="text-white" />
                    <span className="absolute top-0 right-0">
                      <SpecDot />
                    </span>
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-white/55">
                      {td("eyebrow")}
                    </span>
                    <span className="font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5">
                      {td("problemStep")}
                      <ArrowRight
                        size={11}
                        aria-hidden="true"
                        className="rtl:-scale-x-100 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                      />
                    </span>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── N° 01 · Bento Grid ──
            Colonne droite : 2 tuiles si aucune plante potagère, 3 sinon.
            Sur mobile, la 3e tuile (edible) prend toute la largeur pour
            éviter une case orpheline à côté d'un vide. */}
        <section className="py-20 md:py-36 px-6 md:px-margin-desktop max-w-container-max mx-auto">
          {/* MOBILE : une seule colonne, les 4 tuiles empilées. Deux colonnes
              sur petit écran donnaient des voisines de hauteurs inégales et
              des trous — l'empilement est plus lisible et plus généreux.

              md+ : les 4 tuiles sont SŒURS dans une grille à 12 colonnes (pas
              de sous-div pour la colonne droite). La tuile indoor prend
              `row-span-2` ou `row-span-3` selon `hasEdible` : sa hauteur
              découle des lignes de la grille (`auto-rows-[272px]`), sans
              dépendre d'un `h-full` hérité à travers Reveal — c'est ce qui
              cassait l'alignement. */}
          <div
            className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-gutter md:auto-rows-[272px]"
          >
            {/* ── Tuile 1 · Intérieur (grande, à gauche) ── */}
            <Reveal className={`md:col-span-7 md:h-full ${hasEdible ? "md:row-span-3" : "md:row-span-2"}`}>
              <Link href="/collection?category=indoor" className="group cursor-pointer block h-full">
                <div className="relative h-[380px] md:h-full overflow-hidden">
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

            {/* ── Tuile 2 · Extérieur ── */}
            <Reveal delay={0.1} className="md:col-span-5 md:h-full">
              <Link href="/collection?category=outdoor" className="block group cursor-pointer h-full">
                <div className="relative h-[240px] md:h-full overflow-hidden">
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

            {/* ── Tuile 3 · Espèces rares ── */}
            <Reveal delay={0.2} className="md:col-span-5 md:h-full">
              <Link href="/collection/rare" className="block group cursor-pointer h-full">
                <div className="relative h-[240px] md:h-full overflow-hidden">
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

            {/* ── Tuile 4 · Potager & Fruitiers ──
                Aplat vert signature au lieu d'une photo : l'œil la lit comme
                une nouveauté, pas comme une 3e catégorie interchangeable.
                L'icône Sprout occupe une colonne DÉDIÉE à droite — posée en
                filigrane derrière le texte, elle rendait le titre illisible.
                `col-span-2` sur mobile : largeur entière sous les deux tuiles
                photo, pour éviter une case orpheline. */}
            {hasEdible && (
              <Reveal delay={0.3} className="md:col-span-5 md:h-full">
                <Link
                  href="/collection?category=edible"
                  className="group block cursor-pointer relative h-[170px] md:h-full overflow-hidden bg-primary transition-shadow duration-500 hover:shadow-[0_24px_60px_-30px_rgba(5,25,14,0.7)]"
                >
                  {/* Texture de points — cohérente avec l'Assistant */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-[0.06]"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
                      backgroundSize: "22px 22px",
                    }}
                  />
                  {/* Liseré corail : rappelle la pastille de signature */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[3px] bg-on-tertiary-container"
                  />

                  <div className="relative h-full flex items-stretch">
                    {/* Colonne texte */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between p-5 sm:p-6 md:p-7">
                      <span className="inline-flex items-center gap-2 font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.24em] text-secondary-fixed-dim">
                        <SpecDot />
                        <span className="truncate">{t("edibleEyebrow")}</span>
                      </span>

                      <div>
                        <h3 className="font-headline-md text-[1.15rem] sm:text-[1.3rem] md:text-[1.45rem] font-light text-white leading-tight mb-1.5">
                          {t("edibleTitle")}
                        </h3>
                        <span className="inline-flex items-center gap-2.5 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.18em] text-primary-fixed/70">
                          <span className="tabular-nums">
                            {t("edibleCount", { count: ediblePlants.length })}
                          </span>
                          <ArrowRight
                            size={13}
                            aria-hidden="true"
                            className="rtl:-scale-x-100 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
                          />
                        </span>
                      </div>
                    </div>

                    {/* Colonne visuelle — l'icône vit ici, jamais sous le texte. */}
                    <div
                      aria-hidden="true"
                      className="flex shrink-0 w-[110px] sm:w-[130px] md:w-[128px] items-center justify-center border-s border-white/10 bg-white/[0.03]"
                    >
                      <Sprout
                        size={58}
                        strokeWidth={1.1}
                        className="text-secondary-fixed-dim opacity-70 group-hover:opacity-100 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700"
                      />
                    </div>
                  </div>
                </Link>
              </Reveal>
            )}
          </div>
        </section>

        {/* ── N° 02 · Nouveautés ── */}
        <section className="py-20 md:py-28 bg-surface-container-lowest">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader n={2} eyebrow={t("newArrivals")} title={t("summerArchive")} href="/collection" ctaLabel={t("viewAllProducts")} />
            <ProductGallery items={recentPlants} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

        {/* ── Assistant (section signature verte) ── */}
        <AssistantBlock />

        {/* ── N° 03 · Calendrier de plantation ── */}
        <CalendarHint />

        {/* ── Communauté (aperçu) ── */}
        <CommunityPreview posts={communityPosts} plants={plantOptions} />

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

        {/* ── N° 06 · Potager & Fruitiers ── */}
        {hasEdible && (
          <section className="py-20 md:py-36 bg-background">
            <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
              <SectionHeader
                n={6}
                eyebrow={t("edibleEyebrow")}
                title={t("edibleDescription")}
                href="/collection?category=edible"
                ctaLabel={t("viewAllProducts")}
              />
              <ProductGallery items={ediblePlants} favorites={favorites} toggle={toggle} t={t} />
            </div>
          </section>
        )}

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