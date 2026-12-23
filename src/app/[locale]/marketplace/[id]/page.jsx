// src/app/[locale]/marketplace/[id]/page.jsx
//
// Fiche pépinière. Les og: décrivent LA PÉPINIÈRE — les produits ont
// leurs propres routes (/p/:plantId, /a/:accId).
//
// ── CORRECTIONS PARTAGE SOCIAL ────────────────────────────────────────
// · L'image passe par `shareImage(..., "logo")` au lieu d'`absolute()`.
//   `absolute()` rend l'URL absolue mais laisse le WebP intact ; or
//   Pinterest télécharge l'image côté serveur pour créer le pin, et un
//   WebP donne un pin sans visuel.
// · Mode "logo" et non "photo" : un logo de pépinière est souvent carré
//   ou transparent. Recadrer en 1200×630 (`fit=crop`) le décapiterait —
//   on remplit avec un fond crème (`fit=fill`).
// · `ogImages()` déclare width/height/type. Sans les dimensions, le
//   crawler doit télécharger le fichier pour choisir son format de
//   carte ; s'il traîne ou échoue, il retombe sur l'aperçu texte seul.
// · Les `...(image && { images })` disparaissent : shareImage() ne
//   renvoie jamais de valeur vide, elle retombe sur BRAND_IMAGE.
//
// ⚠️ Une pépinière avec `published != true` renvoie 404 (getNurseryById).
//    Aucun réseau social ne construit d'aperçu sur une 404 : si un
//    partage sort vide, VÉRIFIER LA PUBLICATION DANS LE STUDIO avant de
//    chercher un bug dans les balises.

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
  shareImage,
  ogImages,
  PRODUCT_ROBOTS,
} from "@/lib/share-meta";
import { setRequestLocale } from "next-intl/server";

export const revalidate = 300;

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

  const image = shareImage(nursery.imageUrl, "logo");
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
      images: ogImages(image, name),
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

export default async function NurseryPage({ params }) {
  setRequestLocale((await params).locale);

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