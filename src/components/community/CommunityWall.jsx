"use client";

// src/components/community/CommunityWall.jsx
// Mur communauté éditorial : la 1re carte passe en VEDETTE pleine largeur
// (la plus aimée, sinon la plus récente) UNIQUEMENT quand le mur est assez
// fourni (>= FEATURED_THRESHOLD). En dessous, on garde une grille homogène
// et centrée pour éviter l'effet « carte orpheline + grand vide ».
// En mode `imageOnly`, les cartes n'affichent que la photo du post.

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Camera, ArrowRight, Sprout } from "lucide-react";
import { Link } from "@/i18n/navigation";
import CommunityCard from "./CommunityCard";
import CommunityFeaturedCard from "./CommunityFeaturedCard";
import CommunityLightbox from "./CommunityLightbox";
import ShareModal from "./ShareModal";

// En dessous de ce nombre de posts, pas de mise en vedette :
// le layout vedette + grille n'a de sens qu'avec assez de contenu.
const FEATURED_THRESHOLD = 5;

export default function CommunityWall({
  initialPosts = [],
  plants = [],
  preview = false,
  imageOnly = false,
  total = 0,
}) {
  const t = useTranslations("Community");
  const [posts, setPosts] = useState(initialPosts);
  const [offset, setOffset] = useState(initialPosts.length);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [active, setActive] = useState(null);

  const hasMore = !preview && posts.length < total;

  // Vedette = plus de likes, puis plus récent — mais seulement si le mur
  // est assez fourni. Sinon, tous les posts passent en grille homogène.
  const { featured, rest } = useMemo(() => {
    if (preview || posts.length < FEATURED_THRESHOLD) {
      return { featured: null, rest: posts };
    }
    const sorted = [...posts].sort((a, b) => {
      const la = a.likeCount ?? 0, lb = b.likeCount ?? 0;
      if (lb !== la) return lb - la;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
    const [first, ...others] = sorted;
    return { featured: first, rest: others };
  }, [posts, preview]);

  // Grille adaptative : peu de cartes → 2 colonnes centrées, sinon 3 colonnes.
  const gridClass =
    rest.length <= 2
      ? "grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-gutter max-w-3xl mx-auto"
      : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-gutter";

  const loadMore = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/community/list?offset=${offset}`);
      const data = await res.json();
      setPosts((prev) => [...prev, ...(data.posts || [])]);
      setOffset((o) => o + (data.posts?.length || 0));
    } catch {
      /* silencieux */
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

      {posts.length > 0 ? (
        <div className="flex flex-col gap-8 md:gap-10">
          {/* Vedette pleine largeur (seulement si le mur est assez fourni) */}
          {featured && (
            <CommunityFeaturedCard
              post={featured}
              onOpen={setActive}
              onNeedAuth={() => setModalOpen(true)}
            />
          )}

          {/* Reste (ou tout) en grille adaptative */}
          {rest.length > 0 && (
            <div className={gridClass}>
              {rest.map((post) => (
                <CommunityCard
                  key={post.id}
                  post={post}
                  imageOnly={imageOnly}
                  onOpen={setActive}
                  onNeedAuth={() => setModalOpen(true)}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* État vide */
        <div className="relative border-t-2 border-on-tertiary-container bg-surface-container-lowest rounded-b-xl overflow-hidden">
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
            className="px-8 py-3.5 min-h-[48px] rounded-full border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.2em] hover:border-primary hover:text-primary transition-all disabled:opacity-50"
          >
            {loading ? t("loading") : t("loadMore")}
          </button>
        </div>
      )}

      {active && (
        <CommunityLightbox
          post={active}
          onClose={() => setActive(null)}
          onNeedAuth={() => setModalOpen(true)}
        />
      )}

      <ShareModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        plants={plants}
        onPublished={() => {}}
      />
    </>
  );
}