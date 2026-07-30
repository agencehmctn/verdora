// src/app/api/admin/plants/update/route.js
// Admin : créer / modifier / supprimer une plante (+ photo).
//   action "create" : nouvelle plante (base + entretien + contenu FR/AR/EN + photo)
//   action "update" : met à jour tous les champs (+ contenu FR/AR/EN + photo)
//   action "delete" : supprime la plante (+ ses offres)
// Sécurité : requireAdmin.
//
// Contenu éditorial : envoyé par le formulaire sous forme de clés plates
//   content.<lang>.<champ>  (ex : content.ar.heroDescription)
// FR requis à la création (au moins le nom) ; AR et EN optionnels.
//
// Nom arabe (`nameAr`) : optionnel. Vidé dans le formulaire → le champ est
// retiré du document (unset) plutôt que stocké comme chaîne vide, pour que
// le repli « nameAr sinon name » du site public fonctionne.

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const LEVELS = ["low", "medium", "high"];
const CARE_LEVELS = ["easy", "moderate", "expert"];
const ORIGINS = [
  "west-africa", "central-america", "south-america", "south-africa",
  "cuba-florida", "southeast-asia", "madagascar", "arabian-peninsula",
  "brazil", "china", "australia", "mediterranean", "taiwan", "mexico",
  "east-africa", "tropical-worldwide", "tropical-africa",
];

// Langues gérées et champs de contenu éditorial (identiques pour chaque langue).
const LANGS = ["fr", "ar", "en"];
const CONTENT_FIELDS = [
  "heroDescription", "storyTitle", "storyParagraph1", "storyParagraph2",
  "quote", "tip1Title", "tip1Body", "tip2Title", "tip2Body", "tip3Title", "tip3Body",
];

function slugify(str) {
  return str
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// Lit le contenu localisé depuis le FormData → { fr: {...}, ar: {...}, en: {...} }
// Ne conserve que les langues ayant au moins un champ non vide,
// et au sein d'une langue, que les champs renseignés.
function readLocalizedContent(formData) {
  const content = {};
  for (const lang of LANGS) {
    const block = {};
    for (const key of CONTENT_FIELDS) {
      const val = (formData.get(`content.${lang}.${key}`) || "").toString().trim();
      if (val) block[key] = val;
    }
    if (Object.keys(block).length) content[lang] = block;
  }
  return content;
}

// Upload d'une image de FormData → renvoie une référence d'asset Sanity.
async function uploadImage(file, fallbackName) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw { status: 400, message: "Format : JPG, PNG ou WebP." };
  }
  if (file.size > MAX_BYTES) {
    throw { status: 400, message: "Image trop lourde : 1 Mo max." };
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const asset = await sanityWrite.assets.upload("image", buffer, {
    filename: file.name || fallbackName || "plant",
    contentType: file.type,
  });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

export async function POST(req) {
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  let formData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const action = formData.get("action");

  // ── Création ── (avant la vérification plantId, car il n'y en a pas)
  if (action === "create") {
    const name = (formData.get("name") || "").toString().trim();
    if (!name) {
      return NextResponse.json({ error: "Le nom est requis." }, { status: 400 });
    }

    const nameAr = (formData.get("nameAr") || "").toString().trim();
    const category = (formData.get("category") || "indoor").toString();
    const status = (formData.get("status") || "published").toString();
    const origin = (formData.get("origin") || "").toString();
    const flowering = formData.get("flowering") === "true";

    const lightLevel = (formData.get("lightLevel") || "medium").toString();
    const lightLabelKey = (formData.get("lightLabelKey") || "").toString();
    const wateringLevel = (formData.get("wateringLevel") || "medium").toString();
    const wateringLabelKey = (formData.get("wateringLabelKey") || "").toString();
    const careLevel = (formData.get("careLevel") || "easy").toString();

    // Contenu éditorial multilingue (FR requis côté UI ; AR/EN optionnels).
    const content = readLocalizedContent(formData);

    const doc = {
      _type: "plant",
      name,
      ...(nameAr && { nameAr }),
      slug: { _type: "slug", current: slugify(name) },
      category: ["indoor", "outdoor"].includes(category) ? category : "indoor",
      status: ["published", "pending"].includes(status) ? status : "published",
      flowering,
      light: {
        level: LEVELS.includes(lightLevel) ? lightLevel : "medium",
        ...(lightLabelKey && { labelKey: lightLabelKey }),
      },
      watering: {
        level: LEVELS.includes(wateringLevel) ? wateringLevel : "medium",
        ...(wateringLabelKey && { labelKey: wateringLabelKey }),
      },
      care: { level: CARE_LEVELS.includes(careLevel) ? careLevel : "easy" },
      ...(ORIGINS.includes(origin) && { origin }),
      ...(Object.keys(content).length && { content }),
    };

    // Photo optionnelle.
    const file = formData.get("file");
    if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
      try {
        doc.image = await uploadImage(file, slugify(name));
      } catch (e) {
        return NextResponse.json({ error: e.message }, { status: e.status || 500 });
      }
    }

    try {
      const created = await sanityWrite.create(doc);
      return NextResponse.json({ ok: true, action: "created", id: created._id });
    } catch {
      return NextResponse.json({ error: "Échec de la création." }, { status: 500 });
    }
  }

  // ── À partir d'ici : update / delete, qui exigent un plantId ──
  const plantId = formData.get("plantId");

  if (!plantId) {
    return NextResponse.json({ error: "plantId requis." }, { status: 400 });
  }

  // La plante existe ?
  const plant = await sanityReadFresh.fetch(
    `*[_type == "plant" && _id == $id][0]{ _id }`,
    { id: plantId }
  );
  if (!plant) {
    return NextResponse.json({ error: "Plante introuvable." }, { status: 404 });
  }

  // ── Suppression ──
  if (action === "delete") {
    const offerIds = await sanityReadFresh.fetch(
      `*[_type == "offer" && plant._ref == $id]._id`,
      { id: plantId }
    );
    let tx = sanityWrite.transaction();
    for (const oid of offerIds) tx = tx.delete(oid);
    tx = tx.delete(plantId);
    try {
      await tx.commit();
    } catch {
      return NextResponse.json({ error: "Échec de la suppression." }, { status: 500 });
    }
    return NextResponse.json({ ok: true, action: "deleted", offersRemoved: offerIds.length });
  }

  // ── Mise à jour ──
  if (action === "update") {
    const patch = {};
    const unset = [];

    const name = (formData.get("name") || "").toString().trim();
    const category = (formData.get("category") || "").toString().trim();
    const status = (formData.get("status") || "").toString().trim();
    const origin = (formData.get("origin") || "").toString().trim();

    if (name) patch.name = name;
    if (["indoor", "outdoor"].includes(category)) patch.category = category;
    if (["published", "pending"].includes(status)) patch.status = status;
    if (ORIGINS.includes(origin)) patch.origin = origin;
    if (formData.has("flowering")) patch.flowering = formData.get("flowering") === "true";

    // Nom arabe : envoyé → on écrit ; envoyé vide → on retire le champ.
    if (formData.has("nameAr")) {
      const nameAr = (formData.get("nameAr") || "").toString().trim();
      if (nameAr) patch.nameAr = nameAr;
      else unset.push("nameAr");
    }

    // Niveaux + labelKey
    const lightLevel = (formData.get("lightLevel") || "").toString();
    const lightLabelKey = (formData.get("lightLabelKey") || "").toString();
    const wateringLevel = (formData.get("wateringLevel") || "").toString();
    const wateringLabelKey = (formData.get("wateringLabelKey") || "").toString();
    const careLevel = (formData.get("careLevel") || "").toString();

    if (LEVELS.includes(lightLevel)) {
      patch.light = { level: lightLevel, ...(lightLabelKey && { labelKey: lightLabelKey }) };
    }
    if (LEVELS.includes(wateringLevel)) {
      patch.watering = { level: wateringLevel, ...(wateringLabelKey && { labelKey: wateringLabelKey }) };
    }
    if (CARE_LEVELS.includes(careLevel)) {
      patch.care = { level: careLevel };
    }

    // Contenu éditorial multilingue — mise à jour ciblée, clé par clé.
    // On ne touche qu'aux champs effectivement envoyés (patch partiel),
    // pour les trois langues.
    for (const lang of LANGS) {
      for (const key of CONTENT_FIELDS) {
        const field = `content.${lang}.${key}`;
        if (formData.has(field)) {
          patch[field] = (formData.get(field) || "").toString();
        }
      }
    }

    // Photo optionnelle.
    const file = formData.get("file");
    if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
      try {
        patch.image = await uploadImage(file, "plant");
      } catch (e) {
        return NextResponse.json({ error: e.message }, { status: e.status || 500 });
      }
    }

    if (Object.keys(patch).length === 0 && unset.length === 0) {
      return NextResponse.json({ error: "Rien à mettre à jour." }, { status: 400 });
    }

    let tx = sanityWrite.patch(plantId);
    if (Object.keys(patch).length) tx = tx.set(patch);
    if (unset.length) tx = tx.unset(unset);
    await tx.commit();

    return NextResponse.json({ ok: true, action: "updated" });
  }

  return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
}