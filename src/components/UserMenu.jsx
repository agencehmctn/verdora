"use client";

// src/components/UserMenu.jsx
// Indicateur de session pour la navbar.
//  • Déconnecté → lien discret « Espace pro ».
//  • Connecté   → avatar + nom, menu déroulant selon le rôle.
//
// Le nom/avatar affichés viennent du document Sanity `member` (source
// d'autorité, éditable), récupéré via GET /api/me/profile en no-store.
// Fallback sur session.user tant que le profil n'est pas chargé.
// Le composant se rafraîchit après une édition (event "profile:updated")
// et au retour de focus sur l'onglet.

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import {
  User,
  LogOut,
  LayoutDashboard,
  Sprout,
  Heart,
  ChevronDown,
} from "lucide-react";
import { Link } from "@/i18n/navigation";

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

export default function UserMenu({ variant = "dark", compact = false }) {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const solid = variant === "dark";
  const isMember = session?.user?.role === "member";

  // ── Profil "member" (nom + avatar) : source d'autorité ──
  const [profile, setProfile] = useState(null);

  const loadProfile = useCallback(async () => {
    if (status !== "authenticated" || !isMember) return;
    try {
      const res = await fetch("/api/me/profile", { cache: "no-store" });
      if (res.ok) setProfile(await res.json());
    } catch {
      /* on garde le fallback session */
    }
  }, [status, isMember]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProfile();
  }, [loadProfile]);

  // Rafraîchit après une édition de profil et au retour de focus.
  useEffect(() => {
    if (!isMember) return;
    const refresh = () => loadProfile();
    window.addEventListener("profile:updated", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("profile:updated", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [isMember, loadProfile]);

  // Fermeture du menu au clic extérieur + Échap
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Pendant le chargement de la session : on réserve la place, discret.
  if (status === "loading") {
    return (
      <span
        aria-hidden="true"
        className={`w-9 h-9 rounded-full ${solid ? "bg-surface-container-low" : "bg-white/15"}`}
      />
    );
  }

  // ── Déconnecté : lien vers la connexion ──
  if (status !== "authenticated") {
    return (
      <Link
        href="/login"
        aria-label="Se connecter"
        title="Se connecter"
        className={`w-9 h-9 flex items-center justify-center opacity-60 hover:opacity-100 transition-all duration-500 ${
          solid ? "text-neutral-700 hover:text-primary" : "text-white hover:text-white/70"
        }`}
      >
        <User size={16} />
      </Link>
    );
  }

  // ── Connecté ──
  const user = session.user;
  const isPro = user.role === "admin" || user.role === "nursery";

  // Nom/avatar affichés : profil member en priorité, sinon session.
  const displayName = profile?.name || user.name || "";
  const displayImage =
    profile?.image !== undefined ? profile?.image : user.image;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`group flex items-center rounded-full transition-colors ${
          compact ? "p-0.5" : "gap-2 pl-1 pr-2 py-1"
        } ${solid ? "hover:bg-surface-container-low" : "hover:bg-white/10"}`}
      >
        {/* Avatar */}
        <span className="relative w-8 h-8 rounded-full overflow-hidden bg-tertiary-fixed flex items-center justify-center shrink-0">
          {displayImage ? (
            <Image src={displayImage} alt="" fill sizes="32px" className="object-cover" />
          ) : (
            <span className="font-label-sm text-[11px] font-bold text-on-tertiary-container">
              {initials(displayName)}
            </span>
          )}
        </span>

        {/* Prénom — masqué sur très petit écran et en mode compact */}
        {!compact && (
          <span
            className={`hidden sm:block font-label-sm text-[12px] max-w-[90px] truncate ${
              solid ? "text-primary" : "text-white"
            }`}
          >
            {displayName?.split(" ")[0]}
          </span>
        )}

        {!compact && (
          <ChevronDown
            size={13}
            aria-hidden="true"
            className={`transition-transform duration-300 ${open ? "rotate-180" : ""} ${
              solid ? "text-on-surface-variant" : "text-white/70"
            }`}
          />
        )}
      </button>

      {/* Menu déroulant */}
      {open && (
        <div className="absolute right-0 rtl:right-auto rtl:left-0 top-12 min-w-[220px] bg-white rounded-xl shadow-[0_24px_60px_rgba(0,0,0,.16)] border border-black/5 overflow-hidden z-50">
          {/* En-tête : nom + email */}
          <div className="px-4 py-3.5 border-b border-black/5">
            <p className="font-label-sm text-sm font-medium text-primary truncate">
              {displayName}
            </p>
            {user.email && (
              <p className="font-body-md text-[12px] text-on-surface-variant truncate">
                {user.email}
              </p>
            )}
          </div>

          {/* Liens */}
          <div className="py-1.5">
            {isMember && (
              <Link
                href="/mon-espace"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 font-label-sm text-[12px] uppercase tracking-[0.1em] text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors"
              >
                <Heart size={15} aria-hidden="true" />
                Mon espace
              </Link>
            )}

            <Link
              href="/jardin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 font-label-sm text-[12px] uppercase tracking-[0.1em] text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors"
            >
              <Sprout size={15} aria-hidden="true" />
              Mon jardin
            </Link>

            {isPro && (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 font-label-sm text-[12px] uppercase tracking-[0.1em] text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors"
              >
                <LayoutDashboard size={15} aria-hidden="true" />
                Tableau de bord
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                signOut({ callbackUrl: "/" });
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 font-label-sm text-[12px] uppercase tracking-[0.1em] text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors"
            >
              <LogOut size={15} aria-hidden="true" />
              Déconnexion
            </button>
          </div>
        </div>
      )}
    </div>
  );
}