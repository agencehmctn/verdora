"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Sprout, Flower2, Scissors, Package } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { Link } from "@/i18n/navigation";
import {
  CLIMATE_ZONES,
  getCalendarFor,
} from "@/lib/planting-calendar";
import { useFavorites } from "@/context/FavoritesContext";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const ACTION_ICON = {
  semis: Sprout,
  plantation: Flower2,
  taille: Scissors,
  recolte: Package,
};

export default function PlantingCalendarView({ initialZone = "littoral" }) {
  const t = useTranslations("Calendar");
  const { favoriteCount } = useFavorites();
  const [zone, setZone] = useState(initialZone);
  const currentMonth = new Date().getMonth() + 1;
  const [activeMonth, setActiveMonth] = useState(currentMonth);

  const entries = getCalendarFor(zone, activeMonth);

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />
      <main>
        {/* ── En-tête ── */}
        <section className="pt-32 pb-16 md:pt-40 md:pb-20 bg-primary-container">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <Reveal className="max-w-2xl">
              <span className="font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.28em] text-on-primary-container">
                {t("eyebrow")}
              </span>
              <h1 className="font-display-lg text-[2rem] md:text-[3rem] font-light tracking-[-0.02em] text-primary-fixed mt-4 mb-5">
                {t("title")}
              </h1>
              <p className="text-on-primary-container text-body-md leading-relaxed">
                {t("description")}
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── Sélecteur de zone ── */}
        <section className="py-10 bg-white border-b border-outline-variant">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <p className="font-label-sm text-[10px] uppercase tracking-[0.2em] text-secondary mb-4">
              {t("zoneLabel")}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {CLIMATE_ZONES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZone(z)}
                  aria-pressed={zone === z}
                  className={`px-5 py-2.5 font-label-sm text-[11px] uppercase tracking-[0.14em] border transition-all ${
                    zone === z
                      ? "bg-primary text-white border-primary"
                      : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                  }`}
                >
                  {t(`zones.${z}`)}
                </button>
              ))}
            </div>
            <p className="text-on-surface-variant font-body-md text-body-sm mt-4">
              {t(`zoneDesc.${zone}`)}
            </p>
          </div>
        </section>

        {/* ── Ruban des mois ── */}
        <section className="py-8 bg-background sticky top-20 z-30 border-b border-outline-variant/50">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {MONTHS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setActiveMonth(m)}
                  aria-pressed={activeMonth === m}
                  className={`shrink-0 px-4 py-2 font-label-sm text-[11px] uppercase tracking-[0.12em] border transition-all ${
                    activeMonth === m
                      ? "bg-on-tertiary-container text-white border-on-tertiary-container"
                      : m === currentMonth
                      ? "border-primary text-primary"
                      : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
                  }`}
                >
                  {t(`months.${m}`)}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── Entrées du mois ── */}
        <section className="py-16 md:py-24 bg-white">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            {entries.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                {entries.map((entry, i) => {
                  const Icon = ACTION_ICON[entry.action] || Sprout;
                  const card = (
                    <div className="group h-full bg-white border border-outline-variant hover:border-primary hover:shadow-lg transition-all p-7 flex flex-col">
                      <div className="flex items-center justify-between mb-5">
                        <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-container text-on-tertiary-container">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="font-label-sm text-[9px] uppercase tracking-[0.18em] text-secondary">
                          {t(`actions.${entry.action}`)}
                        </span>
                      </div>
                      <h3 className="font-headline-md text-[1.2rem] font-light text-primary leading-tight mb-2">
                        {t(`crops.${entry.key}.name`)}
                      </h3>
                      <p className="text-on-surface-variant font-body-md text-body-sm leading-relaxed flex-grow">
                        {t(`crops.${entry.key}.tip`)}
                      </p>
                      {entry.plantId && (
                        <span className="inline-flex items-center gap-2 mt-5 font-label-sm text-[10px] uppercase tracking-[0.16em] text-primary border-b border-primary pb-1 self-start group-hover:gap-3 transition-all">
                          {t("viewPlant")}
                          <ArrowRight size={13} aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  );

                  return (
                    <Reveal key={`${entry.key}-${i}`} delay={i * 0.06}>
                      {entry.plantId ? (
                        <Link href={`/plant/${entry.plantId}`} className="block h-full">
                          {card}
                        </Link>
                      ) : (
                        card
                      )}
                    </Reveal>
                  );
                })}
              </div>
            ) : (
              <Reveal>
                <p className="text-on-surface-variant font-body-md text-body-sm py-10 text-center">
                  {t("empty")}
                </p>
              </Reveal>
            )}
          </div>
        </section>

        {/* ── CTA vers le marketplace ── */}
        <section className="py-20 md:py-28 bg-primary-container text-center">
          <Reveal className="px-6 max-w-2xl mx-auto">
            <h2 className="font-display-lg text-[1.5rem] md:text-[2rem] font-light text-primary-fixed mb-6">
              {t("ctaTitle")}
            </h2>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 px-9 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition shadow-md"
            >
              {t("ctaButton")}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}