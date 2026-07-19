"use client";

// src/components/community/CommunityCard.jsx
// Carte d'un post — grille centrée (plus de masonry). Photo cliquable →
// lightbox. Pied de carte : barre séparée avec cœur + compteur à gauche
// et badge d'espèce à droite (comme un vrai post social).

import Image from "next/image";
import { Leaf, MessageCircle } from "lucide-react";
import LikeButton from "./LikeButton";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

export default function CommunityCard({ post, onOpen, onNeedAuth }) {
  const { imageUrl, caption, authorName, authorImage, plant } = post;

  return (
    <article className="group h-full flex flex-col bg-surface-container-lowest border border-outline-variant/40 border-t-2 border-t-on-tertiary-container overflow-hidden transition-all duration-300 hover:border-on-tertiary-container hover:shadow-[0_24px_60px_-40px_rgba(5,25,14,0.55)]">
      {/* Zone cliquable → lightbox */}
      <button
        type="button"
        onClick={() => onOpen?.(post)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-on-tertiary-container/50"
      >
        {imageUrl && (
          <div className="relative w-full h-56 md:h-64 overflow-hidden bg-surface-container-low">
            <Image
              src={imageUrl}
              alt={caption ? caption.slice(0, 60) : authorName}
              fill
              sizes="(min-width: 768px) 260px, 45vw"
              className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]"
            />
          </div>
        )}

        <div className="flex flex-col gap-2 p-3.5 md:p-4 pb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="relative w-6 h-6 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0">
              {authorImage ? (
                <Image src={authorImage} alt="" fill sizes="24px" className="object-cover" />
              ) : (
                <span className="font-label-sm text-[9px] font-bold text-on-tertiary-container">
                  {initials(authorName)}
                </span>
              )}
            </span>
            <span className="font-label-sm text-[11px] md:text-[12px] font-medium text-primary truncate">
              {authorName}
            </span>
          </div>

          <p className="font-body-md text-[13px] leading-relaxed text-on-surface-variant line-clamp-2">
            {caption}
          </p>
        </div>
      </button>

      {/* Pied : like + commentaires à gauche, espèce à droite */}
      <div className="mt-auto flex items-center justify-between gap-2 px-3.5 md:px-4 py-2.5 border-t border-outline-variant/30">
        <div className="flex items-center gap-4">
          <LikeButton post={post} onNeedAuth={onNeedAuth} />
          {/* Commentaires — ouvre la lightbox pour lire/écrire */}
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
        {plant?.id && (
          <span className="inline-flex items-center gap-1.5 font-label-sm text-[9px] uppercase tracking-[0.1em] px-2.5 py-1 bg-tertiary-fixed text-on-tertiary-container">
            <Leaf size={10} aria-hidden="true" />
            <span className="max-w-[70px] truncate">{plant.name}</span>
          </span>
        )}
      </div>
    </article>
  );
}