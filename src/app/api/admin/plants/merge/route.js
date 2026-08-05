// src/app/api/admin/plants/merge/route.js
// Fusion de deux plantes (admin). Cas typique : une pépinière crée une
// plante qui existe déjà au catalogue → le doublon arrive en "pending"
// dans /dashboard/validation. Plutôt que de le supprimer (ce qui tuerait
// l'offre de la pépinière), on le fusionne : les offres sont rattachées à
// la plante conservée, les champs vides de celle-ci sont complétés depuis
// le doublon, puis le doublon est archivé.
//
// POST (JSON) :
//   {
//     keepId,                 // plante conservée (celle qui reste au catalogue)
//     dropId,                 // doublon absorbé
//     preview?: true,         // n'écrit RIEN, renvoie seulement le plan
//     mode?: "archive" | "delete",   // défaut "archive"
//     fillGaps?: boolean,     // défaut true — compléter les champs vides de keep
//     dedupeOffers?: boolean, // défaut false — voir « conflits » plus bas
//   }
//
// Conflits d'offres : si la MÊME pépinière vend déjà la plante conservée
// dans la MÊME taille, déplacer son offre créerait un doublon d'offre.
//   dedupeOffers = false (défaut) → l'offre est déplacée quand même et
//     signalée dans la réponse ; rien n'est perdu, l'admin arbitre après.
//   dedupeOffers = true → on garde l'offre la moins chère et on supprime
//     l'autre (destructif, donc explicite).
//
// Sécurité : réservé au rôle admin. `preview` permet d'afficher le plan
// exact avant d'écrire quoi que ce soit — l'écriture n'a lieu qu'au
// second appel, celui qui suit la confirmation.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
// ⚠️ Adapter au nom exporté par ton src/lib/sanity.js (client AVEC token
// d'écriture, celui déjà utilisé par /api/admin/plants/update).
import { sanityWrite } from "@/lib/sanity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LOCALES = ["fr", "ar", "en"];

const CONTENT_FIELDS = [
  "heroDescription", "storyTitle", "storyParagraph1", "storyParagraph2",
  "quote", "tip1Title", "tip1Body", "tip2Title", "tip2Body", "tip3Title", "tip3Body",
];

const PLANT_PROJECTION = `{
  _id, _type, name, nameAr, status, category, origin, flowering,
  "slug": slug.current,
  "imageUrl": image.asset->url,
  image, imageFileName, light, watering, care, content,
  "createdBy": createdByNursery->name
}`;

const OFFERS_PROJECTION = `{
  _id, price, size, inStock,
  "nurseryRef": nursery._ref,
  "nurseryName": nursery->name
}`;

const isBlank = (v) =>
  v === undefined ||
  v === null ||
  (typeof v === "string" && v.trim() === "") ||
  (typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0);

const sizeKey = (o) => `${o.nurseryRef || ""}|${(o.size || "").trim().toLowerCase()}`;

// Champs que le doublon peut offrir à la plante conservée, uniquement là
// où celle-ci est vide. Le nom et le slug de la plante conservée ne sont
// JAMAIS écrasés : c'est elle qui reste, avec son URL publique.
function collectGaps(keep, drop) {
  const patch = {};
  const add = (path, value) => {
    if (!isBlank(value)) patch[path] = value;
  };

  if (isBlank(keep.nameAr)) add("nameAr", drop.nameAr);
  if (isBlank(keep.category)) add("category", drop.category);
  if (isBlank(keep.origin)) add("origin", drop.origin);
  if (keep.flowering === undefined && drop.flowering !== undefined) {
    patch.flowering = !!drop.flowering;
  }

  // Badge : "none" compte comme vide, et on ne reprend jamais un "none".
  const keepBadge = keep.badge && keep.badge !== "none" ? keep.badge : null;
  const dropBadge = drop.badge && drop.badge !== "none" ? drop.badge : null;
  if (!keepBadge && dropBadge) patch.badge = dropBadge;

  // Entretien : objets imbriqués, on comble champ par champ.
  for (const group of ["light", "watering"]) {
    const k = keep[group] || {};
    const d = drop[group] || {};
    if (isBlank(k.level)) add(`${group}.level`, d.level);
    if (isBlank(k.labelKey)) add(`${group}.labelKey`, d.labelKey);
  }
  if (isBlank(keep.care?.level)) add("care.level", drop.care?.level);

  // Photo : seulement si la plante conservée n'en a aucune, ni asset ni
  // repli local. On respecte l'ordre de priorité du schéma — un asset
  // Sanity l'emporte sur un imageFileName.
  const keepHasPhoto = !isBlank(keep.image?.asset) || !isBlank(keep.imageFileName);
  if (!keepHasPhoto) {
    if (!isBlank(drop.image?.asset)) patch.image = drop.image;
    else if (!isBlank(drop.imageFileName)) patch.imageFileName = drop.imageFileName;
  }

  // Contenu éditorial : champ par champ, langue par langue.
  for (const lang of LOCALES) {
    const kc = keep.content?.[lang] || {};
    const dc = drop.content?.[lang] || {};
    for (const field of CONTENT_FIELDS) {
      if (isBlank(kc[field])) add(`content.${lang}.${field}`, dc[field]);
    }
  }

  return patch;
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  }
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Réservé à l'administrateur." }, { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête illisible." }, { status: 400 });
  }

  const {
    keepId,
    dropId,
    preview = false,
    mode = "archive",
    fillGaps = true,
    dedupeOffers = false,
  } = body || {};

  if (!keepId || !dropId) {
    return NextResponse.json({ error: "Il faut deux plantes." }, { status: 400 });
  }
  if (keepId === dropId) {
    return NextResponse.json(
      { error: "Choisis deux plantes différentes." },
      { status: 400 }
    );
  }
  if (!["archive", "delete"].includes(mode)) {
    return NextResponse.json({ error: "Mode de fusion inconnu." }, { status: 400 });
  }

  try {
    const [keep, drop] = await Promise.all([
      sanityWrite.fetch(`*[_id == $id][0]${PLANT_PROJECTION}`, { id: keepId }),
      sanityWrite.fetch(`*[_id == $id][0]${PLANT_PROJECTION}`, { id: dropId }),
    ]);

    if (!keep || keep._type !== "plant") {
      return NextResponse.json({ error: "Plante conservée introuvable." }, { status: 404 });
    }
    if (!drop || drop._type !== "plant") {
      return NextResponse.json({ error: "Doublon introuvable." }, { status: 404 });
    }
    if (drop.status === "merged") {
      return NextResponse.json(
        { error: "Ce doublon a déjà été fusionné." },
        { status: 409 }
      );
    }

    const [dropOffers, keepOffers, foreignRefs] = await Promise.all([
      sanityWrite.fetch(`*[_type == "offer" && plant._ref == $id]${OFFERS_PROJECTION}`, { id: dropId }),
      sanityWrite.fetch(`*[_type == "offer" && plant._ref == $id]${OFFERS_PROJECTION}`, { id: keepId }),
      // Toute autre référence au doublon (hors offres) bloquerait la
      // suppression définitive côté Sanity.
      sanityWrite.fetch(
        `*[references($id) && _type != "offer"]{_id, _type}`,
        { id: dropId }
      ),
    ]);

    // Détection des offres en doublon (même pépinière + même taille).
    const keepIndex = new Map();
    for (const o of keepOffers) keepIndex.set(sizeKey(o), o);

    const conflicts = [];
    for (const o of dropOffers) {
      const rival = keepIndex.get(sizeKey(o));
      if (rival) {
        conflicts.push({
          nurseryName: o.nurseryName || "Pépinière",
          size: o.size || "—",
          incomingPrice: o.price ?? null,
          existingPrice: rival.price ?? null,
          incomingId: o._id,
          existingId: rival._id,
        });
      }
    }

    const gapPatch = fillGaps ? collectGaps(keep, drop) : {};

    // Offres supprimées uniquement si l'admin a demandé la déduplication :
    // on garde la moins chère des deux.
    const offersToDelete = [];
    if (dedupeOffers) {
      for (const c of conflicts) {
        const incoming = c.incomingPrice ?? Infinity;
        const existing = c.existingPrice ?? Infinity;
        offersToDelete.push(incoming < existing ? c.existingId : c.incomingId);
      }
    }
    const dropOffersToMove = dropOffers.filter((o) => !offersToDelete.includes(o._id));

    const plan = {
      keep: {
        _id: keep._id, name: keep.name, nameAr: keep.nameAr || null,
        slug: keep.slug, status: keep.status, imageUrl: keep.imageUrl || null,
        offersCount: keepOffers.length,
      },
      drop: {
        _id: drop._id, name: drop.name, nameAr: drop.nameAr || null,
        slug: drop.slug, status: drop.status, imageUrl: drop.imageUrl || null,
        offersCount: dropOffers.length, createdBy: drop.createdBy || null,
      },
      offersToMove: dropOffersToMove.length,
      offersToDelete: offersToDelete.length,
      conflicts,
      gaps: Object.keys(gapPatch),
      blockingRefs: foreignRefs || [],
      mode,
    };

    if (preview) {
      return NextResponse.json({ ok: true, preview: true, plan });
    }

    if (mode === "delete" && foreignRefs?.length) {
      return NextResponse.json(
        {
          error:
            "Suppression impossible : d'autres documents référencent encore ce doublon. Archive-le à la place.",
          plan,
        },
        { status: 409 }
      );
    }

    // ── Écriture, en une seule transaction (tout ou rien) ──
    const tx = sanityWrite.transaction();

    // 1. Compléter la plante conservée AVANT de toucher au doublon
    //    (la photo doit être reprise tant que le doublon existe encore).
    if (Object.keys(gapPatch).length) {
      tx.patch(keep._id, (p) => p.set(gapPatch));
    }

    // 2. Rattacher les offres.
    for (const o of dropOffersToMove) {
      tx.patch(o._id, (p) => p.set({ "plant._ref": keep._id }));
    }
    for (const id of offersToDelete) {
      tx.delete(id);
    }

    // 3. Le doublon : archivé (défaut) ou supprimé.
    if (mode === "delete") {
      tx.delete(drop._id);
    } else {
      tx.patch(drop._id, (p) =>
        p.set({
          status: "merged",
          mergedInto: { _type: "reference", _ref: keep._id },
          mergedAt: new Date().toISOString(),
          mergedBy: session.user.email || session.user.name || "admin",
        })
      );
    }

    await tx.commit({ visibility: "sync" });

    return NextResponse.json({
      ok: true,
      merged: true,
      moved: dropOffersToMove.length,
      deletedOffers: offersToDelete.length,
      filled: Object.keys(gapPatch),
      conflicts,
      mode,
      keep: plan.keep,
      drop: plan.drop,
    });
  } catch (err) {
    console.error("[plants/merge]", err);
    return NextResponse.json(
      { error: "La fusion a échoué, rien n'a été modifié." },
      { status: 500 }
    );
  }
}