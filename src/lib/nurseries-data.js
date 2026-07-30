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

// ── Aperçu « pépinières » pour la home (section N° 02) ───────────────
//
// Projection VOLONTAIREMENT légère : ni le `stock` complet ni les
// accessoires, juste de quoi dessiner une carte — image, ville,
// livraison, nombre d'offres, prix mini et 3 vignettes d'aperçu.
// Distincte de getAllNurseries(), utilisée par la marketplace.
//
// Options :
//   • limit         — nombre de cartes renvoyées.
//   • pool          — profondeur lue avant tri (le tri se fait en JS,
//                     cf. plus bas). Garder petit.
//   • requireOffers — false par défaut : au démarrage du réseau, une
//                     pépinière sans offre reste intéressante à montrer
//                     (la carte affiche « catalogue en préparation »).
//                     Passer à true quand le réseau sera assez fourni
//                     pour se permettre d'être sélectif.
//
// Choix GROQ à ne pas « simplifier » par erreur :
//   • Tri en JS sur `offersCount` : GROQ ne sait pas ordonner sur un
//     champ projeté. Les pépinières les mieux garnies passent devant,
//     les vides finissent le rail.
//   • `inStock != false` plutôt que `== true` : une offre dont le champ
//     n'a jamais été renseigné (créée dans le Studio, ou avant l'ajout
//     du champ) compte comme disponible — même convention que les
//     routes API.
//   • `order(price asc)[0].price` plutôt que math::min() : évite la
//     dépendance au namespace math::, qui exige une apiVersion récente
//     sur le client Sanity.
export async function getFeaturedNurseries({
  limit = 8,
  pool = 24,
  requireOffers = false,
} = {}) {
  const data = await sanityRead.fetch(
    `{
      "items": *[_type == "nursery" && published == true]
        | order(_createdAt desc) [0...$pool] {
          "id": _id,
          name,
          nameAr,
          city,
          cityAr,
          governorate,
          delivery,
          "imageUrl": image.asset->url,
          "offersCount": count(*[_type == "offer" && references(^._id) && inStock != false]),
          "minPrice": *[_type == "offer" && references(^._id) && inStock != false && defined(price)]
            | order(price asc) [0].price,
          "offers": *[_type == "offer" && references(^._id) && inStock != false]
            | order(_createdAt desc) [0...3] {
              "id": _id,
              "name": plant->name,
              "imageUrl": coalesce(image.asset->url, plant->image.asset->url)
            }
        },
      "totalCount": count(*[_type == "nursery" && published == true]),
      "governorateCount": count(array::unique(
        *[_type == "nursery" && published == true && defined(governorate)].governorate
      ))
    }`,
    { pool }
  );

  const items = (data?.items || [])
    .filter((n) => !requireOffers || (n.offersCount || 0) > 0)
    .sort((a, b) => (b.offersCount || 0) - (a.offersCount || 0))
    .slice(0, limit);

  return {
    items,
    totalCount: data?.totalCount || 0,
    governorateCount: data?.governorateCount || 0,
  };
}