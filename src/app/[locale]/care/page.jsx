"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Sun,
  Droplets,
  Sprout,
  Flower2,
  Clock,
  Leaf,
  ThermometerSun,
  Scissors,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { useFavorites } from "@/context/FavoritesContext";
import { Link } from "@/i18n/navigation";
import FertilizerCard from "@/components/Fertilizercard";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Conseils essentiels — repris du concept de l'infographie
const CARE_TIPS = [
  { key: "light", Icon: Sun },
  { key: "watering", Icon: Droplets },
  { key: "fertilizing", Icon: Sprout },
  { key: "soil", Icon: Flower2 },
  { key: "temperature", Icon: ThermometerSun },
  { key: "pruning", Icon: Scissors },
];

// Guide du choix d'engrais — repris de l'infographie "اختيار السماد المناسب"
const FERTILIZERS = [
  { key: "vegetative", npk: "10-10-30", accentClass: "bg-primary-container", accentColor: "#639922" },
  { key: "flowering", npk: "10-30-20", accentClass: "bg-pink-100", accentColor: "#D4537E" },
  { key: "balanced", npk: "20-20-20", accentClass: "bg-blue-100", accentColor: "#378ADD" },
  { key: "summer", npk: null, accentClass: "bg-amber-100", accentColor: "#BA7517" },
];

export default function CarePage() {
  const { favoriteCount } = useFavorites();
  const t = useTranslations("Care");
  const heroRef = useRef(null);
  const fertRef = useRef(null);

  useEffect(() => {
    if (!heroRef.current) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.fromTo(
      heroRef.current.querySelectorAll("[data-care-item]"),
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.12 }
    );

    return () => tl.kill();
  }, []);

  // Animation des cartes d'engrais au scroll (entrée en cascade)
  useEffect(() => {
    const el = fertRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const cards = el.querySelectorAll("[data-fert-card]");
    const anim = gsap.fromTo(
      cards,
      { opacity: 0, y: 28, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          once: true,
        },
      }
    );

    return () => {
      anim.scrollTrigger?.kill();
      anim.kill();
    };
  }, []);

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />

      <main className="pt-32 pb-20">
        {/* Hero */}
        <header
          ref={heroRef}
          className="px-6 md:px-margin-desktop max-w-container-max mx-auto mb-20"
        >
          <span
            data-care-item
            className="font-label-sm text-label-sm uppercase tracking-[0.28em] text-secondary mb-4 block"
          >
            {t("eyebrow")}
          </span>
          <h1
            data-care-item
            className="font-display-lg text-display-lg-mobile md:text-display-lg font-light tracking-[-0.02em] text-primary leading-tight max-w-3xl"
          >
            {t("title")}
          </h1>
          <p
            data-care-item
            className="font-body-lg text-body-lg text-on-surface-variant mt-5 max-w-xl leading-relaxed"
          >
            {t("description")}
          </p>
        </header>

        {/* Bandeau "48 premières heures" */}
        <section className="px-6 md:px-margin-desktop max-w-container-max mx-auto mb-24">
          <Reveal>
            <div className="bg-primary-container rounded-2xl px-8 py-10 md:px-12 md:py-12 flex flex-col md:flex-row md:items-center gap-6">
              <div className="w-14 h-14 rounded-full bg-on-tertiary-container text-white flex items-center justify-center shrink-0">
                <Clock size={26} />
              </div>
              <div>
                <h2 className="font-headline-md text-headline-md font-light text-primary-fixed mb-2">
                  {t("first48Title")}
                </h2>
                <p className="font-body-md text-body-md text-on-primary-container leading-relaxed max-w-2xl">
                  {t("first48Description")}
                </p>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Grille de conseils */}
        <section className="px-6 md:px-margin-desktop max-w-container-max mx-auto mb-28">
          <Reveal className="mb-14">
            <span className="font-label-sm text-label-sm uppercase tracking-[0.28em] text-secondary">
              {t("essentialsEyebrow")}
            </span>
            <h2 className="font-display-lg text-[1.875rem] md:text-[2.25rem] font-light tracking-[-0.01em] text-primary mt-4">
              {t("essentialsTitle")}
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-14">
            {CARE_TIPS.map(({ key, Icon }, index) => (
              <Reveal key={key} delay={index * 0.08}>
                <div className="group">
                  <div className="w-16 h-16 rounded-full border border-outline-variant flex items-center justify-center text-on-tertiary-container mb-6 transition-colors duration-500 group-hover:bg-primary-container">
                    <Icon size={26} strokeWidth={1.5} />
                  </div>
                  <h3 className="font-headline-md text-[1.375rem] font-light text-primary mb-3">
                    {t(`tips.${key}.title`)}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    {t(`tips.${key}.body`)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Guide du choix d'engrais */}
        <section
          ref={fertRef}
          className="px-6 md:px-margin-desktop max-w-container-max mx-auto mb-28"
        >
          <Reveal className="text-center mb-14">
            <span className="font-label-sm text-label-sm uppercase tracking-[0.28em] text-secondary">
              {t("fertilizerEyebrow")}
            </span>
            <h2 className="font-display-lg text-[1.875rem] md:text-[2.25rem] font-light tracking-[-0.01em] text-primary mt-4">
              {t("fertilizerTitle")}
            </h2>
            <p className="font-body-lg text-body-md text-on-surface-variant mt-4 max-w-xl mx-auto leading-relaxed">
              {t("fertilizerDescription")}
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FERTILIZERS.map((f) => (
              <div key={f.key} data-fert-card>
                <FertilizerCard
                  number={t(`fertilizers.${f.key}.number`)}
                  title={t(`fertilizers.${f.key}.title`)}
                  subtitle={t(`fertilizers.${f.key}.subtitle`)}
                  npk={f.npk}
                  note={t(`fertilizers.${f.key}.note`)}
                  accentClass={f.accentClass}
                  accentColor={f.accentColor}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Citation / philosophie */}
        <section className="py-28 md:py-32 bg-primary-container text-center overflow-hidden relative mb-28">
          <Reveal
            variant="fade"
            className="px-6 md:px-margin-desktop max-w-3xl mx-auto relative z-10"
          >
            <h2 className="font-display-lg text-[1.75rem] md:text-[2.25rem] font-light leading-[1.3] tracking-[-0.01em] text-primary-fixed mb-8">
              &quot;{t("quote")}&quot;
            </h2>
            <div className="w-12 h-px bg-on-tertiary-container mx-auto mb-7" />
            <p className="font-label-sm text-[11px] uppercase tracking-[0.32em] text-on-primary-container">
              {t("quoteLabel")}
            </p>
          </Reveal>
        </section>

        {/* CTA vers la collection */}
        <section className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <Reveal className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-container text-on-tertiary-container mb-6">
              <Leaf size={22} strokeWidth={1.5} />
            </div>
            <h2 className="font-display-lg text-[1.875rem] md:text-[2.25rem] font-light tracking-[-0.01em] text-primary mb-5">
              {t("ctaTitle")}
            </h2>
            <p className="font-body-lg text-body-md text-on-surface-variant mb-9 max-w-md mx-auto leading-relaxed">
              {t("ctaDescription")}
            </p>
            <Link
              href="/collection"
              className="inline-block px-9 py-3.5 bg-on-tertiary-container text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:brightness-110 transition-all shadow-md"
            >
              {t("ctaButton")}
            </Link>
          </Reveal>
        </section>
      </main>

      <Footer />
    </>
  );
}