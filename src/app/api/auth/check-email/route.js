// src/app/api/auth/check-email/route.js
// Détermine le type de compte à partir de l'email.
// Renvoie { type: "dashboard" | "nursery" | "passenger" }
//
// Modèle Sanity :
//   • documents "account" avec un champ role  -> dashboard
//   • documents "nursery" avec un champ email -> nursery

import { NextResponse } from "next/server";
import { sanityReadFresh } from "@/lib/sanity";

export async function POST(req) {
  let email;
  try {
    ({ email } = await req.json());
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (!email || typeof email !== "string") {
    return NextResponse.json({ type: "passenger" });
  }

  const normalized = email.trim().toLowerCase();

  try {
    // Une seule requête : on cherche d'abord un compte admin, sinon une pépinière.
    const result = await sanityReadFresh.fetch(
      `{
        "admin": *[_type == "account" && lower(email) == $email][0]{ role },
        "nursery": *[_type == "nursery" && lower(email) == $email][0]{ _id }
      }`,
      { email: normalized }
    );

    if (result?.admin) {
      return NextResponse.json({ type: "dashboard" });
    }
    if (result?.nursery) {
      return NextResponse.json({ type: "nursery" });
    }
    return NextResponse.json({ type: "passenger" });
  } catch (err) {
    console.error("check-email error:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}