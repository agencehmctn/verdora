"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import FavoriteButton from "@/components/FavoriteButton";
import ProductCard from "@/components/ProductCard";
import PlantQuiz from "@/components/PlantQuiz";
import OriginsGrid from "@/components/OriginsGrid";
import CareTeaser from "@/components/CareTeaser";
import StatsBanner from "@/components/StatsBanner";
import { products } from "@/lib/collection";
import { useFavorites } from "@/context/FavoritesContext";
import { Link } from "@/i18n/navigation";

const PAGE_DESKTOP = 4;
const PAGE_MOBILE = 4;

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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-gutter gap-y-14">
        {shown.map((product, index) => (
          <Reveal key={product.id} delay={index * 0.08}>
            <Link href={`/plant/${product.id}`} className="block">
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
        <div className="flex justify-center gap-4 mt-16">
          {hasMore && (
            <button
              type="button"
              onClick={() =>
                setVisibleCount((c) => Math.min(c + pageSize, items.length))
              }
              className="px-9 py-3.5 bg-on-tertiary-container text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:brightness-110 transition-all shadow-md"
            >
              {t("loadMore")}
            </button>
          )}
          {canShowLess && (
            <button
              type="button"
              onClick={() => setVisibleCount(pageSize)}
              className="px-9 py-3.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.18em] hover:bg-surface-container-low transition-all"
            >
              {t("showLess")}
            </button>
          )}
        </div>
      )}
    </>
  );
}

/* En-tête de section produits réutilisable */
function SectionHeader({ eyebrow, title, href, ctaLabel }) {
  return (
  <Reveal className="flex flex-col mb-10">
  <div>
    <span className="font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.28em] text-secondary">
      {eyebrow}
    </span>

    <h2 className="font-display-lg text-[1.3rem] md:text-[2rem] font-light tracking-[-0.01em] text-primary mt-4">
      {title}
    </h2>
  </div>

  <Link
    href={href}
    className="self-end mt-6 font-label-sm text-[9px] md:text-[11px] uppercase tracking-[0.18em] border-b border-primary pb-2 hover:text-on-tertiary-container hover:border-on-tertiary-container transition-all whitespace-nowrap"
  >
    {ctaLabel}
  </Link>
</Reveal>
  );
}

export default function Home() {
  const { favorites, toggle, favoriteCount } = useFavorites();
  const heroRef = useRef(null);
  const t = useTranslations("Home");

  // Listes filtrées
  const newArrivals = products.filter((p) => p.badge === "new");
  const indoorPlants = products.filter((p) => p.category === "indoor");
  const outdoorPlants = products.filter((p) => p.category === "outdoor");

  useEffect(() => {
    if (!heroRef.current) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.fromTo(
      heroRef.current.querySelectorAll("[data-hero-item]"),
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 1.1, stagger: 0.14 }
    );
    tl.fromTo(
      heroRef.current.querySelector("[data-hero-image]"),
      { opacity: 0, scale: 1.04 },
      { opacity: 1, scale: 1, duration: 1.8, ease: "power1.out" },
      0
    );
    return () => tl.kill();
  }, []);

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />
      <main>
        {/* ── Hero ── */}
        <section
          ref={heroRef}
          className="relative min-h-screen flex items-center pt-20 overflow-hidden"
        >
          <div className="absolute inset-0 z-0" data-hero-image>
            <Image
              src="/images/heropicture.jpg"
              alt={t("heroImageAlt")}
              fill
              priority
              className="object-cover scale-105 brightness-[0.78]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />
          </div>
          <div className="relative z-10 px-6 md:px-margin-desktop max-w-container-max mx-auto w-full">
            <div className="max-w-xl">
              <span
                data-hero-item
                className="inline-block font-label-sm text-[11px] uppercase tracking-[0.28em] text-white mb-6"
              >
                {t("established")}
              </span>
              <h1
                data-hero-item
                className="font-display-lg text-[2.5rem] md:text-[4rem] font-light leading-[1.05] tracking-[-0.03em] mb-7 text-white drop-shadow-[0_8px_30px_rgba(0,0,0,.35)]"
              >
                {t("heroTitleLine1")}
                {t("heroTitleLine2")}
              </h1>
              <p
                data-hero-item
                className="text-white/85 text-lg leading-relaxed max-w-md mb-10"
              >
                {t("heroDescription")}
              </p>
              <div data-hero-item className="flex gap-4">
                <Link
                  href="/collection"
                  className="px-9 py-3.5 text-[11px] tracking-[0.22em] shadow-md bg-primary text-white uppercase transition hover:opacity-90"
                >
                  {t("viewCollection")}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Bento Grid (Intérieur / Extérieur / Rare) ── */}
        <section className="py-28 md:py-36 px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
            <Reveal className="md:col-span-7">
              <Link href="/collection?category=indoor" className="group cursor-pointer block">
                <div className="relative h-[560px] overflow-hidden">
                  <Image
                    src="/images/plante_indoor.webp"
                    alt={t("indoorImageAlt")}
                    fill
                    sizes="(min-width: 768px) 60vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-700" />
                  <div className="absolute bottom-10 left-6 right-6 md:left-10 md:right-10 flex justify-between items-end">
                    <div>
                      <h2 className="font-headline-lg text-[1.75rem] font-light tracking-[-0.01em] text-white mb-1.5">
                        {t("luxuryIndoorTitle")}
                      </h2>
                      <p className="text-white/70 font-body-md text-body-sm">
                        {t("luxuryIndoorDescription")}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="bg-white/95 text-primary w-12 h-12 rounded-full flex items-center justify-center group-hover:bg-on-tertiary-container group-hover:text-white transition-colors duration-500 shrink-0"
                    >
                      <ArrowRight size={18} />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>

            <div className="md:col-span-5 space-y-gutter">
              <Reveal delay={0.1}>
                <Link href="/collection?category=outdoor" className="block group cursor-pointer">
                  <div className="relative h-[272px] overflow-hidden">
                    <Image
                      src="/images/plante_outdoor.webp"
                      alt={t("outdoorImageAlt")}
                      fill
                      sizes="(min-width: 768px) 40vw, 100vw"
                      className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-primary/25 flex items-center justify-center">
                      <div className="text-center">
                        <h3 className="font-headline-md text-[1.375rem] font-light text-white mb-1.5">
                          {t("exoticOutdoorTitle")}
                        </h3>
                        <p className="text-white/70 font-label-sm text-[11px] uppercase tracking-[0.22em]">
                          {t("exploreVarieties")}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
              <Reveal delay={0.2}>
                <Link href="/rare" className="block group cursor-pointer">
                  <div className="relative h-[272px] overflow-hidden">
                    <Image
                      src="/images/Black Orchid.webp"
                      alt={t("rareImageAlt")}
                      fill
                      sizes="(min-width: 768px) 40vw, 100vw"
                      className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-primary/25 flex items-center justify-center">
                      <div className="text-center">
                        <h3 className="font-headline-md text-[1.375rem] font-light text-white mb-1.5">
                          {t("rareSpeciesTitle")}
                        </h3>
                        <p className="text-white/70 font-label-sm text-[11px] uppercase tracking-[0.22em]">
                          {t("exploreRare")}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Nouveautés ── */}
        <section className="py-18 md:py-18 bg-white">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader
              eyebrow={t("newArrivals")}
              title={t("summerArchive")}
              href="/collection"
              ctaLabel={t("viewAllProducts")}
            />
            <ProductGallery items={newArrivals} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

      
        {/* ── Intérieur ── */}
        <section className="py-28 md:py-36 bg-background">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader
              eyebrow={t("luxuryIndoorTitle")}
              title={t("luxuryIndoorDescription")}
              href="/collection?category=indoor"
              ctaLabel={t("viewAllProducts")}
            />
            <ProductGallery items={indoorPlants} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>

       

        {/* ── Extérieur ── */}
        <section className="py-28 md:py-36 bg-white">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <SectionHeader
              eyebrow={t("exoticOutdoorTitle")}
              title={t("exploreVarieties")}
              href="/collection?category=outdoor"
              ctaLabel={t("viewAllProducts")}
            />
            <ProductGallery items={outdoorPlants} favorites={favorites} toggle={toggle} t={t} />
          </div>
        </section>
  {/* ── Quiz : aide à la décision ── */}
        <PlantQuiz />

        {/* ── Care teaser : réassurance ── */}
        <CareTeaser />

        {/* ── Citation philosophie ── */}
        <section className="py-32 md:py-40 bg-primary-container text-center overflow-hidden relative">
          <Reveal variant="fade" className="px-6 md:px-margin-desktop max-w-3xl mx-auto relative z-10">
            <h2 className="font-display-lg text-[1.75rem] md:text-[2.5rem] font-light leading-[1.25] tracking-[-0.01em] text-primary-fixed mb-8">
              &quot;{t("philosophyQuote")}&quot;
            </h2>
            <div className="w-12 h-px bg-on-tertiary-container mx-auto mb-7" />
            <p className="font-label-sm text-[11px] uppercase tracking-[0.32em] text-on-primary-container">
              {t("philosophyLabel")}
            </p>
          </Reveal>
        </section>

        {/* ── Origines : respiration visuelle ── */}
        <OriginsGrid />
      </main>
<StatsBanner />
      <Footer />
    </>
  );
}