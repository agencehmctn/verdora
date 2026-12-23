// src/app/[locale]/collection/page.jsx
// Page serveur de la collection publique. Charge les plantes PUBLIÉES
// depuis Sanity (les 62 migrées + toutes celles validées par l'admin)
// et les passe au composant client qui gère filtres/tri/pagination.

import CollectionView from "@/components/CollectionView";
import { getPublishedPlants } from "@/lib/plants-data";
import { setRequestLocale } from "next-intl/server";

export const revalidate = 300;

export default async function CollectionPage({ params }) {
  setRequestLocale((await params).locale);

  const plants = await getPublishedPlants();
  return <CollectionView plants={plants} />;
}