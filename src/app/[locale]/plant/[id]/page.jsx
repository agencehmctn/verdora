// src/app/[locale]/plant/[id]/page.jsx
// Fiche plante — page serveur. Charge la plante depuis Sanity dans la
// langue active (contenu éditorial traduit, repli FR par champ) et la
// passe au composant client. Gère le 404 si absente.

import { notFound } from "next/navigation";
import PlantDetailView from "@/components/PlantDetailView";
import { getPlantBySlug } from "@/lib/plants-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id, locale } = await params;
  const plant = await getPlantBySlug(id, locale);

  if (!plant) return { title: "Verdora" };

  const heroDescription = plant.content?.heroDescription || "";

  return {
    title: plant.name,
    description: heroDescription.slice(0, 160) || `Découvrez ${plant.name} sur Verdora.`,
    alternates: {
      canonical: `/${locale}/plant/${id}`,
      languages: {
        fr: `/fr/plant/${id}`,
        ar: `/ar/plant/${id}`,
        en: `/en/plant/${id}`,
      },
    },
    openGraph: {
      title: `${plant.name} — Verdora`,
      description: heroDescription.slice(0, 160),
      images: plant.imageUrl ? [{ url: plant.imageUrl }] : [],
      type: "website",
    },
  };
}

export default async function PlantPage({ params }) {
  const { id, locale } = await params;
  const plant = await getPlantBySlug(id, locale);
  if (!plant) notFound();
  return <PlantDetailView plant={plant} similar={plant.similar} sellers={plant.sellers} />;
}