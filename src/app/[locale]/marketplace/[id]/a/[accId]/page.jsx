// src/app/[locale]/marketplace/[id]/a/[accId]/page.jsx
//
// Même rôle que la route /p/[plantId], pour les ACCESSOIRES.
// Un accessoire n'a pas de fiche produit dans la collection : sans cette
// route, il n'existe aucune URL crawlable qui le décrive, et Facebook
// retombait forcément sur le logo de la pépinière.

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
  ACC_KEYS,
  absolute,
  resolveAccessory,
  pinDescription,
} from "@/lib/share-meta";

export const dynamic = "force-dynamic";

/* Libellé traduit d'une catégorie ; repli sur la valeur brute si Sanity
   envoie une catégorie hors liste. */
const accLabel = (t, category) =>
  ACC_KEYS.includes(category) ? t(`accessoryCategories.${category}`) : category;

export async function generateMetadata({ params }) {
  const { locale, id, accId } = await params;

  const nursery = await getNurseryById(id);
  const acc = nursery ? resolveAccessory(nursery, accId) : null;
  if (!acc) return { title: SITE_NAME };

  const t = await getTranslations({ locale, namespace: "Marketplace" });

  const nurseryName = locale === "ar" ? nursery.nameAr : nursery.name;
  const city = locale === "ar" ? nursery.cityAr : nursery.city;
  const category = accLabel(t, acc.category);

  const title = `${acc.name} · ${nurseryName}`;

  const description = (
    acc.description ||
    pinDescription({
      name: acc.name,
      price: acc.price,
      currency: t("currency"),
      category,
      nurseryName,
      city,
      locale,
    })
  ).slice(0, 200);

  const url = `${SITE_URL}/${locale}/marketplace/${id}/a/${accId}`;

  // Repli sur le visuel de la pépinière : un accessoire sans photo vaut
  // mieux avec un aperçu de marque qu'avec un carré vide.
  const image = absolute(
    acc.imageUrl ||
      nursery.imageUrl ||
      (nursery.image ? `/images/${nursery.image}.webp` : "")
  );

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: `/${locale}/marketplace/${id}/a/${accId}`,
      languages: Object.fromEntries(
        LOCALES.map((l) => [l, `/${l}/marketplace/${id}/a/${accId}`])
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
      ...(image && { images: [{ url: image, alt: acc.name }] }),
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

export default async function NurseryAccessoryPage({ params }) {
  const { locale, id, accId } = await params;

  const nursery = await getNurseryById(id);
  if (!nursery) notFound();

  const acc = resolveAccessory(nursery, accId);
  if (!acc) notFound();

  const t = await getTranslations({ locale, namespace: "Marketplace" });
  const nurseryName = locale === "ar" ? nursery.nameAr : nursery.name;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: acc.name,
    ...(acc.imageUrl && { image: [absolute(acc.imageUrl)] }),
    description: acc.description || undefined,
    category: accLabel(t, acc.category),
    url: `${SITE_URL}/${locale}/marketplace/${id}/a/${accId}`,
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      price: acc.price,
      priceCurrency: "TND",
      availability: acc.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/${locale}/marketplace/${id}/a/${accId}`,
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
          initialItem={{ kind: "acc", id: accId }}
        />
      </main>
      <Footer />
    </>
  );
}