// app/[locale]/collection/rare/page.jsx
// Vitrine des pièces rares : toutes les plantes publiées portant badge == "rare".
// Emplacement : app/[locale]/collection/rare/  →  URL /fr/collection/rare
// RareClient.jsx doit se trouver dans CE dossier (import ./RareClient).

import { createClient } from "@sanity/client";
import { adaptPlants } from "@/lib/adaptPlant";
import RareClient from "./RareClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const sanity = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2024-01-01",
  useCdn: false,
});

// `status == "published"` : même filtre que /collection, pour qu'une plante ne
// puisse pas apparaître ici tout en étant absente de la collection.
// `"image": imageFileName` : repli /images/<nom>.webp pour les plantes dont la
// photo n'a pas encore été chargée dans Sanity (CollectionCard s'en charge).
const RARE_QUERY = `
  *[_type == "plant" && status == "published" && badge == "rare"]
  | order(name asc) {
    "id": slug.current,
    "slug": slug.current,
    name,
    nameAr,
    category,
    badge,
    origin,
    flowering,
    light,
    watering,
    care,
    "imageUrl": image.asset->url,
    "imageLqip": image.asset->metadata.lqip,
    "image": imageFileName
  }
`;

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return {
    alternates: {
      canonical: `/${locale}/collection/rare`,
      languages: {
        fr: "/fr/collection/rare",
        ar: "/ar/collection/rare",
        en: "/en/collection/rare",
      },
    },
  };
}

export default async function RarePage({ params }) {
  const { locale } = await params;

  let docs = [];
  try {
    docs = await sanity.fetch(RARE_QUERY);
  } catch (err) {
    console.error(
      "[/collection/rare] ❌ requête Sanity :",
      err.statusCode ?? "",
      err.message
    );
  }

  const plants = adaptPlants(docs, locale);

  console.log(
    `[/collection/rare] Sanity → ${docs.length} doc(s) | après adaptPlants → ${plants.length}`
  );

  return <RareClient plants={plants} />;
}