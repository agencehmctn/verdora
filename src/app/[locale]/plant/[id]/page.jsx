// src/app/[locale]/plant/[id]/page.jsx
// Fiche plante — page serveur. Charge la plante depuis Sanity dans la
// langue active (contenu éditorial traduit, repli FR par champ) et la
// passe au composant client. Gère le 404 si absente.
//
// Metadata : Open Graph + Twitter Card. Le contenu partagé se limite au
// NOM de la plante et à sa DESCRIPTION HERO. URL et image absolues
// (Pinterest et Facebook refusent les chemins relatifs).
// JSON-LD Product/AggregateOffer pour les Rich Pins et Google.

import { notFound } from "next/navigation";
import PlantDetailView from "@/components/PlantDetailView";
import { getPlantBySlug } from "@/lib/plants-data";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://verdora.tn";
const SITE_NAME = "Verdora";
const LOCALES = ["fr", "ar", "en"];
const OG_LOCALE = { fr: "fr_TN", ar: "ar_TN", en: "en_US" };

const FALLBACK_DESC = {
  fr: (n) => `Découvrez ${n} sur Verdora.`,
  ar: (n) => `اكتشف ${n} على Verdora.`,
  en: (n) => `Discover ${n} on Verdora.`,
};

/* Nom affiché selon la langue */
const nameFor = (plant, locale) =>
  locale === "ar" && plant.nameAr ? plant.nameAr : plant.name;

/* Image toujours absolue */
const absoluteImage = (plant) => {
  const raw =
    plant.imageUrl ||
    (plant.image ? `/images/${plant.image}.webp` : "/images/placeholder.webp");
  return raw.startsWith("http") ? raw : `${SITE_URL}${raw}`;
};

export async function generateMetadata({ params }) {
  const { id, locale } = await params;
  const plant = await getPlantBySlug(id, locale);

  if (!plant) return { title: SITE_NAME };

  const name = nameFor(plant, locale);
  const url = `${SITE_URL}/${locale}/plant/${id}`;
  const image = absoluteImage(plant);
  const ogTitle = `${name} · ${SITE_NAME}`;

  // Description partagée = description hero, rien d'autre.
  const hero = plant.content?.heroDescription || "";
  const description = (hero || (FALLBACK_DESC[locale] || FALLBACK_DESC.fr)(name)).slice(0, 200);

  return {
    metadataBase: new URL(SITE_URL),
    title: name,
    description,
    alternates: {
      canonical: `/${locale}/plant/${id}`,
      languages: Object.fromEntries(
        LOCALES.map((l) => [l, `/${l}/plant/${id}`])
      ),
    },
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      title: ogTitle,
      description,
      locale: OG_LOCALE[locale] || OG_LOCALE.fr,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: image, alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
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

export default async function PlantPage({ params }) {
  const { id, locale } = await params;
  const plant = await getPlantBySlug(id, locale);
  if (!plant) notFound();

  const sellers = plant.sellers || [];
  const name = nameFor(plant, locale);
  const prices = sellers
    .map((s) => s.price)
    .filter((p) => typeof p === "number" && Number.isFinite(p));

  // Rich Pins Pinterest + extraits enrichis Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    image: [absoluteImage(plant)],
    description: plant.content?.heroDescription || undefined,
    category: plant.category || undefined,
    url: `${SITE_URL}/${locale}/plant/${id}`,
    brand: { "@type": "Brand", name: SITE_NAME },
    ...(prices.length && {
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "TND",
        lowPrice: Math.min(...prices),
        highPrice: Math.max(...prices),
        offerCount: sellers.length,
        availability: sellers.some((s) => s.inStock)
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PlantDetailView
        plant={plant}
        similar={plant.similar}
        sellers={plant.sellers}
      />
    </>
  );
}