// src/app/[locale]/dashboard/communaute/page.jsx
// Page ADMIN : modération du mur. Ne pas confondre avec la page PUBLIQUE
// src/app/[locale]/communaute/page.jsx (qui affiche le mur aux visiteurs).
// Ici : réservé admin, on liste les posts EN ATTENTE et on les modère.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPendingCommunityPosts } from "@/lib/community-data";
import CommunityModeration from "./CommunityModeration";

export const dynamic = "force-dynamic";

export const metadata = { title: "Modération — Mur communauté" };

export default async function ModerationPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect(`/${locale}/login?callbackUrl=/dashboard/communaute`);
  }
  if (session.user.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const pending = await getPendingCommunityPosts();

  return <CommunityModeration initialPosts={pending} />;
}