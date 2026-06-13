"use client";

import { useEffect, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Heart, ArrowLeft, MapPin, Sun, Droplets, Brain } from "lucide-react";
import { gsap } from "gsap";
import { useTranslations } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CollectionCard from "@/components/CollectionCard";
import { plants } from "@/lib/collection";
import { useFavorites } from "@/context/FavoritesContext";
import { Link } from "@/i18n/navigation";

export default function PlantDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const t = useTranslations("Plant");
  const tFilter = useTranslations("Filter");
  const tCard = useTranslations("Card");
  const tc = useTranslations("PlantContent");

  const plant = plants.find((p) => p.id === id);

  const { isFavorite, toggle, favoriteCount, favorites } = useFavorites();
  const favorite = isFavorite(id);

  const heroImgRef = useRef(null);
  const heroTextRef = useRef(null);

  /* Plantes similaires : 2 au hasard, même catégorie, hors plante actuelle */
  const similarPlants = useMemo(() => {
    if (!plant) return [];
    const sameCategory = plants.filter(
      (p) => p.category === plant.category && p.id !== plant.id
    );
    // eslint-disable-next-line react-hooks/purity
    return [...sameCategory].sort(() => Math.random() - 0.5).slice(0, 2);
  }, [plant]);

  /* Parallax on hero image */
  useEffect(() => {
    const el = heroImgRef.current;
    if (!el) return;
    const onMove = (e) => {
      const x = (e.clientX - window.innerWidth / 2) * 0.008;
      const y = (e.clientY - window.innerHeight / 2) * 0.008;
      el.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  /* Hero entrance */
  useEffect(() => {
    if (!heroTextRef.current) return;
    gsap.fromTo(
      heroTextRef.current.querySelectorAll("[data-item]"),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", delay: 0.2 }
    );
  }, []);

  if (!plant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-background">
        <p className="font-headline-md text-headline-md text-primary">{t("notFound")}</p>
        <button
          onClick={() => router.push("/collection")}
          className="font-label-sm text-label-sm uppercase tracking-widest text-on-tertiary-container border-b border-on-tertiary-container pb-1"
        >
          {t("backToCollection")}
        </button>
      </div>
    );
  }

  const careCards = [
    { icon: MapPin,   label: t("care.origin"),      value: tCard(`origins.${plant.origin}`) },
    { icon: Sun,      label: t("care.light"),       value: tCard(`lightValue.${plant.light.labelKey}`) },
    { icon: Droplets, label: t("care.watering"),    value: tCard(`wateringValue.${plant.watering.labelKey}`) },
    { icon: Brain,    label: t("care.maintenance"), value: tFilter(`level.${plant.care.level}`) },
  ];

  const stylingTips = [
    { n: "01", title: tc(`${plant.id}.tip1Title`), body: tc(`${plant.id}.tip1Body`) },
    { n: "02", title: tc(`${plant.id}.tip2Title`), body: tc(`${plant.id}.tip2Body`) },
    { n: "03", title: tc(`${plant.id}.tip3Title`), body: tc(`${plant.id}.tip3Body`) },
  ];

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />
      <main className="pt-24 overflow-x-hidden">

        {/* ── Hero ── */}
        <section className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-12 gap-gutter items-center min-h-[820px]">

          {/* Left — text */}
          <div ref={heroTextRef} className="md:col-span-5 order-2 md:order-1 flex flex-col gap-6">

            <button
              data-item
              onClick={() => router.back()}
              className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors w-fit mb-2"
            >
              <ArrowLeft size={15} />
              <span className="font-label-sm text-label-sm uppercase tracking-widest">{t("collection")}</span>
            </button>

            <div data-item>
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary mb-2 block">
                {plant.category === "indoor" ? t("categoryIndoor") : t("categoryOutdoor")}
              </span>
              <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary mb-4 leading-tight">
                {plant.name}
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md">
                {tc(`${plant.id}.heroDescription`)}
              </p>
            </div>

            {/* Favourite CTA */}
            <div data-item className="mt-8">
              <button
                onClick={() => toggle(id)}
                className={[
                  "group flex items-center gap-4 px-12 py-5 font-label-sm text-label-sm uppercase tracking-widest shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all",
                  favorite ? "bg-primary text-white" : "bg-on-tertiary-container text-white",
                ].join(" ")}
              >
                <Heart size={16} className={favorite ? "fill-white" : "group-hover:fill-white transition-all"} />
                {favorite ? t("added") : t("addToFavorites")}
              </button>
            </div>
          </div>

          {/* Right — image */}
          <div className="md:col-span-7 order-1 md:order-2 relative h-[480px] md:h-[620px]">
            <div className="absolute inset-0 bg-secondary-container/20 rounded-full blur-[120px] -z-10 translate-x-20" />
            <div ref={heroImgRef} className="w-[90%] h-[90%] transition-transform duration-75 ease-out">
              <Image
                src={`/images/${plant.image}.webp`}
                alt={plant.name}
                fill
                priority
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </section>

        {/* ── Care Profile Bento ── */}
        <section className="bg-surface-container-lowest py-24 mt-20">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <Reveal className="mb-16 text-center">
              <h2 className="font-headline-lg text-headline-lg text-primary mb-4">{t("careProfileTitle")}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                {t("careProfileSubtitle")}
              </p>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter">
              {careCards.map(({ icon: Icon, label, value }, i) => (
                <Reveal key={label} delay={i * 0.1}>
                  <div className="p-8 bg-background border border-outline-variant/30 hover:shadow-lg transition-all group">
                    <Icon size={22} className="text-secondary mb-4" />
                    <h3 className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-2">
                      {label}
                    </h3>
                    <p className="font-headline-md text-headline-md text-primary">{value}</p>
                    <div className="h-px w-0 group-hover:w-full bg-secondary transition-all duration-500 mt-4" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Story / Description ── */}
        <section className="py-32 px-6 md:px-margin-desktop max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
          <Reveal>
            <div className="relative h-[560px] overflow-hidden">
              <Image
               src={`/images/${plant.image}.webp`}
                alt={`${plant.name} — détail`}
                fill
                className="object-cover grayscale hover:grayscale-0 transition-all duration-700 shadow-2xl"
              />
            </div>
          </Reveal>
          <Reveal delay={0.15} className="flex flex-col gap-8">
            <h2 className="font-display-lg text-headline-lg text-primary">
              {tc(`${plant.id}.storyTitle`)}
            </h2>
            <div className="space-y-6">
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                {tc(`${plant.id}.storyParagraph1`)}
              </p>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                {tc(`${plant.id}.storyParagraph2`)}
              </p>
            </div>
            <blockquote className="mt-4 p-8 border-l-4 border-on-tertiary-container bg-surface-container-low italic text-primary font-headline-md">
              &quot;{tc(`${plant.id}.quote`)}&quot;
            </blockquote>
          </Reveal>
        </section>

        {/* ── Styling Tips ── */}
        <section className="py-24 bg-primary text-white">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {stylingTips.map(({ n, title, body }, i) => (
                <Reveal key={n} delay={i * 0.15}>
                  <h4 className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-on-primary-container mb-6">
                    {t("stylingTipLabel", { n })}
                  </h4>
                  <p className="font-headline-md text-headline-md mb-4 text-primary-fixed">{title}</p>
                  <p className="text-on-primary-container font-body-md opacity-80">{body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-40 text-center px-6">
          <Reveal className="max-w-2xl mx-auto">
            <h2 className="font-display-lg text-headline-lg text-primary mb-8">
              {t("ctaTitle")}
            </h2>
            <button
              onClick={() => toggle(id)}
              className="group relative inline-flex items-center gap-4 px-16 py-6 bg-on-tertiary-container text-white font-label-sm text-label-sm uppercase tracking-[0.3em] overflow-hidden transition-all"
            >
              <span className="relative z-10">
                {favorite ? t("added") : t("ctaAdopt")}
              </span>
              <Heart
                size={16}
                className={`relative z-10 transition-transform group-hover:scale-125 ${favorite ? "fill-white" : ""}`}
              />
              <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </button>
          </Reveal>
        </section>

        {/* ── Similar Plants ── */}
        {similarPlants.length > 0 && (
          <section className="py-24 px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <Reveal className="mb-16 text-center">
              <h2 className="font-headline-lg text-headline-lg text-primary mb-4">
                {t("similarTitle")}
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                {t("similarSubtitle")}
              </p>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16 max-w-3xl mx-auto">
              {similarPlants.map((p) => (
                <CollectionCard
                  key={p.id}
                  plant={p}
                  isFavorite={!!favorites[p.id]}
                  onToggleFavorite={() => toggle(p.id)}
                />
              ))}
            </div>
          </section>
        )}

      </main>
      <Footer />
    </>
  );
}