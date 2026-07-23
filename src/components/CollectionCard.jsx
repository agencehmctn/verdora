"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { Heart, Sun, CloudRain, Sprout, MapPin, Flame, CloudSun, Droplets, Leaf, Shield, Zap, Flower2 } from "lucide-react";
import GardenButton from "@/components/GardenButton";
/* ─── Badge config (clé de traduction + style) ─────────────── */
const BADGE = {
  rare:       { className: "bg-on-tertiary-container text-white" },
  bestseller: { className: "bg-primary text-white" },
  new:        { className: "bg-secondary text-white" },
};

/* ─── Light icon by level ──────────────────────────────────── */
const LIGHT_ICON = {
  low:    { icon: CloudSun,  className: "text-blue-400" },
  medium: { icon: Sun,       className: "text-amber-400" },
  high:   { icon: Flame,     className: "text-orange-500" },
};

/* ─── Watering icon by level ───────────────────────────────── */
const WATER_ICON = {
  low:    { icon: Droplets,  className: "text-sky-300" },
  medium: { icon: CloudRain, className: "text-sky-500" },
  high:   { icon: CloudRain, className: "text-blue-600" },
};

/* ─── Care icon by level ───────────────────────────────────── */
const CARE_ICON = {
  easy:     { icon: Shield, className: "text-green-500" },
  moderate: { icon: Leaf,   className: "text-amber-400" },
  expert:   { icon: Zap,    className: "text-red-400" },
};

/* ─── Flowering icon ───────────────────────────────────────── */
const FLOWERING_ICON = {
  flowering: { icon: Flower2, className: "text-pink-400" },
  foliage:   { icon: Leaf,    className: "text-green-500" },
};

/* ─── Meta pill ────────────────────────────────────────────── */
function MetaPill({ label, value, iconEl }) {
  return (
    <div className="flex flex-col gap-1 bg-surface-container-low px-3 py-2.5 min-w-0">
      <span className="font-label-sm text-[9px] uppercase tracking-[0.15em] text-on-surface-variant/50">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        {iconEl}
        <span className="font-body-md text-[12px] text-primary truncate leading-snug">
          {value}
        </span>
      </div>
    </div>
  );
}

/* ─── CollectionCard ───────────────────────────────────────── */
export default function CollectionCard({ plant, isFavorite = false, onToggleFavorite }) {
  const t = useTranslations("Card");
  const tFilter = useTranslations("Filter"); // pour les niveaux partagés (care, flowering)
  const locale = useLocale();

  // Nom affiché : arabe si la langue est l'arabe ET que nameAr existe,
  // sinon repli sur le nom commun (français).
  const displayName = (locale === "ar" && plant.nameAr) ? plant.nameAr : plant.name;

  // Traduction sûre : si la clé i18n manque (donnée Sanity introduite hors
  // formulaire, ancien import…), on renvoie un repli au lieu de crasher la page.
  // t.has() et tFilter.has() sont fournis par next-intl.
  const tSafe = (key, fallback = "—") => (t.has(key) ? t(key) : fallback);
  const tFilterSafe = (key, fallback = "—") => (tFilter.has(key) ? tFilter(key) : fallback);

  const badge = plant.badge ? BADGE[plant.badge] : null;

  // Fallbacks : les plantes créées par une pépinière peuvent ne pas avoir
  // ces champs. On évite ainsi tout crash de traduction.
  const light = LIGHT_ICON[plant.light?.level] || LIGHT_ICON.medium;
  const water = WATER_ICON[plant.watering?.level] || WATER_ICON.medium;
  const care  = CARE_ICON[plant.care?.level] || CARE_ICON.easy;
  const flowering = plant.flowering ? FLOWERING_ICON.flowering : FLOWERING_ICON.foliage;

  return (
    <article className="group flex flex-col gap-0">

      {/* ── Image ── */}
<Link href={`/plant/${plant.id}`} className="block">
  <div className="relative aspect-[5/6] overflow-hidden bg-surface-container-low">
    <Image
      src={plant.imageUrl || (plant.image ? `/images/${plant.image}.webp` : "/images/placeholder.webp")}
      alt={displayName}
      fill
      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
      className="object-cover transition-transform duration-700 group-hover:scale-105"
    />

    {badge && (
      <span className={`absolute top-4 left-4 ${badge.className} font-label-sm text-[9px] uppercase tracking-[0.18em] px-3 py-1`}>
        {tSafe(`badge.${plant.badge}`, plant.badge)}
      </span>
    )}

    {/* Ajouter au jardin — en bas à gauche (le badge occupe le haut-gauche) */}
    <div className="absolute bottom-4 left-4 z-10">
      <GardenButton plant={plant} variant="icon" />
    </div>

    {/* Favori — haut droite */}
    <button
      aria-label={isFavorite ? t("removeFromFavorites") : t("addToFavorites")}
      onClick={(e) => { e.preventDefault(); onToggleFavorite(); }}
      className={[
        "absolute top-4 right-4 w-8 h-8 flex items-center justify-center",
        "bg-background/80 backdrop-blur-sm",
        "opacity-0 group-hover:opacity-100 transition-opacity duration-300",
        isFavorite ? "text-on-tertiary-container" : "text-on-surface-variant",
      ].join(" ")}
    >
      <Heart size={15} className={isFavorite ? "fill-on-tertiary-container" : ""} />
    </button>
  </div>
</Link>

      {/* ── Name ── */}
      <div className="pt-4 pb-3">
        <Link href={`/plant/${plant.id}`} className="hover:text-on-tertiary-container transition-colors">
          <h3 className="font-headline-md text-headline-md text-primary leading-tight">{displayName}</h3>
        </Link>
      </div>

      {/* ── Metadata grid 2×2 ── */}
      <div className="grid grid-cols-2 gap-1.5">
        <MetaPill
          label={t("origin")}
          value={plant.origin ? tSafe(`origins.${plant.origin}`, plant.origin) : "—"}
          iconEl={<MapPin size={11} className="text-primary/40 shrink-0" />}
        />
        <MetaPill
          label={t("light")}
          value={plant.light?.labelKey ? tSafe(`lightValue.${plant.light.labelKey}`) : "—"}
          iconEl={<light.icon size={11} className={`${light.className} shrink-0`} />}
        />
        <MetaPill
          label={t("watering")}
          value={plant.watering?.labelKey ? tSafe(`wateringValue.${plant.watering.labelKey}`) : "—"}
          iconEl={<water.icon size={11} className={`${water.className} shrink-0`} />}
        />
        <MetaPill
          label={t("care")}
          value={plant.care?.level ? tFilterSafe(`level.${plant.care.level}`) : "—"}
          iconEl={<care.icon size={11} className={`${care.className} shrink-0`} />}
        />
      </div>

      {/* ── Flowering pill (pleine largeur) ── */}
      <div className="grid grid-cols-1 gap-1.5 mt-1.5">
        <MetaPill
          label={t("flowering")}
          value={tFilterSafe(`flowering.${plant.flowering ? "flowering" : "foliage"}`)}
          iconEl={<flowering.icon size={11} className={`${flowering.className} shrink-0`} />}
        />
      </div>
    </article>
  );
}