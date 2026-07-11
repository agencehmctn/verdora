"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useTranslations, useFormatter } from "next-intl";
import { Droplet, Trash2, Sprout, ArrowRight, Calendar } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { Link } from "@/i18n/navigation";
import { useGarden } from "@/hooks/useGarden";
import { getWateringStatus } from "@/lib/garden-storage";
import { useFavorites } from "@/context/FavoritesContext";

const INTERVAL_OPTIONS = [3, 5, 7, 10, 14, 21];

// Chaque statut a une couleur de texte/fond ET une couleur d'anneau
// (variable CSS déjà présente dans le système de design du site).
const STATUS_STYLES = {
  overdue: {
    badge: "bg-red-50 text-red-700",
    ring: "#DC2626", // red-600
  },
  today: {
    badge: "bg-amber-50 text-amber-700",
    ring: "#D97706", // amber-600
  },
  soon: {
    badge: "bg-amber-50/60 text-amber-700",
    ring: "#D97706",
  },
  ok: {
    badge: "bg-primary-container text-on-tertiary-container",
    ring: "var(--color-on-tertiary-container, #2F5233)",
  },
};

// ── Anneau d'arrosage ──────────────────────────────────────
// Jauge circulaire : se remplit à mesure que le prochain
// arrosage approche. C'est la lecture rapide de toute la carte.
function WateringRing({ entry, dueInDays, status }) {
  const size = 56;
  const stroke = 3.5;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  const interval = entry.intervalDays || 7;
  const fraction = Math.min(1, Math.max(0, 1 - dueInDays / interval));
  const offset = circumference * (1 - fraction);
  const ring = STATUS_STYLES[status].ring;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-outline-variant/40"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-[stroke-dashoffset] duration-700 ease-out ${
            status === "overdue" ? "animate-pulse" : ""
          }`}
        />
      </svg>
      <Droplet
        size={16}
        className="absolute inset-0 m-auto"
        style={{ color: ring }}
        strokeWidth={2.2}
      />
    </div>
  );
}

function GardenCard({ entry, onWater, onRemove, onInterval, t }) {
  // eslint-disable-next-line react-hooks/purity
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const { dueInDays, status } = getWateringStatus(entry, now);
  const format = useFormatter();

  const statusText =
    status === "overdue"
      ? t("status.overdue", { count: Math.abs(dueInDays) })
      : status === "today"
      ? t("status.today")
      : t("status.inDays", { count: dueInDays });

  const dateOpts = { day: "numeric", month: "short" };
  const lastWateredLabel = format.dateTime(new Date(entry.lastWatered), dateOpts);
  const nextDueLabel = format.dateTime(
    new Date(entry.lastWatered + entry.intervalDays * 86_400_000),
    dateOpts
  );

  const imgSrc = entry.imageUrl
    ? entry.imageUrl
    : entry.image
    ? `/images/${entry.image}.webp`
    : "/images/lavender.webp";

  return (
    <div className="group bg-white border border-outline-variant/40 rounded-2xl hover:border-on-tertiary-container hover:shadow-lg transition-all flex flex-col overflow-hidden">
      <div className="flex gap-4 p-5">
        <Link
          href={`/plant/${entry.plantId}`}
          className="relative w-20 h-20 shrink-0 overflow-hidden rounded-xl bg-surface-container-low"
        >
          <Image
            src={imgSrc}
            alt={entry.name}
            fill
            sizes="80px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        <div className="flex-grow min-w-0">
          <Link href={`/plant/${entry.plantId}`}>
            <h3 className="font-headline-md text-[1.1rem] font-light text-primary leading-tight truncate hover:text-on-tertiary-container transition-colors">
              {entry.name}
            </h3>
          </Link>
          <span
            className={`inline-flex items-center mt-2 px-3 py-1 rounded-full font-label-sm text-[10px] uppercase tracking-[0.14em] ${STATUS_STYLES[status].badge}`}
          >
            {statusText}
          </span>

          <div className="flex flex-col gap-1 mt-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] whitespace-nowrap">
              <Calendar size={11} className="text-on-surface-variant/50 shrink-0" aria-hidden="true" />
              <span className="text-on-surface-variant/60">{t("lastWateredLabel")}</span>
              <span className="text-on-surface-variant font-medium">{lastWateredLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] whitespace-nowrap">
              <Calendar size={11} className="text-on-surface-variant/50 shrink-0" aria-hidden="true" />
              <span className="text-on-surface-variant/60">{t("nextWateringLabel")}</span>
              <span className="text-on-surface-variant font-medium">{nextDueLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 shrink-0">
          <WateringRing entry={entry} dueInDays={dueInDays} status={status} />
          <button
            type="button"
            onClick={() => onRemove(entry.id)}
            aria-label={t("remove")}
            className="text-on-surface-variant/60 hover:text-red-600 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Réglage du rythme */}
      <div className="px-5 pb-4">
        <label className="font-label-sm text-[10px] uppercase tracking-[0.14em] text-secondary">
          {t("intervalLabel")}
        </label>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {INTERVAL_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onInterval(entry.id, d)}
              aria-pressed={entry.intervalDays === d}
              className={`px-3 py-1.5 rounded-full font-label-sm text-[10px] border transition-all ${
                entry.intervalDays === d
                  ? "bg-primary text-white border-primary"
                  : "border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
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
        className="mt-auto flex items-center justify-center gap-2 py-3.5 bg-on-tertiary-container text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:brightness-110 active:scale-[0.99] transition-all"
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

  const sorted = [...garden].sort((a, b) => {
    const da = getWateringStatus(a).dueInDays;
    const db = getWateringStatus(b).dueInDays;
    return da - db;
  });

  const overdueCount = sorted.filter(
    (e) => getWateringStatus(e).status === "overdue"
  ).length;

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
              <p className="text-on-primary-container text-body-md leading-relaxed max-w-xl">
                {t("description")}
              </p>
              {ready && overdueCount > 0 && (
                <span className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-red-50 text-red-700 font-label-sm text-[11px] uppercase tracking-[0.14em]">
                  <Droplet size={13} />
                  {t("overdueSummary", { count: overdueCount })}
                </span>
              )}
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