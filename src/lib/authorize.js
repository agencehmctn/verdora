// lib/authorize.js
// Le gardien. Toute route serveur qui ÉCRIT doit passer par ici.
// C'est ce code — et non Sanity — qui garantit qu'une pépinière
// ne touche jamais aux données d'une autre.
//
// Règle :
//   • admin            → accès total, court-circuite tout.
//   • nursery          → autorisé seulement si elle possède la ressource.
//   • non connecté     → refusé.

import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { sanityRead } from "./sanity";

// Récupère la session serveur ou null.
export async function getSession() {
  return getServerSession(authOptions);
}

// Lève une erreur typée si pas connecté. Renvoie {accountId, role}.
export async function requireAuth() {
  const session = await getSession();
  if (!session?.user?.accountId) {
    const err = new Error("Non authentifié");
    err.status = 401;
    throw err;
  }
  return {
    accountId: session.user.accountId,
    role: session.user.role,
  };
}

// Vérifie que l'utilisateur peut MODIFIER une pépinière donnée.
// Admin : toujours. Sinon : il faut être l'owner.
export async function requireNurseryOwnership(nurseryId) {
  const { accountId, role } = await requireAuth();

  if (role === "admin") return { accountId, role };

  const nursery = await sanityRead.fetch(
    `*[_type == "nursery" && _id == $id][0]{ "ownerId": owner._ref }`,
    { id: nurseryId }
  );

  if (!nursery) {
    const err = new Error("Pépinière introuvable");
    err.status = 404;
    throw err;
  }

  if (nursery.ownerId !== accountId) {
    const err = new Error("Accès refusé : cette pépinière ne vous appartient pas");
    err.status = 403;
    throw err;
  }

  return { accountId, role };
}

// Vérifie qu'on peut modifier une OFFRE : on remonte à sa pépinière.
export async function requireOfferOwnership(offerId) {
  const offer = await sanityRead.fetch(
    `*[_type == "offer" && _id == $id][0]{ "nurseryId": nursery._ref }`,
    { id: offerId }
  );
  if (!offer) {
    const err = new Error("Offre introuvable");
    err.status = 404;
    throw err;
  }
  return requireNurseryOwnership(offer.nurseryId);
}
// Vérifie qu'on peut modifier un ACCESSOIRE : on remonte à sa pépinière.
export async function requireAccessoryOwnership(accessoryId) {
  const accessory = await sanityRead.fetch(
    `*[_type == "accessory" && _id == $id][0]{ "nurseryId": nursery._ref }`,
    { id: accessoryId }
  );
  if (!accessory) {
    const err = new Error("Accessoire introuvable");
    err.status = 404;
    throw err;
  }
  return requireNurseryOwnership(accessory.nurseryId);
}
// Réservé admin (ex : valider une plante pending).
export async function requireAdmin() {
  const { accountId, role } = await requireAuth();
  if (role !== "admin") {
    const err = new Error("Réservé à l'administrateur");
    err.status = 403;
    throw err;
  }
  return { accountId, role };
}
