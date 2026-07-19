// src/app/[locale]/page.jsx
// Page d'accueil — version serveur.

import HomeView from "@/components/HomeView";
import { getPublishedPlants, getRecentPlants } from "@/lib/plants-data";
import { getRecentCommunityPosts } from "@/lib/community-data";

export const dynamic = "force-dynamic";

// HomeView consomme allPlants, recentPlants et communityPosts.
// (Les anciens fetch pépinières/gouvernorats étaient passés en props mais
// jamais lus par HomeView — retirés. Si OriginsGrid/StatsBanner en ont
// besoin, ils font leur propre fetch ou repasse-les ici.)
export default async function HomePage() {
  const [allPlants, recentPlants, communityPosts] = await Promise.all([
    getPublishedPlants(),
    getRecentPlants(8),
    getRecentCommunityPosts(4),
  ]);

  return (
    <HomeView
      allPlants={allPlants}
      recentPlants={recentPlants}
      communityPosts={communityPosts}
    />
  );
}