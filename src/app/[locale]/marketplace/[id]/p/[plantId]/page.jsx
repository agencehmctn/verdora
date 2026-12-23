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
//
// ── CORRECTIONS ───────────────────────────────────────────────────────
// 1. L'image passe par `shareImage(offerImgSources(offer))` au lieu
//    d'`absolute(offerImg(offer))`. `absolute()` rend l'URL absolue mais
//    laisse le WebP intact ; Pinterest télécharge l'image côté serveur
//    pour créer le pin, et un WebP donne un pin sans visuel.
//    `offerImgSources` renvoie la cascade complète — shareImage y prend
//    le premier asset Sanity, convertible en JPEG.
//
// 2. `offer.plant.description` / `descriptionAr` n'existent NI dans
//    lib/collection.js NI dans le schéma plant. La description partagée
//    retombait donc TOUJOURS sur pinDescription, même pour une plante
//    dont le texte éditorial était rédigé. `plantHeroFor()` lit le vrai
//    contenu, projeté par NURSERY_PROJECTION sous `plantHero`.
//
// 3. `offer.plant.name` était affiché en dur : le titre partagé restait
//    en français même sur une page arabe. `plantNameFor()` corrige.
//
// 4. `ogImages()` déclare width/height/type. Sans les dimensions, le
//    crawler doit télécharger le fichier pour choisir son format de
//    carte ; s'il traîne ou échoue, il retombe sur l'aperçu texte seul.
//
// ⚠️ Deux 404 possibles, aucun n'est un bug de balises :
//    · pépinière non publiée  → getNurseryById renvoie null
//    · offre introuvable      → resolveOffer renvoie null
//    Un réseau social ne construit aucun aperçu sur une 404.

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
  offerImgSources,
  shareImage,
  ogImages,
  plantNameFor,
  plantHeroFor,
  pinDescription,
  PRODUCT_ROBOTS,
} from "@/lib/share-meta";
import { setRequestLocale } from "next-intl/server";

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { locale, id, plantId } = await params;

  const nursery = await getNurseryById(id);
  const offer = nursery ? resolveOffer(nursery, plantId) : null;
  if (!offer) return { title: SITE_NAME };

  const t = await getTranslations({ locale, namespace: "Marketplace" });

  const nurseryName = locale === "ar" ? nursery.nameAr : nursery.name;
  const city = locale === "ar" ? nursery.cityAr : nursery.city;
  const currency = t("currency");
  const plantName = plantNameFor(offer.plant, locale);

  // LE TITRE PARTAGÉ. C'est lui que Facebook affiche en gras sous
  // l'image — pas `quote`, que la plateforme ignore depuis 2017.
  const title = `${plantName} · ${nurseryName}`;

  // Description : le texte éditorial de la plante s'il existe, sinon la
  // ligne indexable (nom, prix, pépinière, ville).
  const editorial = plantHeroFor(offer.plant, locale);
  const description = (
    editorial ||
    pinDescription({
      name: plantName,
      price: offer.price,
      currency,
      category: t("plantsTitle"),
      nurseryName,
      city,
      locale,
    })
  ).slice(0, 200);

  const url = `${SITE_URL}/${locale}/marketplace/${id}/p/${plantId}`;
  const image = shareImage(offerImgSources(offer));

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
      images: ogImages(image, plantName),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: PRODUCT_ROBOTS,
  };
}

// Liste vide = chaque fiche est générée à la 1re visite puis mise en cache (ISR).
export function generateStaticParams() {
  return [];
}

export default async function NurseryProductPage({ params }) {
  setRequestLocale((await params).locale);

  const { locale, id, plantId } = await params;

  const nursery = await getNurseryById(id);
  if (!nursery) notFound();

  const offer = resolveOffer(nursery, plantId);
  if (!offer) notFound();

  const t = await getTranslations({ locale, namespace: "Marketplace" });
  const nurseryName = locale === "ar" ? nursery.nameAr : nursery.name;
  const plantName = plantNameFor(offer.plant, locale);

  // Rich Pins Pinterest + extrait enrichi Google. Une seule offre ici :
  // celle de CETTE pépinière, avec son prix réel.
  //
  // Deux images : celle de partage (JPEG) puis la photo réelle, quel que
  // soit son format. Google lit le WebP sans difficulté, et Pinterest
  // pioche dans cette liste quand og:image ne lui convient pas.
  const images = [
    ...new Set(
      [shareImage(offerImgSources(offer)), absolute(offerImg(offer))].filter(Boolean)
    ),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: plantName,
    image: images,
    description: plantHeroFor(offer.plant, locale) || undefined,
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