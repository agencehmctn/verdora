// src/app/[locale]/dashboard/comptes/page.jsx
// Page admin : créer un accès pépinière. Server Component qui vérifie
// le rôle ADMIN avant tout. Un non-admin est renvoyé vers le dashboard.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import CreateNurseryAccessForm from "./CreateNurseryAccessForm";

export const metadata = { title: "Créer un accès pépinière" };

export default async function ComptesPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect(`/${locale}/login?callbackUrl=/dashboard/comptes`);
  }
  // Réservé à l'admin : une pépinière n'a rien à faire ici.
  if (session.user.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  return <CreateNurseryAccessForm />;
}