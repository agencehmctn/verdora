"use client";

// src/components/HomeView.jsx
// Refonte visuelle « Herbier de terrain » : le sujet (des pépinières
// tunisiennes réparties par gouvernorat) devient le vocabulaire visuel.
// — Système d'étiquettes de spécimen (N° 01 · INDOOR) qui encode une
//   vraie info de section, pas de la décoration.
// — Pastille corail « live » (respire + halo) comme point de signature.
// — Hero asymétrique avec compteur de gouvernorats actifs.
// Props (chargés côté serveur depuis Sanity) INCHANGÉES :
// nurseries, activeGovs, allPlants, recentPlants.
// Toute la logique data/animation d'origine est préservée.
//
// Retouches responsive / mobile (juil. 2026) :
// — Cartes produit en h-full (hauteur uniforme, pieds alignés).
// — Gaps resserrés sur mobile, boutons tactiles min-h 48px.
// — Hero : typographie et compteurs adaptés aux petits écrans.
// — Filtres gouvernorats scrollables sur mobile (pas de wrap qui casse).

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Stethoscope, Sparkles, MapPin, Truck, Store } from "lucide-react";
import { useTranslations } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import FavoriteButton from "@/components/FavoriteButton";
import ProductCard from "@/components/ProductCard";
import OriginsGrid from "@/components/OriginsGrid";
import StatsBanner from "@/components/StatsBanner";
import { filterByGovernorate, countInStock } from "@/lib/nurseries-helpers";
import { useFavorites } from "@/context/FavoritesContext";
import { Link, useRouter } from "@/i18n/navigation";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PAGE_DESKTOP = 4;
const PAGE_MOBILE = 4;

/* ──────────────────────────────────────────────────────────────
   Point de signature : pastille corail vivante.
   « respire » (scale + fade lent) + halo qui se propage.
   Remplace l'ancien LeafGlyph partout où on veut un marqueur.
   Respecte prefers-reduced-motion via les classes globales.
   → Ajoute les keyframes .animate-spec-* dans globals.css (voir note).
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

/* Étiquette de spécimen : N° 01 · LABEL.
   Le numéro encode l'ordre réel de la section (info, pas déco). */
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

/* Galerie paginée réutilisable (logique inchangée) */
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
      {/* gap-y resserré sur mobile ; les cartes portent h-full pour un
          alignement parfait des pieds quel que soit le nom du plant */}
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

/* En-tête de section produits — planche d'herbier :
   étiquette numérotée à gauche, filet + CTA à droite. */
function SectionHeader({ n, eyebrow, title, href, ctaLabel, light = false }) {
  // Un seul Reveal, sans Reveal enfant : le bloc entier (étiquette +
  // titre + CTA + filet) apparaît d'un bloc. Les galeries qui suivent
  // ont leurs propres Reveal, mais elles sont SŒURS, pas imbriquées.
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
      {/* Filet fin façon planche */}
      <div className={`mt-5 md:mt-6 h-px w-full ${light ? "bg-on-primary-container/20" : "bg-outline-variant/60"}`} />
    </Reveal>
  );
}

/* ── Carte-aperçu d'une pépinière (compacte, pour la Home) ── */
function NurseryPreviewCard({ nursery, tm, tg, index }) {
  const inStock = countInStock(nursery);
  const imgSrc =
    nursery.imageUrl ||
    (nursery.image ? `/images/${nursery.image}.webp` : "/images/lavender.webp");

  return (
    <Link
      href={`/marketplace/${nursery.id}`}
      className="group flex flex-col h-full bg-surface-container-lowest border border-outline-variant/50 overflow-hidden transition-all duration-500 hover:shadow-[0_28px_70px_-30px_rgba(5,25,14,0.4)] hover:border-on-tertiary-container/40 hover:-translate-y-1.5 active:translate-y-0"
    >
      {/* Visuel */}
      <div className="relative aspect-[5/4] overflow-hidden bg-surface-container-low">
        <Image
          src={imgSrc}
          alt={nursery.name}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" />

        {/* Numéro de spécimen */}
        <span className="absolute top-4 start-4 font-label-sm text-[10px] uppercase tracking-[0.2em] text-white/90 tabular-nums">
          N° {String(index + 1).padStart(2, "0")}
        </span>

        {/* Localisation en surimpression */}
        {(nursery.city || nursery.governorate) && (
          <span className="absolute bottom-4 start-4 end-4 inline-flex items-center gap-1.5 text-white text-xs font-medium tracking-wide">
            <MapPin size={13} aria-hidden="true" className="shrink-0" />
            <span className="truncate">
              {[nursery.city, nursery.governorate && tg(nursery.governorate)]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </span>
        )}

        {/* Pastille flèche au survol */}
        <span className="absolute top-4 end-4 w-9 h-9 rounded-full bg-surface-container-lowest/95 text-primary flex items-center justify-center opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
        </span>
      </div>

      {/* Contenu */}
      <div className="flex flex-col flex-grow p-5 md:p-6">
        <h3 className="font-headline-lg text-lg md:text-xl leading-snug text-primary mb-4 line-clamp-2 [overflow-wrap:anywhere] group-hover:text-secondary transition-colors">
          {nursery.name}
        </h3>

        {/* Pied : livraison + stock */}
        <div className="mt-auto pt-4 border-t border-outline-variant/40 flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] font-medium text-on-secondary-container bg-secondary-fixed/60 px-3 py-1.5">
            {nursery.delivery ? <Truck size={13} aria-hidden="true" /> : <Store size={13} aria-hidden="true" />}
            {nursery.delivery ? tm("delivers") : tm("pickupOnly")}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-on-surface-variant">
            {tm("inStockCount", { count: inStock })}
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ── Recherche par gouvernorat — le territoire est le sujet ── */
function GovernorateFinder({ nurseries, activeGovs }) {
  const tm = useTranslations("Marketplace");
  const tg = useTranslations("Governorates");
  const router = useRouter();
  const [selected, setSelected] = useState("");

  const go = (gov) => {
    router.push(gov ? `/marketplace?gov=${gov}` : "/marketplace");
  };

  const filtered = filterByGovernorate(nurseries, selected).slice(0, 3);

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <Reveal className="max-w-2xl">
          <SpecimenTag n={1} label={tm("eyebrow")} />
          <h2 className="font-display-lg text-[1.6rem] md:text-[2.6rem] font-light tracking-[-0.02em] text-primary mt-4 md:mt-5 mb-5">
            {tm("title")}
          </h2>
          <p className="text-on-surface-variant text-body-md leading-relaxed mb-8 md:mb-10">
            {tm("description")}
          </p>
        </Reveal>

        {/* Filtres gouvernorats : scroll horizontal sur mobile plutôt qu'un
            wrap qui casse la mise en page ; wrap normal dès sm. */}
        <Reveal delay={0.1}>
          <div className="flex sm:flex-wrap gap-2.5 mb-10 md:mb-12 -mx-6 px-6 sm:mx-0 sm:px-0 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelected("")}
              aria-pressed={selected === ""}
              className={`shrink-0 px-5 py-2.5 min-h-[44px] font-label-sm text-[11px] uppercase tracking-[0.14em] border transition-all ${
                selected === ""
                  ? "bg-primary text-white border-primary"
                  : "border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
              }`}
            >
              {tm("allGovernorates")}
            </button>
            {activeGovs.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelected(g)}
                aria-pressed={selected === g}
                className={`shrink-0 px-5 py-2.5 min-h-[44px] font-label-sm text-[11px] uppercase tracking-[0.14em] border transition-all ${
                  selected === g
                    ? "bg-primary text-white border-primary"
                    : "border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                }`}
              >
                {tg(g)}
              </button>
            ))}
          </div>
        </Reveal>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-gutter">
            {filtered.map((n, i) => (
              <Reveal key={n.id} delay={i * 0.1} className="h-full">
                <NurseryPreviewCard nursery={n} tm={tm} tg={tg} index={i} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <p className="text-on-surface-variant font-body-md text-body-sm py-8">
              {tm("noNurseries")}
            </p>
          </Reveal>
        )}

        <Reveal delay={0.2}>
          <div className="flex justify-center mt-12 md:mt-14">
            <button
              type="button"
              onClick={() => go(selected)}
              className="group inline-flex items-center gap-2.5 px-7 md:px-9 py-3.5 min-h-[48px] bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.2em] hover:bg-on-tertiary-container transition-colors duration-300 shadow-[0_10px_30px_-12px_rgba(5,25,14,0.5)]"
            >
              {tm("backToList")}
              <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ── Assistant : deux modes ──
   Fond vert profond (section signature) + grande icône filigrane. */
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
      {/* Texture d'ambiance discrète */}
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

export default function HomeView({
  nurseries = [],
  activeGovs = [],
  allPlants = [],
  recentPlants = [],
}) {
  const { favorites, toggle, favoriteCount } = useFavorites();
  const heroRef = useRef(null);
  const t = useTranslations("Home");
  const tm = useTranslations("Marketplace");
  const td = useTranslations("Diagnose");

  const newArrivals = recentPlants;
  const indoorPlants = allPlants.filter((p) => p.category === "indoor");
  const outdoorPlants = allPlants.filter((p) => p.category === "outdoor");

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

    // ── Refresh global unique ──
    // Les sections déjà visibles au chargement (sous le hero) doivent
    // recalculer leurs triggers une fois le layout stabilisé, sinon
    // leurs Reveal restent à opacity:0. On rafraîchit après le prochain
    // frame, puis à nouveau quand toutes les images/polices sont chargées.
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
          className="relative min-h-[100svh] flex items-center pt-20 overflow-hidden"
        >
          <div className="absolute inset-0 z-0" data-hero-image>
            <Image
              src="/images/heropicture.jpg"
              alt={t("heroImageAlt")}
              fill
              priority
              className="object-cover scale-105 brightness-[0.72]"
            />
            {/* Voile dégradé + teinte verte pour l'ancrage botanique.
                Voile bas plus dense sur mobile pour la lisibilité du texte. */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/85 via-primary/45 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/75 md:from-primary/60 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 px-6 md:px-margin-desktop max-w-container-max mx-auto w-full">
            <div className="max-w-2xl">
              <span
                data-hero-item
                className="inline-flex items-center gap-2.5 font-label-sm text-[11px] uppercase tracking-[0.3em] text-white/90 mb-6 md:mb-7"
              >
                <SpecDot />
                {tm("eyebrow")}
              </span>
              <h1
                data-hero-item
                className="font-display-lg text-[2.3rem] md:text-[4.2rem] font-light leading-[1.05] md:leading-[1.02] tracking-[-0.035em] mb-6 md:mb-7 text-white drop-shadow-[0_8px_30px_rgba(0,0,0,.4)]"
              >
                {tm("title")}
              </h1>
              <p
                data-hero-item
                className="text-white/85 text-base md:text-lg leading-relaxed max-w-md mb-8 md:mb-10"
              >
                {tm("description")}
              </p>
              <div data-hero-item className="flex flex-col sm:flex-row flex-wrap gap-3 md:gap-4 mb-12 md:mb-14">
                <Link
                  href="/marketplace"
                  className="group inline-flex items-center justify-center gap-2.5 px-9 py-4 min-h-[52px] text-[11px] tracking-[0.22em] bg-on-tertiary-container text-white uppercase transition-colors hover:bg-white hover:text-primary shadow-[0_14px_40px_-14px_rgba(255,85,70,0.7)]"
                >
                  {tm("backToList")}
                  <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/assistant"
                  className="inline-flex items-center justify-center px-9 py-4 min-h-[52px] text-[11px] tracking-[0.22em] border border-white/60 text-white uppercase transition hover:bg-white hover:text-primary"
                >
                  {td("title")}
                </Link>
              </div>

              {/* Bandeau d'index vivant : compteur de gouvernorats actifs */}
              <div
                data-hero-item
                className="flex items-center gap-6 md:gap-9 border-t border-white/20 pt-6"
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display-lg text-3xl md:text-4xl font-light text-white tabular-nums leading-none">
                    {String(activeGovs.length).padStart(2, "0")}
                  </span>
                  <span className="font-label-sm text-[10px] uppercase tracking-[0.22em] text-white/70 max-w-[9rem] leading-tight">
                    {tm("eyebrow")}
                  </span>
                </div>
                <span className="h-8 w-px bg-white/25" />
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display-lg text-3xl md:text-4xl font-light text-white tabular-nums leading-none">
                    {String(nurseries.length).padStart(2, "0")}
                  </span>
                  <span className="font-label-sm text-[10px] uppercase tracking-[0.22em] text-white/70 max-w-[9rem] leading-tight">
                    {tm("title")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Indice de scroll discret — masqué sur mobile (peu utile, encombre) */}
          <div className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-white/50">
            <span className="font-label-sm text-[9px] uppercase tracking-[0.3em]">01</span>
            <span className="h-10 w-px bg-white/30 overflow-hidden relative">
              <span className="absolute top-0 left-0 w-full h-1/2 bg-white/80 animate-scroll-hint" />
            </span>
          </div>
        </section>

        {/* ── N° 01 · Recherche par gouvernorat ── */}
        <GovernorateFinder nurseries={nurseries} activeGovs={activeGovs} />

        {/* ── Bento Grid ── */}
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
                    N° 02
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

        {/* ── N° 03 · Nouveautés ── */}
        <section className="py-20 md:py-28 bg-surface-container-lowest">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader n={3} eyebrow={t("newArrivals")} title={t("summerArchive")} href="/collection" ctaLabel={t("viewAllProducts")} />
            <ProductGallery items={newArrivals} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

        {/* ── N° 04 · Assistant (section signature verte) ── */}
        <AssistantBlock />

        {/* ── N° 05 · Intérieur ── */}
        <section className="py-20 md:py-36 bg-background">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader n={5} eyebrow={t("luxuryIndoorTitle")} title={t("luxuryIndoorDescription")} href="/collection?category=indoor" ctaLabel={t("viewAllProducts")} />
            <ProductGallery items={indoorPlants} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

        {/* ── N° 06 · Extérieur ── */}
        <section className="py-20 md:py-36 bg-surface-container-lowest">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader n={6} eyebrow={t("exoticOutdoorTitle")} title={t("exploreVarieties")} href="/collection?category=outdoor" ctaLabel={t("viewAllProducts")} />
            <ProductGallery items={outdoorPlants} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

        {/* ── Citation philosophie (fond vert profond) ── */}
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