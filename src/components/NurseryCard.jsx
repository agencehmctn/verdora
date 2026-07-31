"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MapPin, Truck, Store, ArrowUpRight } from "lucide-react";
import { countInStock } from "@/lib/nurseries";

// Fiche d'une pépinière dans la grille marketplace.
// Même grammaire visuelle que les fiches de la home : planche + filet corail
// + petites capitales. Les chiffres (stock) sont en Fraunces : c'est la seule
// donnée chiffrée de la carte, elle mérite d'être lue comme telle.
export default function NurseryCard({ nursery }) {
  const t = useTranslations("Marketplace");
  const tGov = useTranslations("Governorates");
  const locale = useLocale();
  const isAr = locale === "ar";

  const [imageFailed, setImageFailed] = useState(false);

  const name = isAr ? nursery.nameAr : nursery.name;
  const city = isAr ? nursery.cityAr : nursery.city;
  const description = isAr ? nursery.descriptionAr : nursery.description;
  const inStock = countInStock(nursery);

  const src =
    nursery.imageUrl || (nursery.image ? `/images/${nursery.image}.webp` : null);
  const showImage = Boolean(src) && !imageFailed;

  return (
    <Link href={`/marketplace/${nursery.id}`} className="market-card">
      {/* ── Planche ─────────────────────────────── */}
      <div className="market-card__plate">
        {showImage ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={name}
              loading="lazy"
              decoding="async"
              className="market-card__img"
              onError={() => setImageFailed(true)}
            />
            <span className="market-card__scrim" aria-hidden="true" />
          </>
        ) : (
          <span className="market-card__fallback" aria-hidden="true">
            <span className="market-card__mono">
              {(name || "?").trim().charAt(0)}
            </span>
          </span>
        )}

        <span
          className={[
            "market-card__tag",
            nursery.delivery ? "market-card__tag--delivery" : "",
          ].join(" ")}
        >
          {nursery.delivery ? <Truck size={11} /> : <Store size={11} />}
          {nursery.delivery ? t("delivers") : t("pickupOnly")}
        </span>

        {showImage && (
          <span className="market-card__place">
            <MapPin size={12} />
            <span>
              {city} · {tGov(nursery.governorate)}
            </span>
          </span>
        )}
      </div>

      {/* ── Corps ───────────────────────────────── */}
      <div className="market-card__body">
        <h3 className="market-card__name">{name}</h3>

        {/* Sans visuel, la localisation n'a pas pu s'afficher en surimpression :
            on la remet dans le corps pour ne jamais perdre l'information. */}
        {!showImage && (
          <span className="market-card__place market-card__place--inline">
            <MapPin size={12} />
            <span>
              {city} · {tGov(nursery.governorate)}
            </span>
          </span>
        )}

        {description && <p className="market-card__desc">{description}</p>}

        <span className="market-card__rule" aria-hidden="true" />

        <div className="market-card__foot">
          {/* Un « 0 » en gros Fraunces attire l'œil sur un manque. Tant que
              rien n'est en stock, on annonce l'état plutôt que le chiffre. */}
          {inStock > 0 ? (
            <span>
              <span className="market-card__stock-n">{inStock}</span>
              <span className="market-card__stock-label">{t("inStockLabel")}</span>
            </span>
          ) : (
            <span className="market-card__stock-soon">{t("stockSoon")}</span>
          )}

          <span className="market-card__cta">
            {t("discover")}
            <ArrowUpRight size={13} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}