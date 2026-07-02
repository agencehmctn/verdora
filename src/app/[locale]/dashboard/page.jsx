// src/app/[locale]/dashboard/page.jsx
// Squelette du tableau de bord. Server Component : la session est
// vérifiée côté serveur AVANT tout rendu. Si pas connecté → redirige
// vers /login (double sécurité avec le proxy).
//
// Pour l'instant : accueille la personne et affiche son rôle.
// Les blocs "pépinière" et "admin" seront remplis ensuite.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import DashboardClient from "./DashboardClient";

// ... dans le JSX, là où tu veux l'afficher :

export const metadata = {
  title: "Tableau de bord",
};

export default async function DashboardPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  // Sécurité serveur : pas de session valide → login.
  // (Le proxy a déjà filtré l'absence de cookie ; ici on valide la session.)
  // callbackUrl SANS préfixe de langue : le router next-intl le rajoute
  // après connexion (sinon on obtient /fr/fr/dashboard).
  if (!session?.user) {
    redirect(`/${locale}/login?callbackUrl=/dashboard`);
  }

  const { name, email, role } = session.user;

  return (
    <DashboardClient
      name={name}
      email={email}
      role={role}
      locale={locale}
    />
  );
}