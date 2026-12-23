// Page serveur de la collection publique.
// Charge les plantes publiées depuis Sanity et les transmet au composant client.

import { Suspense } from "react";
import CollectionView from "@/components/CollectionView";
import { getPublishedPlants } from "@/lib/plants-data";
import { setRequestLocale } from "next-intl/server";

export const revalidate = 300;

function CollectionFallback() {
  return (
    <main
      className="min-h-[50vh] flex items-center justify-center px-6"
      role="status"
      aria-live="polite"
    >
      <p className="text-sm text-gray-500">Chargement de la collection...</p>
    </main>
  );
}

export default async function CollectionPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const plants = await getPublishedPlants();

  return (
    <Suspense fallback={<CollectionFallback />}>
      <CollectionView plants={plants} />
    </Suspense>
  );
}
