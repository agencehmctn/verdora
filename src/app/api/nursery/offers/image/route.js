// src/app/api/nursery/offers/image/route.js
// Upload de la photo PROPRE à une offre (la vraie plante de la pépinière).
// Le client compresse avant l'envoi ; la limite serveur est à 2 Mo.
// Sécurité : requireOfferOwnership — la pépinière ne touche que ses offres.

import { NextResponse } from "next/server";
import { requireOfferOwnership } from "@/lib/authorize";
import { sanityWrite } from "@/lib/sanity";

const MAX_BYTES = 2 * 1024 * 1024; // 2 Mo (après compression client)
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req) {
  let formData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const file = formData.get("file");
  const offerId = formData.get("offerId");

  if (!file || !offerId) {
    return NextResponse.json({ error: "Fichier et offerId requis." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Format accepté : JPG, PNG ou WebP." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image trop lourde après compression : 2 Mo maximum." },
      { status: 400 }
    );
  }

  try {
    await requireOfferOwnership(offerId);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let asset;
  try {
    asset = await sanityWrite.assets.upload("image", buffer, {
      filename: file.name || "offer-image",
      contentType: file.type,
    });
  } catch {
    return NextResponse.json({ error: "Échec de l'upload." }, { status: 500 });
  }

  await sanityWrite
    .patch(offerId)
    .set({
      image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
    })
    .commit();

  return NextResponse.json({ ok: true, url: asset.url });
}