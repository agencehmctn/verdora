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
//
// ── CORRECTIONS PARTAGE SOCIAL ────────────────────────────────────────
// 1. `shareImage` : URL absolue en JPEG 1200×630 pour les balises og:.
//    Les crawlers Facebook et surtout Pinterest gèrent mal le WebP —
//    Pinterest télécharge l'image côté serveur pour créer le pin, et
//    un WebP produit un pin sans visuel. Le CDN Sanity convertit à la
//    volée via `fm=jpg`. Vaut `null` quand la photo n'est pas un asset
//    Sanity : la page retombe alors sur l'image de marque.
//    NE PAS remplacer par `imageUrl` dans les og: en croyant simplifier.
//
// 2. `image` renvoyait `originalFilename`, qui inclut l'extension
//    (« Euphorbia.webp »). Les composants reconstruisent ensuite
//    `/images/${plant.image}.webp` → « Euphorbia.webp.webp ».
//    Le bug restait invisible tant qu'`imageUrl` était rempli.
//    `stripExt()` normalise : `image` est TOUJOURS un nom sans extension.

import { cache } from "react";
import { sanityPublicFetch } from "./sanity";

// Langues gérées + langue de repli.
const LOCALES = ["fr", "ar", "en"];
const FALLBACK = "fr";

// Transformation CDN Sanity appliquée aux images de partage.
// 1200×630 = format de carte attendu par Facebook, Pinterest et Twitter.
const SHARE_PARAMS = "w=1200&h=630&fit=crop&fm=jpg&q=80";

// Transformation PINTEREST : cadrage d'origine (fit=max = pas de crop,
// pas d'upscale), borné à 1200px. Le 1200×630 ci-dessus est un format
// de CARTE Facebook — dans le pin builder il sort petit et mal cadré.
// Le plafond de taille évite le timeout Pinterest sur l'asset brut.
const PIN_PARAMS = "w=1200&h=1200&fit=max&fm=jpg&q=80";

// `originalFilename` inclut l'extension, `imageFileName` ne devrait pas
// en avoir — on normalise les deux vers un nom nu.
const stripExt = (f) =>
  typeof f === "string" ? f.replace(/\.(webp|jpe?g|png|avif|gif)$/i, "") : f;

// URL de partage : uniquement pour les assets Sanity (le CDN sait
// convertir). Une photo locale /public/images/*.webp ne peut pas être
// transformée ici — on renvoie null et la page utilise son repli.
const shareImageFor = (imageUrl) =>
  typeof imageUrl === "string" && imageUrl.includes("cdn.sanity.io")
    ? `${imageUrl}?${SHARE_PARAMS}`
    : null;

const pinImageFor = (imageUrl) =>
  typeof imageUrl === "string" && imageUrl.includes("cdn.sanity.io")
    ? `${imageUrl}?${PIN_PARAMS}`
    : null;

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
// Normalise aussi `image` et calcule `shareImage`.
function withDefaults(p) {
  return {
    ...p,
    image: stripExt(p.image),
    shareImage: shareImageFor(p.imageUrl),
    pinImage: pinImageFor(p.imageUrl),
    light: p.light || { level: "medium", labelKey: "" },
    watering: p.watering || { level: "medium", labelKey: "" },
    care: p.care || { level: "easy" },
  };
}

export async function getPublishedPlants() {
  const rows = await sanityPublicFetch(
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
  const rows = await sanityPublicFetch(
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
//
// Renvoie null si la plante n'est pas en status "published" — c'est ce
// qui déclenche le notFound() de la page. Une fiche "pending" existe donc
// dans le Studio mais renvoie 404 en ligne : les crawlers sociaux ne
// peuvent alors construire aucun aperçu.
export const getPlantBySlug = cache(async function getPlantBySlug(
  slug,
  locale = FALLBACK
) {
  const lang = LOCALES.includes(locale) ? locale : FALLBACK;

  const plant = await sanityPublicFetch(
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

  plant.image = stripExt(plant.image);
  plant.shareImage = shareImageFor(plant.imageUrl);
  plant.pinImage = pinImageFor(plant.imageUrl);
  plant.light = plant.light || { level: "medium", labelKey: "" };
  plant.watering = plant.watering || { level: "medium", labelKey: "" };
  plant.care = plant.care || { level: "easy" };

  // Fusion : traduction prioritaire, FR pour tout champ vide ou manquant.
  plant.content = mergeContent(plant.contentFr, plant.contentLoc);
  delete plant.contentFr;
  delete plant.contentLoc;

  // 2 plantes similaires (même catégorie, publiées, hors plante courante).
  // On aplatit aussi leur heroDescription dans la langue demandée (repli FR).
  /* similar et sellers ne dependent pas l'un de l'autre : les lancer
     en sequence ajoutait un aller-retour reseau pour rien. */
  const [similar, sellers] = await Promise.all([
    sanityPublicFetch(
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
    ),
    sanityPublicFetch(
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
    ),
  ]);

  plant.similar = (similar || []).map((p) => {
    const hero =
      (typeof p.heroLoc === "string" && p.heroLoc.trim()) ? p.heroLoc : p.heroFr || "";
    const { heroFr, heroLoc, ...rest } = p;
    return {
      ...withDefaults(rest),
      content: { heroDescription: hero },
    };
  });

  plant.sellers = sellers;

  return plant;
});

// Tous les slugs des plantes publiées, pour le sitemap.
// Renvoie [{ id, updatedAt }, ...] — léger, pas de contenu inutile.
export async function getAllPlantSlugs() {
  const rows = await sanityPublicFetch(
    `*[_type == "plant" && status == "published"]{
      "id": slug.current,
      "updatedAt": _updatedAt
    }`
  );
  return rows || [];
}