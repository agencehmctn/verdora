// src/app/[locale]/marketplace/page.jsx
// Page liste de la marketplace. Server Component : charge les pépinières
// depuis Sanity, puis passe la liste + les gouvernorats actifs à
// MarketplaceView (client, qui garde ses filtres).
//
// Metadata dynamique : un `export const metadata` statique ne connaît pas
// la locale et ne produisait aucune balise og: — la page héritait de
// celles du layout racine (titre « Accueil », URL /fr).

import { getTranslations } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MarketplaceView from "@/components/MarketplaceView";
import { getAllNurseries, getActiveGovernorates } from "@/lib/nurseries-data";
import { SITE_URL, SITE_NAME, LOCALES, OG_LOCALE, BRAND_IMAGE } from "@/lib/share-meta";
import { setRequestLocale } from "next-intl/server";

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  const title = t("marketplace");
  const description = t("marketplaceDescription");
  const url = `${SITE_URL}/${locale}/marketplace`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: `/${locale}/marketplace`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/marketplace`])),
    },
    openGraph: {
      type: "website",
      url,
      siteName: SITE_NAME,
      title: `${title} · ${SITE_NAME}`,
      description,
      locale: OG_LOCALE[locale] || OG_LOCALE.fr,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: BRAND_IMAGE, width: 1200, height: 630, alt: SITE_NAME, type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [BRAND_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default async function MarketplacePage({ params }) {
  setRequestLocale((await params).locale);

  const { locale } = await params;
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