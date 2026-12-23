// src/app/[locale]/page.jsx
// Page d'accueil — version serveur.

import HomeView from "@/components/HomeView";
import { getPublishedPlants, getRecentPlants } from "@/lib/plants-data";
import { getRecentCommunityPosts } from "@/lib/community-data";
import { getFeaturedNurseries } from "@/lib/nurseries-data";
import { setRequestLocale } from "next-intl/server";

export const revalidate = 300;

// HomeView consomme allPlants, recentPlants, communityPosts et nurseries.
//
// `nurseries` alimente la section N° 02 : getFeaturedNurseries renvoie
// { items, totalCount, governorateCount } — les pépinières publiées AYANT
// au moins une offre disponible, triées par nombre d'offres. Projection
// légère (pas de `stock` complet ni d'accessoires), distincte de
// getAllNurseries() utilisée par la marketplace.
//
// Si aucune pépinière n'a d'offre, NurseriesPreview se retire de lui-même
// et la home s'affiche comme avant.
export default async function HomePage({ params }) {
  setRequestLocale((await params).locale);

  const [allPlants, recentPlants, communityPosts, nurseries] = await Promise.all([
    getPublishedPlants(),
    getRecentPlants(8),
    getRecentCommunityPosts(4),
    getFeaturedNurseries({ limit: 8 }),
  ]);
  return (
    <HomeView
      allPlants={allPlants}
      recentPlants={recentPlants}
      communityPosts={communityPosts}
      nurseries={nurseries}
    />
  );
}