"use client";

// src/app/[locale]/dashboard/DashboardClient.jsx

import { signOut } from "next-auth/react";
import { LogOut, ShieldCheck, Store, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import NewsletterPanel from "./NewsletterPanel";
import OrderNotifications from "./OrderNotifications";

export default function DashboardClient({
  name,
  email,
  role,
  counts = {}, // { pendingPlants, newOrders, pendingRequests, pendingCommunity }
}) {
  const isAdmin = role === "admin";
  const {
    pendingPlants = 0,
    newOrders = 0,
    pendingRequests = 0,
    pendingCommunity = 0,
  } = counts;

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
            <p className="text-on-surface-variant text-body-md mt-2">{email}</p>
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

        <OrderNotifications />

        {/* Contenu selon le rôle */}
        {isAdmin ? (
          <section className="grid gap-6 md:grid-cols-2">
            <LinkCard
              href="/dashboard/validation"
              title="Plantes à valider"
              text="Les plantes créées par les pépinières apparaissent ici pour validation."
              cta="Voir la file"
              badge={pendingPlants}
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
              href="/dashboard/commandes"
              title="Commandes reçues"
              text="Toutes les commandes passées sur les pépinières, par date."
              cta="Voir les commandes"
              badge={newOrders}
            />
            <LinkCard
              href="/dashboard/comptes"
              title="Créer un accès pépinière"
              text="Donner un identifiant et un mot de passe à une nouvelle pépinière."
              cta="Créer un accès"
            />
            <LinkCard
              href="/dashboard/demandes"
              title="Demandes d'adhésion"
              text="Les pépinières qui souhaitent rejoindre Verdora. À examiner et approuver."
              cta="Voir les demandes"
              badge={pendingRequests}
            />
            <LinkCard
              href="/dashboard/communaute"
              title="Mur communauté"
              text="Les photos partagées par les membres. À vérifier avant publication sur le site."
              cta="Modérer les publications"
              badge={pendingCommunity}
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
            <LinkCard
              href="/dashboard/commandes"
              title="Mes commandes"
              text="Les commandes reçues par votre pépinière, de la plus récente à la plus ancienne."
              cta="Voir mes commandes"
              badge={newOrders}
            />
          </section>
        )}

        {/* Panneau newsletter : admin uniquement */}
        {isAdmin && <NewsletterPanel />}

        <p className="text-on-surface-variant/70 text-sm mt-12">
          Rôle : <strong>{isAdmin ? "Administrateur" : "Pépinière"}</strong>
        </p>
      </div>
    </main>
  );
}

// Carte active : mène vers une page du dashboard.
// `badge` : nombre d'éléments en attente (0 ou absent = pas de pastille).
function LinkCard({ href, title, text, cta, badge = 0 }) {
  const hasBadge = badge > 0;

  return (
    <Link
      href={href}
      className="group relative p-7 bg-white border border-outline-variant hover:border-primary hover:shadow-lg transition-all flex flex-col"
    >
      {hasBadge && (
        <span
          className="absolute top-5 right-5 inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-on-tertiary-container text-white text-[11px] font-bold leading-none tabular-nums"
          aria-label={`${badge} en attente`}
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}

      <h2 className="font-headline-md text-[1.2rem] font-light text-primary mb-2 pr-10">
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