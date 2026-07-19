"use client";

// src/components/community/CommunityLightbox.jsx
// Lightbox premium : au clic sur une carte, ouvre le post en grand —
// photo pleine à gauche, détails à droite (auteur, texte complet, espèce
// liée, date). Fermeture Échap / clic hors panneau / bouton.

import { useEffect, useRef } from "react";
import Image from "next/image";
import { X, Leaf, CalendarDays } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import LikeButton from "./LikeButton";
import CommentsSection from "./CommentsSection";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

export default function CommunityLightbox({ post, onClose, onNeedAuth }) {
  const t = useTranslations("Community");
  const panelRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!post) return null;

  const { imageUrl, caption, authorName, authorImage, plant, createdAt } = post;
  const date = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const onBackdrop = (e) => {
    if (!panelRef.current?.contains(e.target)) onClose();
  };

  return (
    <div
      onMouseDown={onBackdrop}
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-8 bg-primary/60 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={authorName}
    >
      <div
        ref={panelRef}
        className="relative w-full max-w-4xl bg-surface-container-lowest border-t-2 border-on-tertiary-container shadow-[0_50px_120px_-30px_rgba(5,25,14,0.7)] my-auto grid grid-cols-1 md:grid-cols-2 overflow-hidden"
      >
        {/* Bouton fermer */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="absolute top-3 right-3 rtl:right-auto rtl:left-3 z-10 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 text-primary hover:bg-white transition-colors shadow-md"
        >
          <X size={18} />
        </button>

        {/* Photo */}
        <div className="relative bg-surface-container-low min-h-[300px] md:min-h-[480px]">
          {imageUrl && (
            <Image
              src={imageUrl}
              alt={caption ? caption.slice(0, 60) : authorName}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          )}
        </div>

        {/* Détails */}
        <div className="flex flex-col p-6 md:p-9">
          {/* Auteur */}
          <div className="flex items-center gap-3 mb-6">
            <span className="relative w-11 h-11 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0">
              {authorImage ? (
                <Image src={authorImage} alt="" fill sizes="44px" className="object-cover" />
              ) : (
                <span className="font-label-sm text-[13px] font-bold text-on-tertiary-container">
                  {initials(authorName)}
                </span>
              )}
            </span>
            <div className="min-w-0">
              <p className="font-label-sm text-[14px] font-medium text-primary truncate">
                {authorName}
              </p>
              {date && (
                <p className="inline-flex items-center gap-1.5 font-label-sm text-[10px] uppercase tracking-[0.12em] text-on-surface-variant mt-0.5">
                  <CalendarDays size={11} aria-hidden="true" />
                  {date}
                </p>
              )}
            </div>
          </div>

          {/* Texte complet */}
          <p className="font-body-md text-body-md leading-relaxed text-on-surface-variant flex-grow">
            {caption}
          </p>

          {/* J'aime */}
          <div className="mt-6 pt-5 border-t border-outline-variant/40">
            <LikeButton post={post} onNeedAuth={onNeedAuth} size="lg" />
          </div>

          {/* Commentaires */}
          <div className="mt-6 pt-6 border-t border-outline-variant/40">
            <CommentsSection post={post} onNeedAuth={onNeedAuth} />
          </div>

          {/* Espèce liée → lien vers la fiche */}
          {plant?.id && (
            <div className="mt-6 pt-6 border-t border-outline-variant/40">
              <span className="block font-label-sm text-[9px] uppercase tracking-[0.24em] text-secondary mb-3">
                {t("relatedSpecies")}
              </span>
              <Link
                href={`/plant/${plant.id}`}
                className="group inline-flex items-center gap-2.5 px-4 py-2.5 bg-tertiary-fixed text-on-tertiary-container hover:bg-on-tertiary-container hover:text-white transition-colors"
              >
                <Leaf size={15} aria-hidden="true" />
                <span className="font-label-sm text-[12px] uppercase tracking-[0.1em]">
                  {plant.name}
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}