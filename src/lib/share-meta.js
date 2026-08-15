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
//                MAIS il TÉLÉCHARGE ensuite l'image côté serveur pour
//                fabriquer le pin — d'où la contrainte de format.
//   Facebook   → ne reçoit que `u=` puis CRAWLE la page. Il n'exécute
//                pas le JS : la lightbox n'existe pas pour lui, il lit
//                uniquement les balises og: rendues côté serveur.
//
// D'où les routes /p/[plantId] et /a/[accId] : elles donnent au crawler
// une vraie page HTML dont les og: parlent du PRODUIT.
//
// ── TROIS RÈGLES APPRISES À LA DURE ──────────────────────────
// 1. Une page en 404 ne produit AUCUN aperçu, quelles que soient les
//    balises. Trois filtres peuvent renvoyer 404 sans rien casser de
//    visible dans le Studio :
//      · plant.status  != "published"   (getPlantBySlug)
//      · nursery.published != true      (getNurseryById)
//      · offre ou accessoire introuvable dans le stock projeté
//    TOUJOURS vérifier le statut avant de soupçonner les balises.
// 2. `absolute()` rend l'URL absolue mais NE CHANGE PAS le format.
//    Pour les og:, passer par `shareImage()` — les deux sont nécessaires
//    et ne font pas le même travail.
// 3. Le WebP casse Pinterest, qui télécharge l'image pour créer le pin.
//    Le CDN Sanity convertit en JPEG à la volée ; une photo locale
//    /public/images/*.webp, non.
// ─────────────────────────────────────────────────────────────

import { products } from "@/lib/collection";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.verdora.tn";
export const SITE_NAME = "Verdora";
export const LOCALES = ["fr", "ar", "en"];
export const OG_LOCALE = { fr: "fr_TN", ar: "ar_TN", en: "en_US" };
export const ACC_KEYS = ["pot", "soil", "fertilizer", "tool", "other"];

/* Image de marque — PNG, donc lisible par tous les crawlers.
   Remplace l'ancien FALLBACK_IMG (/images/lavender.webp), qui faisait
   passer toutes les offres sans photo pour le même produit ET restait
   inexploitable par Pinterest. */
export const BRAND_IMAGE = `${SITE_URL}/og-image.png`;

/* Facebook comme Pinterest REFUSENT les chemins relatifs : toute image
   et toute URL partagée passe par ici.
   Ne suffit PAS pour les og: — voir shareImage() ci-dessous. */
export const absolute = (u) => {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  return `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`;
};

/* ── Image de PARTAGE ─────────────────────────────────────────
   1200×630 : format de carte attendu par Facebook, Pinterest, Twitter.
   Déclarer width/height dans openGraph.images évite au crawler de
   télécharger le fichier pour choisir son format d'affichage — sans ça,
   un délai dépassé le fait retomber sur l'aperçu texte seul. */

const SHARE_FIT = {
  // Photo de produit : recadrage plein cadre.
  photo: "w=1200&h=630&fit=crop&q=80",
  // Logo de pépinière : souvent carré ou transparent. Recadrer le
  // décapiterait — on remplit avec un fond crème.
  logo: "w=1200&h=630&fit=fill&bg=F5F3EC&q=80",
};

/* Prend une source ou un tableau de sources, renvoie la première qui
   soit un asset Sanity (donc convertible en JPEG), sinon l'image de
   marque. Ne renvoie JAMAIS de chaîne vide : une carte au visuel
   générique vaut mieux qu'une carte sans image.

   ⚠️ Les plantes de lib/collection.js n'ont que des photos LOCALES
   (/public/images/*.webp) : elles retomberont toutes sur BRAND_IMAGE.
   Pour avoir les vraies photos dans les partages, il faut charger les
   images comme assets Sanity, ou générer des JPEG dans /public/og/. */
export const shareImage = (sources, mode = "photo") => {
  for (const raw of [].concat(sources)) {
    if (typeof raw === "string" && raw.includes("cdn.sanity.io")) {
      return `${raw}?${SHARE_FIT[mode] || SHARE_FIT.photo}&fm=jpg`;
    }
  }
  return BRAND_IMAGE;
};

/* ── Image PINTEREST ──────────────────────────────────────────
   Le pin est un format PORTRAIT : la carte 1200×630 (shareImage) y
   apparaît petite et mal cadrée — c'est un format Facebook, pas un pin.
   Ici : CADRAGE D'ORIGINE (fit=max = aucun recadrage, aucun upscale),
   borné à 1200px de côté. Le plafond n'est pas cosmétique : envoyer
   l'asset brut pleine résolution faisait EXPIRER le téléchargement
   côté Pinterest (« upstream request timeout ») — ne pas le retirer.
   `fm=jpg` reste obligatoire : le WebP produit un pin sans visuel.
   Le logo de pépinière garde le remplissage crème (jamais recadré). */
const PIN_FIT = {
  photo: "w=1200&h=1200&fit=max&q=80",
  logo: "w=1000&h=1000&fit=fill&bg=F5F3EC&q=80",
};

export const pinImage = (sources, mode = "photo") => {
  for (const raw of [].concat(sources)) {
    if (typeof raw === "string" && raw.includes("cdn.sanity.io")) {
      return `${raw}?${PIN_FIT[mode] || PIN_FIT.photo}&fm=jpg`;
    }
  }
  return BRAND_IMAGE;
};

/* Bloc openGraph.images prêt à l'emploi — évite d'oublier les
   dimensions d'une route à l'autre. */
export const ogImages = (image, alt) => [
  {
    url: image,
    width: 1200,
    height: 630,
    alt: alt || SITE_NAME,
    type: image.endsWith(".png") ? "image/png" : "image/jpeg",
  },
];

/* ── Résolution d'une offre ──
   Même jointure stock ↔ collection que dans NurseryDetail. Dupliquer
   cette cascade, c'est se retrouver avec une photo dans la carte et une
   autre dans l'aperçu Facebook.

   `nursery.stock` n'est PAS un champ du schéma Sanity : il est
   reconstruit par NURSERY_PROJECTION dans lib/nurseries-data.js, à
   partir des documents `offer` qui référencent la pépinière. Chaque
   entrée porte plantId (= slug de la plante), plantName, plantImageUrl
   et offerImageUrl. Ne pas chercher `stock` dans sanity/schemas/. */
export function resolveOffer(nursery, plantId) {
  const s = (nursery?.stock || []).find(
    (x) => String(x.plantId) === String(plantId)
  );
  if (!s) return null;

  // L'entrée locale apporte light / watering / care / origin, utiles à la
  // lightbox. Sanity reste la source de vérité pour le nom et la photo :
  // les champs projetés écrasent donc ceux de collection.js.
  const local = products.find((p) => p.id === s.plantId);
  const plant = {
    ...(local || {}),
    id: s.plantId,
    name: s.plantName || local?.name,
    nameAr: s.plantNameAr,
    image: s.plantImage || local?.image,
    imageUrl: s.plantImageUrl,
    // { fr, ar, en } — projeté par NURSERY_PROJECTION.
    hero: s.plantHero || {},
  };
  return { ...s, inStock: s.inStock ?? true, plant };
}

/* Nom d'une plante d'offre selon la langue. La route /p/[plantId]
   affichait `offer.plant.name` en dur : le titre partagé restait en
   français même sur une page arabe. */
export const plantNameFor = (plant, locale) =>
  (locale === "ar" && plant?.nameAr) || plant?.name || "";

/* Texte éditorial d'une plante d'offre, repli FR puis EN.
   Remplace `offer.plant.description` / `descriptionAr`, deux champs qui
   n'existent ni dans collection.js ni dans le schéma plant — la
   description partagée retombait donc toujours sur pinDescription. */
export const plantHeroFor = (plant, locale) => {
  const h = plant?.hero || {};
  for (const lg of [locale, "fr", "en"]) {
    const v = h[lg];
    if (typeof v === "string" && v.trim()) return v;
  }
  return "";
};

export function resolveAccessory(nursery, accId) {
  const a = (nursery?.accessories || []).find(
    (x) => String(x.id) === String(accId)
  );
  return a ? { ...a, inStock: a.inStock ?? true } : null;
}

/* Sources d'image d'une offre, par ordre de préférence. Renvoie un
   TABLEAU : shareImage() y cherche le premier asset Sanity.
   L'ancien offerImg() s'arrêtait à la première valeur non vide, même
   inexploitable par les crawlers — un offerImageUrl absent laissait
   passer le WebP local avant d'avoir regardé plant.imageUrl. */
export const offerImgSources = (offer) => [
  offer?.offerImageUrl,
  offer?.plant?.imageUrl,
  offer?.plant?.image ? `/images/${offer.plant.image}.webp` : null,
];

/* Sources d'image d'un accessoire, avec repli sur le visuel de la
   pépinière : un accessoire sans photo vaut mieux avec un aperçu de
   marque qu'avec un carré vide. */
export const accessoryImgSources = (acc, nursery) => [
  acc?.imageUrl,
  nursery?.imageUrl,
  nursery?.image ? `/images/${nursery.image}.webp` : null,
];

/* Image d'AFFICHAGE (cartes, lightbox) : la vraie photo quel que soit
   son format, le navigateur lit le WebP sans difficulté.
   NE PAS utiliser pour les og: — passer par shareImage(). */
export const offerImg = (offer) =>
  offerImgSources(offer).find(Boolean) || BRAND_IMAGE;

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

/* Bloc `robots` identique sur toutes les fiches produit. */
export const PRODUCT_ROBOTS = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, "max-image-preview": "large" },
};