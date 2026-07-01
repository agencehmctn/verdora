// src/app/[locale]/dashboard/offres/page.jsx
// Espace pépinière : gérer ses offres.
//   - en haut : offres existantes
//   - en bas  : ajouter une offre (plante du catalogue + taille + prix + stock)
//
// Server Component : récupère LA pépinière de l'utilisateur connecté
// (via accountId), ses offres, et les 62 plantes publiées.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import OffersManager from "./OffersManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes offres" };

export default async function OffresPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) redirect(`/${locale}/login?callbackUrl=/dashboard/offres`);

  const accountId = session.user.accountId;
  const isAdmin = session.user.role === "admin";

  // La pépinière de l'utilisateur connecté (celle dont il est owner).
  // Pour un admin, cette page n'a pas de pépinière propre → on le renvoie
  // au dashboard (l'admin gère via ses pages dédiées).
  const nursery = await sanityReadFresh.fetch(
    `*[_type == "nursery" && owner._ref == $accountId][0]{ _id, name }`,
    { accountId }
  );

  if (!nursery) {
    if (isAdmin) redirect(`/${locale}/dashboard`);
    // Compte pépinière sans document nursery (cas rare) :
    return (
      <main className="min-h-screen bg-background pt-28 pb-24 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-on-surface-variant">
            Aucune pépinière n&apos;est associée à ce compte. Contacte
            l&apos;administrateur.
          </p>
        </div>
      </main>
    );
  }

  // Les offres de cette pépinière, avec le nom de la plante liée.
  const offers = await sanityReadFresh.fetch(
    `*[_type == "offer" && nursery._ref == $nurseryId] | order(_createdAt desc){
      _id,
      size,
      price,
      inStock,
      "plantId": plant._ref,
      "plantName": plant->name,
      "offerImageUrl": image.asset->url
    }`,
    { nurseryId: nursery._id }
  );

  // Le catalogue des plantes publiées (pour le menu déroulant d'ajout).
  const plants = await sanityReadFresh.fetch(
    `*[_type == "plant" && status == "published"] | order(name asc){
      "id": _id,
      name
    }`
  );
// Les accessoires de cette pépinière.
// Les accessoires de cette pépinière.
const accessories = await sanityReadFresh.fetch(
  `*[_type == "accessory" && references($nurseryId)] | order(_createdAt desc){
    _id,
    name,
    category,
    description,
    price,
    inStock,
    "imageUrl": image.asset->url
  }`,
  { nurseryId: nursery._id }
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
            Mes offres
          </h1>
          <p className="text-on-surface-variant text-body-md">
            {nursery.name} · {offers.length} offre{offers.length > 1 ? "s" : ""}
          </p>
        </header>

        <OffersManager
          nurseryId={nursery._id}
          initialOffers={offers}
           initialAccessories={accessories}  
          plants={plants}
        />
      </div>
    </main>
  );
}