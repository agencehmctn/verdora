// src/app/[locale]/dashboard/page.jsx
// Server Component : session vérifiée côté serveur AVANT tout rendu.
// Calcule les compteurs "en attente" pour les pastilles des cartes.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tableau de bord",
};

export default async function DashboardPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect(`/${locale}/login?callbackUrl=/dashboard`);
  }

  const { name, email, role } = session.user;
  const accountId = session.user.accountId;

  // Commandes non traitées = statut "recue" (+ variantes non normalisées
  // encore en base : "nouvelle"). On couvre les deux pour être sûr.
  const orderPending = `status == "recue" || status == "nouvelle" || !defined(status)`;

  let counts = {};

  if (role === "admin") {
    const [pendingPlants, newOrders, pendingRequests, pendingCommunity] =
      await Promise.all([
        sanityReadFresh.fetch(`count(*[_type == "plant" && status == "pending"])`),
        sanityReadFresh.fetch(`count(*[_type == "order" && (${orderPending})])`),
        sanityReadFresh.fetch(`count(*[_type == "joinRequest" && status == "pending"])`),
        sanityReadFresh.fetch(`count(*[_type == "communityPost" && status == "pending"])`),
      ]);
    counts = { pendingPlants, newOrders, pendingRequests, pendingCommunity };
  } else {
    // Pépinière : uniquement ses commandes non traitées.
    const newOrders = await sanityReadFresh.fetch(
      `count(*[_type == "order" && nursery->owner._ref == $accountId && (${orderPending})])`,
      { accountId }
    );
    counts = { newOrders };
  }

  return (
    <DashboardClient
      name={name}
      email={email}
      role={role}
      locale={locale}
      counts={counts}
    />
  );
}