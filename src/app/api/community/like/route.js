// src/app/api/community/like/route.js
// Toggle d'un like sur un post — membre connecté requis.
// L'identité du liker vient de la SESSION, jamais du corps de requête.
// Un membre ne peut liker qu'une fois : re-cliquer retire son like.
//
// Sécurité :
//  • Session obligatoire (accountId). Anonyme → 401.
//  • On ne like que des posts `published`.
//  • Écriture serveur via sanityWrite ; pas de manipulation client.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite, sanityRead } from "@/lib/sanity";

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.accountId) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const { postId } = body || {};
  if (!postId || typeof postId !== "string") {
    return NextResponse.json({ error: "Post manquant." }, { status: 400 });
  }

  const myKey = session.user.accountId;

  try {
    // On lit le post + ses likes actuels.
    const post = await sanityRead.fetch(
      `*[_type == "communityPost" && _id == $postId && status == "published"][0]{
        _id, likes
      }`,
      { postId }
    );
    if (!post) {
      return NextResponse.json({ error: "Post introuvable." }, { status: 404 });
    }

    const likes = Array.isArray(post.likes) ? post.likes : [];
    const already = likes.some((l) => l.key === myKey);

    if (already) {
      // Retrait : on filtre le like du membre.
      // unset par clé de match GROQ sur l'attribut key.
      await sanityWrite
        .patch(postId)
        .unset([`likes[key == "${myKey}"]`])
        .commit();
      return NextResponse.json({ ok: true, liked: false, count: likes.length - 1 });
    }

    // Ajout : on append un nouvel objet like.
    const entry = {
      _key: `${myKey}-${Date.now()}`,
      key: myKey,
      name: session.user.name || "Membre",
      image: session.user.image || null,
      at: new Date().toISOString(),
    };
    await sanityWrite
      .patch(postId)
      .setIfMissing({ likes: [] })
      .append("likes", [entry])
      .commit();

    return NextResponse.json({ ok: true, liked: true, count: likes.length + 1 });
  } catch {
    return NextResponse.json(
      { error: "Action impossible pour le moment." },
      { status: 500 }
    );
  }
}