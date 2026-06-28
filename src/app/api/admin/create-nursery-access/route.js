// src/app/api/admin/create-nursery-access/route.js
// Crée un ACCÈS PÉPINIÈRE (réservé à l'admin) :
//   1) un compte (account) avec role "nursery" + mot de passe haché
//   2) une pépinière (nursery) liée, avec juste le nom — la pépinière
//      complétera le reste (gouvernorat, ville, description…) depuis
//      son espace après connexion.
//
// Les deux documents sont créés ensemble : owner de la nursery = le compte.

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/authorize";
import { sanityWrite, sanityRead } from "@/lib/sanity";

export async function POST(req) {
  // 1) Seul l'admin peut créer des accès.
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  // 2) Lecture + validation des entrées.
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const email = (body.email || "").toLowerCase().trim();
  const password = body.password || "";
  const nurseryName = (body.nurseryName || "").trim();

  if (!email || !password || !nurseryName) {
    return NextResponse.json(
      { error: "Email, mot de passe et nom de la pépinière sont requis." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Le mot de passe doit faire au moins 8 caractères." },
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
      { error: "Un compte avec cet email existe déjà." },
      { status: 409 }
    );
  }

  // 4) Hachage du mot de passe.
  const passwordHash = await bcrypt.hash(password, 12);

  // 5) Création du compte (le displayName reprend le nom de la pépinière).
  const account = await sanityWrite.create({
    _type: "account",
    email,
    displayName: nurseryName,
    role: "nursery",
    passwordHash,
  });

  // 6) Création de la pépinière liée (owner = ce compte). Minimal : juste
  //    le nom. La pépinière complète le reste depuis son espace.
  const nursery = await sanityWrite.create({
    _type: "nursery",
    name: nurseryName,
    owner: { _type: "reference", _ref: account._id },
    delivery: false,
  });

  return NextResponse.json(
    {
      account: { id: account._id, email, role: "nursery" },
      nursery: { id: nursery._id, name: nurseryName },
    },
    { status: 201 }
  );
}