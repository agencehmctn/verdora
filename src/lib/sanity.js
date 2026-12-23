// src/lib/sanity.js
// TROIS clients Sanity. Tous portent le token car ton dataset exige
// l'authentification en lecture. Ces clients tournent UNIQUEMENT côté
// serveur (Server Components, routes API) — le token n'est jamais
// envoyé au navigateur.
//
//  • sanityRead       : lecture via CDN (rapide) — pages publiques.
//  • sanityReadFresh  : lecture sans CDN (temps réel) — dashboard.
//  • sanityWrite      : écriture — routes API protégées.

import { createClient } from "@sanity/client";
import { unstable_cache } from "next/cache";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apiVersion = "2024-01-01";
const token = process.env.SANITY_WRITE_TOKEN;
if (!projectId) {
  throw new Error(
    "[SANITY CONFIG] NEXT_PUBLIC_SANITY_PROJECT_ID est absente"
  );
}

if (!token) {
  throw new Error(
    "[SANITY CONFIG] SANITY_WRITE_TOKEN est absent"
  );
}
export const sanityRead = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false, // CDN + token ne font pas bon ménage ; on désactive le CDN
  token,
});

export const sanityReadFresh = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token,
});

export const sanityWrite = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token,
});

// Cache serveur Vercel/Next pour les lectures publiques.
// Le token reste côté serveur ; on ne met jamais en cache les lectures
// personnalisées du dashboard avec cette fonction.
const cachedPublicFetch = unstable_cache(
  async (query, params = {}) => sanityRead.fetch(query, params),
  ["sanity-public-fetch"],
  { revalidate: 300 }
);

export function sanityPublicFetch(query, params = {}) {
  return cachedPublicFetch(query, params);
}

const cachedCommunityFetch = unstable_cache(
  async (query, params = {}) => sanityRead.fetch(query, params),
  ["sanity-community-public-fetch"],
  { revalidate: 60 }
);

export function sanityCommunityFetch(query, params = {}) {
  return cachedCommunityFetch(query, params);
}
