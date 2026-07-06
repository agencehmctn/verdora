"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Droplet, Trash2, Sprout, ArrowRight, Clock } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { Link } from "@/i18n/navigation";
import { useGarden } from "@/hooks/useGarden";
import { getWateringStatus } from "@/lib/garden-storage";
import { useFavorites } from "@/context/FavoritesContext";

const INTERVAL_OPTIONS = [3, 5, 7, 10, 14, 21];

const STATUS_STYLES = {
  overdue: "bg-red-50 text-red-700 border-red-200",
  today: "bg-amber-50 text-amber-700 border-amber-200",
  soon: "bg-amber-50/60 text-amber-700 border-amber-100",
  ok: "bg-primary-container text-on-tertiary-container border-transparent",
};

function GardenCard({ entry, onWater, onRemove, onInterval, t }) {
  // eslint-disable-next-line react-hooks/purity
  const [now, setNow] = useState(Date.now());
  // Recalcule chaque minute pour que le statut reste juste sans reload
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const { dueInDays, status } = getWateringStatus(entry, now);

  const statusText =
    status === "overdue"
      ? t("status.overdue", { count: Math.abs(dueInDays) })
      : status === "today"
      ? t("status.today")
      : t("status.inDays", { count: dueInDays });

const imgSrc = entry.imageUrl
  ? entry.imageUrl
  : entry.image
  ? `/images/${entry.image}.webp`
  : "/images/lavender.webp";
  return (
    <div className="bg-white border border-outline-variant hover:shadow-lg transition-all flex flex-col">
      <div className="flex gap-4 p-5">
        <Link
          href={`/plant/${entry.plantId}`}
          className="relative w-20 h-20 shrink-0 overflow-hidden rounded-md bg-surface-container-low"
        >
          <Image src={imgSrc} alt={entry.name} fill sizes="80px" className="object-cover" />
        </Link>

        <div className="flex-grow min-w-0">
          <Link href={`/plant/${entry.plantId}`}>
            <h3 className="font-headline-md text-[1.1rem] font-light text-primary leading-tight truncate hover:text-on-tertiary-container transition-colors">
              {entry.name}
            </h3>
          </Link>
          <span
            className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 border font-label-sm text-[10px] uppercase tracking-[0.1em] ${STATUS_STYLES[status]}`}
          >
            <Clock size={11} aria-hidden="true" />
            {statusText}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onRemove(entry.id)}
          aria-label={t("remove")}
          className="self-start text-on-surface-variant hover:text-red-600 transition-colors p-1"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Réglage du rythme */}
      <div className="px-5 pb-3">
        <label className="font-label-sm text-[10px] uppercase tracking-[0.12em] text-secondary">
          {t("intervalLabel")}
        </label>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {INTERVAL_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onInterval(entry.id, d)}
              aria-pressed={entry.intervalDays === d}
              className={`px-3 py-1.5 font-label-sm text-[10px] border transition-all ${
                entry.intervalDays === d
                  ? "bg-primary text-white border-primary"
                  : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
              }`}
            >
              {t("everyNDays", { count: d })}
            </button>
          ))}
        </div>
      </div>

      {/* Action arrosage */}
      <button
        type="button"
        onClick={() => onWater(entry.id)}
        className="mt-auto flex items-center justify-center gap-2 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition"
      >
        <Droplet size={14} aria-hidden="true" />
        {t("markWatered")}
      </button>
    </div>
  );
}

export default function GardenView() {
  const t = useTranslations("Garden");
  const { favoriteCount } = useFavorites();
  const { garden, ready, water, remove, updateInterval } = useGarden();

  // Tri : les plus urgents en premier
  const sorted = [...garden].sort((a, b) => {
    const da = getWateringStatus(a).dueInDays;
    const db = getWateringStatus(b).dueInDays;
    return da - db;
  });

  return (
    <>
      <Navbar favoriteCount={favoriteCount} />
      <main>
        {/* En-tête */}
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

        {/* Contenu */}
        <section className="py-16 md:py-24 bg-white min-h-[40vh]">
          <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
            {!ready ? null : sorted.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                {sorted.map((entry, i) => (
                  <Reveal key={entry.id} delay={i * 0.06}>
                    <GardenCard
                      entry={entry}
                      onWater={water}
                      onRemove={remove}
                      onInterval={updateInterval}
                      t={t}
                    />
                  </Reveal>
                ))}
              </div>
            ) : (
              <Reveal className="text-center py-16 max-w-md mx-auto">
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-container text-on-tertiary-container mb-6">
                  <Sprout size={22} aria-hidden="true" />
                </span>
                <h2 className="font-headline-md text-[1.3rem] font-light text-primary mb-3">
                  {t("emptyTitle")}
                </h2>
                <p className="text-on-surface-variant font-body-md text-body-sm mb-8">
                  {t("emptyText")}
                </p>
                <Link
                  href="/collection"
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition shadow-md"
                >
                  {t("browseCollection")}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </Reveal>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}