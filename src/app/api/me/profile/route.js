// src/app/api/me/profile/route.js
// Modification du profil d'un membre : nom + avatar (max 1 Mo).
//
// Sécurité :
//  • Session obligatoire, rôle "member".
//  • Le membre ne peut modifier QUE son propre profil (session.accountId).
//  • Avatar validé (MIME + taille) avant upload, comme pour les posts.
//
// Note stockage : le nom/avatar d'un membre sont portés par la session
// (provider OAuth). Pour les rendre persistants et modifiables, on les
// stocke dans un document Sanity `member` indexé par authorKey, qui fait
// autorité sur le nom/avatar affichés à côté des publications.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite } from "@/lib/sanity";

const MAX_BYTES = 1 * 1024 * 1024; // 1 Mo
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_NAME = 60;

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.accountId || session.user.role !== "member") {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  const authorKey = session.user.accountId;

  let form;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const name = (form.get("name") || "").toString().trim();
  const avatar = form.get("avatar");
  const removeImage = form.get("removeImage") === "1";

  // Validation nom
  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Entrez un nom." }, { status: 400 });
  }
  if (name.length > MAX_NAME) {
    return NextResponse.json(
      { error: `Nom trop long (max ${MAX_NAME} caractères).` },
      { status: 400 }
    );
  }

  // Validation avatar (si fourni)
  let hasNewAvatar = false;
  if (avatar && typeof avatar !== "string") {
    if (!ALLOWED.includes(avatar.type)) {
      return NextResponse.json(
        { error: "Format non supporté (JPEG, PNG ou WebP)." },
        { status: 400 }
      );
    }
    if (avatar.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image trop lourde (max 1 Mo)." },
        { status: 400 }
      );
    }
    hasNewAvatar = true;
  }

  try {
    // 1) Nouvel avatar → upload asset, on récupère son URL
    let newImageUrl; // undefined = inchangé
    let newImageRef;
    if (hasNewAvatar) {
      const buffer = Buffer.from(await avatar.arrayBuffer());
      const asset = await sanityWrite.assets.upload("image", buffer, {
        filename: avatar.name || "avatar",
        contentType: avatar.type,
      });
      newImageRef = { _type: "image", asset: { _type: "reference", _ref: asset._id } };
      newImageUrl = asset.url;
    } else if (removeImage) {
      newImageUrl = null;
    }

    // 2) Upsert du document member (id déterministe basé sur authorKey)
    const memberId = `member.${authorKey}`;
    await sanityWrite.createIfNotExists({
      _id: memberId,
      _type: "member",
      authorKey,
    });

    const patch = sanityWrite.patch(memberId).set({ name });
    if (hasNewAvatar) {
      patch.set({ image: newImageRef });
    } else if (removeImage) {
      patch.unset(["image"]);
    }
    await patch.commit();

    // 3) Propager le nom/avatar dénormalisés sur les posts du membre,
    //    pour que le mur affiche tout de suite les nouvelles infos.
    const postPatch = { authorName: name };
    if (newImageUrl !== undefined) postPatch.authorImage = newImageUrl;

    await sanityWrite
      .patch({ query: `*[_type == "communityPost" && authorKey == $authorKey]`, params: { authorKey } })
      .set(postPatch)
      .commit();

    return NextResponse.json({ name, image: newImageUrl });
 } catch (err) {
  console.error("[profile PATCH]", err);
  return NextResponse.json(
    { error: "Mise à jour impossible pour le moment. Réessayez." },
    { status: 500 }
  );
}
}