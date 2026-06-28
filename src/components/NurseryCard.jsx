"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MapPin, Star, Truck, Store } from "lucide-react";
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
      className="group block bg-white border border-outline-variant/40 rounded-2xl overflow-hidden hover:shadow-xl hover:border-on-tertiary-container/50 transition-all"
    >
      <div className="relative h-44 overflow-hidden bg-surface-container-low">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
         src={nursery.imageUrl || `/images/${nursery.image}.webp`}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between">
          <span className="inline-flex items-center gap-1 text-white text-xs font-medium">
            <MapPin size={13} />
            {city} · {tGov(nursery.governorate)}
          </span>
          <span className="inline-flex items-center gap-1 bg-white/95 text-primary text-xs font-semibold px-2 py-0.5 rounded-full">
            <Star size={12} className="fill-current text-amber-500" />
            {nursery.rating}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-headline-md text-lg text-primary mb-1">{name}</h3>
        <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed mb-4">
          {isAr ? nursery.descriptionAr : nursery.description}
        </p>

        <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.12em] text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            {nursery.delivery ? <Truck size={14} /> : <Store size={14} />}
            {nursery.delivery ? t("delivers") : t("pickupOnly")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            {t("inStockCount", { count: inStock })}
          </span>
        </div>
      </div>
    </Link>
  );
}
