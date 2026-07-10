"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { X, MapPin, Sun, CloudRain, Shield, Leaf, Zap, Flower2, CloudSun, Flame, Droplets } from "lucide-react";

const LIGHT_ICON = {
  low:    { icon: CloudSun,  className: "text-blue-400" },
  medium: { icon: Sun,       className: "text-amber-400" },
  high:   { icon: Flame,     className: "text-orange-500" },
};

const WATER_ICON = {
  low:    { icon: Droplets,  className: "text-sky-300" },
  medium: { icon: CloudRain, className: "text-sky-500" },
  high:   { icon: CloudRain, className: "text-blue-600" },
};

const CARE_ICON = {
  easy:     { icon: Shield, className: "text-green-500" },
  moderate: { icon: Leaf,   className: "text-amber-400" },
  expert:   { icon: Zap,    className: "text-red-400" },
};

const FLOWERING_ICON = {
  flowering: { icon: Flower2, className: "text-pink-400" },
  foliage:   { icon: Leaf,    className: "text-green-500" },
};

function MetaPill({ label, value, iconEl }) {
  return (
    <div className="flex flex-col gap-1 bg-surface-container-low px-3 py-2 min-w-0">
      <span className="font-label-sm text-[8px] uppercase tracking-[0.15em] text-on-surface-variant/50">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        {iconEl}
        <span className="font-body-md text-[11px] text-primary truncate leading-snug">
          {value}
        </span>
      </div>
    </div>
  );
}

export default function PlantQuickViewModal({ plant, onClose }) {
  const t = useTranslations("Card");
  const tFilter = useTranslations("Filter");

  // Ferme au Escape + bloque le scroll du body pendant que le modal est ouvert
  useEffect(() => {
    if (!plant) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [plant, onClose]);

  if (!plant) return null;

  const light = LIGHT_ICON[plant.light?.level] || LIGHT_ICON.medium;
  const water = WATER_ICON[plant.watering?.level] || WATER_ICON.medium;
  const care  = CARE_ICON[plant.care?.level] || CARE_ICON.easy;
  const flowering = plant.flowering ? FLOWERING_ICON.flowering : FLOWERING_ICON.foliage;

  // Description éditoriale — essaie plusieurs sources possibles selon la donnée disponible
  const heroDescription =
    plant.content?.heroDescription || plant.shortDescription || plant.description || null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-sm bg-background rounded-xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bouton fermer */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-full text-on-surface-variant hover:text-primary transition-colors"
        >
          <X size={16} />
        </button>

        {/* Photo réduite */}
        <div className="relative aspect-[4/3] bg-surface-container-low">
          <Image
            src={plant.imageUrl || (plant.image ? `/images/${plant.image}.webp` : "/images/placeholder.webp")}
            alt={plant.name}
            fill
            sizes="400px"
            className="object-cover object-center"
          />
        </div>

        <div className="p-5">
          <h3 className="font-headline-md text-[18px] text-primary leading-tight">
            {plant.name}
          </h3>

          {/* Petite description éditoriale */}
          {heroDescription && (
            <p className="font-body-md text-[12px] text-on-surface-variant leading-relaxed mt-1.5 mb-4 line-clamp-3">
              {heroDescription}
            </p>
          )}

          {/* Grille infos résumées */}
          <div className="grid grid-cols-2 gap-1.5 mt-4">
            <MetaPill
              label={t("origin")}
              value={plant.origin ? t(`origins.${plant.origin}`) : "—"}
              iconEl={<MapPin size={11} className="text-primary/40 shrink-0" />}
            />
            <MetaPill
              label={t("light")}
              value={plant.light?.labelKey ? t(`lightValue.${plant.light.labelKey}`) : "—"}
              iconEl={<light.icon size={11} className={`${light.className} shrink-0`} />}
            />
            <MetaPill
              label={t("watering")}
              value={plant.watering?.labelKey ? t(`wateringValue.${plant.watering.labelKey}`) : "—"}
              iconEl={<water.icon size={11} className={`${water.className} shrink-0`} />}
            />
            <MetaPill
              label={t("care")}
              value={plant.care?.level ? tFilter(`level.${plant.care.level}`) : "—"}
              iconEl={<care.icon size={11} className={`${care.className} shrink-0`} />}
            />
          </div>

          <div className="grid grid-cols-1 gap-1.5 mt-1.5">
            <MetaPill
              label={t("flowering")}
              value={tFilter(`flowering.${plant.flowering ? "flowering" : "foliage"}`)}
              iconEl={<flowering.icon size={11} className={`${flowering.className} shrink-0`} />}
            />
          </div>

          {/* Bouton vers la fiche détaillée */}
          <Link
            href={`/plant/${plant.id}`}
            className="mt-6 flex items-center justify-center w-full py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-widest hover:opacity-90 transition-opacity"
          >
            {t("viewDetails")}
          </Link>
        </div>
      </div>
    </div>
  );
}