"use client";

// src/components/community/LikeButton.jsx
// Bouton J'aime façon Instagram : cœur + compteur, liste des noms au clic
// sur le compteur. Like réservé aux membres connectés (sinon ouvre le
// modal de connexion via onNeedAuth).
//
// État optimiste : le cœur et le compteur réagissent immédiatement, la
// requête serveur suit. En cas d'échec, on revient en arrière.

import { useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Heart, X } from "lucide-react";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

export default function LikeButton({ post, onNeedAuth, size = "sm" }) {
  const t = useTranslations("Community");
  // Repli si une clé de traduction manque, pour ne jamais planter.
  const tr = (key, fallback) => {
    try {
      const v = t(key);
      return v === key ? fallback : v;
    } catch {
      return fallback;
    }
  };

  const { data: session, status } = useSession();
  const myKey = session?.user?.accountId;

  const initialLikes = Array.isArray(post.likes) ? post.likes : [];
  const [likes, setLikes] = useState(initialLikes);
  const [busy, setBusy] = useState(false);
  const [showList, setShowList] = useState(false);

  const liked = myKey ? likes.some((l) => l.key === myKey) : false;
  const count = likes.length;

  const heartSize = size === "lg" ? 20 : 16;

  const toggle = async () => {
    if (status !== "authenticated") {
      onNeedAuth?.();
      return;
    }
    if (busy) return;
    setBusy(true);

    // Optimiste
    const prev = likes;
    if (liked) {
      setLikes((l) => l.filter((x) => x.key !== myKey));
    } else {
      setLikes((l) => [
        ...l,
        {
          key: myKey,
          name: session.user.name || "Membre",
          image: session.user.image || null,
          at: new Date().toISOString(),
        },
      ]);
    }

    try {
      const res = await fetch("/api/community/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setLikes(prev); // rollback
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={liked}
        aria-label={liked ? tr("unlike", "Je n'aime plus") : tr("like", "J'aime")}
        className={`group inline-flex items-center justify-center transition-transform active:scale-90 ${
          liked ? "text-on-tertiary-container" : "text-on-surface-variant hover:text-on-tertiary-container"
        }`}
      >
        <Heart
          size={heartSize}
          className={liked ? "fill-current" : "fill-none"}
          aria-hidden="true"
        />
      </button>

      {count > 0 && (
        <button
          type="button"
          onClick={() => setShowList(true)}
          className="font-label-sm text-[12px] font-medium text-on-surface-variant hover:text-primary tabular-nums transition-colors"
          aria-label={`${count} ${count > 1 ? tr("likesPlural", "j'aime") : tr("likesSingular", "j'aime")} — ${tr("likedBy", "Aimé par")}`}
        >
          {count}
        </button>
      )}

      {/* Liste des noms (façon Instagram) */}
      {showList && count > 0 && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowList(false);
          }}
          className="fixed inset-0 z-[110] flex items-center justify-center px-4 bg-primary/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={tr("likedBy", "Aimé par")}
        >
          <div className="w-full max-w-sm bg-surface-container-lowest border-t-2 border-on-tertiary-container max-h-[70vh] overflow-hidden flex flex-col shadow-[0_40px_100px_-30px_rgba(5,25,14,0.6)]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/40">
              <span className="font-label-sm text-[11px] uppercase tracking-[0.2em] text-secondary">
                {tr("likedBy", "Aimé par")}
              </span>
              <button
                type="button"
                onClick={() => setShowList(false)}
                aria-label={tr("close", "Fermer")}
                className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                <X size={18} />
              </button>
            </div>
            <ul className="overflow-y-auto py-2">
              {likes.map((l, i) => (
                <li key={`${l.key}-${i}`} className="flex items-center gap-3 px-5 py-2.5">
                  <span className="relative w-8 h-8 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0">
                    {l.image ? (
                      <Image src={l.image} alt="" fill sizes="32px" className="object-cover" />
                    ) : (
                      <span className="font-label-sm text-[10px] font-bold text-on-tertiary-container">
                        {initials(l.name)}
                      </span>
                    )}
                  </span>
                  <span className="font-label-sm text-[13px] text-primary truncate">
                    {l.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}