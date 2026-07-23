"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useTranslations } from "next-intl";
import { SlidersHorizontal, X, Sun, CloudSun, Flame, Droplets, CloudRain, Shield, Leaf, Zap, LayoutGrid, Flower2, Apple } from "lucide-react";
import { categoryOptions, floweringOptions, levelOptions, filterGroups } from "@/lib/collection";

/* ─── Icon + color per filter value ───────────────────────── */
const PILL_CONFIG = {
  // category
  all:      { icon: LayoutGrid, active: "bg-primary text-white border-primary", idle: "text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary" },
  indoor:   { icon: Leaf,       active: "bg-secondary text-white border-secondary", idle: "text-on-surface-variant border-outline-variant hover:border-secondary hover:text-secondary" },
  outdoor:  { icon: Sun,        active: "bg-amber-500 text-white border-amber-500", idle: "text-on-surface-variant border-outline-variant hover:border-amber-400 hover:text-amber-500" },
  edible:   { icon: Apple,      active: "bg-red-500 text-white border-red-500", idle: "text-on-surface-variant border-outline-variant hover:border-red-400 hover:text-red-500" },
  // flowering
  flowering: { icon: Flower2, active: "bg-pink-500 text-white border-pink-500", idle: "text-pink-500 border-pink-200 hover:border-pink-400 hover:bg-pink-50" },
  foliage:   { icon: Leaf,    active: "bg-green-500 text-white border-green-500", idle: "text-green-600 border-green-200 hover:border-green-400 hover:bg-green-50" },
  // light
  low:      { icon: CloudSun,   active: "bg-blue-400 text-white border-blue-400",   idle: "text-blue-400 border-blue-200 hover:border-blue-400 hover:bg-blue-50" },
  medium:   { icon: Sun,        active: "bg-amber-400 text-white border-amber-400", idle: "text-amber-500 border-amber-200 hover:border-amber-400 hover:bg-amber-50" },
  high:     { icon: Flame,      active: "bg-orange-500 text-white border-orange-500", idle: "text-orange-500 border-orange-200 hover:border-orange-400 hover:bg-orange-50" },
  // care
  easy:     { icon: Shield,     active: "bg-green-500 text-white border-green-500", idle: "text-green-600 border-green-200 hover:border-green-400 hover:bg-green-50" },
  moderate: { icon: Leaf,       active: "bg-amber-400 text-white border-amber-400", idle: "text-amber-500 border-amber-200 hover:border-amber-400 hover:bg-amber-50" },
  expert:   { icon: Zap,        active: "bg-red-500 text-white border-red-500",     idle: "text-red-500 border-red-200 hover:border-red-400 hover:bg-red-50" },
};

// watering reuses the same values as light levels
PILL_CONFIG["watering-low"]    = { icon: Droplets,  active: "bg-sky-300 text-white border-sky-300",   idle: "text-sky-400 border-sky-200 hover:border-sky-300 hover:bg-sky-50" };
PILL_CONFIG["watering-medium"] = { icon: CloudRain, active: "bg-sky-500 text-white border-sky-500",   idle: "text-sky-500 border-sky-300 hover:border-sky-400 hover:bg-sky-50" };
PILL_CONFIG["watering-high"]   = { icon: CloudRain, active: "bg-blue-600 text-white border-blue-600", idle: "text-blue-600 border-blue-300 hover:border-blue-500 hover:bg-blue-50" };

function getPillConfig(groupKey, value) {
  if (groupKey === "watering") return PILL_CONFIG[`watering-${value}`] ?? PILL_CONFIG[value];
  return PILL_CONFIG[value] ?? PILL_CONFIG.medium;
}

function pop(target) {
  gsap.fromTo(target, { scale: 0.88 }, { scale: 1, duration: 0.35, ease: "back.out(3)" });
}

/* ─── Pill button ──────────────────────────────────────────── */
function Pill({ label, value, active, groupKey, onClick }) {
  const ref = useRef(null);
  const cfg = getPillConfig(groupKey, value);
  const Icon = cfg.icon;

  const handleClick = () => {
    pop(ref.current);
    onClick();
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      className={[
        "cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-full border",
        "font-label-sm text-label-sm uppercase tracking-wider",
        "transition-all duration-200 select-none",
        active ? cfg.active : cfg.idle,
        active ? "shadow-md scale-[1.03]" : "shadow-none",
      ].join(" ")}
    >
      <Icon size={11} strokeWidth={2.2} />
      {label}
    </button>
  );
}

/* ─── FilterPanel ──────────────────────────────────────────── */
export default function FilterPanel({
  open, category, onCategoryChange,
  flowering, onFloweringChange,
  filters, onToggleLevel, onReset, activeCount,
}) {
  const panelRef = useRef(null);
  const innerRef = useRef(null);
  const t = useTranslations("Filter");

  // Repli si la clé i18n manque (ex. category.edible pas encore ajoutée
  // dans messages/*.json) : on affiche la valeur brute au lieu de crasher.
  const tSafe = (key, fallback) => (t.has(key) ? t(key) : fallback);

  useEffect(() => {
    const panel = panelRef.current;
    const inner = innerRef.current;
    if (!panel || !inner) return;
    if (open) {
      gsap.to(panel, { height: inner.scrollHeight, opacity: 1, duration: 0.5, ease: "power3.out" });
    } else {
      gsap.to(panel, { height: 0, opacity: 0, duration: 0.4, ease: "power3.inOut" });
    }
  }, [open]);

  return (
    <div ref={panelRef} style={{ height: 0, opacity: 0, overflow: "hidden" }} className="mb-12">
      <div ref={innerRef} className="bg-surface-container-low p-6 md:p-8 flex flex-col gap-8">

        {/* Category */}
        <div>
          <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">
            {t("categoryLabel")}
          </p>
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((opt) => (
              <Pill
                key={opt.value}
                label={tSafe(`category.${opt.value}`, opt.value)}
                value={opt.value}
                groupKey="category"
                active={category === opt.value}
                onClick={() => onCategoryChange(opt.value)}
              />
            ))}
          </div>
        </div>

        {/* Flowering */}
        <div>
          <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">
            {t("floweringLabel")}
          </p>
          <div className="flex flex-wrap gap-2">
            {floweringOptions.map((opt) => (
              <Pill
                key={opt.value}
                label={tSafe(`flowering.${opt.value}`, opt.value)}
                value={opt.value}
                groupKey="flowering"
                active={flowering === opt.value}
                onClick={() => onFloweringChange(opt.value)}
              />
            ))}
          </div>
        </div>

        {/* Light / Watering / Care */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filterGroups.map((group) => (
            <div key={group.key}>
              <p className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant mb-3">
                {t(`groups.${group.key}`)}
              </p>
              <div className="flex flex-wrap gap-2">
                {levelOptions[group.key].map((lvl) => (
                  <Pill
                    key={lvl.value}
                    label={tSafe(`level.${lvl.value}`, lvl.value)}
                    value={lvl.value}
                    groupKey={group.key}
                    active={filters[group.key].has(lvl.value)}
                    onClick={() => onToggleLevel(group.key, lvl.value)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Reset */}
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer inline-flex items-center gap-2 font-label-sm text-label-sm uppercase tracking-widest text-on-tertiary-container hover:underline w-fit transition-opacity hover:opacity-70"
          >
            <X size={13} />
            {t("reset", { count: activeCount })}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Toggle button ────────────────────────────────────────── */
export function FilterToggleButton({ open, onClick, activeCount }) {
  const ref = useRef(null);
  const t = useTranslations("Filter");

  const handleClick = () => {
    pop(ref.current);
    onClick();
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      className={[
        "cursor-pointer relative flex items-center gap-2 px-5 py-2.5 border",
        "font-label-sm text-label-sm uppercase tracking-wider",
        "transition-all duration-200 select-none",
        open
          ? "bg-primary text-white border-primary shadow-lg"
          : "border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary hover:bg-surface-container-low",
      ].join(" ")}
    >
      <SlidersHorizontal size={15} />
      {t("filter")}
      {activeCount > 0 && (
        <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-on-tertiary-container text-white text-[9px] font-bold">
          {activeCount}
        </span>
      )}
    </button>
  );
}