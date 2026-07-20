// src/app/[locale]/communaute/page.jsx
import { getCommunityPosts, getCommunityStats } from "@/lib/community-data";
import { getPublishedPlants } from "@/lib/plants-data";
import { getTranslations } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CommunityHero from "@/components/community/CommunityHero";
import CommunityWall from "@/components/community/CommunityWall";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getTranslations("Community");
  return { title: t("wallTitle"), description: t("wallDescription") };
}

export default async function CommunautePage() {
  const [{ posts, total }, plants, stats] = await Promise.all([
    getCommunityPosts(0, 18),
    getPublishedPlants(),
    getCommunityStats(),
  ]);

  const plantOptions = plants.map((p) => ({ id: p.id, name: p.name }));

  return (
    <>
      <Navbar />

      {/* Pas de pt-32 : le hero remonte sous la navbar, aucune bande grise */}
      <main className="relative bg-background pb-24">
        <CommunityHero published={stats.published} members={stats.members} />

        <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto pt-10 md:pt-14">
          <CommunityWall initialPosts={posts} plants={plantOptions} total={total} />
        </div>
      </main>

      <Footer />
    </>
  );
}