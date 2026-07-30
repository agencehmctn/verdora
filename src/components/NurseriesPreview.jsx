"use client";

// src/components/NurseriesPreview.jsx
// Section « Pépinières » de la home (N° 02).
//
// La mise en forme du rail et des fiches vit dans globals.css, bloc
// « FICHES PÉPINIÈRES ». Ici on ne garde que la structure et la logique.
// Raison : la plaque du logo n'a aucune hauteur de contenu (l'image est
// en position absolue), donc sa hauteur dépendait d'un seul utilitaire
// Tailwind — quand il ne compilait pas, le logo disparaissait.
//
// Les classes Tailwind restantes ne servent qu'à la grille de section et
// à la colonne éditoriale, où rien de critique ne dépend d'elles.
//
// ⚠️ Deux pièges à ne pas réintroduire :
//   1. PAS de `sticky` sur la colonne éditoriale : la <section> a
//      `overflow-hidden`, ce qui casse position:sticky et fait chevaucher
//      la colonne par-dessus le rail.
//   2. Les flèches ne s'affichent QUE si le rail déborde (`canScroll`) :
//      avec 2 cartes sur grand écran, il n'y a rien à faire défiler.
//
// Données : getFeaturedNurseries() dans @/lib/nurseries-data, qui projette
// l'identifiant Sanity sous le nom `id` (et non `_id`).

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Reveal from "@/components/Reveal";
import { SpecimenTag } from "@/components/SpecDot";

// Libellés des 24 gouvernorats — mêmes clés que le select de NurseryForm.
const GOV_LABELS = {
  tunis: { fr: "Tunis", ar: "تونس" },
  ariana: { fr: "Ariana", ar: "أريانة" },
  "ben-arous": { fr: "Ben Arous", ar: "بن عروس" },
  manouba: { fr: "Manouba", ar: "منوبة" },
  nabeul: { fr: "Nabeul", ar: "نابل" },
  zaghouan: { fr: "Zaghouan", ar: "زغوان" },
  bizerte: { fr: "Bizerte", ar: "بنزرت" },
  beja: { fr: "Béja", ar: "باجة" },
  jendouba: { fr: "Jendouba", ar: "جندوبة" },
  kef: { fr: "Le Kef", ar: "الكاف" },
  siliana: { fr: "Siliana", ar: "سليانة" },
  sousse: { fr: "Sousse", ar: "سوسة" },
  monastir: { fr: "Monastir", ar: "المنستير" },
  mahdia: { fr: "Mahdia", ar: "المهدية" },
  sfax: { fr: "Sfax", ar: "صفاقس" },
  kairouan: { fr: "Kairouan", ar: "القيروان" },
  kasserine: { fr: "Kasserine", ar: "القصرين" },
  "sidi-bouzid": { fr: "Sidi Bouzid", ar: "سيدي بوزيد" },
  gabes: { fr: "Gabès", ar: "قابس" },
  medenine: { fr: "Médenine", ar: "مدنين" },
  tataouine: { fr: "Tataouine", ar: "تطاوين" },
  gafsa: { fr: "Gafsa", ar: "قفصة" },
  tozeur: { fr: "Tozeur", ar: "توزر" },
  kebili: { fr: "Kébili", ar: "قبلي" },
};

export default function NurseriesPreview({
  nurseries = [],
  totalCount,
  governorateCount,
  sectionNumber = 2,
}) {
  const t = useTranslations("Home");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const railRef = useRef(null);
  const [rail, setRail] = useState({ canScroll: false, start: true, end: false });

  const pick = (fr, ar) => (isRtl && ar ? ar : fr);

  const govLabel = (key) => {
    if (!key) return null;
    const entry = GOV_LABELS[key];
    if (!entry) return key;
    return isRtl ? entry.ar : entry.fr;
  };

  // Array.from évite de couper un caractère multi-octets (arabe, emoji).
  const monogram = (name) => (name ? Array.from(name.trim())[0] : "?");

  // En RTL, scrollLeft est négatif : on raisonne en valeur absolue.
  const updateRail = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    setRail({
      canScroll: max > 8,
      start: x <= 4,
      end: max <= 4 || x >= max - 4,
    });
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    updateRail();
    el.addEventListener("scroll", updateRail, { passive: true });

    // Le rail se redimensionne aussi sans resize de la fenêtre : colonne
    // éditoriale qui se replie, polices chargées, images décodées.
    const ro = new ResizeObserver(updateRail);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);

    return () => {
      el.removeEventListener("scroll", updateRail);
      ro.disconnect();
    };
  }, [updateRail, nurseries.length]);

  const scrollByCard = (dir) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector("[data-nursery-card]");
    // Le gap change au breakpoint : le lire plutôt que le figer.
    const cs = getComputedStyle(el);
    const gap = parseFloat(cs.columnGap || cs.gap) || 16;
    const step = card ? card.offsetWidth + gap : el.clientWidth * 0.85;
    el.scrollBy({ left: dir * step * (isRtl ? -1 : 1), behavior: "smooth" });
  };

  if (!nurseries.length) return null;

  const nurseryCount = totalCount || nurseries.length;
  const govCount =
    governorateCount ||
    new Set(nurseries.map((n) => n.governorate).filter(Boolean)).size;

  // Moins de trois fiches : rien à faire défiler, donc on rééquilibre la
  // grille pour réduire le vide à droite — sans grossir les cartes.
  const fillRow = nurseries.length <= 2;

  return (
    <section className="relative py-16 sm:py-20 md:py-28 bg-surface-container-low overflow-hidden">
      {/* Filigrane de points — motif récurrent des planches d'herbier */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(5,25,14,0.06) 1px, transparent 0)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 lg:gap-gutter items-start">
          {/* ── Colonne éditoriale ── (pas de sticky, cf. piège n° 1) */}
          <Reveal className={`${fillRow ? "lg:col-span-5" : "lg:col-span-4"} min-w-0`}>
            <SpecimenTag n={sectionNumber} label={t("nurseriesEyebrow")} />

            <h2 className="section-title text-[clamp(1.5rem,5vw,2.2rem)] mt-4 mb-6">
              {t("nurseriesTitle")}
            </h2>

            {/* Compteurs. flex-wrap : sur 320px les deux blocs passent à la
                ligne au lieu de déborder. */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-outline-variant/60 pt-5">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display-lg text-[clamp(1.4rem,4.4vw,1.9rem)] font-light text-primary tabular-nums leading-none">
                  {String(nurseryCount).padStart(2, "0")}
                </span>
                <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.18em] text-on-surface-variant leading-tight">
                  {t("nurseriesStatNurseries", { count: nurseryCount })}
                </span>
              </div>

              <span className="hidden sm:block h-8 w-px bg-outline-variant" />

              <div className="flex items-baseline gap-2.5">
                <span className="font-display-lg text-[clamp(1.4rem,4.4vw,1.9rem)] font-light text-primary tabular-nums leading-none">
                  {String(govCount).padStart(2, "0")}
                </span>
                <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.18em] text-on-surface-variant leading-tight">
                  {t("nurseriesStatGovernorates", { count: govCount })}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-7">
              <Link href="/marketplace" className="nursery-link group">
                {t("nurseriesCta")}
                <ArrowRight
                  size={13}
                  aria-hidden="true"
                  className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform"
                />
              </Link>

              {rail.canScroll && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollByCard(-1)}
                    disabled={rail.start}
                    aria-label={t("nurseriesPrev")}
                    className="nursery-arrow"
                  >
                    <ChevronLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollByCard(1)}
                    disabled={rail.end}
                    aria-label={t("nurseriesNext")}
                    className="nursery-arrow"
                  >
                    <ChevronRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
                  </button>
                </div>
              )}
            </div>
          </Reveal>

          {/* ── Rail de fiches ── z-10 : toujours au-dessus de la colonne */}
          <div
            className={`${fillRow ? "lg:col-span-7" : "lg:col-span-8"} min-w-0 relative z-10`}
          >
            <div ref={railRef} className="nursery-rail">
              {nurseries.map((n, i) => {
                const nurseryId = n.id ?? n._id;
                const name = pick(n.name, n.nameAr);
                const city = pick(n.city, n.cityAr);
                const gov = govLabel(n.governorate);
                const preview = n.offers || [];
                const extra = Math.max(0, (n.offersCount || 0) - preview.length);

                return (
                  <Reveal key={nurseryId} delay={Math.min(i, 3) * 0.08}>
                    <article data-nursery-card className="h-full">
                      <Link href={`/marketplace/${nurseryId}`} className="nursery-card">
                        {/* ── Plaque du logo (bord à bord) ── */}
                        <div className="nursery-card__plate">
                          {n.imageUrl ? (
                            <Image
                              src={n.imageUrl}
                              alt=""
                              fill
                              sizes="(min-width: 1280px) 272px, (min-width: 768px) 244px, 70vw"
                              className="nursery-card__logo"
                            />
                          ) : (
                            <span aria-hidden="true" className="nursery-card__monogram">
                              {monogram(name)}
                            </span>
                          )}
                        </div>

                        {/* ── Corps ── */}
                        <div className="nursery-card__body">
                          <h3 className="nursery-card__name">{name}</h3>

                          <div className="nursery-card__meta">
                            {(city || gov) && (
                              <span className="nursery-card__place">
                                <MapPin size={11} aria-hidden="true" />
                                <span>{[city, gov].filter(Boolean).join(" · ")}</span>
                              </span>
                            )}

                            {/* « Retrait sur place » vaut mieux qu'un silence */}
                            <span
                              className={`nursery-card__badge${
                                n.delivery ? " nursery-card__badge--delivery" : ""
                              }`}
                            >
                              {n.delivery ? (
                                <>
                                  <Truck size={10} aria-hidden="true" />
                                  {t("nurseriesDelivery")}
                                </>
                              ) : (
                                <>
                                  <Store size={10} aria-hidden="true" />
                                  {t("nurseriesPickup")}
                                </>
                              )}
                            </span>
                          </div>

                          <span aria-hidden="true" className="nursery-card__rule" />

                          {preview.length > 0 ? (
                            <div className="nursery-card__offers">
                              <div className="nursery-card__thumbs">
                                {preview.map((o, idx) => (
                                  <span
                                    key={o.id ?? o._id ?? idx}
                                    title={o.name || undefined}
                                    className="nursery-card__thumb"
                                  >
                                    {o.imageUrl ? (
                                      /* <img> volontaire : des vignettes de
                                         26px ne justifient pas next/image. */
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img src={o.imageUrl} alt="" loading="lazy" />
                                    ) : (
                                      <Sprout size={12} aria-hidden="true" />
                                    )}
                                  </span>
                                ))}
                                {extra > 0 && (
                                  <span className="nursery-card__thumb nursery-card__thumb--more">
                                    +{extra}
                                  </span>
                                )}
                              </div>

                              <span className="nursery-card__count">
                                <span className="nursery-card__count-label">
                                  {t("nurseriesOffersCount", { count: n.offersCount || 0 })}
                                </span>
                                {n.minPrice != null && (
                                  <span className="nursery-card__count-price">
                                    {t("nurseriesFromPrice", { price: n.minPrice })}
                                  </span>
                                )}
                              </span>
                            </div>
                          ) : (
                            /* Pas encore d'offre : garder le rythme de la pile
                               plutôt qu'une ligne de texte seule. */
                            <div className="nursery-card__offers">
                              <div className="nursery-card__thumbs">
                                {[0, 1, 2].map((idx) => (
                                  <span
                                    key={idx}
                                    className="nursery-card__thumb nursery-card__thumb--empty"
                                  >
                                    <Sprout size={11} aria-hidden="true" />
                                  </span>
                                ))}
                              </div>
                              <span className="nursery-card__count-label">
                                {t("nurseriesEmptyHint")}
                              </span>
                            </div>
                          )}

                          <span className="nursery-card__cta">
                            {t("nurseriesVisit")}
                            <ArrowRight size={12} aria-hidden="true" className="rtl:-scale-x-100" />
                          </span>
                        </div>
                      </Link>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}