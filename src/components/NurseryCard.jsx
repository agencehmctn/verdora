"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MapPin, Truck, Store, ArrowUpRight } from "lucide-react";
import { countInStock } from "@/lib/nurseries";

// Vignette d'une pépinière dans la liste marketplace.
export default function NurseryCard({ nursery }) {
  const t = useTranslations("Marketplace");
  const tGov = useTranslations("Governorates");
  const locale = useLocale();
  const isAr = locale === "ar";

  const name = isAr ? nursery.nameAr : nursery.name;
  const city = isAr ? nursery.cityAr : nursery.city;
  const inStock = countInStock(nursery);

  return (
    <Link
      href={`/marketplace/${nursery.id}`}
      className="group flex flex-col bg-surface-container-lowest border border-outline-variant/40 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-[0_24px_60px_-24px_rgba(5,25,14,0.30)] hover:border-secondary-fixed-dim hover:-translate-y-1"
    >
      {/* Visuel */}
      <div className="relative aspect-[5/4] overflow-hidden bg-surface-container-low">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={nursery.imageUrl || `/images/${nursery.image}.webp`}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/55 via-primary/10 to-transparent" />

        {/* Localisation en surimpression */}
        <span className="absolute bottom-4 start-4 end-4 inline-flex items-center gap-1.5 text-white text-xs font-medium tracking-wide">
          <MapPin size={13} className="shrink-0" />
          <span className="truncate">
            {city} · {tGov(nursery.governorate)}
          </span>
        </span>

        {/* Pastille flèche, apparaît au survol */}
        <span className="absolute top-4 end-4 w-9 h-9 rounded-full bg-surface-container-lowest/95 text-primary flex items-center justify-center opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <ArrowUpRight size={16} className="rtl:-scale-x-100" />
        </span>
      </div>

      {/* Contenu */}
      <div className="flex flex-col flex-grow p-5 md:p-6">
        <h3 className="font-headline-lg text-xl leading-snug text-primary mb-2 group-hover:text-secondary transition-colors">
          {name}
        </h3>
        <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed mb-5">
          {isAr ? nursery.descriptionAr : nursery.description}
        </p>

        {/* Pied : livraison + stock, séparés d'un filet */}
        <div className="mt-auto pt-4 border-t border-outline-variant/30 flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] font-medium text-on-secondary-container bg-secondary-fixed/50 px-3 py-1.5 rounded-full">
            {nursery.delivery ? <Truck size={13} /> : <Store size={13} />}
            {nursery.delivery ? t("delivers") : t("pickupOnly")}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-on-surface-variant">
            {t("inStockCount", { count: inStock })}
          </span>
        </div>
      </div>
    </Link>
  );
}