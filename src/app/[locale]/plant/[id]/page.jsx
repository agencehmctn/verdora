// src/app/[locale]/plant/[id]/page.jsx
// Fiche plante — page serveur. Charge la plante depuis Sanity dans la
// langue active (contenu éditorial traduit, repli FR par champ) et la
// passe au composant client. Gère le 404 si absente.
//
// Metadata : Open Graph + Twitter Card. Le contenu partagé se limite au
// NOM de la plante et à sa DESCRIPTION HERO. URL et image absolues
// (Pinterest et Facebook refusent les chemins relatifs).
// JSON-LD Product/AggregateOffer pour les Rich Pins et Google.
//
// ── CORRECTIONS PARTAGE SOCIAL ────────────────────────────────────────
// 1. L'image og: passe par `plant.shareImage` (JPEG 1200×630 servi par le
//    CDN Sanity, voir lib/plants-data.js), plus par le WebP local.
//    Pinterest télécharge l'image côté serveur : un WebP donne un pin
//    sans visuel. Facebook est plus tolérant mais reste inégal.
//    Repli sur l'image de marque du site plutôt que sur un WebP : mieux
//    vaut une carte avec un visuel générique qu'une carte vide.
//
// 2. `width` / `height` déclarés dans openGraph.images. Sans eux, le
//    crawler doit télécharger le fichier pour décider du format de carte ;
//    s'il échoue ou dépasse son délai, il retombe sur l'affichage texte
//    seul — symptôme exact d'un partage « sans carte ».
//
// ⚠️ Une plante en status "pending" ou "merged" renvoie 404 (voir
//    getPlantBySlug). Aucun réseau social ne construit d'aperçu sur une
//    404 : si un partage sort vide, VÉRIFIER LE STATUT DANS LE STUDIO
//    avant de chercher un bug dans les balises.

import { notFound } from "next/navigation";
import PlantDetailView from "@/components/PlantDetailView";
import { getPlantBySlug } from "@/lib/plants-data";
import { setRequestLocale } from "next-intl/server";

// ISR au lieu de force-dynamic. Mesure du 14/08 : 1,8 s de TTFB sur la
// fiche, soit 6 requêtes Sanity séquentielles (getPlantBySlug appelé une
// fois par generateMetadata + une fois par la page, x3 requêtes chacune,
// useCdn:false). Trop lent pour les crawlers sociaux quand leur service
// est chargé.
//
// CONTREPARTIE : prix et disponibilité (bloc `sellers`) peuvent dater de
// 5 min au maximum. Trois façons d'ajuster :
//   · valeur plus basse ici (60 = une minute) ;
//   · webhook Sanity -> revalidatePath() pour une mise à jour immédiate
//     à la publication ;
//   · isoler `sellers` dans un composant <Suspense> avec son propre
//     fetch, en laissant la coquille en ISR.
// Pour revenir en arrière : remettre `export const dynamic = "force-dynamic";`
export const revalidate = 300;

// Hôte CANONIQUE : celui réellement servi. L'apex verdora.tn répond 308
// vers www — un og:image sur l'apex impose une redirection au crawler.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.verdora.tn";
const SITE_NAME = "Verdora";
const LOCALES = ["fr", "ar", "en"];
const OG_LOCALE = { fr: "fr_TN", ar: "ar_TN", en: "en_US" };

// Image de marque, servie en PNG : tout crawler sait la lire.
const BRAND_IMAGE = `${SITE_URL}/og-image.png`;

const FALLBACK_DESC = {
  fr: (n) => `Découvrez ${n} sur Verdora.`,
  ar: (n) => `اكتشف ${n} على Verdora.`,
  en: (n) => `Discover ${n} on Verdora.`,
};

/* Nom affiché selon la langue */
const nameFor = (plant, locale) =>
  locale === "ar" && plant.nameAr ? plant.nameAr : plant.name;

/* Image de PARTAGE : JPEG absolu, jamais de WebP.
   `shareImage` n'existe que pour les photos chargées comme asset Sanity.
   Pour une photo locale /public/images/*.webp, aucune conversion n'est
   possible ici : on préfère l'image de marque à un format que le crawler
   risque de refuser. */
const shareImageFor = (plant) => plant.shareImage || BRAND_IMAGE;

/* Image d'ILLUSTRATION (JSON-LD, hors partage) : la vraie photo, quel
   que soit son format. Google gère le WebP sans difficulté. */
const displayImage = (plant) => {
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
  const image = shareImageFor(plant);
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
      // width/height : lus AVANT le téléchargement du fichier.
      images: [{ url: image, width: 1200, height: 630, alt: name, type: "image/jpeg" }],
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

// Liste vide = chaque fiche est générée à la 1re visite puis mise en cache (ISR).
export function generateStaticParams() {
  return [];
}

export default async function PlantPage({ params }) {
  setRequestLocale((await params).locale);

  const { id, locale } = await params;
  const plant = await getPlantBySlug(id, locale);
  if (!plant) notFound();

  const sellers = plant.sellers || [];
  const name = nameFor(plant, locale);
  const prices = sellers
    .map((s) => s.price)
    .filter((p) => typeof p === "number" && Number.isFinite(p));

  // Rich Pins Pinterest + extraits enrichis Google.
  // Deux images : la photo réelle d'abord, l'image de partage ensuite —
  // Pinterest pioche dans cette liste quand og:image ne lui convient pas.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    image: [...new Set([shareImageFor(plant), displayImage(plant)])],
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