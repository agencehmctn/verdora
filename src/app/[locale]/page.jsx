// src/app/[locale]/page.jsx
// Page d'accueil — version serveur. Charge depuis Sanity : pépinières,
// gouvernorats actifs, et plantes (récentes + toutes publiées pour les
// galeries intérieur/extérieur), puis passe tout au composant client.

import HomeView from "@/components/HomeView";
import { getAllNurseries, getActiveGovernorates } from "@/lib/nurseries-data";
import { getPublishedPlants, getRecentPlants } from "@/lib/plants-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [nurseries, activeGovs, allPlants, recentPlants] = await Promise.all([
    getAllNurseries(),
    getActiveGovernorates(),
    getPublishedPlants(),
    getRecentPlants(8),
  ]);

  return (
    <HomeView
      nurseries={nurseries}
      activeGovs={activeGovs}
      allPlants={allPlants}
      recentPlants={recentPlants}
    />
  );
}