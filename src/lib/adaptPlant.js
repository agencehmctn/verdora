// lib/adaptPlant.js
// Traduit un document Sanity vers la forme d'objet que CollectionCard
// attend déjà (celle de l'ancien lib/collection.js), pour ne pas avoir
// à réécrire la carte.

const FALLBACK_LEVEL = { level: null, labelKey: null };

export function adaptPlant(doc, locale = "fr") {
  // En arabe, on affiche nameAr si renseigné ; sinon repli sur le nom français.
  const displayName = locale === "ar" && doc.nameAr ? doc.nameAr : doc.name;

  return {
    id: doc.id ?? doc.slug,
    slug: doc.slug ?? doc.id,
    name: displayName,
    nameFr: doc.name ?? null,
    nameAr: doc.nameAr ?? null,
    category: doc.category ?? null,
    // "none" est une valeur du schéma qui signifie "pas de badge".
    badge: doc.badge === "none" ? null : doc.badge ?? null,
    origin: doc.origin ?? null,
    flowering: Boolean(doc.flowering),
    light: doc.light ?? FALLBACK_LEVEL,
    watering: doc.watering ?? FALLBACK_LEVEL,
    care: doc.care ?? FALLBACK_LEVEL,
    imageUrl: doc.imageUrl ?? null,
    imageLqip: doc.imageLqip ?? null,
    // Nom de fichier local (champ imageFileName de Sanity). CollectionCard
    // l'utilise en second recours : /images/<image>.webp, puis placeholder.
    // Sans lui, toute plante sans photo Sanity tombe direct sur le placeholder.
    image: doc.image ?? null,
    hasImage: Boolean(doc.imageUrl || doc.image),
  };
}

export function adaptPlants(docs = [], locale = "fr") {
  return docs.map((d) => adaptPlant(d, locale));
}