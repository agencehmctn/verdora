"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Search, X, Truck, Leaf, RotateCcw } from "lucide-react";
import NurseryCard from "./NurseryCard";
import { filterByGovernorate } from "@/lib/nurseries-helpers";
import { countInStock } from "@/lib/nurseries";

// Vue principale du marketplace : reçoit les pépinières et les gouvernorats
// actifs en props (chargés côté serveur depuis Sanity).
export default function MarketplaceView({ nurseries = [], activeGovs = [] }) {
  const t = useTranslations("Marketplace");
  const tGov = useTranslations("Governorates");

  const [gov, setGov] = useState("all");
  const [query, setQuery] = useState("");
  const [deliveryOnly, setDeliveryOnly] = useState(false);

  // Compteur par gouvernorat : affiché dans la puce, calculé une seule fois.
  // Il ne bouge pas avec la recherche — c'est un repère, pas un résultat.
  const counts = useMemo(() => {
    const acc = {};
    for (const g of activeGovs) acc[g] = filterByGovernorate(nurseries, g).length;
    return acc;
  }, [nurseries, activeGovs]);

  const totalStock = useMemo(
    () => nurseries.reduce((sum, n) => sum + countInStock(n), 0),
    [nurseries]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return filterByGovernorate(nurseries, gov)
      .filter((n) => (deliveryOnly ? Boolean(n.delivery) : true))
      .filter((n) =>
        q
          ? [n.name, n.nameAr, n.city, n.cityAr]
              .filter(Boolean)
              .some((v) => String(v).toLowerCase().includes(q))
          : true
      );
  }, [nurseries, gov, deliveryOnly, query]);

  const isFiltered = gov !== "all" || deliveryOnly || query.trim() !== "";

  const resetFilters = () => {
    setGov("all");
    setDeliveryOnly(false);
    setQuery("");
  };

  return (
    <section className="market-canvas pt-24 pb-20 md:pt-40 md:pb-32">
      <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
        {/* ── En-tête ────────────────────────────── */}
        <header className="market-head">
          <span className="market-eyebrow">{t("eyebrow")}</span>

          {/* t.rich : le message peut contenir <em>…</em> pour mettre un mot
              en italique Fraunces. Sans balise, le rendu reste identique. */}
          <h1 className="market-title">
            {t.rich("title", { em: (chunks) => <em>{chunks}</em> })}
          </h1>

        </header>

        {/* ── Chiffres de la collection ──────────── */}
        <div className="market-stats">
          <div className="market-stat">
            <div className="market-stat__value">{nurseries.length}</div>
            <div className="market-stat__label">{t("statNurseries")}</div>
          </div>
          <div className="market-stat">
            <div className="market-stat__value">{activeGovs.length}</div>
            <div className="market-stat__label">{t("statGovernorates")}</div>
          </div>
          {/* Un « 0 spécimens disponibles » en tête de page dessert la
              boutique : la colonne disparaît tant que rien n'est en stock.
              La grille à flux colonne se réajuste toute seule. */}
          {totalStock > 0 && (
            <div className="market-stat">
              <div className="market-stat__value">{totalStock}</div>
              <div className="market-stat__label">{t("statSpecimens")}</div>
            </div>
          )}
        </div>

        {/* ── Recherche + livraison ──────────────── */}
        <div className="market-toolbar">
          <div className="market-search">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
            />
            {query && (
              <button
                type="button"
                className="market-search__clear"
                onClick={() => setQuery("")}
                aria-label={t("clearSearch")}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="market-toggle"
            aria-pressed={deliveryOnly}
            onClick={() => setDeliveryOnly((v) => !v)}
          >
            <Truck size={13} aria-hidden="true" />
            {t("deliveryOnly")}
          </button>
        </div>

        {/* ── Gouvernorats ───────────────────────── */}
        <div
          className="market-filters"
          role="group"
          aria-label={t("filterByGovernorate")}
        >
          <button
            type="button"
            className="market-chip"
            aria-pressed={gov === "all"}
            onClick={() => setGov("all")}
          >
            {t("allGovernorates")}
            <span className="market-chip__n">{nurseries.length}</span>
          </button>

          {activeGovs.map((g) => (
            <button
              key={g}
              type="button"
              className="market-chip"
              aria-pressed={gov === g}
              onClick={() => setGov(g)}
            >
              {tGov(g)}
              <span className="market-chip__n">{counts[g] ?? 0}</span>
            </button>
          ))}
        </div>

        {/* ── Résultats ──────────────────────────── */}
        <div className="market-meta">
          <span className="market-meta__count" aria-live="polite">
            {t.rich("resultsCount", {
              count: filtered.length,
              b: (chunks) => <b>{chunks}</b>,
            })}
          </span>

          {isFiltered && (
            <button type="button" className="market-reset" onClick={resetFilters}>
              <RotateCcw size={12} aria-hidden="true" />
              {t("resetFilters")}
            </button>
          )}
        </div>

        {filtered.length > 0 ? (
          <div className="market-grid">
            {filtered.map((n) => (
              <NurseryCard key={n.id} nursery={n} />
            ))}
          </div>
        ) : (
          <div className="market-empty">
            <span className="market-empty__mark">
              <Leaf size={20} aria-hidden="true" />
            </span>
            <h2 className="market-empty__title">{t("noNurseries")}</h2>
            <p className="market-empty__hint">{t("noNurseriesHint")}</p>
            {isFiltered && (
              <button type="button" className="market-reset" onClick={resetFilters}>
                <RotateCcw size={12} aria-hidden="true" />
                {t("resetFilters")}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}