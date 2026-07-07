"use client";
import { useState, useEffect } from "react";
import { Sprout, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useGarden } from "@/hooks/useGarden";

export default function GardenButton({ plant, variant = "default" }) {
  const t = useTranslations("Garden");
  const { garden, add, remove, ready } = useGarden();
  const [entry, setEntry] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntry(garden.find((e) => e.plantId === plant.id) || null);
  }, [garden, plant.id]);

  const inGarden = !!entry;

  const toggle = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (inGarden) {
      remove(entry.id);
    } else {
      add({
        plantId: plant.id,
        name: plant.name,
        image: plant.image || null,
        imageUrl: plant.imageUrl || null,
        intervalDays: 7,
      });
    }
  };

  const compact = variant === "compact";
  const icon = variant === "icon";

  // Variante icône (overlay sur carte, miroir du cœur favoris)
  if (icon) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={inGarden}
        aria-label={inGarden ? t("inGarden") : t("addToGarden")}
        title={inGarden ? t("inGarden") : t("addToGarden")}
        className={[
          "w-9 h-9 flex items-center justify-center rounded-full backdrop-blur-sm transition-all shadow-sm",
          inGarden
            ? "bg-on-tertiary-container text-white hover:brightness-110"
            : "bg-white/90 text-primary hover:bg-on-tertiary-container hover:text-white",
        ].join(" ")}
      >
        {inGarden ? <Check size={16} aria-hidden="true" /> : <Sprout size={16} aria-hidden="true" />}
      </button>
    );
  }

  // Variantes texte (fiche plante + carte pleine largeur)
  if (!ready) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={inGarden}
      className={[
        "inline-flex items-center gap-2 font-label-sm uppercase transition-all",
        compact
          ? "w-full justify-center px-4 py-2.5 text-[10px] tracking-[0.14em]"
          : "px-6 py-3.5 text-[11px] tracking-[0.18em]",
        inGarden
          ? "bg-on-tertiary-container text-white hover:brightness-110"
          : "border border-primary text-primary hover:bg-primary hover:text-white",
      ].join(" ")}
    >
      {inGarden ? <Check size={compact ? 13 : 15} aria-hidden="true" /> : <Sprout size={compact ? 13 : 15} aria-hidden="true" />}
      {inGarden ? t("inGarden") : t("addToGarden")}
    </button>
  );
}