"use client";

// src/components/community/CommunityCard.jsx
// Carte éditoriale magazine (inspiration Vert Bobo) : petite vignette dans le
// coin de l'en-tête, méta (espèce + date), titre-extrait, pied auteur +
// « Lire la suite » avec like/commentaires. Palette vert profond conservée.
//
// L'espèce liée est désormais un lien vers sa fiche dans la collection
// Verdora (/plant/[id]). stopPropagation empêche le clic d'ouvrir aussi
// la lightbox.

import Image from "next/image";
import { Leaf, MessageCircle, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import LikeButton from "./LikeButton";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

export default function CommunityCard({ post, onOpen, onNeedAuth }) {
  const { imageUrl, caption, authorName, authorImage, plant, createdAt } = post;

  const date = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "";

  return (
    <article className="group h-full flex flex-col bg-surface-container-lowest border border-outline-variant/40 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_28px_60px_-40px_rgba(5,25,14,0.55)] hover:border-on-tertiary-container/50">
      {/* Corps éditorial */}
      <div className="flex flex-col flex-grow p-4 md:p-5">
        {/* En-tête : petite vignette dans le coin + méta */}
        <div className="flex items-start gap-3 mb-3">
          {/* Petite image d'angle, cliquable */}
          <button
            type="button"
            onClick={() => onOpen?.(post)}
            className="relative shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden bg-surface-container-low focus:outline-none focus-visible:ring-2 focus-visible:ring-on-tertiary-container/50"
            aria-label="Ouvrir la photo"
          >
            {imageUrl && (
              <Image
                src={imageUrl}
                alt={caption ? caption.slice(0, 60) : authorName}
                fill
                sizes="96px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            )}
          </button>

          {/* Méta : espèce (lien vers la fiche collection) + date */}
          <div className="flex flex-col gap-1.5 min-w-0 pt-0.5">
            {plant?.id && (
              <Link
             href={`/plant/${plant.id.replace(/^plant\./, "")}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 font-label-sm text-[9px] uppercase tracking-[0.14em] text-on-tertiary-container hover:underline underline-offset-2 decoration-on-tertiary-container/50 transition-colors w-fit"
              >
                <Leaf size={10} aria-hidden="true" />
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

        {/* Extrait comme un titre d'article */}
        <button
          type="button"
          onClick={() => onOpen?.(post)}
          className="text-left group/title"
        >
          <p className="font-display-lg text-[1.05rem] md:text-[1.15rem] font-light leading-snug tracking-[-0.01em] text-primary line-clamp-3 group-hover/title:text-on-tertiary-container transition-colors">
            {caption || "—"}
          </p>
        </button>

        {/* Auteur */}
        <div className="flex items-center gap-2.5 mt-4">
          <span className="relative w-6 h-6 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0">
            {authorImage ? (
              <Image src={authorImage} alt="" fill sizes="24px" className="object-cover" />
            ) : (
              <span className="font-label-sm text-[9px] font-bold text-on-tertiary-container">
                {initials(authorName)}
              </span>
            )}
          </span>
          <span className="font-label-sm text-[11px] text-on-surface-variant truncate">
            {authorName}
          </span>
        </div>

        {/* Pied : actions + Lire la suite */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-outline-variant/30">
          <div className="flex items-center gap-4">
            <LikeButton post={post} onNeedAuth={onNeedAuth} />
            <button
              type="button"
              onClick={() => onOpen?.(post)}
              className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-tertiary-container transition-colors"
              aria-label="Commentaires"
            >
              <MessageCircle size={16} aria-hidden="true" />
              {(post.commentCount > 0 || (post.comments?.length ?? 0) > 0) && (
                <span className="font-label-sm text-[12px] font-medium tabular-nums">
                  {post.commentCount ?? post.comments?.length ?? 0}
                </span>
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpen?.(post)}
            className="group/link inline-flex items-center gap-1.5 font-label-sm text-[10px] uppercase tracking-[0.14em] text-primary hover:text-on-tertiary-container transition-colors"
          >
            Lire la suite
            <ArrowRight size={12} aria-hidden="true" className="rtl:-scale-x-100 group-hover/link:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </article>
  );
}