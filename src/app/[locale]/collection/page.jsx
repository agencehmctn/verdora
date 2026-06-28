// src/app/[locale]/collection/page.jsx
// Page serveur de la collection publique. Charge les plantes PUBLIÉES
// depuis Sanity (les 62 migrées + toutes celles validées par l'admin)
// et les passe au composant client qui gère filtres/tri/pagination.

import CollectionView from "@/components/CollectionView";
import { getPublishedPlants } from "@/lib/plants-data";

export const dynamic = "force-dynamic";

export default async function CollectionPage() {
  const plants = await getPublishedPlants();
  return <CollectionView plants={plants} />;
}