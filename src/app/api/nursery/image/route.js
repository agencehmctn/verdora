// src/app/api/nursery/image/route.js
// Upload de l'image d'une pépinière vers Sanity. Reçoit un FormData
// (champ "file" + "nurseryId"), vérifie taille/type, crée l'asset,
// puis le lie au champ `image` de la pépinière.
//
// Taille : le client compresse à ~700 Ko avant l'envoi ; la limite
// serveur à 2 Mo laisse une marge tout en restant une vraie barrière
// (la compression navigateur se contourne trivialement).
//
// Sécurité : requireNurseryOwnership — on ne change l'image que de SA
// pépinière.

import { NextResponse } from "next/server";
import { requireNurseryOwnership } from "@/lib/authorize";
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
  const nurseryId = formData.get("nurseryId");

  if (!file || !nurseryId) {
    return NextResponse.json(
      { error: "Fichier et nurseryId requis." },
      { status: 400 }
    );
  }

  // Type et taille.
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Format accepté : JPG, PNG ou WebP." },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image trop lourde après compression : 2 Mo maximum." },
      { status: 400 }
    );
  }

  // Sécurité : propriété de la pépinière.
  try {
    await requireNurseryOwnership(nurseryId);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  // Upload de l'asset image vers Sanity.
  const buffer = Buffer.from(await file.arrayBuffer());
  let asset;
  try {
    asset = await sanityWrite.assets.upload("image", buffer, {
      filename: file.name || "nursery-image",
      contentType: file.type,
    });
  } catch {
    return NextResponse.json({ error: "Échec de l'upload." }, { status: 500 });
  }

  // Lie l'asset au champ image de la pépinière.
  await sanityWrite
    .patch(nurseryId)
    .set({
      image: {
        _type: "image",
        asset: { _type: "reference", _ref: asset._id },
      },
    })
    .commit();

  return NextResponse.json({ ok: true, url: asset.url });
}