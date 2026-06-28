// app/api/admin/create-account/route.js
// Création d'un compte (réservée à l'ADMIN).
// C'est toi qui crées les comptes des pépinières : tu saisis email +
// mot de passe initial, le hash bcrypt est calculé ici, côté serveur,
// puis stocké. Le mot de passe en clair ne touche jamais Sanity.
//
// Pourquoi pas d'auto-inscription publique ? Pour garder le contrôle :
// seules les pépinières que tu valides obtiennent un accès.

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/authorize";
import { sanityWrite, sanityRead } from "@/lib/sanity";

export async function POST(req) {
  // 1) Seul l'admin peut créer des comptes.
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  // 2) Validation des entrées.
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const email = (body.email || "").toLowerCase().trim();
  const password = body.password || "";
  const displayName = (body.displayName || "").trim();
  const role = body.role === "admin" ? "admin" : "nursery";

  if (!email || !password || !displayName) {
    return NextResponse.json(
      { error: "email, password et displayName sont requis" },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Le mot de passe doit faire au moins 8 caractères" },
      { status: 400 }
    );
  }

  // 3) Unicité de l'email.
  const existing = await sanityRead.fetch(
    `count(*[_type == "account" && email == $email])`,
    { email }
  );
  if (existing > 0) {
    return NextResponse.json(
      { error: "Un compte avec cet email existe déjà" },
      { status: 409 }
    );
  }

  // 4) Hachage du mot de passe. 12 rounds = bon compromis sécurité/perf.
  const passwordHash = await bcrypt.hash(password, 12);

  // 5) Création du compte.
  const account = await sanityWrite.create({
    _type: "account",
    email,
    displayName,
    role,
    passwordHash,
  });

  // On ne renvoie jamais le hash.
  return NextResponse.json(
    { id: account._id, email, displayName, role },
    { status: 201 }
  );
}
