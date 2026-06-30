// src/lib/nurseries-data.js
// Lecture des pépinières depuis Sanity, au MÊME format que l'ancien
// lib/nurseries.js de démo (champ `stock`, `image` en nom de fichier).
// Ainsi tes composants NurseryDetail / NurseryCard / MarketplaceView
// fonctionnent sans changement de logique d'affichage.
//
// IMPORTANT : fonctions ASYNC (elles interrogent Sanity). À appeler
// uniquement depuis des Server Components, avec await.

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

// Toutes les pépinières.
export async function getAllNurseries() {
  return sanityRead.fetch(
    `*[_type == "nursery"] | order(name asc) ${NURSERY_PROJECTION}`
  );
}

// Une pépinière par son id Sanity.
export async function getNurseryById(id) {
  return sanityRead.fetch(
    `*[_type == "nursery" && _id == $id][0] ${NURSERY_PROJECTION}`,
    { id }
  );
}

// Gouvernorats ayant au moins une pépinière (pour le filtre).
export async function getActiveGovernorates() {
  const govs = await sanityRead.fetch(
    `array::unique(*[_type == "nursery" && defined(governorate)].governorate)`
  );
  return (govs || []).filter(Boolean);
}