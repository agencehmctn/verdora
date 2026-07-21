"use client";

// src/components/community/CommunityFeaturedCard.jsx
// Carte vedette — petite vignette d'angle (même logique que CommunityCard),
// méta espèce + date, titre-extrait plus grand, pied auteur + « Lire la suite »
// avec like/commentaires.
//
// L'espèce liée est un lien vers sa fiche dans la collection Verdora
// (/plant/[id]). stopPropagation empêche le clic d'ouvrir aussi la lightbox.

import Image from "next/image";
import { Leaf, MessageCircle, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LikeButton from "./LikeButton";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

export default function CommunityFeaturedCard({ post, onOpen, onNeedAuth }) {
  const t = useTranslations("Community");

  const { imageUrl, caption, authorName, authorImage, plant, createdAt } = post;

  const date = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "";

  return (
    <article className="group w-full max-w-2xl mx-auto overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="p-5 md:p-6">
        {/* En-tête : petite vignette d'angle + méta */}
        <div className="flex items-start gap-4 mb-4">
          {/* Petite image d'angle, cliquable */}
          <button
            type="button"
            onClick={() => onOpen?.(post)}
            className="relative shrink-0 w-28 h-28 md:w-32 md:h-32 rounded-lg overflow-hidden bg-surface-container-low focus:outline-none focus-visible:ring-2 focus-visible:ring-on-tertiary-container/50"
            aria-label="Ouvrir la photo"
          >
            {imageUrl && (
              <Image
                src={imageUrl}
                alt={caption || authorName || ""}
                fill
                sizes="128px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}
          </button>

          {/* Méta : espèce (lien vers la fiche collection) + date */}
          <div className="flex flex-col gap-2 min-w-0 pt-1">
            {plant?.id && (
              <Link
           href={`/plant/${plant.id.replace(/^plant\./, "")}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 font-label-sm text-[10px] uppercase tracking-[0.14em] text-on-tertiary-container hover:underline underline-offset-2 decoration-on-tertiary-container/50 transition-colors w-fit"
              >
                <Leaf size={11} aria-hidden="true" />
                <span className="truncate">{plant.name}</span>
              </Link>
            )}
            {date && (
              <span className="font-label-sm text-[10px] uppercase tracking-[0.16em] text-secondary">
                {date}
              </span>
            )}
          </div>
        </div>

        {/* Extrait comme un titre d'article (plus grand que la carte standard) */}
        <button type="button" onClick={() => onOpen?.(post)} className="text-left group/title">
          <h2 className="font-display-lg text-[1.25rem] md:text-[1.5rem] font-light leading-snug tracking-[-0.01em] text-primary line-clamp-3 group-hover/title:text-on-tertiary-container transition-colors">
            {caption || "—"}
          </h2>
        </button>

        {/* Auteur */}
        <div className="mt-4 flex items-center gap-3">
          <span className="relative h-8 w-8 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0">
            {authorImage ? (
              <Image src={authorImage} alt="" fill sizes="32px" className="object-cover" />
            ) : (
              <span className="font-label-sm text-[10px] font-bold text-on-tertiary-container">
                {initials(authorName)}
              </span>
            )}
          </span>
          <span className="font-label-sm text-[12px] text-on-surface-variant truncate">
            {authorName}
          </span>
        </div>

        {/* Pied : actions + Lire la suite */}
        <div className="mt-5 flex items-center justify-between gap-2 border-t border-outline-variant/30 pt-4">
          <div className="flex items-center gap-4">
            <LikeButton post={post} onNeedAuth={onNeedAuth} />
            <button
              type="button"
              onClick={() => onOpen?.(post)}
              className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-tertiary-container transition-colors"
              aria-label="Commentaires"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span className="font-label-sm text-[13px] tabular-nums">
                {post.commentCount ?? post.comments?.length ?? 0}
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpen?.(post)}
            className="group/link inline-flex items-center gap-1.5 font-label-sm text-[10px] uppercase tracking-[0.14em] text-primary hover:text-on-tertiary-container transition-colors"
          >
            {t("readMore")}
            <ArrowRight size={13} aria-hidden="true" className="rtl:-scale-x-100 group-hover/link:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </article>
  );
}