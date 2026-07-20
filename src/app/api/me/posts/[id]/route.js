// src/app/api/me/posts/[id]/route.js
// Édition (légende) et suppression d'un post par son auteur.
//
// Sécurité :
//  • Session obligatoire.
//  • On charge le post et on vérifie authorKey == session.accountId
//    AVANT toute écriture. L'id d'URL ne suffit jamais.
//  • Suppression = archivage (status "archived"), conformément à la
//    règle "pas de suppression permanente". Le post disparaît du mur
//    et de l'espace perso, mais reste récupérable.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite, sanityRead } from "@/lib/sanity";

const MAX_CAPTION = 280;

// Vérifie session + propriété du post. Renvoie { status } en cas d'échec,
// ou { authorKey, post } si tout est bon.
async function authorize(id) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.accountId) {
    return { fail: NextResponse.json({ error: "Connexion requise." }, { status: 401 }) };
  }
  const post = await sanityRead.fetch(
    `*[_type == "communityPost" && _id == $id][0]{ _id, authorKey, status }`,
    { id }
  );
  if (!post) {
    return { fail: NextResponse.json({ error: "Publication introuvable." }, { status: 404 }) };
  }
  if (post.authorKey !== session.user.accountId) {
    return { fail: NextResponse.json({ error: "Accès refusé." }, { status: 403 }) };
  }
  return { post };
}

export async function PATCH(req, { params }) {
  const { id } = await params;
  const { fail } = await authorize(id);
  if (fail) return fail;

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const caption = (body?.caption || "").toString().trim();
  if (!caption || caption.length < 2) {
    return NextResponse.json({ error: "Ajoutez un court texte." }, { status: 400 });
  }
  if (caption.length > MAX_CAPTION) {
    return NextResponse.json(
      { error: `Texte trop long (max ${MAX_CAPTION} caractères).` },
      { status: 400 }
    );
  }

  try {
    // Une légende modifiée repasse en modération avant réaffichage.
    await sanityWrite
      .patch(id)
      .set({ caption, status: "pending" })
      .commit();

    return NextResponse.json({ caption, status: "pending" });
  } catch {
    return NextResponse.json(
      { error: "Modification impossible pour le moment. Réessayez." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req, { params }) {
  const { id } = await params;
  const { fail } = await authorize(id);
  if (fail) return fail;

  try {
    // Archivage (soft-delete) plutôt qu'effacement définitif.
    await sanityWrite
      .patch(id)
      .set({ status: "archived", archivedAt: new Date().toISOString() })
      .commit();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Suppression impossible pour le moment. Réessayez." },
      { status: 500 }
    );
  }
}