"use client";

// src/app/[locale]/dashboard/communaute/CommunityModeration.jsx
// File de modération : chaque post en attente est affiché en grand
// (photo + texte + auteur) avec deux actions. Approuver → published
// (visible sur le site). Rejeter → rejected (archivé, non supprimé).
// Le rejet demande une note optionnelle.
//
// Le post traité disparaît de la liste immédiatement (optimiste).

import { useState } from "react";
import Image from "next/image";
import { Check, X, Leaf, Loader2, ShieldCheck } from "lucide-react";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

export default function CommunityModeration({ initialPosts = [] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const moderate = async (id, status, note) => {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch("/api/community/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, note }),
      });
      if (!res.ok) throw new Error();
      // Retire le post de la file
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      setError("Action impossible. Réessayez.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-container-max mx-auto">
        <header className="mb-10">
          <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.2em] text-secondary mb-3">
            <ShieldCheck size={14} aria-hidden="true" />
            Administration
          </span>
          <h1 className="font-display-lg text-[1.8rem] md:text-[2.4rem] font-light text-primary leading-tight">
            Mur communauté
          </h1>
          <p className="text-on-surface-variant text-body-md mt-2">
            {posts.length > 0
              ? `${posts.length} publication${posts.length > 1 ? "s" : ""} en attente de vérification.`
              : "Aucune publication en attente."}
          </p>
        </header>

        {error && (
          <p role="alert" className="text-sm text-red-700 mb-6">
            {error}
          </p>
        )}

        {posts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-outline-variant/60">
            <p className="font-body-md text-body-md text-on-surface-variant">
              Rien à modérer pour le moment 🌿
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <ModerationCard
                key={post.id}
                post={post}
                busy={busyId === post.id}
                onApprove={() => moderate(post.id, "published")}
                onReject={(note) => moderate(post.id, "rejected", note)}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function ModerationCard({ post, busy, onApprove, onReject }) {
  const { imageUrl, caption, authorName, authorImage, plant, createdAt } = post;
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");

  const date = createdAt
    ? new Date(createdAt).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <article className="bg-white border border-outline-variant overflow-hidden flex flex-col">
      {/* Photo */}
      <div className="relative aspect-square w-full bg-surface-container-low border-b-2 border-on-tertiary-container">
        {imageUrl && (
          <Image src={imageUrl} alt={caption?.slice(0, 60) || authorName} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
        )}
      </div>

      <div className="flex flex-col gap-3 p-5 flex-grow">
        {/* Auteur + date */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="relative w-7 h-7 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0">
              {authorImage ? (
                <Image src={authorImage} alt="" fill sizes="28px" className="object-cover" />
              ) : (
                <span className="font-label-sm text-[10px] font-bold text-on-tertiary-container">
                  {initials(authorName)}
                </span>
              )}
            </span>
            <span className="font-label-sm text-[12px] font-medium text-primary truncate">
              {authorName}
            </span>
          </div>
          <span className="font-label-sm text-[10px] uppercase tracking-[0.1em] text-on-surface-variant/70 shrink-0">
            {date}
          </span>
        </div>

        {/* Texte */}
        <p className="font-body-md text-body-sm leading-relaxed text-on-surface-variant">
          {caption}
        </p>

        {/* Espèce liée */}
        {plant?.name && (
          <span className="inline-flex self-start items-center gap-1.5 font-label-sm text-[9px] uppercase tracking-[0.14em] px-2.5 py-1 bg-tertiary-fixed text-on-tertiary-container">
            <Leaf size={11} aria-hidden="true" />
            {plant.name}
          </span>
        )}

        {/* Actions */}
        <div className="mt-auto pt-4">
          {rejecting ? (
            <div className="flex flex-col gap-2">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Raison du rejet (optionnel)"
                className="w-full border border-outline-variant px-3 py-2 text-sm bg-white focus:outline-none focus:border-primary transition-colors"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onReject(note)}
                  disabled={busy}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-700 text-white font-label-sm text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition disabled:opacity-50"
                >
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
                  Confirmer le rejet
                </button>
                <button
                  type="button"
                  onClick={() => setRejecting(false)}
                  disabled={busy}
                  className="px-4 py-2.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onApprove}
                disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-on-tertiary-container transition disabled:opacity-50"
              >
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Publier
              </button>
              <button
                type="button"
                onClick={() => setRejecting(true)}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:border-red-700 hover:text-red-700 transition disabled:opacity-50"
              >
                <X size={14} />
                Rejeter
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}