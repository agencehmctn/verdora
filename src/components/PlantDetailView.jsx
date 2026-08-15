"use client";

// src/components/PlantDetailView.jsx
// Fiche plante (client). Contenu éditorial localisé (plant.content).
// La section "boutiques qui vendent" est placée en 2e (juste après le hero).
// Partage social : barre inline dans le hero + rail vertical fixe (≥ xl).

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Heart, ArrowLeft, MapPin, Sun, Droplets, Brain, Store, Truck, Check, ShoppingBag, Award } from "lucide-react";
import { gsap } from "gsap";
import { useTranslations, useLocale } from "next-intl";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CollectionCard from "@/components/CollectionCard";
import GardenButton from "@/components/GardenButton";
import ShareButtons from "@/components/ShareButtons";
import { Link } from "@/i18n/navigation";
import { useFavorites } from "@/context/FavoritesContext";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.verdora.tn";

// Image de marque, PNG : lisible par tous les crawlers, jamais vide.
const BRAND_IMAGE = `${SITE_URL}/og-image.png`;

const imgSrc = (p) =>
  p.imageUrl || (p.image ? `/images/${p.image}.webp` : "/images/placeholder.webp");

export default function PlantDetailView({ plant, similar = [], sellers = [] }) {
  const router = useRouter();
  const t = useTranslations("Plant");
  const tFilter = useTranslations("Filter");
  const tCard = useTranslations("Card");

  const locale = useLocale();
  const isRtl = locale === "ar";

  // Nom affiché : arabe si disponible en locale ar, sinon le nom latin.
  const displayName = isRtl && plant.nameAr ? plant.nameAr : plant.name;

  const { isFavorite, toggle, favoriteCount, favorites } = useFavorites();
  const favorite = isFavorite(plant.id);

  const heroImgRef = useRef(null);
  const heroTextRef = useRef(null);

  const c = plant.content || {};

  // Repli si la clé i18n manque : on affiche la valeur brute au lieu de crasher.
  const tFilterSafe = (key, fallback) => (tFilter.has(key) ? tFilter(key) : fallback);

  /* ── Partage social ──────────────────────────────────────────
     Contenu partagé = nom de la plante + description hero, rien d'autre.

     À savoir : Facebook et Pinterest ignorent le texte envoyé dans
     l'URL, ils relisent og:title / og:description de la page. Seul
     Reddit respecte le paramètre `title`.

     `shareName` (nom NU, sans le suffixe marque) est passé à part :
     ShareButtons le préfixe à la description Pinterest, seul texte
     visible dans le pin builder tant que le crawler n'a pas relu
     og:title de la page. Ne pas le fusionner avec `shareTitle`,
     sinon « · Verdora » se retrouve au milieu du pin. */
  const shareUrl = `${SITE_URL}/${locale}/plant/${plant.id}`;

  /* Image de PARTAGE — NE PAS utiliser imgSrc() ici.
     imgSrc() renvoie l'image d'AFFICHAGE : asset Sanity brut, au format
     et a la resolution d'upload (souvent WebP, plusieurs Mo). Pinterest
     telecharge `media` cote serveur pour fabriquer le pin : sur ce
     fichier-la il expire, et son front renvoie
     « Unexpected token 'u', "upstream r"... is not valid JSON »
     (= son propre 504 en texte brut, non parsable).
     `plant.shareImage` est le JPEG 1200x630 calcule par getPlantBySlug
     (CDN Sanity, fm=jpg). Vaut null si la photo n'est pas un asset
     Sanity -> repli sur l'image de marque, jamais sur un WebP local. */
  const shareImage = plant.shareImage || BRAND_IMAGE;

  /* Image du PIN Pinterest : cadrage d'origine (fit=max, sans crop),
     JPEG borne a 1200px — calculee par plants-data (PIN_PARAMS).
     La carte 1200x630 ci-dessus est un format Facebook : dans le pin
     builder elle sort petite et mal cadree. Repli sur shareImage
     (jamais sur imgSrc() : asset brut = timeout Pinterest). */
  const sharePinImage = plant.pinImage || shareImage;

  const heroDescription = c.heroDescription || "";

  const shareTitle = `${displayName} · Verdora`;
  const shareName = displayName;
  const shareDescription = heroDescription.slice(0, 300);

  // Alt : repli de Pinterest quand og:description n'est pas encore lue.
  const imageAlt = heroDescription
    ? `${displayName} — ${heroDescription.slice(0, 120)}`
    : displayName;

  // Meilleur prix (pour le badge sur la première offre).
  const bestPrice = sellers.length
    ? Math.min(...sellers.map((s) => s.price ?? Infinity))
    : null;

  // Effet parallax souris — désactivé sur écrans tactiles / petits écrans.
  useEffect(() => {
    const el = heroImgRef.current;
    if (!el) return;
    if (window.matchMedia("(max-width: 767px)").matches) return;
    const onMove = (e) => {
      const x = (e.clientX - window.innerWidth / 2) * 0.008;
      const y = (e.clientY - window.innerHeight / 2) * 0.008;
      el.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    if (!heroTextRef.current) return;
    gsap.fromTo(
      heroTextRef.current.querySelectorAll("[data-item]"),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out", delay: 0.2 }
    );
  }, []);

  const careCards = [
    { icon: MapPin, label: t("care.origin"), value: plant.origin ? tCard(`origins.${plant.origin}`) : "—", color: "text-emerald-500", bg: "bg-emerald-50" },
    { icon: Sun, label: t("care.light"), value: plant.light?.labelKey ? tCard(`lightValue.${plant.light.labelKey}`) : "—", color: "text-amber-500", bg: "bg-amber-50" },
    { icon: Droplets, label: t("care.watering"), value: plant.watering?.labelKey ? tCard(`wateringValue.${plant.watering.labelKey}`) : "—", color: "text-sky-500", bg: "bg-sky-50" },
    { icon: Brain, label: t("care.maintenance"), value: tFilter(`level.${plant.care.level}`), color: "text-violet-500", bg: "bg-violet-50" },
  ];

  const stylingTips = [
    { n: "01", title: c.tip1Title, body: c.tip1Body },
    { n: "02", title: c.tip2Title, body: c.tip2Body },
    { n: "03", title: c.tip3Title, body: c.tip3Body },
  ].filter((tip) => tip.title || tip.body);

  // Taille de titre adaptative selon la longueur du nom AFFICHÉ.
  const titleSizeClass =
    displayName.length > 16
      ? "text-3xl sm:text-4xl md:text-5xl"
      : "text-display-lg-mobile md:text-display-lg";

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />

      {/* ── Rail de partage vertical (desktop large uniquement) ── */}
      <ShareButtons
        variant="rail"
        url={shareUrl}
        title={shareTitle}
        name={shareName}
        description={shareDescription}
        image={shareImage}
        pinImage={sharePinImage}
      />

      <main className="pt-24 overflow-x-hidden">

        {/* ── Hero ── */}
        <section className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-gutter items-center py-12 md:py-0 md:min-h-[720px]">
          <div ref={heroTextRef} className="md:col-span-5 order-2 md:order-1 flex flex-col gap-5 md:gap-6 relative z-10">
            <button
              data-item
              onClick={() => router.back()}
              className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors w-fit mb-1 md:mb-2"
            >
              <ArrowLeft size={15} className={isRtl ? "rotate-180" : ""} />
              <span className="font-label-sm text-label-sm uppercase tracking-widest">{t("collection")}</span>
            </button>

            <div data-item>
              <span className="inline-block font-label-sm text-label-sm uppercase tracking-widest text-white bg-on-tertiary-container px-3 py-1 mb-4">
                {tFilterSafe(`category.${plant.category}`, plant.category)}
              </span>
              <h1 className={`font-display-lg ${titleSizeClass} text-primary mb-4 leading-tight break-words hyphens-auto`}>
                {displayName}
              </h1>
              {c.heroDescription && (
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md">
                  {c.heroDescription}
                </p>
              )}
            </div>

            {/* Prix d'appel si vendu */}
            {bestPrice != null && Number.isFinite(bestPrice) && (
              <div data-item className="flex items-baseline gap-2">
                <span className="font-label-sm text-[11px] uppercase tracking-widest text-on-surface-variant">
                  {t("fromPrice")}
                </span>
                <span className="font-display-lg text-2xl text-on-tertiary-container">
                  {t("priceValue", { price: bestPrice })}
                </span>
              </div>
            )}

            <div data-item className="mt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                onClick={() => toggle(plant.id)}
                className={[
                  "group flex items-center justify-center gap-3 md:gap-4 px-8 md:px-12 py-4 md:py-5 font-label-sm text-label-sm uppercase tracking-widest shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all",
                  favorite ? "bg-primary text-white" : "bg-on-tertiary-container text-white",
                ].join(" ")}
              >
                <Heart size={16} className={favorite ? "fill-white" : "group-hover:fill-white transition-all"} />
                {favorite ? t("added") : t("addToFavorites")}
              </button>

              {/* Ajouter à mon jardin */}
              <GardenButton plant={plant} />
            </div>

            {/* ── Partage social (inline) ── */}
            <div data-item className="pt-5 mt-1 border-t border-outline-variant/40">
              <ShareButtons
                variant="inline"
                url={shareUrl}
                title={shareTitle}
                name={shareName}
                description={shareDescription}
                image={shareImage}
                pinImage={sharePinImage}
              />
            </div>
          </div>

          <div className="md:col-span-7 order-1 md:order-2 relative w-full h-[300px] sm:h-[420px] md:h-[560px]">
            <div className="absolute inset-0 bg-gradient-to-br from-secondary-container/40 via-primary-container/30 to-transparent rounded-full blur-[80px] md:blur-[120px] -z-10 translate-x-10 md:translate-x-20" />
            <div ref={heroImgRef} className="w-full md:w-[90%] h-full md:h-[90%] transition-transform duration-75 ease-out">
              <Image
                src={imgSrc(plant)}
                alt={imageAlt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 55vw"
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </section>

        {/* ── 2e SECTION : Boutiques qui vendent cette plante ── */}
        {sellers.length > 0 && (
          <section className="relative py-16 md:py-24 bg-gradient-to-b from-primary-container/40 to-background overflow-hidden">
            <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto relative">
              <Reveal className="mb-10 md:mb-12 flex items-end justify-between flex-wrap gap-4">
                <div>
                  <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.22em] text-on-tertiary-container mb-3">
                    <ShoppingBag size={14} />
                    {t("shop.eyebrow")}
                  </span>
                  <h2 className="font-display-lg text-[1.4rem] sm:text-[1.6rem] md:text-[2.4rem] font-light tracking-[-0.01em] text-primary">
                    {t("shop.availableAt", { count: sellers.length })}
                  </h2>
                </div>
                <Link
                  href="/marketplace"
                  className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-primary border-b border-primary pb-1 hover:text-on-tertiary-container hover:border-on-tertiary-container transition-all"
                >
                  {t("shop.allNurseries")}
                </Link>
              </Reveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {sellers.map((s, i) => {
                  const isBest = s.price === bestPrice;
                  return (
                    <Reveal key={s.offerId} delay={i * 0.08}>
                      <Link
                        href={`/marketplace/${s.nurseryId}`}
                        className="group relative flex flex-col h-full bg-white border border-outline-variant hover:border-on-tertiary-container hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                      >
                        {/* Bandeau couleur en haut */}
                        <div className="h-1.5 w-full bg-gradient-to-r from-on-tertiary-container to-secondary" />

                        {isBest && sellers.length > 1 && (
                          <span className="absolute top-4 end-4 inline-flex items-center gap-1 bg-on-tertiary-container text-white font-label-sm text-[9px] uppercase tracking-[0.14em] px-2.5 py-1 shadow-md">
                            <Award size={11} /> {t("shop.bestPrice")}
                          </span>
                        )}

                        <div className="p-5 md:p-6 flex flex-col flex-grow">
                          <h3 className="font-headline-md text-[1.1rem] md:text-[1.2rem] font-light text-primary mb-1.5 pe-20 break-words">
                            {s.nurseryName}
                          </h3>

                          {s.nurseryCity && (
                            <p className="flex items-center gap-1.5 text-sm text-on-surface-variant mb-4">
                              <MapPin size={13} className="text-on-tertiary-container" />
                              {s.nurseryCity}
                            </p>
                          )}

                          <div className="flex items-center gap-2 mb-5 flex-wrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] ${s.nurseryDelivery ? "bg-emerald-50 text-emerald-700" : "bg-surface-container-low text-on-surface-variant"}`}>
                              {s.nurseryDelivery ? <Truck size={11} /> : <Store size={11} />}
                              {s.nurseryDelivery ? t("shop.delivery") : t("shop.onSite")}
                            </span>
                            {s.inStock ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] bg-green-50 text-green-700">
                                <Check size={11} /> {t("shop.inStock")}
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] bg-red-50 text-red-600">
                                {t("shop.outOfStock")}
                              </span>
                            )}
                          </div>

                          <div className="mt-auto flex items-end justify-between pt-4 border-t border-outline-variant/40">
                            <div>
                              <span className="block font-label-sm text-[9px] uppercase tracking-[0.14em] text-on-surface-variant/60">
                                {t("shop.priceLabel")}
                              </span>
                              <span className="font-display-lg text-2xl text-on-tertiary-container">
                                {t("priceValue", { price: s.price })}
                              </span>
                              {s.size && <span className="block text-xs text-on-surface-variant mt-0.5">{s.size}</span>}
                            </div>
                            {/* Pastille d'affordance, pas un bouton : elle reste
                                claire dans les deux états. La carte signale déjà
                                le survol (bordure, ombre, translation) — un cercle
                                qui bascule au vert foncé en plus alourdissait le
                                mouvement. */}
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-on-tertiary-container/10 text-on-tertiary-container ring-1 ring-on-tertiary-container/20 group-hover:bg-on-tertiary-container/20 group-hover:ring-on-tertiary-container/40 transition-colors">
                              <ArrowLeft size={16} className={isRtl ? "" : "rotate-180"} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ── Care Profile ── */}
        <section className="bg-surface-container-lowest py-16 md:py-24">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <Reveal className="mb-10 md:mb-16 text-center">
              <h2 className="font-headline-lg text-headline-lg text-primary mb-4">{t("careProfileTitle")}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">{t("careProfileSubtitle")}</p>
            </Reveal>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-gutter">
              {careCards.map(({ icon: Icon, label, value, color, bg }, i) => (
                <Reveal key={label} delay={i * 0.1}>
                  <div className="p-5 md:p-8 h-full bg-background border border-outline-variant/30 hover:shadow-xl hover:-translate-y-1 transition-all group">
                    <span className={`inline-flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-full ${bg} mb-4 md:mb-5`}>
                      <Icon size={20} className={color} />
                    </span>
                    <h3 className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-2">{label}</h3>
                    <p className="font-headline-md text-[1.05rem] md:text-headline-md text-primary break-words">{value}</p>
                    <div className="h-px w-0 group-hover:w-full bg-on-tertiary-container transition-all duration-500 mt-4" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Story ── */}
        {(c.storyTitle || c.storyParagraph1 || c.storyParagraph2 || c.quote) && (
          <section className="py-16 md:py-32 px-6 md:px-margin-desktop max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-24 items-center">
            <Reveal>
              <div className="relative h-[340px] sm:h-[440px] md:h-[560px] overflow-hidden rounded-sm">
                <Image
                  src={imgSrc(plant)}
                  alt={`${displayName} — ${t("detailAlt")}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 45vw"
                  className="object-cover grayscale hover:grayscale-0 transition-all duration-700 shadow-2xl"
                />
              </div>
            </Reveal>
            <Reveal delay={0.15} className="flex flex-col gap-6 md:gap-8">
              {c.storyTitle && <h2 className="font-display-lg text-[1.6rem] md:text-headline-lg text-primary break-words">{c.storyTitle}</h2>}
              <div className="space-y-5 md:space-y-6">
                {c.storyParagraph1 && <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">{c.storyParagraph1}</p>}
                {c.storyParagraph2 && <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">{c.storyParagraph2}</p>}
              </div>
              {c.quote && (
                <blockquote className="mt-2 md:mt-4 p-6 md:p-8 border-s-4 border-on-tertiary-container bg-gradient-to-r from-primary-container/40 to-transparent italic text-primary font-headline-md">
                  &quot;{c.quote}&quot;
                </blockquote>
              )}
            </Reveal>
          </section>
        )}

        {/* ── Styling Tips ── */}
        {stylingTips.length > 0 && (
          <section className="py-16 md:py-24 bg-gradient-to-br from-primary to-on-tertiary-container text-white">
            <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-16">
                {stylingTips.map(({ n, title, body }, i) => (
                  <Reveal key={n} delay={i * 0.15}>
                    <span className="inline-block font-display-lg text-4xl md:text-5xl font-light text-white/25 mb-3 md:mb-4">{n}</span>
                    <h4 className="font-label-sm text-label-sm uppercase tracking-[0.2em] text-white/70 mb-3 md:mb-4">
                      {t("stylingTipLabel", { n })}
                    </h4>
                    {title && <p className="font-headline-md text-headline-md mb-3 md:mb-4 text-white">{title}</p>}
                    {body && <p className="text-white/80 font-body-md">{body}</p>}
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── CTA ── */}
        <section className="py-20 md:py-40 text-center px-6">
          <Reveal className="max-w-2xl mx-auto">
            <h2 className="font-display-lg text-[1.7rem] md:text-headline-lg text-primary mb-6 md:mb-8">{t("ctaTitle")}</h2>
            <button
              onClick={() => toggle(plant.id)}
              className="group relative inline-flex items-center gap-3 md:gap-4 px-10 md:px-16 py-5 md:py-6 bg-on-tertiary-container text-white font-label-sm text-label-sm uppercase tracking-[0.2em] md:tracking-[0.3em] overflow-hidden transition-all"
            >
              <span className="relative z-10">{favorite ? t("added") : t("ctaAdopt")}</span>
              <Heart size={16} className={`relative z-10 transition-transform group-hover:scale-125 ${favorite ? "fill-white" : ""}`} />
              <div className="absolute inset-0 bg-primary translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </button>

            {/* Rappel de partage en bas de page */}
            <div className="mt-12 flex justify-center">
              <ShareButtons
                variant="inline"
                url={shareUrl}
                title={shareTitle}
                name={shareName}
                description={shareDescription}
                image={shareImage}
                pinImage={sharePinImage}
              />
            </div>
          </Reveal>
        </section>

        {/* ── Plantes similaires ── */}
        {similar.length > 0 && (
          <section className="py-16 md:py-24 px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <Reveal className="mb-10 md:mb-16 text-center">
              <h2 className="font-headline-lg text-headline-lg text-primary mb-4">{t("similarTitle")}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">{t("similarSubtitle")}</p>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 md:gap-x-12 gap-y-12 md:gap-y-16 max-w-3xl mx-auto">
              {similar.map((p) => (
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