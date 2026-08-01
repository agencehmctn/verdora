// src/app/[locale]/marketplace/[id]/page.jsx
//
// Fiche pépinière. Les og: décrivent LA PÉPINIÈRE — les produits ont
// leurs propres routes (/p/:plantId, /a/:accId).
//
// Ajouts par rapport à la version précédente :
//   · `openGraph.images` — sans balise explicite, Facebook attrapait la
//     première image venue de la page (souvent le logo du header).
//   · `openGraph.url` + `metadataBase` — sans base absolue, une image en
//     chemin relatif est ignorée par Facebook comme par Pinterest.
//   · nom et description dans la langue active.

import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NurseryDetail from "@/components/NurseryDetail";
import { getNurseryById } from "@/lib/nurseries-data";
import {
  SITE_URL,
  SITE_NAME,
  LOCALES,
  OG_LOCALE,
  absolute,
} from "@/lib/share-meta";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale, id } = await params;
  const nursery = await getNurseryById(id);

  if (!nursery) {
    const t = await getTranslations({ locale, namespace: "Metadata" });
    return { title: t("marketplace") };
  }

  const isAr = locale === "ar";
  const name = (isAr && nursery.nameAr) || nursery.name;
  const city = (isAr && nursery.cityAr) || nursery.city;
  const desc = (isAr && nursery.descriptionAr) || nursery.description;

  const description = (
    desc ||
    (isAr
      ? `${name}${city ? ` — ${city}` : ""} · مشتل نباتات على Verdora.`
      : `${name}${city ? ` à ${city}` : ""} — pépinière sur Verdora.`)
  ).slice(0, 200);

  const image = absolute(
    nursery.imageUrl ||
      (nursery.image ? `/images/${nursery.image}.webp` : "")
  );
  const title = `${name} · ${SITE_NAME}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: name,
    description,
    alternates: {
      canonical: `/${locale}/marketplace/${id}`,
      languages: Object.fromEntries(
        LOCALES.map((l) => [l, `/${l}/marketplace/${id}`])
      ),
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/${locale}/marketplace/${id}`,
      siteName: SITE_NAME,
      title,
      description,
      locale: OG_LOCALE[locale] || OG_LOCALE.fr,
      alternateLocale: LOCALES.filter((l) => l !== locale).map(
        (l) => OG_LOCALE[l]
      ),
      ...(image && { images: [{ url: image, alt: name }] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image && { images: [image] }),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default async function NurseryPage({ params }) {
  const { id } = await params;
  const nursery = await getNurseryById(id);

  // Fiche inexistante ou non publiée → 404 (elle ne doit pas être
  // accessible en direct par son URL tant qu'elle n'est pas publiée).
  if (!nursery) notFound();

  return (
    <>
      <Navbar />
      <main>
        <NurseryDetail nursery={nursery} />
      </main>
      <Footer />
    </>
  );
}