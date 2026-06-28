// src/app/api/nursery/plants/create/route.js
// La pépinière crée une plante ABSENTE du catalogue + l'offre associée,
// en une fois. Reçoit un FormData (photo + champs).
//
//   - plante créée en status "pending" (invisible au catalogue public
//     jusqu'à validation admin), avec createdByNursery = la pépinière.
//   - offre créée immédiatement (vendable sur la fiche pépinière).
//
// Sécurité : requireNurseryOwnership(nurseryId).

import { NextResponse } from "next/server";
import { requireNurseryOwnership } from "@/lib/authorize";
import { sanityWrite } from "@/lib/sanity";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Fabrique un slug à partir du nom (ex. "Cactus Lune" -> "cactus-lune").
function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export async function POST(req) {
  let formData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const nurseryId = formData.get("nurseryId");
  const name = (formData.get("name") || "").toString().trim();
  const category = (formData.get("category") || "").toString().trim();
  const size = (formData.get("size") || "").toString().trim();
  const priceRaw = formData.get("price");
  const inStock = formData.get("inStock") !== "false";
  const file = formData.get("file"); // optionnel

  // Validation.
  if (!nurseryId || !name || !category || !size || priceRaw == null) {
    return NextResponse.json(
      { error: "Nom, catégorie, taille et prix sont requis." },
      { status: 400 }
    );
  }
  if (!["indoor", "outdoor"].includes(category)) {
    return NextResponse.json({ error: "Catégorie invalide." }, { status: 400 });
  }
  const price = Number(priceRaw);
  if (Number.isNaN(price) || price < 0) {
    return NextResponse.json({ error: "Prix invalide." }, { status: 400 });
  }

  // Sécurité.
  try {
    await requireNurseryOwnership(nurseryId);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  // Photo optionnelle.
  let imageField;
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
    imageField = { _type: "image", asset: { _type: "reference", _ref: asset._id } };
  }

  // Slug unique : on suffixe avec un fragment aléatoire pour éviter les
  // collisions (deux pépinières peuvent proposer un même nom).
  const baseSlug = slugify(name) || "plante";
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 7)}`;

  // 1) Crée la plante en pending.
  const plant = await sanityWrite.create({
    _type: "plant",
    status: "pending",
    name,
    category,
    slug: { _type: "slug", current: slug },
    createdByNursery: { _type: "reference", _ref: nurseryId },
    ...(imageField ? { image: imageField } : {}),
  });

  // 2) Crée l'offre liée (vendable tout de suite).
  const offer = await sanityWrite.create({
    _type: "offer",
    nursery: { _type: "reference", _ref: nurseryId },
    plant: { _type: "reference", _ref: plant._id },
    size,
    price,
    inStock,
    ...(imageField ? { image: imageField } : {}),
  });

  return NextResponse.json(
    { ok: true, plantId: plant._id, offerId: offer._id },
    { status: 201 }
  );
}