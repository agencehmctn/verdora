"use client";

// src/components/community/CommentsSection.jsx
// Section commentaires dans la lightbox. Liste + ajout + suppression.
// Suppression visible si : auteur du commentaire OU propriétaire du post.
// Robuste aux clés de traduction manquantes (fallback).

import { useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Send, Trash2, Loader2 } from "lucide-react";

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

export default function CommentsSection({ post, onNeedAuth }) {
  const t = useTranslations("Community");
  const tr = (k, f) => {
    try { const v = t(k); return v === k ? f : v; } catch { return f; }
  };

  const { data: session, status } = useSession();
  const myKey = session?.user?.accountId;
  const isPostOwner = myKey && post.ownerKey === myKey;

  const [comments, setComments] = useState(
    Array.isArray(post.comments) ? post.comments : []
  );
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (status !== "authenticated") return onNeedAuth?.();
    const clean = text.trim();
    if (!clean) return;

    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/community/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id, text: clean }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error);
      setComments((c) => [...c, data.comment]);
      setText("");
    } catch (err) {
      setError(err.message || tr("commentError", "Impossible d'envoyer."));
    } finally {
      setSending(false);
    }
  };

  const remove = async (commentKey) => {
    const prev = comments;
    setComments((c) => c.filter((x) => x._key !== commentKey)); // optimiste
    try {
      const res = await fetch("/api/community/comment", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: post.id, commentKey }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setComments(prev); // rollback
    }
  };

  return (
    <div className="flex flex-col">
      <span className="block font-label-sm text-[9px] uppercase tracking-[0.24em] text-secondary mb-4">
        {tr("comments", "Commentaires")}
        {comments.length > 0 && ` · ${comments.length}`}
      </span>

      {/* Liste */}
      {comments.length > 0 ? (
        <ul className="flex flex-col gap-4 mb-5 max-h-[240px] overflow-y-auto pr-1">
          {comments.map((c) => {
            const canDelete = myKey && (c.key === myKey || isPostOwner);
            return (
              <li key={c._key} className="flex items-start gap-2.5 group/comment">
                <span className="relative w-7 h-7 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0 mt-0.5">
                  {c.image ? (
                    <Image src={c.image} alt="" fill sizes="28px" className="object-cover" />
                  ) : (
                    <span className="font-label-sm text-[9px] font-bold text-on-tertiary-container">
                      {initials(c.name)}
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-grow">
                  <p className="font-label-sm text-[12px] font-medium text-primary">
                    {c.name}
                  </p>
                  <p className="font-body-md text-[13px] leading-relaxed text-on-surface-variant break-words">
                    {c.text}
                  </p>
                </div>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => remove(c._key)}
                    aria-label={tr("delete", "Supprimer")}
                    className="shrink-0 w-7 h-7 flex items-center justify-center text-on-surface-variant/50 hover:text-red-700 transition-colors md:opacity-0 md:group-hover/comment:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="font-body-md text-[13px] text-on-surface-variant/70 mb-5">
          {tr("commentsEmpty", "Aucun commentaire. Soyez le premier.")}
        </p>
      )}

      {/* Champ d'ajout */}
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-outline-variant/40 pt-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 500))}
          onFocus={() => status !== "authenticated" && onNeedAuth?.()}
          placeholder={tr("commentPlaceholder", "Ajouter un commentaire…")}
          className="flex-grow bg-transparent border-none outline-none text-sm text-primary placeholder:text-on-surface-variant/60"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label={tr("send", "Envoyer")}
          className="shrink-0 w-9 h-9 flex items-center justify-center rounded-full bg-primary text-white hover:bg-on-tertiary-container transition-colors disabled:opacity-40"
        >
          {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} className="rtl:-scale-x-100" />}
        </button>
      </form>
      {error && <p role="alert" className="text-[12px] text-red-700 mt-2">{error}</p>}
    </div>
  );
}