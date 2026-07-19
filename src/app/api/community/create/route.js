// src/app/api/community/create/route.js
// Création d'un post communautaire par un membre connecté.
// Le post est TOUJOURS créé en `status: "pending"` — invisible sur le
// site tant qu'un admin ne l'a pas approuvé.
//
// Sécurité :
//  • Session obligatoire (n'importe quel rôle connecté peut poster :
//    member, nursery, admin). Un visiteur anonyme est rejeté.
//  • L'image est uploadée côté serveur via sanityWrite ; on valide le
//    type MIME et la taille avant de toucher à Sanity.
//  • L'identité de l'auteur vient de la SESSION, jamais du corps de la
//    requête : impossible d'usurper un nom.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite, sanityRead } from "@/lib/sanity";

const MAX_BYTES = 1 * 1024 * 1024; // 1 Mo
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_CAPTION = 280;

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.accountId) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  let form;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const file = form.get("image");
  const caption = (form.get("caption") || "").toString().trim();
  const plantId = (form.get("plantId") || "").toString().trim();

  // Validation texte
  if (!caption || caption.length < 2) {
    return NextResponse.json({ error: "Ajoutez un court texte." }, { status: 400 });
  }
  if (caption.length > MAX_CAPTION) {
    return NextResponse.json(
      { error: `Texte trop long (max ${MAX_CAPTION} caractères).` },
      { status: 400 }
    );
  }

  // Validation image
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Ajoutez une photo." }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: "Format non supporté (JPEG, PNG ou WebP)." },
      { status: 400 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image trop lourde (max 1 Mo)." },
      { status: 400 }
    );
  }

  try {
    // 1) Upload de l'image comme asset Sanity
    const buffer = Buffer.from(await file.arrayBuffer());
    const asset = await sanityWrite.assets.upload("image", buffer, {
      filename: file.name || "community-photo",
      contentType: file.type,
    });

    // 1bis) Résoudre le VRAI _id Sanity de la plante.
    // Le formulaire peut envoyer soit le _id, soit un slug (selon la
    // requête getPublishedPlants). On cherche par les deux pour éviter
    // une référence "Document unavailable".
    let plantRef = null;
    if (plantId) {
      const realId = await sanityRead.fetch(
        `*[_type == "plant" && (_id == $v || slug.current == $v)][0]._id`,
        { v: plantId }
      );
      if (realId) {
        plantRef = { _type: "reference", _ref: realId, _weak: true };
      }
    }

    // 2) Création du document en attente de modération
    const doc = {
      _type: "communityPost",
      status: "pending",
      image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
      caption,
      authorName: session.user.name || "Membre Verdora",
      authorImage: session.user.image || null,
      authorKey: session.user.accountId, // lien interne, jamais affiché
      createdAt: new Date().toISOString(),
      ...(plantRef ? { plant: plantRef } : {}),
    };

    await sanityWrite.create(doc);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Publication impossible pour le moment. Réessayez." },
      { status: 500 }
    );
  }
}