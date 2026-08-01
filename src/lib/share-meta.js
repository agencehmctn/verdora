// src/lib/share-meta.js
// ─────────────────────────────────────────────────────────────
// Socle commun du PARTAGE, lu par le serveur (generateMetadata)
// ET par le client (lightbox). Un seul endroit, sinon l'aperçu
// Facebook et le texte Pinterest divergent en silence.
//
// Rappel des deux mécaniques, elles ne se ressemblent pas :
//
//   Pinterest  → reçoit tout dans l'URL de partage (media=, description=)
//                Le client suffit donc, c'est pourquoi ça marchait déjà.
//   Facebook   → ne reçoit que `u=` puis CRAWLE la page. Il n'exécute
//                pas le JS : la lightbox n'existe pas pour lui, il lit
//                uniquement les balises og: rendues côté serveur.
//
// D'où les routes /p/[plantId] et /a/[accId] : elles donnent au crawler
// une vraie page HTML dont les og: parlent du PRODUIT.
// ─────────────────────────────────────────────────────────────

import { products } from "@/lib/collection";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://verdora.tn";
export const SITE_NAME = "Verdora";
export const LOCALES = ["fr", "ar", "en"];
export const OG_LOCALE = { fr: "fr_TN", ar: "ar_TN", en: "en_US" };
export const ACC_KEYS = ["pot", "soil", "fertilizer", "tool", "other"];

const FALLBACK_IMG = "/images/lavender.webp";

/* Facebook comme Pinterest REFUSENT les chemins relatifs : toute image
   et toute URL partagée passe par ici. */
export const absolute = (u) => {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  return `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`;
};

/* ── Résolution d'une offre ──
   Même jointure stock ↔ collection que dans NurseryDetail. Dupliquer
   cette cascade, c'est se retrouver avec une photo dans la carte et une
   autre dans l'aperçu Facebook. */
export function resolveOffer(nursery, plantId) {
  const s = (nursery?.stock || []).find(
    (x) => String(x.plantId) === String(plantId)
  );
  if (!s) return null;

  const local = products.find((p) => p.id === s.plantId);
  const plant = local || {
    id: s.plantId,
    name: s.plantName,
    image: s.plantImage,
    imageUrl: s.plantImageUrl,
  };
  return { ...s, inStock: s.inStock ?? true, plant };
}

export function resolveAccessory(nursery, accId) {
  const a = (nursery?.accessories || []).find(
    (x) => String(x.id) === String(accId)
  );
  return a ? { ...a, inStock: a.inStock ?? true } : null;
}

/* Source d'image d'une offre — même cascade dans la carte, la lightbox
   et les og:. */
export const offerImg = (offer) =>
  offer.offerImageUrl ||
  offer.plant.imageUrl ||
  (offer.plant.image ? `/images/${offer.plant.image}.webp` : FALLBACK_IMG);

/* ── Texte indexé par Pinterest ──
   Ce sont les mots qu'on tape pour chercher, pas une phrase de marque.
   Sert aussi d'og:description de repli quand la plante n'a pas de texte. */
export function pinDescription({
  name,
  price,
  currency,
  category,
  nurseryName,
  city,
  locale,
}) {
  return [
    `${name} — ${price} ${currency}`,
    category,
    [nurseryName, city].filter(Boolean).join(", "),
    locale === "ar" ? "نباتات تونس · Verdora" : "Plantes en Tunisie · Verdora",
  ]
    .filter(Boolean)
    .join(" | ");
}

/* Chemin canonique d'un produit dans une pépinière. Le client et le
   serveur DOIVENT produire la même chaîne, sinon le lien copié depuis la
   lightbox ne correspond à aucune page crawlable. */
export const productPath = (locale, nurseryId, kind, id) =>
  `/${locale}/marketplace/${nurseryId}/${kind === "acc" ? "a" : "p"}/${id}`;