// src/app/[locale]/dashboard/collection/page.jsx
// Admin : gérer les plantes (créer, modifier, retirer/publier, fusionner,
// supprimer). Affiche TOUTES les plantes actives (published + pending).
// Les fiches fusionnées (status "merged") sont exclues : elles n'existent
// plus que comme trace dans le Studio.

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import AdminPlantsManager from "./AdminPlantsManager";
import AdminPlantCreate from "./AdminPlantCreate";

export const dynamic = "force-dynamic";
export const metadata = { title: "Collection" };

export default async function AdminCollectionPage({ params }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) redirect(`/${locale}/login?callbackUrl=/dashboard/collection`);
  if (session.user.role !== "admin") redirect(`/${locale}/dashboard`);

  // Toutes les plantes actives (publiées + retirées), pour gestion.
  // `offersCount` sert à la fusion : c'est le nombre d'offres de pépinières
  // qui décide laquelle des deux fiches mérite d'être conservée.
  const plants = await sanityReadFresh.fetch(
    `*[_type == "plant" && status != "merged"] | order(status asc, name asc){
      _id,
      name,
      nameAr,
      category,
      status,
      "slug": slug.current,
      "image": coalesce(image.asset->originalFilename, imageFileName),
      "imageUrl": image.asset->url,
      "offersCount": count(*[_type == "offer" && plant._ref == ^._id]),
      "createdBy": createdByNursery->name
    }`
  );

  const publishedCount = plants.filter((p) => p.status === "published").length;

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-container-max mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
          Retour au tableau de bord
        </Link>

        <header className="mb-10">
          <h1 className="font-display-lg text-[1.8rem] md:text-[2.2rem] font-light text-primary mb-2">
            Collection
          </h1>
          <p className="text-on-surface-variant text-body-md">
            {plants.length} plante{plants.length > 1 ? "s" : ""} · {publishedCount} publiée
            {publishedCount > 1 ? "s" : ""}
          </p>
        </header>

        <AdminPlantCreate />
        <AdminPlantsManager plants={plants} />
      </div>
    </main>
  );
}