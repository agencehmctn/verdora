// src/app/[locale]/dashboard/validation/page.jsx
// Admin : file des plantes en attente de validation (status == "pending").
// Le cœur de ton flux : une pépinière crée une plante inédite, elle reste
// invisible du public jusqu'à ce que tu la publies ici.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityRead } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import ValidationList from "./ValidationList";

export const metadata = { title: "Plantes à valider" };

export default async function ValidationPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) redirect(`/${locale}/login?callbackUrl=/dashboard/validation`);
  if (session.user.role !== "admin") redirect(`/${locale}/dashboard`);

  // Plantes en attente + quelle pépinière les a créées.
  const pending = await sanityRead.fetch(
    `*[_type == "plant" && status == "pending"] | order(_createdAt desc){
      _id,
      name,
      category,
      "createdBy": createdByNursery->name
    }`
  );

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
          Retour au tableau de bord
        </Link>

        <header className="mb-10">
          <h1 className="font-display-lg text-[1.8rem] md:text-[2.2rem] font-light text-primary mb-2">
            Plantes à valider
          </h1>
          <p className="text-on-surface-variant text-body-md">
            {pending.length === 0
              ? "Rien à valider pour le moment."
              : `${pending.length} plante${pending.length > 1 ? "s" : ""} en attente.`}
          </p>
        </header>

        <ValidationList initialPlants={pending} />
      </div>
    </main>
  );
}