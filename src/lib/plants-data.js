// src/lib/plants-data.js
// Lecture des plantes PUBLIÉES depuis Sanity, au format attendu par
// CollectionPage / CollectionCard (même forme que lib/collection.js).
//
// ASYNC, serveur uniquement (client avec token). À appeler depuis un
// Server Component qui passe ensuite la liste en props au composant client.

import { sanityRead } from "./sanity";

export async function getPublishedPlants() {
  const rows = await sanityRead.fetch(
    `*[_type == "plant" && status == "published"] | order(name asc){
      "id": slug.current,
      name,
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

  // Garde-fou : certaines plantes créées par des pépinières peuvent ne
  // pas avoir light/watering/care. On met des valeurs neutres pour que
  // les filtres ne plantent pas (plant.light.level lu côté composant).
  return rows.map((p) => ({
    ...p,
    light: p.light || { level: "medium", labelKey: "" },
    watering: p.watering || { level: "medium", labelKey: "" },
    care: p.care || { level: "easy" },
  }));
}

// Les plantes publiées les plus RÉCENTES (remplace le badge "new").
// limit : nombre de plantes à renvoyer.
export async function getRecentPlants(limit = 8) {
  const rows = await sanityRead.fetch(
    `*[_type == "plant" && status == "published"] | order(_createdAt desc)[0...$limit]{
      "id": slug.current,
      name,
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
  return rows.map((p) => ({
    ...p,
    light: p.light || { level: "medium", labelKey: "" },
    watering: p.watering || { level: "medium", labelKey: "" },
    care: p.care || { level: "easy" },
  }));
}

// Une plante par son slug, avec contenu FR + plantes similaires.
// Le contenu éditorial est lu UNIQUEMENT en français (content.fr).
export async function getPlantBySlug(slug) {
  const plant = await sanityRead.fetch(
    `*[_type == "plant" && slug.current == $slug && status == "published"][0]{
      "id": slug.current,
      name,
      category,
      origin,
      flowering,
      "image": coalesce(image.asset->originalFilename, imageFileName),
      "imageUrl": image.asset->url,
      light, watering, care,
      "content": content.fr
    }`,
    { slug }
  );
  if (!plant) return null;

  plant.light = plant.light || { level: "medium", labelKey: "" };
  plant.watering = plant.watering || { level: "medium", labelKey: "" };
  plant.care = plant.care || { level: "easy" };
  plant.content = plant.content || {};

  // 2 plantes similaires (même catégorie, publiées, hors plante courante).
  const similar = await sanityRead.fetch(
    `*[_type == "plant" && status == "published" && category == $cat && slug.current != $slug][0...2]{
      "id": slug.current,
      name,
      category,
      origin,
      flowering,
      "image": coalesce(image.asset->originalFilename, imageFileName),
      "imageUrl": image.asset->url,
      light, watering, care,
      "content": { "heroDescription": content.fr.heroDescription }
    }`,
    { cat: plant.category, slug }
  );
  plant.similar = (similar || []).map((p) => ({
    ...p,
    light: p.light || { level: "medium", labelKey: "" },
    watering: p.watering || { level: "medium", labelKey: "" },
    care: p.care || { level: "easy" },
  }));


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