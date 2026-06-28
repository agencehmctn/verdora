"use client";

// src/components/AuthNav.jsx
// Point d'accès à l'espace connecté, à placer dans la Navbar.
//
// Comportement :
//   • Déconnecté  → n'affiche RIEN (le login reste accessible par /fr/login,
//                   URL que tu partages aux pépinières).
//   • Connecté    → « Mon espace » (vers le dashboard) + « Déconnexion ».
//
// Il lit l'état via useSession() (fourni par AuthProvider dans le layout).

import { useSession, signOut } from "next-auth/react";
import { LogOut, LayoutDashboard } from "lucide-react";
import { Link } from "@/i18n/navigation";

export default function AuthNav({ variant = "dark" }) {
  const { data: session, status } = useSession();

  // Pendant le chargement de la session, on n'affiche rien (évite le clignotement).
  if (status === "loading") return null;

  // Déconnecté : aucun élément visible.
  if (!session?.user) return null;

  // Couleurs selon le fond de la navbar (clair au scroll / transparent en haut).
  const textClass = variant === "light" ? "text-white" : "text-primary";
  const borderClass =
    variant === "light" ? "border-white/40" : "border-outline-variant";

  // Admin et pépinière vont au même /dashboard ; la page adapte le contenu
  // selon le rôle (brique suivante).
  const isAdmin = session.user.role === "admin";

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/dashboard"
        className={`inline-flex items-center gap-1.5 font-label-sm text-[11px] uppercase tracking-[0.14em] ${textClass} hover:opacity-70 transition-opacity`}
      >
        <LayoutDashboard size={15} aria-hidden="true" />
        {isAdmin ? "Admin" : "Mon espace"}
      </Link>

      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        aria-label="Déconnexion"
        className={`inline-flex items-center justify-center w-8 h-8 rounded-full border ${borderClass} ${textClass} hover:opacity-70 transition-opacity`}
      >
        <LogOut size={14} aria-hidden="true" />
      </button>
    </div>
  );
}