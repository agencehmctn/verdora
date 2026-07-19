"use client";

// src/app/[locale]/mon-espace/MonEspaceClient.jsx
// Interface de l'espace perso du plant lover : profil, statistiques,
// et la liste de ses publications avec leur statut de modération.

import { signOut } from "next-auth/react";
import { Link } from "@/i18n/navigation";
import {
  Heart,
  LogOut,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  MessageCircle,
  ImageOff,
  ArrowLeft,
} from "lucide-react";

export default function MonEspaceClient({
  name,
  email,
  image,
  initialPosts = [],
  stats = { published: 0, pending: 0 },
}) {
  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-container-max mx-auto">
        {/* Retour à l'accueil */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
          Retour à l&apos;accueil
        </Link>

        {/* En-tête profil */}
        <header className="flex flex-wrap items-start justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt=""
                className="w-16 h-16 rounded-full object-cover border border-outline-variant"
              />
            ) : (
              <span className="w-16 h-16 flex items-center justify-center rounded-full bg-surface-container-low text-primary">
                <Heart size={26} aria-hidden="true" />
              </span>
            )}
            <div>
              <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.2em] text-secondary mb-2">
                <Heart size={14} aria-hidden="true" />
                Plant lover
              </span>
              <h1 className="font-display-lg text-[1.8rem] md:text-[2.2rem] font-light text-primary leading-tight">
                {name}
              </h1>
              <p className="text-on-surface-variant text-body-md mt-1">{email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition-colors"
          >
            <LogOut size={14} aria-hidden="true" />
            Déconnexion
          </button>
        </header>

        {/* Statistiques + action publier */}
        <section className="flex flex-wrap items-center gap-4 mb-12">
          <StatPill
            icon={<CheckCircle2 size={16} aria-hidden="true" />}
            value={stats.published}
            label="publiées"
          />
          <StatPill
            icon={<Clock size={16} aria-hidden="true" />}
            value={stats.pending}
            label="en attente"
          />

          <Link
            href="/communaute/publier"
            className="ml-auto inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition"
          >
            <Plus size={16} aria-hidden="true" />
            Publier une photo
          </Link>
        </section>

        {/* Mes publications */}
        <h2 className="font-headline-md text-[1.3rem] font-light text-primary mb-6">
          Mes publications
        </h2>

        {initialPosts.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {initialPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Sous-composants                                                     */
/* ------------------------------------------------------------------ */

function StatPill({ icon, value, label }) {
  return (
    <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-outline-variant">
      <span className="text-primary">{icon}</span>
      <strong className="font-headline-md text-lg font-light text-primary tabular-nums">
        {value}
      </strong>
      <span className="text-on-surface-variant text-sm">{label}</span>
    </span>
  );
}

// Carte d'une publication du membre, avec pastille de statut.
// Publiée → cliquable vers sa place sur le mur public. En attente /
// rejetée → non cliquable (elle n'est pas sur le mur).
function PostCard({ post }) {
  const isLive = post.status === "published";

  const inner = (
    <>
      <div className="relative aspect-[4/3] bg-surface-container-low">
        {post.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.imageUrl}
            alt={post.caption || ""}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-on-surface-variant/50">
            <ImageOff size={28} aria-hidden="true" />
          </span>
        )}
        <StatusBadge status={post.status} />
      </div>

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
    </>
  );

  if (isLive) {
    return (
      <Link
        href={`/communaute#post-${post.id}`}
        className="group bg-white border border-outline-variant overflow-hidden flex flex-col hover:border-primary hover:shadow-lg transition-all"
      >
        {inner}
      </Link>
    );
  }

  return (
    <article className="bg-white border border-outline-variant overflow-hidden flex flex-col">
      {inner}
    </article>
  );
}

// Pastille de statut de modération, posée sur l'image.
function StatusBadge({ status }) {
  const config = {
    published: {
      icon: <CheckCircle2 size={13} aria-hidden="true" />,
      label: "Publiée",
      className: "bg-primary text-white",
    },
    pending: {
      icon: <Clock size={13} aria-hidden="true" />,
      label: "En attente",
      className: "bg-white text-on-surface-variant border border-outline-variant",
    },
    rejected: {
      icon: <XCircle size={13} aria-hidden="true" />,
      label: "Non retenue",
      className: "bg-white text-red-700 border border-red-200",
    },
  };
  const c = config[status] || config.pending;

  return (
    <span
      className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-label-sm uppercase tracking-[0.1em] ${c.className}`}
    >
      {c.icon}
      {c.label}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16 px-6 bg-white border border-outline-variant">
      <span className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-full bg-surface-container-low text-primary">
        <Heart size={26} aria-hidden="true" />
      </span>
      <h3 className="font-display-lg text-xl font-light text-primary mb-2">
        Aucune publication pour l&apos;instant
      </h3>
      <p className="text-on-surface-variant text-sm mb-8 max-w-sm mx-auto leading-relaxed">
        Partagez une photo de vos plantes avec la communauté. Après vérification,
        elle apparaîtra sur le mur.
      </p>
      <Link
        href="/communaute/publier"
        className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition"
      >
        <Plus size={16} aria-hidden="true" />
        Publier ma première photo
      </Link>
    </div>
  );
}