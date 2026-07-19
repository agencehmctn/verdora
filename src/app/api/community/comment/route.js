// src/app/api/community/comment/route.js
// Ajouter ou supprimer un commentaire sur un post.
//
// POST  { postId, text }         → ajoute un commentaire (membre connecté)
// DELETE { postId, commentKey }  → supprime un commentaire
//        Autorisé si : auteur du commentaire OU propriétaire du post.
//
// Sécurité : identité depuis la SESSION, jamais du corps de requête.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite, sanityRead } from "@/lib/sanity";

const MAX_LEN = 500;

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

  const { postId, text } = body || {};
  const clean = (text || "").toString().trim();

  if (!postId) {
    return NextResponse.json({ error: "Post manquant." }, { status: 400 });
  }
  if (clean.length < 1) {
    return NextResponse.json({ error: "Commentaire vide." }, { status: 400 });
  }
  if (clean.length > MAX_LEN) {
    return NextResponse.json(
      { error: `Commentaire trop long (max ${MAX_LEN}).` },
      { status: 400 }
    );
  }

  try {
    const post = await sanityRead.fetch(
      `*[_type == "communityPost" && _id == $postId && status == "published"][0]{ _id }`,
      { postId }
    );
    if (!post) {
      return NextResponse.json({ error: "Post introuvable." }, { status: 404 });
    }

    const entry = {
      _key: `${session.user.accountId}-${Date.now()}`,
      key: session.user.accountId,
      name: session.user.name || "Membre",
      image: session.user.image || null,
      text: clean,
      at: new Date().toISOString(),
    };

    await sanityWrite
      .patch(postId)
      .setIfMissing({ comments: [] })
      .append("comments", [entry])
      .commit();

    return NextResponse.json({ ok: true, comment: entry });
  } catch {
    return NextResponse.json(
      { error: "Commentaire impossible pour le moment." },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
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

  const { postId, commentKey } = body || {};
  if (!postId || !commentKey) {
    return NextResponse.json({ error: "Données manquantes." }, { status: 400 });
  }

  const myKey = session.user.accountId;
  const isAdmin = session.user.role === "admin";

  try {
    // On récupère le post : propriétaire + le commentaire visé.
    const post = await sanityRead.fetch(
      `*[_type == "communityPost" && _id == $postId][0]{
        _id,
        authorKey,
        "comment": comments[_key == $commentKey][0]{ _key, key }
      }`,
      { postId, commentKey }
    );

    if (!post || !post.comment) {
      return NextResponse.json({ error: "Commentaire introuvable." }, { status: 404 });
    }

    const isCommentAuthor = post.comment.key === myKey;
    const isPostOwner = post.authorKey === myKey;

    // Autorisé : auteur du commentaire, propriétaire du post, ou admin.
    if (!isCommentAuthor && !isPostOwner && !isAdmin) {
      return NextResponse.json({ error: "Action non autorisée." }, { status: 403 });
    }

    await sanityWrite
      .patch(postId)
      .unset([`comments[_key == "${commentKey}"]`])
      .commit();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Suppression impossible pour le moment." },
      { status: 500 }
    );
  }
}