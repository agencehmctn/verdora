// src/app/[locale]/marketplace/page.jsx
// Page liste de la marketplace. Server Component : charge les pépinières
// depuis Sanity, puis passe la liste + les gouvernorats actifs à
// MarketplaceView (client, qui garde ses filtres).

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MarketplaceView from "@/components/MarketplaceView";
import { getAllNurseries, getActiveGovernorates } from "@/lib/nurseries-data";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Marketplace",
};
export default async function MarketplacePage() {
  const [nurseries, activeGovs] = await Promise.all([
    getAllNurseries(),
    getActiveGovernorates(),
  ]);

  return (
    <>
      <Navbar />
      <main>
        <MarketplaceView nurseries={nurseries} activeGovs={activeGovs} />
      </main>
      <Footer />
    </>
  );
}