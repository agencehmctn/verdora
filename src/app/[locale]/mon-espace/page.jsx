// src/app/[locale]/mon-espace/page.jsx
// Espace perso du PLANT LOVER (rôle "member").
// Réservé aux membres connectés via Google/Facebook. Les comptes pro
// (admin / nursery) sont renvoyés vers leur dashboard : cet espace
// n'est pas fait pour eux.
//
// Le nom et l'avatar affichés viennent EN PRIORITÉ du document `member`
// (édité dans l'espace perso), avec repli sur les infos de la session
// OAuth si le membre n'a jamais personnalisé son profil.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getPostsByAuthor,
  getAuthorStats,
  getMemberProfile,
} from "@/lib/community-data";
import MonEspaceClient from "./MonEspaceClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Mon espace — Verdora" };

export default async function MonEspacePage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  // Pas connecté → login, avec retour ici après connexion.
  if (!session?.user) {
    redirect(`/${locale}/login?callbackUrl=/mon-espace`);
  }

  // Comptes pro : ils ont leur propre dashboard.
  if (session.user.role !== "member") {
    redirect(`/${locale}/dashboard`);
  }

  const authorKey = session.user.accountId;

  const [posts, stats, member] = await Promise.all([
    getPostsByAuthor(authorKey),
    getAuthorStats(authorKey),
    getMemberProfile(authorKey),
  ]);

  return (
    <MonEspaceClient
      name={member?.name || session.user.name || "Plant lover"}
      email={session.user.email}
      image={member?.image ?? session.user.image}
      initialPosts={posts}
      stats={stats}
    />
  );
}