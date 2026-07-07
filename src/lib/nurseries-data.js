// src/lib/nurseries-data.js
// Lecture des pépinières depuis Sanity, au MÊME format que l'ancien
// lib/nurseries.js de démo (champ `stock`, `image` en nom de fichier).
// Ainsi tes composants NurseryDetail / NurseryCard / MarketplaceView
// fonctionnent sans changement de logique d'affichage.
//
// IMPORTANT : fonctions ASYNC (elles interrogent Sanity). À appeler
// uniquement depuis des Server Components, avec await.
//
// Filtre public : seules les pépinières `published == true` sont visibles
// sur la marketplace. Une fiche en brouillon reste invisible, même par
// accès direct à son URL.

import { sanityRead } from "./sanity";

// Projette une pépinière Sanity vers le format attendu par les composants.
// Le `stock` reprend la forme { plantId, price, inStock, size }.
const NURSERY_PROJECTION = `{
  "id": _id,
  name,
  nameAr,
  governorate,
  city,
  cityAr,
  rating,
  reviews,
  whatsapp,
  phone,
  delivery,
  deliveryPrice,
  deliveryNote,
  deliveryNoteAr,
  description,
  descriptionAr,
  instagram,
  facebook,
  "image": coalesce(image.asset->originalFilename, imageFileName, "lavender"),
  "imageUrl": image.asset->url,
  "stock": *[_type == "offer" && references(^._id)]{
    "offerId": _id,
    "plantId": plant->slug.current,
    "plantName": plant->name,
    "plantStatus": plant->status,
    "plantImage": coalesce(plant->image.asset->originalFilename, plant->imageFileName),
    "plantImageUrl": plant->image.asset->url,
    price,
    inStock,
    size,
    "offerImageUrl": image.asset->url
  },
  "accessories": *[_type == "accessory" && references(^._id)]{
    "id": _id,
    name,
    category,
    description,
    price,
    inStock,
    "imageUrl": image.asset->url
  }
}`;

// Toutes les pépinières PUBLIÉES.
export async function getAllNurseries() {
  return sanityRead.fetch(
    `*[_type == "nursery" && published == true] | order(name asc) ${NURSERY_PROJECTION}`
  );
}

// Une pépinière PUBLIÉE par son id Sanity.
// Renvoie null si la fiche n'existe pas ou n'est pas publiée.
export async function getNurseryById(id) {
  return sanityRead.fetch(
    `*[_type == "nursery" && _id == $id && published == true][0] ${NURSERY_PROJECTION}`,
    { id }
  );
}

// Gouvernorats ayant au moins une pépinière PUBLIÉE (pour le filtre).
export async function getActiveGovernorates() {
  const govs = await sanityRead.fetch(
    `array::unique(*[_type == "nursery" && published == true && defined(governorate)].governorate)`
  );
  return (govs || []).filter(Boolean);
}

// Ids des pépinières PUBLIÉES, pour le sitemap.
// Renvoie [{ id, updatedAt }, ...] — léger, pas de projection complète.
export async function getAllNurserySlugs() {
  const rows = await sanityRead.fetch(
    `*[_type == "nursery" && published == true]{
      "id": _id,
      "updatedAt": _updatedAt
    }`
  );
  return rows || [];
}