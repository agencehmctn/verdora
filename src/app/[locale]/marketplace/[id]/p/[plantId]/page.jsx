// src/app/[locale]/marketplace/[id]/p/[plantId]/page.jsx
//
// Page de PARTAGE d'une plante chez une pépinière.
// Visuellement c'est la fiche pépinière, lightbox déjà ouverte sur le
// produit — mais pour un crawler c'est une page à part entière, dont les
// og: décrivent la plante et non la pépinière.
//
// La coque (Navbar / main / Footer) est identique à celle de
// marketplace/[id]/page.jsx : une page produit ouverte depuis Facebook
// doit être une vraie page du site, pas un fragment orphelin.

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
  resolveOffer,
  offerImg,
  pinDescription,
} from "@/lib/share-meta";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale, id, plantId } = await params;

  const nursery = await getNurseryById(id);
  const offer = nursery ? resolveOffer(nursery, plantId) : null;
  if (!offer) return { title: SITE_NAME };

  const t = await getTranslations({ locale, namespace: "Marketplace" });

  const nurseryName = locale === "ar" ? nursery.nameAr : nursery.name;
  const city = locale === "ar" ? nursery.cityAr : nursery.city;
  const currency = t("currency");

  // LE TITRE PARTAGÉ. C'est lui que Facebook affiche en gras sous
  // l'image — pas `quote`, que la plateforme ignore depuis 2017.
  const title = `${offer.plant.name} · ${nurseryName}`;

  // Description : le texte éditorial de la plante s'il existe, sinon la
  // ligne indexable (nom, prix, pépinière, ville).
  const editorial =
    locale === "ar" ? offer.plant.descriptionAr : offer.plant.description;
  const description = (
    editorial ||
    pinDescription({
      name: offer.plant.name,
      price: offer.price,
      currency,
      category: t("plantsTitle"),
      nurseryName,
      city,
      locale,
    })
  ).slice(0, 200);

  const url = `${SITE_URL}/${locale}/marketplace/${id}/p/${plantId}`;
  const image = absolute(offerImg(offer));

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: `/${locale}/marketplace/${id}/p/${plantId}`,
      languages: Object.fromEntries(
        LOCALES.map((l) => [l, `/${l}/marketplace/${id}/p/${plantId}`])
      ),
    },
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      title,
      description,
      locale: OG_LOCALE[locale] || OG_LOCALE.fr,
      alternateLocale: LOCALES.filter((l) => l !== locale).map(
        (l) => OG_LOCALE[l]
      ),
      images: [{ url: image, alt: offer.plant.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
  };
}

export default async function NurseryProductPage({ params }) {
  const { locale, id, plantId } = await params;

  const nursery = await getNurseryById(id);
  if (!nursery) notFound();

  const offer = resolveOffer(nursery, plantId);
  if (!offer) notFound();

  const t = await getTranslations({ locale, namespace: "Marketplace" });
  const nurseryName = locale === "ar" ? nursery.nameAr : nursery.name;

  // Rich Pins Pinterest + extrait enrichi Google. Une seule offre ici :
  // celle de CETTE pépinière, avec son prix réel.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: offer.plant.name,
    image: [absolute(offerImg(offer))],
    description:
      (locale === "ar"
        ? offer.plant.descriptionAr
        : offer.plant.description) || undefined,
    url: `${SITE_URL}/${locale}/marketplace/${id}/p/${plantId}`,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      price: offer.price,
      priceCurrency: "TND",
      availability: offer.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/${locale}/marketplace/${id}/p/${plantId}`,
      seller: { "@type": "Organization", name: nurseryName },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main>
        <NurseryDetail
          nursery={nursery}
          initialItem={{ kind: "plant", id: plantId }}
        />
      </main>
      <Footer />
    </>
  );
}