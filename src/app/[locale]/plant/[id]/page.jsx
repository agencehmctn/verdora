// src/app/[locale]/plant/[id]/page.jsx
// Fiche plante — page serveur. Charge la plante depuis Sanity (contenu
// français) et la passe au composant client. Gère le 404 si absente.

import { notFound } from "next/navigation";
import PlantDetailView from "@/components/PlantDetailView";
import { getPlantBySlug } from "@/lib/plants-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const plant = await getPlantBySlug(id);
  return { title: plant ? plant.name : "Verdora" };
}

export default async function PlantPage({ params }) {
  const { id } = await params;
  const plant = await getPlantBySlug(id);
  if (!plant) notFound();
  return <PlantDetailView plant={plant} similar={plant.similar} sellers={plant.sellers} />;
}