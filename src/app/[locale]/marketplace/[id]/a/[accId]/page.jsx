// src/app/[locale]/marketplace/[id]/a/[accId]/page.jsx
//
// Même rôle que la route /p/[plantId], pour les ACCESSOIRES.
// Un accessoire n'a pas de fiche produit dans la collection : sans cette
// route, il n'existe aucune URL crawlable qui le décrive, et Facebook
// retombait forcément sur le logo de la pépinière.
//
// ── CORRECTIONS PARTAGE SOCIAL ────────────────────────────────────────
// · L'image passe par `shareImage(accessoryImgSources(...))` au lieu
//   d'`absolute()`. `absolute()` rend l'URL absolue mais laisse le WebP
//   intact ; Pinterest télécharge l'image côté serveur pour créer le pin,
//   et un WebP donne un pin sans visuel.
// · `accessoryImgSources()` garde la cascade accessoire → pépinière et
//   la centralise dans share-meta : la carte, la lightbox et les og:
//   piochent dans la même liste, dans le même ordre.
// · `ogImages()` déclare width/height/type. Sans les dimensions, le
//   crawler doit télécharger le fichier pour choisir son format de
//   carte ; s'il traîne ou échoue, il retombe sur l'aperçu texte seul.
// · Les `...(image && { images })` disparaissent : shareImage() ne
//   renvoie jamais de valeur vide, elle retombe sur BRAND_IMAGE.
//
// ⚠️ Deux 404 possibles, aucun n'est un bug de balises :
//    · pépinière non publiée      → getNurseryById renvoie null
//    · accessoire introuvable     → resolveAccessory renvoie null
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
  ACC_KEYS,
  absolute,
  resolveAccessory,
  accessoryImgSources,
  shareImage,
  ogImages,
  pinDescription,
  PRODUCT_ROBOTS,
} from "@/lib/share-meta";
import { setRequestLocale } from "next-intl/server";

export const revalidate = 300;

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

  // Cascade accessoire → pépinière : un accessoire sans photo vaut mieux
  // avec un aperçu de marque qu'avec un carré vide.
  const image = shareImage(accessoryImgSources(acc, nursery));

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
      images: ogImages(image, acc.name),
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

export default async function NurseryAccessoryPage({ params }) {
  setRequestLocale((await params).locale);

  const { locale, id, accId } = await params;

  const nursery = await getNurseryById(id);
  if (!nursery) notFound();

  const acc = resolveAccessory(nursery, accId);
  if (!acc) notFound();

  const t = await getTranslations({ locale, namespace: "Marketplace" });
  const nurseryName = locale === "ar" ? nursery.nameAr : nursery.name;

  // JSON-LD : deux images, celle de partage puis la photo réelle.
  // Google lit le WebP sans difficulté, et Pinterest pioche dans cette
  // liste quand og:image ne lui convient pas.
  const images = [
    ...new Set(
      [shareImage(accessoryImgSources(acc, nursery)), absolute(acc.imageUrl)].filter(
        Boolean
      )
    ),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: acc.name,
    image: images,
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