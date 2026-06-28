"use client";

// src/app/[locale]/dashboard/DashboardClient.jsx
// La partie visuelle du dashboard (client). Reçoit les infos de session
// déjà vérifiées par la page serveur. Affiche un accueil + le rôle, et
// prépare les emplacements des futurs blocs (pépinière / admin).

import { signOut } from "next-auth/react";
import { LogOut, ShieldCheck, Store, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
export const metadata = {
  title: "Dashboard",
};
export default function DashboardClient({ name, email, role }) {
  const isAdmin = role === "admin";

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-container-max mx-auto">
        {/* En-tête */}
        <header className="flex flex-wrap items-start justify-between gap-6 mb-12">
          <div>
            <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.2em] text-secondary mb-3">
              {isAdmin ? (
                <>
                  <ShieldCheck size={14} aria-hidden="true" />
                  Administration
                </>
              ) : (
                <>
                  <Store size={14} aria-hidden="true" />
                  Espace pépinière
                </>
              )}
            </span>
            <h1 className="font-display-lg text-[1.8rem] md:text-[2.4rem] font-light text-primary leading-tight">
              Bonjour {name}
            </h1>
            <p className="text-on-surface-variant text-body-md mt-2">
              {email}
            </p>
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

        {/* Contenu selon le rôle (emplacements à remplir ensuite) */}
        {isAdmin ? (
          <section className="grid gap-6 md:grid-cols-2">
            <LinkCard
              href="/dashboard/validation"
              title="Plantes à valider"
              text="Les plantes créées par les pépinières apparaissent ici pour validation."
              cta="Voir la file"
            />
            <LinkCard
              href="/dashboard/pepinieres"
              title="Pépinières"
              text="Toutes les pépinières, leurs comptes et leur nombre d'offres."
              cta="Voir les pépinières"
            />
            <LinkCard
              href="/dashboard/collection"
              title="Collection"
              text="Toutes les plantes publiées du catalogue Verdora."
              cta="Voir la collection"
            />
            <LinkCard
              href="/dashboard/comptes"
              title="Créer un accès pépinière"
              text="Donner un identifiant et un mot de passe à une nouvelle pépinière."
              cta="Créer un accès"
            />
          </section>
        ) : (
          <section className="grid gap-6 md:grid-cols-2">
            <LinkCard
              href="/dashboard/ma-pepiniere"
              title="Ma pépinière"
              text="Modifier vos informations : nom, ville, livraison, réseaux sociaux."
              cta="Modifier mes infos"
            />
            <LinkCard
              href="/dashboard/offres"
              title="Mes offres"
              text="Ajouter des plantes du catalogue, fixer les prix, gérer le stock."
              cta="Gérer mes offres"
            />
          </section>
        )}

        <p className="text-on-surface-variant/70 text-sm mt-12">
          Rôle : <strong>{isAdmin ? "Administrateur" : "Pépinière"}</strong>
        </p>
      </div>
    </main>
  );
}

// Carte d'emplacement provisoire, en attendant le vrai contenu.
function PlaceholderCard({ title, text }) {
  return (
    <div className="p-7 bg-white border border-outline-variant">
      <h2 className="font-headline-md text-[1.2rem] font-light text-primary mb-2">
        {title}
      </h2>
      <p className="text-on-surface-variant font-body-md text-body-sm leading-relaxed">
        {text}
      </p>
      <span className="inline-block mt-4 font-label-sm text-[10px] uppercase tracking-[0.16em] text-secondary">
        Bientôt
      </span>
    </div>
  );
}

// Carte active : mène vers une page du dashboard.
function LinkCard({ href, title, text, cta }) {
  return (
    <Link
      href={href}
      className="group p-7 bg-white border border-outline-variant hover:border-primary hover:shadow-lg transition-all flex flex-col"
    >
      <h2 className="font-headline-md text-[1.2rem] font-light text-primary mb-2">
        {title}
      </h2>
      <p className="text-on-surface-variant font-body-md text-body-sm leading-relaxed">
        {text}
      </p>
      <span className="inline-flex items-center gap-1.5 mt-4 font-label-sm text-[11px] uppercase tracking-[0.16em] text-primary group-hover:gap-2.5 transition-all">
        {cta}
        <ArrowRight size={14} aria-hidden="true" />
      </span>
    </Link>
  );
}