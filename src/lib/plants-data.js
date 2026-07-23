// src/lib/plants-data.js
// Lecture des plantes PUBLIÉES depuis Sanity, au format attendu par
// CollectionPage / CollectionCard (même forme que lib/collection.js).
//
// ASYNC, serveur uniquement (client avec token). À appeler depuis un
// Server Component qui passe ensuite la liste en props au composant client.
//
// Contenu éditorial multilingue : stocké dans content.fr / content.ar / content.en.
// getPlantBySlug(slug, locale) renvoie content déjà APLATI dans la langue
// demandée, avec repli sur le français pour tout champ non traduit.
//
// `name`   : nom français (source du slug, du tri et du preview Studio).
// `nameAr` : nom arabe, affiché à la place de `name` quand locale === "ar".
//            Peut être absent — les composants font le repli sur `name`.

import { sanityRead } from "./sanity";

// Langues gérées + langue de repli.
const LOCALES = ["fr", "ar", "en"];
const FALLBACK = "fr";

// Fusionne la branche traduite avec le français :
// chaque champ vide/absent dans la traduction retombe sur le FR.
// fr et loc sont des objets { heroDescription, storyTitle, ... }.
function mergeContent(fr, loc) {
  const base = fr || {};
  const over = loc || {};
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) {
    if (typeof v === "string" ? v.trim() : v != null && v !== "") {
      out[k] = v;
    }
  }
  return out;
}

// Garde-fou commun : certaines plantes créées par des pépinières peuvent
// ne pas avoir light/watering/care. On met des valeurs neutres pour que
// les filtres ne plantent pas (plant.light.level lu côté composant).
function withDefaults(p) {
  return {
    ...p,
    light: p.light || { level: "medium", labelKey: "" },
    watering: p.watering || { level: "medium", labelKey: "" },
    care: p.care || { level: "easy" },
  };
}

export async function getPublishedPlants() {
  const rows = await sanityRead.fetch(
    `*[_type == "plant" && status == "published"] | order(name asc){
      "id": slug.current,
      name,
      nameAr,
      category,
      origin,
      flowering,
      "image": coalesce(image.asset->originalFilename, imageFileName),
      "imageUrl": image.asset->url,
      "badge": null,
      light,
      watering,
      care,
      "content": { "heroDescription": content.fr.heroDescription }
    }`
  );

  return (rows || []).map(withDefaults);
}

// Les plantes publiées les plus RÉCENTES (remplace le badge "new").
// limit : nombre de plantes à renvoyer.
export async function getRecentPlants(limit = 8) {
  const rows = await sanityRead.fetch(
    `*[_type == "plant" && status == "published"] | order(_createdAt desc)[0...$limit]{
      "id": slug.current,
      name,
      nameAr,
      category,
      origin,
      flowering,
      "image": coalesce(image.asset->originalFilename, imageFileName),
      "imageUrl": image.asset->url,
      light, watering, care,
      "content": { "heroDescription": content.fr.heroDescription }
    }`,
    { limit }
  );
  return (rows || []).map(withDefaults);
}

// Une plante par son slug, avec contenu éditorial dans la langue demandée
// (repli FR par champ) + plantes similaires.
//
// locale : "fr" | "ar" | "en" (défaut "fr"). La carte de contenu renvoyée
// est déjà aplatie : le composant lit plant.content.heroDescription, etc.
export async function getPlantBySlug(slug, locale = FALLBACK) {
  const lang = LOCALES.includes(locale) ? locale : FALLBACK;

  const plant = await sanityRead.fetch(
    `*[_type == "plant" && slug.current == $slug && status == "published"][0]{
      "id": slug.current,
      name,
      nameAr,
      category,
      origin,
      flowering,
      "image": coalesce(image.asset->originalFilename, imageFileName),
      "imageUrl": image.asset->url,
      light, watering, care,
      "contentFr": content.fr,
      "contentLoc": content[$lang]
    }`,
    { slug, lang }
  );
  if (!plant) return null;

  plant.light = plant.light || { level: "medium", labelKey: "" };
  plant.watering = plant.watering || { level: "medium", labelKey: "" };
  plant.care = plant.care || { level: "easy" };

  // Fusion : traduction prioritaire, FR pour tout champ vide ou manquant.
  plant.content = mergeContent(plant.contentFr, plant.contentLoc);
  delete plant.contentFr;
  delete plant.contentLoc;

  // 2 plantes similaires (même catégorie, publiées, hors plante courante).
  // On aplatit aussi leur heroDescription dans la langue demandée (repli FR).
  const similar = await sanityRead.fetch(
    `*[_type == "plant" && status == "published" && category == $cat && slug.current != $slug][0...2]{
      "id": slug.current,
      name,
      nameAr,
      category,
      origin,
      flowering,
      "image": coalesce(image.asset->originalFilename, imageFileName),
      "imageUrl": image.asset->url,
      light, watering, care,
      "heroFr": content.fr.heroDescription,
      "heroLoc": content[$lang].heroDescription
    }`,
    { cat: plant.category, slug, lang }
  );
  plant.similar = (similar || []).map((p) => {
    const hero =
      (typeof p.heroLoc === "string" && p.heroLoc.trim()) ? p.heroLoc : p.heroFr || "";
    const { heroFr, heroLoc, ...rest } = p;
    return {
      ...withDefaults(rest),
      content: { heroDescription: hero },
    };
  });

  // Boutiques (pépinières) qui vendent cette plante.
  plant.sellers = await sanityRead.fetch(
    `*[_type == "offer" && plant->slug.current == $slug]{
      "offerId": _id,
      price,
      size,
      inStock,
      "offerImageUrl": image.asset->url,
      "nurseryId": nursery->_id,
      "nurseryName": nursery->name,
      "nurseryCity": nursery->city,
      "nurseryGovernorate": nursery->governorate,
      "nurseryDelivery": nursery->delivery
    } | order(price asc)`,
    { slug }
  );

  return plant;
}

// Tous les slugs des plantes publiées, pour le sitemap.
// Renvoie [{ id, updatedAt }, ...] — léger, pas de contenu inutile.
export async function getAllPlantSlugs() {
  const rows = await sanityRead.fetch(
    `*[_type == "plant" && status == "published"]{
      "id": slug.current,
      "updatedAt": _updatedAt
    }`
  );
  return rows || [];
}