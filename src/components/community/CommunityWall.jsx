"use client";

// src/components/community/CommunityWall.jsx
// Mur adaptatif : mosaïque masonry qui reste belle même avec 1-2 posts.
// Astuce : les colonnes ont une LARGEUR FIXE (via column-width) plutôt
// qu'un NOMBRE fixe de colonnes. Résultat : 1 post = 1 colonne de belle
// taille (pas une carte étriquée à gauche), et le nombre de colonnes
// grandit avec le contenu et la largeur d'écran.
// Clic sur une carte → lightbox de détail.

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Camera, ArrowRight, Sprout } from "lucide-react";
import { Link } from "@/i18n/navigation";
import CommunityCard from "./CommunityCard";
import CommunityLightbox from "./CommunityLightbox";
import ShareModal from "./ShareModal";

export default function CommunityWall({
  initialPosts = [],
  plants = [],
  preview = false,
  total = 0,
}) {
  const t = useTranslations("Community");
  const [posts, setPosts] = useState(initialPosts);
  const [offset, setOffset] = useState(initialPosts.length);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [active, setActive] = useState(null); // post ouvert en lightbox

  const hasMore = !preview && posts.length < total;

  const loadMore = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/community/list?offset=${offset}`);
      const data = await res.json();
      setPosts((prev) => [...prev, ...(data.posts || [])]);
      setOffset((o) => o + (data.posts?.length || 0));
    } catch {
      // silencieux
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Barre d'action */}
      <div className="flex items-center justify-between gap-4 mb-8 md:mb-10">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2.5 px-6 md:px-7 py-3.5 min-h-[48px] rounded-full bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:bg-on-tertiary-container transition-colors shadow-[0_14px_40px_-14px_rgba(5,25,14,0.5)]"
        >
          <Camera size={15} aria-hidden="true" />
          {t("share")}
        </button>

        {preview && (
          <Link
            href="/communaute"
            className="group inline-flex items-center gap-2 font-label-sm text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-primary border-b border-primary/30 hover:border-on-tertiary-container hover:text-on-tertiary-container pb-1 transition-colors whitespace-nowrap"
          >
            {t("viewWall")}
            <ArrowRight size={13} aria-hidden="true" className="rtl:-scale-x-100 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}
      </div>

      {/* Flex centré : chaque carte a une largeur bornée, l'ensemble se
          centre. 1 post = 1 carte centrée (pas étirée), 4+ = ligne pleine. */}
      {posts.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-4 md:gap-gutter">
          {posts.map((post) => (
            <div
              key={post.id}
              className="w-[calc(50%-0.5rem)] sm:w-[240px] md:w-[260px]"
            >
              <CommunityCard
                post={post}
                onOpen={setActive}
                onNeedAuth={() => setModalOpen(true)}
              />
            </div>
          ))}
        </div>
      ) : (
        /* État vide — invitation riche */
        <div className="relative border-t-2 border-on-tertiary-container bg-surface-container-lowest overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.5]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(5,25,14,0.06) 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="relative flex flex-col items-center text-center px-6 py-16 md:py-24 max-w-md mx-auto">
            <span className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-tertiary-fixed flex items-center justify-center mb-6">
              <Sprout size={30} aria-hidden="true" className="text-on-tertiary-container" />
            </span>
            <h3 className="font-display-lg text-[1.4rem] md:text-[1.8rem] font-light tracking-[-0.02em] text-primary mb-3">
              {t("emptyTitle")}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-8">
              {t("emptyText")}
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[48px] rounded-full bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:bg-on-tertiary-container transition-colors shadow-[0_14px_40px_-14px_rgba(5,25,14,0.5)]"
            >
              <Camera size={15} aria-hidden="true" />
              {t("share")}
            </button>
          </div>
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center mt-12">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="px-8 py-3.5 min-h-[48px] border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-all disabled:opacity-50"
          >
            {loading ? t("loading") : t("loadMore")}
          </button>
        </div>
      )}

      {/* Lightbox de détail */}
      {active && (
        <CommunityLightbox
          post={active}
          onClose={() => setActive(null)}
          onNeedAuth={() => setModalOpen(true)}
        />
      )}

      {/* Modal de publication */}
      <ShareModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        plants={plants}
        onPublished={() => {}}
      />
    </>
  );
}