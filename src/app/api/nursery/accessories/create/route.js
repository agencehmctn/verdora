// src/app/api/nursery/accessories/create/route.js
// La pépinière crée un accessoire (pot, terreau, substrat, engrais…).
// Reçoit un FormData (photo optionnelle + champs). Propre à la pépinière,
// sans catalogue partagé ni validation admin : vendable immédiatement.
//
// Photo : compressée côté client ; limite serveur à 2 Mo.
// Sécurité : requireNurseryOwnership(nurseryId).

import { NextResponse } from "next/server";
import { requireNurseryOwnership } from "@/lib/authorize";
import { sanityWrite } from "@/lib/sanity";

const MAX_BYTES = 2 * 1024 * 1024; // 2 Mo (après compression client)
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_CATEGORIES = ["pot", "soil", "fertilizer", "tool", "other"];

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
  const description = (formData.get("description") || "").toString().trim();
  const priceRaw = formData.get("price");
  const inStock = formData.get("inStock") !== "false";
  const file = formData.get("file"); // optionnel

  // Validation.
  if (!nurseryId || !name || !category || priceRaw == null) {
    return NextResponse.json(
      { error: "Nom, catégorie et prix sont requis." },
      { status: 400 }
    );
  }
  if (!ALLOWED_CATEGORIES.includes(category)) {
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
  let imageUrl;
  if (file && typeof file.arrayBuffer === "function") {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Format : JPG, PNG ou WebP." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image trop lourde après compression : 2 Mo max." },
        { status: 400 }
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    let asset;
    try {
      asset = await sanityWrite.assets.upload("image", buffer, {
        filename: file.name || "accessory",
        contentType: file.type,
      });
    } catch {
      return NextResponse.json({ error: "Échec de l'upload." }, { status: 500 });
    }
    imageField = { _type: "image", asset: { _type: "reference", _ref: asset._id } };
    imageUrl = asset.url;
  }

  // Création de l'accessoire (vendable tout de suite).
  const accessory = await sanityWrite.create({
    _type: "accessory",
    nursery: { _type: "reference", _ref: nurseryId },
    name,
    category,
    description,
    price,
    inStock,
    ...(imageField ? { image: imageField } : {}),
  });

  return NextResponse.json(
    { ok: true, accessoryId: accessory._id, imageUrl },
    { status: 201 }
  );
}