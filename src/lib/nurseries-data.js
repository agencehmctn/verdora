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
// accès direct à son URL — et un partage social de cette URL ne produit
// aucun aperçu, puisque la page répond en 404.
//
// ── CORRECTIONS ──────────────────────────────────────────────────────
// 1. `imageFileName` retiré du coalesce : ce champ n'existe PAS dans
//    sanity/schemas/nursery.js (il n'existe que sur `plant`). GROQ
//    renvoyait null en silence, la valeur de repli "lavender" faisait
//    le travail — mais toute pépinière sans photo affichait la lavande.
//    Le repli est maintenant explicite et documenté.
//
// 2. `originalFilename` inclut l'extension (« Jardin.webp »). Les
//    composants reconstruisent ensuite `/images/${n.image}.webp`
//    → « Jardin.webp.webp ». `stripExt()` normalise à la lecture :
//    `image` et `plantImage` sont TOUJOURS des noms sans extension.
//    Le bug restait invisible tant qu'`imageUrl` était rempli.
//
// 3. `plantNameAr` et `plantHero` ajoutés au stock. La route /p/[plantId]
//    lisait `offer.plant.description` / `descriptionAr` — deux champs qui
//    n'existent NI dans lib/collection.js NI dans le schéma plant. La
//    description partagée retombait donc TOUJOURS sur pinDescription
//    (« Nom — 25 TND | Plantes | Pépinière, Ville »), et le titre restait
//    en français même en arabe. Ces deux champs corrigent les deux.
//
// 4. `plantStatus` était projeté mais jamais utilisé. Il sert désormais
//    à repérer les offres dont la plante n'est pas publiée : leur fiche
//    /plant/<slug> répond 404 alors que l'offre reste visible dans la
//    pépinière. Voir le commentaire sur HIDE_UNPUBLISHED_OFFERS.

import { sanityPublicFetch } from "./sanity";

// `originalFilename` inclut l'extension ; les composants ajoutent la
// leur. On normalise vers un nom nu.
const stripExt = (f) =>
  typeof f === "string" ? f.replace(/\.(webp|jpe?g|png|avif|gif)$/i, "") : f;

// Photo de repli quand la pépinière n'a chargé aucune image.
// Correspond à /public/images/lavender.webp.
const FALLBACK_IMAGE_NAME = "lavender";

// Faut-il masquer les offres portant sur une plante non publiée ?
//
// false (défaut) : l'offre reste visible dans la pépinière. C'est le
//   comportement historique. Conséquence à connaître : le lien vers
//   /plant/<slug> depuis cette offre répond 404, et un partage de cette
//   fiche plante ne produira aucun aperçu social.
// true : l'offre disparaît de la marketplace tant que tu n'as pas validé
//   la plante dans le Studio. Plus cohérent, mais une pépinière qui vient
//   de créer un produit ne le verra plus en ligne — à décider selon ce
//   que tu veux montrer aux pépinières.
const HIDE_UNPUBLISHED_OFFERS = false;

// Projette une pépinière Sanity vers le format attendu par les composants.
// Le `stock` reprend la forme { plantId, price, inStock, size }.
//
// `stock` et `accessories` ne sont PAS des champs du schéma nursery :
// ils sont reconstruits ici par jointure inverse sur les documents
// `offer` et `accessory` qui référencent la pépinière. C'est ce que
// resolveOffer() / resolveAccessory() de share-meta.js consomment.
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
  "image": image.asset->originalFilename,
  "imageUrl": image.asset->url,
  "stock": *[_type == "offer" && references(^._id)]{
    "offerId": _id,
    "plantId": plant->slug.current,
    "plantName": plant->name,
    "plantNameAr": plant->nameAr,
    "plantStatus": plant->status,
    "plantImage": coalesce(plant->image.asset->originalFilename, plant->imageFileName),
    "plantImageUrl": plant->image.asset->url,
    "plantHero": {
      "fr": plant->content.fr.heroDescription,
      "ar": plant->content.ar.heroDescription,
      "en": plant->content.en.heroDescription
    },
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

// Normalisation commune appliquée à TOUT résultat de NURSERY_PROJECTION.
// Ne jamais renvoyer le résultat brut de sanityRead sans passer par ici :
// c'est le seul endroit qui garantit des noms de fichier sans extension.
function normalizeNursery(n) {
  if (!n) return n;

  const stock = (n.stock || [])
    .filter((s) => !HIDE_UNPUBLISHED_OFFERS || s.plantStatus === "published")
    .map((s) => ({ ...s, plantImage: stripExt(s.plantImage) }));

  return {
    ...n,
    image: stripExt(n.image) || FALLBACK_IMAGE_NAME,
    stock,
    accessories: n.accessories || [],
  };
}

// Toutes les pépinières PUBLIÉES.
export async function getAllNurseries() {
  const rows = await sanityPublicFetch(
    `*[_type == "nursery" && published == true] | order(name asc) ${NURSERY_PROJECTION}`
  );
  return (rows || []).map(normalizeNursery);
}

// Une pépinière PUBLIÉE par son id Sanity.
// Renvoie null si la fiche n'existe pas ou n'est pas publiée.
// C'est ce null qui déclenche le notFound() des routes /marketplace/[id],
// /p/[plantId] et /a/[accId] — donc l'absence d'aperçu social.
export async function getNurseryById(id) {
  const row = await sanityPublicFetch(
    `*[_type == "nursery" && _id == $id && published == true][0] ${NURSERY_PROJECTION}`,
    { id }
  );
  return normalizeNursery(row) || null;
}

// Gouvernorats ayant au moins une pépinière PUBLIÉE (pour le filtre).
export async function getActiveGovernorates() {
  const govs = await sanityPublicFetch(
    `array::unique(*[_type == "nursery" && published == true && defined(governorate)].governorate)`
  );
  return (govs || []).filter(Boolean);
}

// Ids des pépinières PUBLIÉES, pour le sitemap.
// Renvoie [{ id, updatedAt }, ...] — léger, pas de projection complète.
export async function getAllNurserySlugs() {
  const rows = await sanityPublicFetch(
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
  const data = await sanityPublicFetch(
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