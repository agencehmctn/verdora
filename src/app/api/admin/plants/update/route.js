// src/app/api/admin/plants/update/route.js
// Admin : modifier une plante (nom, catégorie, statut) OU sa photo,
// OU la supprimer. Reçoit un FormData (pour permettre l'upload photo).
//
//   action "update" : met à jour name / category / status (+ photo option.)
//   action "delete" : supprime la plante
//
// Sécurité : requireAdmin.

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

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
    // On supprime aussi les offres qui pointent vers cette plante
    // (sinon elles deviennent orphelines).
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
    const name = (formData.get("name") || "").toString().trim();
    const category = (formData.get("category") || "").toString().trim();
    const status = (formData.get("status") || "").toString().trim();
    const file = formData.get("file"); // optionnel

    const patch = {};
    if (name) patch.name = name;
    if (["indoor", "outdoor"].includes(category)) patch.category = category;
    if (["published", "pending"].includes(status)) patch.status = status;

    // Photo optionnelle.
    if (file && typeof file.arrayBuffer === "function") {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json({ error: "Format : JPG, PNG ou WebP." }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: "Image trop lourde : 1 Mo max." }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const asset = await sanityWrite.assets.upload("image", buffer, {
        filename: file.name || "plant",
        contentType: file.type,
      });
      patch.image = { _type: "image", asset: { _type: "reference", _ref: asset._id } };
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Rien à mettre à jour." }, { status: 400 });
    }
    if ("name" in patch && !patch.name) {
      return NextResponse.json({ error: "Le nom ne peut pas être vide." }, { status: 400 });
    }

    await sanityWrite.patch(plantId).set(patch).commit();
    return NextResponse.json({ ok: true, action: "updated" });
  }

  return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
}