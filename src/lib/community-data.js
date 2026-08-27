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

import { sanityReadFresh, sanityCommunityFetch } from "@/lib/sanity";

// Projection commune d'un post pour l'affichage.
//
// IMPORTANT : le nom et l'avatar de l'auteur sont résolus EN TEMPS RÉEL
// depuis le document `member` (via authorKey), avec repli sur le snapshot
// figé stocké dans le post au moment de la publication. Ainsi, quand un
// membre modifie son profil, TOUS ses posts affichent le même nom / avatar
// sans avoir à réécrire les anciens documents.
const POST_FIELDS = `{
  "id": _id,
  caption,
  "ownerKey": authorKey,
  createdAt,
  "authorName": coalesce(
    *[_type == "member" && authorKey == ^.authorKey][0].name,
    authorName
  ),
  "authorImage": coalesce(
    *[_type == "member" && authorKey == ^.authorKey][0].image.asset->url,
    authorImage
  ),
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
  return sanityCommunityFetch(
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
    sanityCommunityFetch(
      `*[_type == "communityPost" && status == "published"]
        | order(createdAt desc)[$offset...$end] ${POST_FIELDS}`,
      { offset, end }
    ),
    sanityCommunityFetch(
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
        "authorName": coalesce(
          *[_type == "member" && authorKey == ^.authorKey][0].name,
          authorName
        ),
        "authorImage": coalesce(
          *[_type == "member" && authorKey == ^.authorKey][0].image.asset->url,
          authorImage
        ),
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
    sanityCommunityFetch(
      `count(*[_type == "communityPost" && status == "published"])`
    ),
    sanityCommunityFetch(
      `count(array::unique(*[_type == "communityPost" && status == "published"].authorKey))`
    ),
  ]);
  return { published: published || 0, members: authors || 0 };
}

/**
 * Posts d'un membre donné — pour son espace perso.
 * On renvoie tous ses posts SAUF les archivés, avec le statut visible,
 * pour qu'il voie où en est chaque publication
 * (en attente / publié / rejeté).
 * @param {string} authorKey  identifiant stable du membre (session.user.accountId)
 */
export async function getPostsByAuthor(authorKey) {
  if (!authorKey) return [];
  return sanityReadFresh.fetch(
    `*[_type == "communityPost" && authorKey == $authorKey && status != "archived"]
      | order(createdAt desc) {
        "id": _id,
        caption,
        status,
        createdAt,
        "imageUrl": image.asset->url,
        "plant": plant->{ "id": _id, name, category },
        "likeCount": count(coalesce(likes, [])),
        "commentCount": count(coalesce(comments, []))
      }`,
    { authorKey }
  );
}

/**
 * Petites stats perso du membre pour l'en-tête de son espace.
 * @param {string} authorKey
 */
export async function getAuthorStats(authorKey) {
  if (!authorKey) return { published: 0, pending: 0 };
  const [published, pending] = await Promise.all([
    sanityReadFresh.fetch(
      `count(*[_type == "communityPost" && authorKey == $authorKey && status == "published"])`,
      { authorKey }
    ),
    sanityReadFresh.fetch(
      `count(*[_type == "communityPost" && authorKey == $authorKey && status == "pending"])`,
      { authorKey }
    ),
  ]);
  return { published: published || 0, pending: pending || 0 };
}

/**
 * Profil du membre depuis le document `member` — fait autorité sur le
 * nom et l'avatar choisis dans l'espace perso. La page applique un
 * repli sur les infos de la session OAuth si aucun document n'existe.
 * @param {string} authorKey
 */
export async function getMemberProfile(authorKey) {
  if (!authorKey) return null;
  return sanityReadFresh.fetch(
    `*[_type == "member" && authorKey == $authorKey][0]{
      name,
      "image": image.asset->url
    }`,
    { authorKey }
  );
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