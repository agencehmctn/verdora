// src/app/sitemap.js
import { routing } from "@/i18n/routing";
import { getAllPlantSlugs } from "@/lib/plants-data";
import { getAllNurserySlugs } from "@/lib/nurseries-data";

// Meme source que les canoniques et les og: (voir lib/share-meta.js).
// Un sitemap sur www pendant que les canoniques pointent sur l'apex
// faisait arbitrer les crawlers entre deux versions de chaque fiche.
const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.verdora.tn";

function localizedEntry(route, lastModified, priority) {
  return routing.locales.map((locale) => ({
    url: `${baseUrl}/${locale}${route}`,
    lastModified,
    changeFrequency: "weekly",
    priority,
    alternates: {
      languages: {
        fr: `${baseUrl}/fr${route}`,
        ar: `${baseUrl}/ar${route}`,
        en: `${baseUrl}/en${route}`,
      },
    },
  }));
}

export default async function sitemap() {
  const [plants, nurseries] = await Promise.all([
    getAllPlantSlugs(),
    getAllNurserySlugs(),
  ]);

  const entries = [];

  // pages statiques
  for (const route of ["", "/marketplace"]) {
    entries.push(...localizedEntry(route, new Date(), route === "" ? 1 : 0.8));
  }

  // fiches plantes
  for (const plant of plants) {
    entries.push(
      ...localizedEntry(
        `/plant/${plant.id}`,
        plant.updatedAt ? new Date(plant.updatedAt) : new Date(),
        0.7
      )
    );
  }

  // fiches pépinières
  for (const nursery of nurseries) {
    entries.push(
      ...localizedEntry(
        `/marketplace/${nursery.id}`,
        nursery.updatedAt ? new Date(nursery.updatedAt) : new Date(),
        0.6
      )
    );
  }

  return entries;
}