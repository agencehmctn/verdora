// src/lib/community-data.js
// Accès aux posts du mur communautaire.
//
// Lecture : uniquement les posts `published` pour le public.
// Écriture / modération : passe par le client Sanity avec token
// (voir note en bas — il te faut un client d'écriture, souvent déjà
// présent dans @/lib/sanity sous un nom type `sanityWrite`).
//
// Les requêtes de lecture publique utilisent `sanityReadFresh` pour
// rester cohérentes avec le dashboard (données non mises en cache).

import { sanityReadFresh } from "@/lib/sanity";

// Projection commune d'un post pour l'affichage.
const POST_FIELDS = `{
  "id": _id,
  caption,
  authorName,
  authorImage,
  "ownerKey": authorKey,
  createdAt,
  "imageUrl": image.asset->url,
  "plant": plant->{ "id": _id, name, category },
  "likes": coalesce(likes[]{ key, name, image, at }, []),
  "likeCount": count(coalesce(likes, [])),
  "comments": coalesce(comments[]{ _key, key, name, image, text, at }, []),
  "commentCount": count(coalesce(comments, []))
}`;

/**
 * Derniers posts publiés — pour l'aperçu sur la home.
 * @param {number} limit
 */
export async function getRecentCommunityPosts(limit = 4) {
  return sanityReadFresh.fetch(
    `*[_type == "communityPost" && status == "published"]
      | order(createdAt desc)[0...$limit] ${POST_FIELDS}`,
    { limit }
  );
}

/**
 * Page complète paginée du mur.
 * @param {number} offset
 * @param {number} pageSize
 */
export async function getCommunityPosts(offset = 0, pageSize = 12) {
  const end = offset + pageSize;
  const [posts, total] = await Promise.all([
    sanityReadFresh.fetch(
      `*[_type == "communityPost" && status == "published"]
        | order(createdAt desc)[$offset...$end] ${POST_FIELDS}`,
      { offset, end }
    ),
    sanityReadFresh.fetch(
      `count(*[_type == "communityPost" && status == "published"])`
    ),
  ]);
  return { posts, total, hasMore: end < total };
}

/**
 * File de modération — pour le dashboard admin.
 * Renvoie les posts en attente, plus anciens d'abord (à traiter en premier).
 */
export async function getPendingCommunityPosts() {
  return sanityReadFresh.fetch(
    `*[_type == "communityPost" && status == "pending"]
      | order(createdAt asc) {
        "id": _id,
        caption,
        authorName,
        authorImage,
        createdAt,
        "imageUrl": image.asset->url,
        "plant": plant->{ "id": _id, name }
      }`
  );
}

/**
 * Compteur des posts en attente — pour la pastille du dashboard,
 * dans le même esprit que pendingPlants / pendingRequests.
 */
export async function getPendingCommunityCount() {
  return sanityReadFresh.fetch(
    `count(*[_type == "communityPost" && status == "pending"])`
  );
}

/**
 * Stats du mur pour l'en-tête éditorial : nombre de publications
 * publiées et nombre de membres distincts ayant publié.
 * `authorKey` identifie un membre de façon stable.
 */
export async function getCommunityStats() {
  const [published, authors] = await Promise.all([
    sanityReadFresh.fetch(
      `count(*[_type == "communityPost" && status == "published"])`
    ),
    sanityReadFresh.fetch(
      `count(array::unique(*[_type == "communityPost" && status == "published"].authorKey))`
    ),
  ]);
  return { published: published || 0, members: authors || 0 };
}

// ────────────────────────────────────────────────────────────────
// NOTE écriture / modération
// ────────────────────────────────────────────────────────────────
// La création d'un post (upload image + document en `pending`) et le
// changement de statut (approuver / rejeter) doivent se faire avec un
// client Sanity AUTHENTIFIÉ (token d'écriture), jamais depuis le
// navigateur. Ces opérations vivront dans des route handlers :
//
//   POST /api/community/create   — membre connecté, crée en `pending`
//   POST /api/community/moderate  — admin, passe published / rejected
//
// Je te les livre une fois que tu m'as confirmé le nom de ton client
// d'écriture dans @/lib/sanity (par ex. `sanityWrite`) et la présence
// d'un token serveur (SANITY_API_WRITE_TOKEN).