"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import GardenButton from "@/components/GardenButton";

export default function ProductCard({ product, isFavorite, onToggleFavorite, FavoriteButton }) {
  const t = useTranslations("Card");

  const imgSrc =
    product.imageUrl ||
    (product.image ? `/images/${product.image}.webp` : "/images/placeholder.webp");

  return (
    <div className="group">
      <div className="relative aspect-[3/4] overflow-hidden mb-6 bg-surface-container-low">
        <Image
          src={imgSrc}
          alt={t("imageAlt", { name: product.name })}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />

        {/* Ajouter au jardin — à gauche */}
        <div className="absolute top-4 left-4 z-10">
          <GardenButton plant={product} variant="icon" />
        </div>

        {/* Favori — à droite */}
        <div className="absolute top-4 right-4 z-10">
          <FavoriteButton
            active={isFavorite}
            onToggle={onToggleFavorite}
            variant="icon"
          />
        </div>
      </div>
      <h3 className="font-headline-md text-[20px] text-primary">
        {product.name}
      </h3>
      <div className="flex justify-between items-center mt-2">
        <span className="font-label-sm text-[10px] uppercase tracking-widest bg-secondary-container text-on-secondary-container px-2 py-0.5">
          {product.tag}
        </span>
      </div>
    </div>
  );
}