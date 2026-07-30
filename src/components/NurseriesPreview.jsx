"use client";

// src/components/NurseriesPreview.jsx
// Section « Pépinières » de la home (N° 02).
//
// Parti pris : ni un Bento, ni une grille produits — un rail éditorial.
//   • Colonne gauche : étiquette de spécimen, titre, compteurs, CTA
//     marketplace, flèches du rail.
//   • Rail horizontal de fiches, à défilement par cran (snap), bord à
//     bord sur mobile.
//
// Tête de carte : la photo si elle existe, sinon une PLAQUE MONOGRAMME
// (aplat vert + initiale du nom + pastille feuille). Une pépinière sans
// photo garde ainsi une identité visuelle au lieu d'un carré gris.
//
// Corps de carte : nom, puis un bloc méta TOUJOURS visible —
//   • ville · gouvernorat (traduit ici, cf. GOV_LABELS)
//   • pastille livraison / retrait sur place
// Ces infos étaient auparavant en surimpression sur la photo, donc
// invisibles pour une fiche sans image.
//
// ⚠️ Trois pièges corrigés, à ne pas réintroduire :
//   1. `shrink-0` sur le bloc média. Le <Link> est `flex flex-col h-full` :
//      sans shrink-0, flexbox écrase un enfant à hauteur fixe jusqu'à 0
//      dès que le corps dépasse — la photo ET le monogramme disparaissent.
//   2. PAS de `sticky` sur la colonne éditoriale : la <section> a
//      `overflow-hidden`, ce qui casse position:sticky et fait chevaucher
//      la colonne par-dessus le rail (bouton et flèches sous les cartes).
//   3. Les flèches ne s'affichent QUE si le rail déborde (`canScroll`) :
//      avec 2 cartes sur grand écran, il n'y a rien à faire défiler.
//
// Données : getFeaturedNurseries() dans @/lib/nurseries-data, qui projette
// l'identifiant Sanity sous le nom `id` (et non `_id`). Le `?? _id` en
// tête de boucle n'est qu'un garde-fou si la projection changeait.

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  MapPin,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Reveal from "@/components/Reveal";
import { SpecDot, SpecimenTag } from "@/components/SpecDot";

// Libellés des 24 gouvernorats — mêmes clés que le select de NurseryForm.
// Table locale volontaire : la section n'a besoin que de ces langues et
// ça évite d'inventer 24 clés i18n. Si MarketplaceView a déjà son propre
// namespace de gouvernorats, remplace `govLabel` par un `t()`.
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
  // canScroll : le rail déborde-t-il ? Sinon, pas de flèches du tout.
  const [rail, setRail] = useState({ canScroll: false, start: true, end: false });

  // Repli FR quand le champ arabe est vide (même règle que HomeView).
  const pick = (fr, ar) => (isRtl && ar ? ar : fr);

  // Libellé du gouvernorat dans la langue courante ; si la clé est
  // inconnue (ajout futur), on affiche la clé brute plutôt que rien.
  const govLabel = (key) => {
    if (!key) return null;
    const entry = GOV_LABELS[key];
    if (!entry) return key;
    return isRtl ? entry.ar : entry.fr;
  };

  // Initiale du monogramme. Array.from évite de couper un caractère
  // multi-octets (arabe, emoji) en deux.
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
    window.addEventListener("resize", updateRail);
    return () => {
      el.removeEventListener("scroll", updateRail);
      window.removeEventListener("resize", updateRail);
    };
  }, [updateRail, nurseries.length]);

  const scrollByCard = (dir) => {
    const el = railRef.current;
    if (!el) return;
    const card = el.querySelector("[data-nursery-card]");
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step * (isRtl ? -1 : 1), behavior: "smooth" });
  };

  if (!nurseries.length) return null;

  const nurseryCount = totalCount || nurseries.length;
  const govCount =
    governorateCount ||
    new Set(nurseries.map((n) => n.governorate).filter(Boolean)).size;

  const arrowBtn =
    "inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-surface-container-lowest text-primary transition-all duration-300 hover:border-on-tertiary-container hover:bg-on-tertiary-container hover:text-white disabled:opacity-30 disabled:pointer-events-none";

  return (
    <section className="relative py-20 md:py-32 bg-surface-container-low overflow-hidden">
      {/* Filigrane de points — motif récurrent des « planches d'herbier » */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(5,25,14,0.06) 1px, transparent 0)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="relative px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-gutter items-start">
          {/* ── Colonne éditoriale ──
              Pas de sticky : cf. piège n° 2 en tête de fichier. */}
          <Reveal className="lg:col-span-4">
            <SpecimenTag n={sectionNumber} label={t("nurseriesEyebrow")} />

            <h2 className="font-display-lg text-[1.5rem] md:text-[2.2rem] lg:text-[2.4rem] font-light tracking-[-0.02em] text-primary mt-4 md:mt-5 mb-4 md:mb-5">
              {t("nurseriesTitle")}
            </h2>
            <p className="text-on-surface-variant font-body-md text-body-md leading-relaxed max-w-md">
              {t("nurseriesDescription")}
            </p>

            {/* Compteurs — même grammaire que les stats du hero */}
            <div className="flex items-center gap-8 md:gap-10 border-t border-outline-variant/60 pt-5 mt-8">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display-lg text-[1.6rem] md:text-[2rem] font-light text-primary tabular-nums leading-none">
                  {String(nurseryCount).padStart(2, "0")}
                </span>
                <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-on-surface-variant leading-tight">
                  {t("nurseriesStatNurseries", { count: nurseryCount })}
                </span>
              </div>

              <span className="h-8 w-px bg-outline-variant" />

              <div className="flex items-baseline gap-2.5">
                <span className="font-display-lg text-[1.6rem] md:text-[2rem] font-light text-primary tabular-nums leading-none">
                  {String(govCount).padStart(2, "0")}
                </span>
                <span className="font-label-sm text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-on-surface-variant leading-tight">
                  {t("nurseriesStatGovernorates", { count: govCount })}
                </span>
              </div>
            </div>

            {/* CTA + flèches. `flex-wrap` : sur mobile étroit, les flèches
                passent à la ligne au lieu de comprimer le bouton. */}
            <div className="flex flex-wrap items-center gap-4 mt-8">
              <Link
                href="/marketplace"
                className="group inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 min-h-[48px] bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.2em] hover:bg-on-tertiary-container transition-colors duration-300 shadow-[0_10px_30px_-12px_rgba(5,25,14,0.5)]"
              >
                {t("nurseriesCta")}
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform"
                />
              </Link>

              {/* Affichées à toutes les tailles, mais seulement quand il y
                  a réellement de quoi faire défiler. */}
              {rail.canScroll && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollByCard(-1)}
                    disabled={rail.start}
                    aria-label={t("nurseriesPrev")}
                    className={arrowBtn}
                  >
                    <ChevronLeft size={17} aria-hidden="true" className="rtl:-scale-x-100" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollByCard(1)}
                    disabled={rail.end}
                    aria-label={t("nurseriesNext")}
                    className={arrowBtn}
                  >
                    <ChevronRight size={17} aria-hidden="true" className="rtl:-scale-x-100" />
                  </button>
                </div>
              )}
            </div>
          </Reveal>

          {/* ── Rail de fiches ──
              `relative z-10` : ceinture et bretelles pour que les cartes
              passent toujours au-dessus de la colonne éditoriale. */}
          <div className="lg:col-span-8 min-w-0 relative z-10">
            <div
              ref={railRef}
              className="flex items-stretch gap-4 md:gap-5 overflow-x-auto snap-x snap-mandatory
                         -mx-6 px-6 lg:mx-0 lg:px-0 py-4
                         [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {nurseries.map((n, i) => {
                // Identifiant normalisé : `id` (projection actuelle), avec
                // repli sur `_id` au cas où la projection changerait.
                const nurseryId = n.id ?? n._id;
                const name = pick(n.name, n.nameAr);
                const city = pick(n.city, n.cityAr);
                const gov = govLabel(n.governorate);
                const preview = n.offers || [];
                const extra = Math.max(0, (n.offersCount || 0) - preview.length);

                return (
                  <Reveal
                    key={nurseryId}
                    delay={Math.min(i, 3) * 0.08}
                    className="shrink-0 snap-start w-[84vw] sm:w-[340px] lg:w-[358px]"
                  >
                    <article data-nursery-card className="h-full">
                      <Link
                        href={`/marketplace/${nurseryId}`}
                        className="group flex flex-col h-full bg-surface-container-lowest border border-outline-variant/50 overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:border-on-tertiary-container/40 hover:shadow-[0_30px_70px_-35px_rgba(5,25,14,0.55)]"
                      >
                        {/* ── Tête : photo, ou plaque monogramme ──
                            shrink-0 OBLIGATOIRE : cf. piège n° 1. */}
                        <div className="relative shrink-0 h-[200px] md:h-[215px] overflow-hidden bg-primary">
                          {n.imageUrl ? (
                            <>
                              <Image
                                src={n.imageUrl}
                                alt=""
                                fill
                                sizes="(min-width: 1024px) 358px, (min-width: 640px) 340px, 84vw"
                                className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-primary/55 via-transparent to-transparent" />
                            </>
                          ) : (
                            <>
                              {/* Texture de points — cohérente avec
                                  l'Assistant et la tuile potager. */}
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 opacity-[0.07]"
                                style={{
                                  backgroundImage:
                                    "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
                                  backgroundSize: "22px 22px",
                                }}
                              />
                              <Sprout
                                size={165}
                                strokeWidth={0.9}
                                aria-hidden="true"
                                className="absolute -right-9 -bottom-9 text-secondary-fixed-dim opacity-[0.13] group-hover:opacity-20 group-hover:-rotate-6 transition-all duration-700"
                              />
                              {/* Plaque monogramme */}
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 flex items-center justify-center"
                              >
                                <span className="relative flex items-center justify-center w-[86px] h-[86px] rounded-full border border-white/25 bg-white/[0.07] backdrop-blur-[2px] transition-transform duration-500 group-hover:scale-105">
                                  <span className="font-display-lg text-[2.4rem] font-light leading-none text-white/90">
                                    {monogram(name)}
                                  </span>
                                  {/* Pastille feuille — signature discrète */}
                                  <span className="absolute -bottom-1 -end-1 flex items-center justify-center w-7 h-7 rounded-full bg-on-tertiary-container ring-2 ring-primary">
                                    <Leaf size={13} className="text-white" />
                                  </span>
                                </span>
                              </span>
                            </>
                          )}

                          {/* Liseré corail : rappelle la pastille de
                              signature, et sépare tête et corps. */}
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[3px] bg-on-tertiary-container"
                          />
                        </div>

                        {/* ── Corps ── */}
                        <div className="flex flex-col flex-grow p-5 md:p-6">
                          <h3 className="font-headline-md text-[1.15rem] md:text-[1.25rem] font-light text-primary leading-snug line-clamp-2">
                            {name}
                          </h3>

                          {/* Bloc méta — toujours visible, photo ou non */}
                          <div className="flex flex-col gap-2.5 mt-3.5">
                            {(city || gov) && (
                              <span className="inline-flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-[0.16em] text-on-surface-variant min-w-0">
                                <MapPin size={12} aria-hidden="true" className="shrink-0 text-secondary" />
                                <span className="truncate">
                                  {[city, gov].filter(Boolean).join(" · ")}
                                </span>
                              </span>
                            )}

                            {/* Livraison : pastille corail si oui, neutre
                                si non — l'info « retrait sur place » vaut
                                mieux qu'un silence. */}
                            <span
                              className={`inline-flex self-start items-center gap-1.5 px-2.5 py-1 border font-label-sm text-[9px] uppercase tracking-[0.14em] ${
                                n.delivery
                                  ? "border-on-tertiary-container/40 bg-tertiary-fixed text-on-tertiary-container"
                                  : "border-outline-variant text-on-surface-variant"
                              }`}
                            >
                              {n.delivery ? (
                                <>
                                  <Truck size={11} aria-hidden="true" />
                                  {t("nurseriesDelivery")}
                                </>
                              ) : (
                                <>
                                  <Store size={11} aria-hidden="true" />
                                  {t("nurseriesPickup")}
                                </>
                              )}
                            </span>
                          </div>

                          {/* Trait corail qui s'étire au survol */}
                          <span
                            aria-hidden="true"
                            className="block h-px w-8 bg-on-tertiary-container/70 mt-5 mb-5 group-hover:w-16 transition-all duration-500"
                          />

                          {/* Hint des offres */}
                          {preview.length > 0 ? (
                            <div className="flex items-center gap-3.5">
                              <div className="flex items-center shrink-0">
                                {preview.map((o, idx) => (
                                  <span
                                    key={o.id ?? o._id ?? idx}
                                    /* marginInlineStart : superposition
                                       correcte aussi en RTL, ce que
                                       -space-x-* ne fait pas. */
                                    style={{ marginInlineStart: idx === 0 ? 0 : -10 }}
                                    title={o.name || undefined}
                                    className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-surface-container-lowest bg-surface-container-low flex items-center justify-center text-outline-variant"
                                  >
                                    {o.imageUrl ? (
                                      /* <img> volontaire : 3 vignettes de 36px
                                         par carte ne justifient pas autant
                                         de requêtes d'optimisation. */
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={o.imageUrl}
                                        alt=""
                                        loading="lazy"
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <Sprout size={14} aria-hidden="true" />
                                    )}
                                  </span>
                                ))}
                                {extra > 0 && (
                                  <span
                                    style={{ marginInlineStart: -10 }}
                                    className="relative w-9 h-9 rounded-full ring-2 ring-surface-container-lowest bg-primary text-white flex items-center justify-center font-label-sm text-[10px] tabular-nums"
                                  >
                                    +{extra}
                                  </span>
                                )}
                              </div>

                              <span className="flex flex-col leading-tight min-w-0">
                                <span className="font-label-sm text-[9px] uppercase tracking-[0.18em] text-on-surface-variant truncate">
                                  {t("nurseriesOffersCount", { count: n.offersCount || 0 })}
                                </span>
                                {n.minPrice != null && (
                                  <span className="font-headline-md text-[0.95rem] font-light text-primary tabular-nums truncate">
                                    {t("nurseriesFromPrice", { price: n.minPrice })}
                                  </span>
                                )}
                              </span>
                            </div>
                          ) : (
                            /* Pas encore d'offre : on garde le rythme de la
                               pile (3 cercles pointillés) plutôt qu'une
                               ligne de texte seule, qui ferait « vide ». */
                            <div className="flex items-center gap-3.5">
                              <div className="flex items-center shrink-0">
                                {[0, 1, 2].map((idx) => (
                                  <span
                                    key={idx}
                                    style={{ marginInlineStart: idx === 0 ? 0 : -10 }}
                                    className="relative w-9 h-9 rounded-full border border-dashed border-outline-variant bg-surface-container-low flex items-center justify-center text-outline-variant/60"
                                  >
                                    <Sprout size={13} aria-hidden="true" />
                                  </span>
                                ))}
                              </div>
                              <span className="font-label-sm text-[9px] uppercase tracking-[0.18em] text-on-surface-variant/80 leading-tight">
                                {t("nurseriesEmptyHint")}
                              </span>
                            </div>
                          )}

                          <span className="mt-auto pt-6 inline-flex items-center gap-2 font-label-sm text-[10px] uppercase tracking-[0.2em] text-primary group-hover:gap-3 transition-all">
                            {t("nurseriesVisit")}
                            <ArrowRight
                              size={13}
                              aria-hidden="true"
                              className="rtl:-scale-x-100"
                            />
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