"use client";

// src/app/[locale]/mon-espace/MonEspaceClient.jsx

import { useState, useRef } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  Heart, LogOut, Plus, Clock, CheckCircle2, XCircle, MessageCircle,
  ImageOff, ArrowLeft, Pencil, Trash2, X, Camera,
} from "lucide-react";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 1024 * 1024; // 1 Mo

export default function MonEspaceClient({
  name, email, image, initialPosts = [], stats = { published: 0, pending: 0 },
}) {
  const t = useTranslations("MonEspace");
  const router = useRouter();
  const { update } = useSession();

  const [profile, setProfile] = useState({ name, image });
  const [posts, setPosts] = useState(initialPosts);
  const [liveStats, setLiveStats] = useState(stats);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);

  function recomputeStats(list) {
    setLiveStats({
      published: list.filter((p) => p.status === "published").length,
      pending: list.filter((p) => p.status === "pending").length,
    });
  }

  async function handleProfileSaved(next) {
    setProfile(next);
    // Met à jour la session NextAuth (cohérence globale)…
    await update({ name: next.name, image: next.image });
    // …et prévient la navbar (UserMenu vit hors de cette page) pour
    // qu'elle relise le profil `member` à jour, sans reload de page.
    window.dispatchEvent(new Event("profile:updated"));
    setEditingProfile(false);
  }

  function handlePostUpdated(updated) {
    const next = posts.map((p) => (p.id === updated.id ? { ...p, ...updated } : p));
    setPosts(next);
    setEditingPost(null);
  }

  function handlePostDeleted(id) {
    const next = posts.filter((p) => p.id !== id);
    setPosts(next);
    recomputeStats(next);
    setDeletingPost(null);
  }

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-container-max mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
          {t("backHome")}
        </Link>

        <header className="flex flex-wrap items-start justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className="relative">
              {profile.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.image}
                  alt=""
                  className="w-16 h-16 rounded-full object-cover border border-outline-variant"
                />
              ) : (
                <span className="w-16 h-16 flex items-center justify-center rounded-full bg-surface-container-low text-primary">
                  <Heart size={26} aria-hidden="true" />
                </span>
              )}
              <button
                type="button"
                onClick={() => setEditingProfile(true)}
                aria-label={t("editProfile")}
                className="absolute -bottom-1 -right-1 rtl:right-auto rtl:-left-1 w-7 h-7 flex items-center justify-center rounded-full bg-primary text-white border-2 border-background hover:opacity-90 transition"
              >
                <Camera size={13} aria-hidden="true" />
              </button>
            </div>
            <div>
              <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.2em] text-secondary mb-2">
                <Heart size={14} aria-hidden="true" />
                {t("plantLover")}
              </span>
              <h1 className="font-display-lg text-[1.8rem] md:text-[2.2rem] font-light text-primary leading-tight">
                {profile.name}
              </h1>
              <p className="text-on-surface-variant text-body-md mt-1">{email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingProfile(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition-colors"
            >
              <Pencil size={14} aria-hidden="true" />
              {t("editProfile")}
            </button>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition-colors"
            >
              <LogOut size={14} aria-hidden="true" />
              {t("logout")}
            </button>
          </div>
        </header>

        <section className="flex flex-wrap items-center gap-4 mb-12">
          <StatPill icon={<CheckCircle2 size={16} aria-hidden="true" />} value={liveStats.published} label={t("statPublished")} />
          <StatPill icon={<Clock size={16} aria-hidden="true" />} value={liveStats.pending} label={t("statPending")} />
          <Link
            href="/communaute/publier"
            className="ml-auto rtl:ml-0 rtl:mr-auto inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition"
          >
            <Plus size={16} aria-hidden="true" />
            {t("publishPhoto")}
          </Link>
        </section>

        <h2 className="font-headline-md text-[1.3rem] font-light text-primary mb-6">
          {t("myPosts")}
        </h2>

        {posts.length === 0 ? (
          <EmptyState t={t} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                t={t}
                onEdit={() => setEditingPost(post)}
                onDelete={() => setDeletingPost(post)}
              />
            ))}
          </div>
        )}
      </div>

      {editingProfile && (
        <ProfileModal
          t={t}
          initialName={profile.name}
          initialImage={profile.image}
          onClose={() => setEditingProfile(false)}
          onSaved={handleProfileSaved}
        />
      )}

      {editingPost && (
        <EditPostModal
          t={t}
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSaved={handlePostUpdated}
        />
      )}

      {deletingPost && (
        <DeleteModal
          t={t}
          post={deletingPost}
          onClose={() => setDeletingPost(null)}
          onDeleted={handlePostDeleted}
        />
      )}
    </main>
  );
}

/* ------------------------------------------------------------------ */

function StatPill({ icon, value, label }) {
  return (
    <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-outline-variant">
      <span className="text-primary">{icon}</span>
      <strong className="font-headline-md text-lg font-light text-primary tabular-nums">{value}</strong>
      <span className="text-on-surface-variant text-sm">{label}</span>
    </span>
  );
}

function PostCard({ post, t, onEdit, onDelete }) {
  const isLive = post.status === "published";

  const media = (
    <div className="relative aspect-[4/3] bg-surface-container-low">
      {post.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.imageUrl} alt={post.caption || ""} className="w-full h-full object-cover" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-on-surface-variant/50">
          <ImageOff size={28} aria-hidden="true" />
        </span>
      )}
      <StatusBadge status={post.status} t={t} />
    </div>
  );

  const body = (
    <div className="p-5 flex flex-col flex-1">
      {post.plant?.name && (
        <span className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-1.5">
          {post.plant.name}
        </span>
      )}
      {post.caption && (
        <p className="text-on-surface-variant font-body-md text-body-sm leading-relaxed line-clamp-3">
          {post.caption}
        </p>
      )}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-outline-variant text-on-surface-variant text-sm">
        <span className="inline-flex items-center gap-1.5">
          <Heart size={14} aria-hidden="true" />
          {post.likeCount ?? 0}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle size={14} aria-hidden="true" />
          {post.commentCount ?? 0}
        </span>
      </div>
    </div>
  );

  return (
    <article className="group bg-white border border-outline-variant overflow-hidden flex flex-col">
      {isLive ? (
        <Link href={`/communaute#post-${post.id}`} className="block hover:opacity-95 transition">
          {media}
        </Link>
      ) : (
        media
      )}
      {body}
      <div className="flex items-center gap-2 px-5 pb-5">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.1em] hover:bg-surface-container-low transition-colors"
        >
          <Pencil size={13} aria-hidden="true" />
          {t("editPost")}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-red-200 text-red-700 text-[11px] uppercase tracking-[0.1em] hover:bg-red-50 transition-colors"
        >
          <Trash2 size={13} aria-hidden="true" />
          {t("deletePost")}
        </button>
      </div>
    </article>
  );
}

function StatusBadge({ status, t }) {
  const config = {
    published: { icon: <CheckCircle2 size={13} aria-hidden="true" />, className: "bg-primary text-white" },
    pending: { icon: <Clock size={13} aria-hidden="true" />, className: "bg-white text-on-surface-variant border border-outline-variant" },
    rejected: { icon: <XCircle size={13} aria-hidden="true" />, className: "bg-white text-red-700 border border-red-200" },
  };
  const c = config[status] || config.pending;
  return (
    <span className={`absolute top-3 left-3 rtl:left-auto rtl:right-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-label-sm uppercase tracking-[0.1em] ${c.className}`}>
      {c.icon}
      {t(`status.${status}`)}
    </span>
  );
}

function EmptyState({ t }) {
  return (
    <div className="text-center py-16 px-6 bg-white border border-outline-variant">
      <span className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-full bg-surface-container-low text-primary">
        <Heart size={26} aria-hidden="true" />
      </span>
      <h3 className="font-display-lg text-xl font-light text-primary mb-2">{t("emptyTitle")}</h3>
      <p className="text-on-surface-variant text-sm mb-8 max-w-sm mx-auto leading-relaxed">{t("emptyText")}</p>
      <Link
        href="/communaute/publier"
        className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition"
      >
        <Plus size={16} aria-hidden="true" />
        {t("publishFirst")}
      </Link>
    </div>
  );
}

/* --- Modales --------------------------------------------------------- */

function ModalShell({ title, onClose, closeLabel, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white border border-outline-variant max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant">
          <h3 className="font-headline-md text-lg font-light text-primary">{title}</h3>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="text-on-surface-variant hover:text-primary transition-colors">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function ProfileModal({ t, initialName, initialImage, onClose, onSaved }) {
  const [name, setName] = useState(initialName || "");
  const [preview, setPreview] = useState(initialImage || null);
  const [file, setFile] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  function pickFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) return setError(t("errorFormat"));
    if (f.size > MAX_SIZE) return setError(t("errorSize"));
    setError("");
    setFile(f);
    setRemoveImage(false);
    setPreview(URL.createObjectURL(f));
  }

  function clearAvatar() {
    setFile(null);
    setPreview(null);
    setRemoveImage(true);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function submit() {
    if (!name.trim()) return setError(t("errorName"));
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("name", name.trim());
      if (file) fd.append("avatar", file);
      if (removeImage) fd.append("removeImage", "1");

      const res = await fetch("/api/me/profile", { method: "PATCH", body: fd });
      if (!res.ok) throw new Error();
      const data = await res.json();
      onSaved({ name: data.name, image: data.image ?? null });
    } catch {
      setError(t("errorGeneric"));
      setBusy(false);
    }
  }

  return (
    <ModalShell title={t("profileModalTitle")} onClose={onClose} closeLabel={t("close")}>
      <div className="flex flex-col items-center gap-3 mb-6">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="w-24 h-24 rounded-full object-cover border border-outline-variant" />
        ) : (
          <span className="w-24 h-24 flex items-center justify-center rounded-full bg-surface-container-low text-primary">
            <Heart size={30} aria-hidden="true" />
          </span>
        )}
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => inputRef.current?.click()} className="text-[11px] uppercase tracking-[0.12em] text-primary hover:underline">
            {t("changeAvatar")}
          </button>
          {preview && (
            <button type="button" onClick={clearAvatar} className="text-[11px] uppercase tracking-[0.12em] text-red-700 hover:underline">
              {t("removeAvatar")}
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} className="hidden" />
        <p className="text-on-surface-variant text-xs text-center">{t("avatarHint")}</p>
      </div>

      <label className="block font-label-sm text-[11px] uppercase tracking-[0.12em] text-on-surface-variant mb-2">
        {t("nameLabel")}
      </label>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("namePlaceholder")}
        className="w-full px-4 py-3 border border-outline-variant bg-white text-on-surface focus:border-primary outline-none mb-4"
      />

      {error && <p className="text-red-700 text-sm mb-4">{error}</p>}

      <div className="flex items-center gap-3">
        <button type="button" onClick={submit} disabled={busy} className="flex-1 px-6 py-3 bg-primary text-white text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition disabled:opacity-60">
          {busy ? t("saving") : t("save")}
        </button>
        <button type="button" onClick={onClose} disabled={busy} className="px-6 py-3 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition">
          {t("cancel")}
        </button>
      </div>
    </ModalShell>
  );
}

function EditPostModal({ t, post, onClose, onSaved }) {
  const [caption, setCaption] = useState(post.caption || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/me/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: caption.trim() }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      onSaved({ id: post.id, caption: data.caption });
    } catch {
      setError(t("errorGeneric"));
      setBusy(false);
    }
  }

  return (
    <ModalShell title={t("editPostTitle")} onClose={onClose} closeLabel={t("close")}>
      {post.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.imageUrl} alt="" className="w-full aspect-[4/3] object-cover mb-4 border border-outline-variant" />
      )}
      <label className="block font-label-sm text-[11px] uppercase tracking-[0.12em] text-on-surface-variant mb-2">
        {t("captionLabel")}
      </label>
      <textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder={t("captionPlaceholder")}
        rows={4}
        className="w-full px-4 py-3 border border-outline-variant bg-white text-on-surface focus:border-primary outline-none resize-none mb-4"
      />
      {error && <p className="text-red-700 text-sm mb-4">{error}</p>}
      <div className="flex items-center gap-3">
        <button type="button" onClick={submit} disabled={busy} className="flex-1 px-6 py-3 bg-primary text-white text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition disabled:opacity-60">
          {busy ? t("saving") : t("save")}
        </button>
        <button type="button" onClick={onClose} disabled={busy} className="px-6 py-3 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition">
          {t("cancel")}
        </button>
      </div>
    </ModalShell>
  );
}

function DeleteModal({ t, post, onClose, onDeleted }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/me/posts/${post.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      onDeleted(post.id);
    } catch {
      setError(t("errorGeneric"));
      setBusy(false);
    }
  }

  return (
    <ModalShell title={t("deleteConfirmTitle")} onClose={onClose} closeLabel={t("close")}>
      <p className="text-on-surface-variant text-sm leading-relaxed mb-6">{t("deleteConfirmText")}</p>
      {error && <p className="text-red-700 text-sm mb-4">{error}</p>}
      <div className="flex items-center gap-3">
        <button type="button" onClick={confirm} disabled={busy} className="flex-1 px-6 py-3 bg-red-700 text-white text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition disabled:opacity-60">
          {busy ? t("saving") : t("confirmDelete")}
        </button>
        <button type="button" onClick={onClose} disabled={busy} className="px-6 py-3 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition">
          {t("cancel")}
        </button>
      </div>
    </ModalShell>
  );
}