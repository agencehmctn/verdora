"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import NurseryCard from "./NurseryCard";
import { filterByGovernorate } from "@/lib/nurseries-helpers";

// Vue principale du marketplace : reçoit les pépinières et les gouvernorats
// actifs en props (chargés côté serveur depuis Sanity).
export default function MarketplaceView({ nurseries = [], activeGovs = [] }) {
  const t = useTranslations("Marketplace");
  const tGov = useTranslations("Governorates");
  const [gov, setGov] = useState("all");

  const filtered = useMemo(
    () => filterByGovernorate(nurseries, gov),
    [nurseries, gov]
  );

  return (
    <section className="pt-32 pb-24 md:pt-40 md:pb-32">
      <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
        {/* En-tête */}
        <div className="mb-12 max-w-2xl">
          <span className="font-label-sm text-[11px] uppercase tracking-[0.28em] text-secondary">
            {t("eyebrow")}
          </span>
          <h1 className="font-display-lg text-[2rem] md:text-[3rem] font-light tracking-[-0.02em] text-primary mt-4 mb-5">
            {t("title")}
          </h1>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            {t("description")}
          </p>
        </div>

        {/* Filtre par gouvernorat */}
        <div className="flex flex-wrap gap-2 mb-12">
          <button
            type="button"
            onClick={() => setGov("all")}
            className={[
              "px-4 py-2 rounded-full text-[12px] uppercase tracking-[0.12em] transition-all",
              gov === "all"
                ? "bg-on-tertiary-container text-white"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container",
            ].join(" ")}
          >
            {t("allGovernorates")}
          </button>
          {activeGovs.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGov(g)}
              className={[
                "px-4 py-2 rounded-full text-[12px] uppercase tracking-[0.12em] transition-all",
                gov === g
                  ? "bg-on-tertiary-container text-white"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container",
              ].join(" ")}
            >
              {tGov(g)}
            </button>
          ))}
        </div>

        {/* Grille */}
        {filtered.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((n) => (
              <NurseryCard key={n.id} nursery={n} />
            ))}
          </div>
        ) : (
          <p className="text-center text-on-surface-variant py-20">
            {t("noNurseries")}
          </p>
        )}
      </div>
    </section>
  );
}