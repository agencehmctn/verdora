// src/app/api/nursery/join/update/route.js
// Admin uniquement : traite une demande d'adhésion.
//
//   • status = "approved" -> crée le compte (role nursery) + la pépinière,
//     génère un mot de passe temporaire, le stocke sur la demande
//     (tempPassword) pour affichage dans le dashboard, marque approuvée.
//   • status = "rejected" -> marque refusée.
//   • status = "pending"  -> remet en attente (sans rien créer).
//
// Idempotent : si un compte existe déjà pour l'email, on ne recrée rien.

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite } from "@/lib/sanity";

const ALLOWED = ["pending", "approved", "rejected"];

// Mot de passe temporaire lisible : 3 blocs de 3 (ex : k7m-q4p-r2n).
function generateTempPassword() {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789"; // sans l/o/0/1 ambigus
  const block = () =>
    Array.from({ length: 3 }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");
  return `${block()}-${block()}-${block()}`;
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé." }, { status: 403 });
    }

    const { requestId, status } = await req.json();
    if (!requestId || !ALLOWED.includes(status)) {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }

    // --- Refus / remise en attente : simple patch de statut -------------
    if (status !== "approved") {
      await sanityWrite
        .patch(requestId)
        .set({ status, decidedAt: new Date().toISOString() })
        .commit();
      return NextResponse.json({ ok: true });
    }

    // --- Approbation ----------------------------------------------------
    const request = await sanityWrite.fetch(
      `*[_type == "joinRequest" && _id == $id][0]{
        _id, nurseryName, contactName, email, phone,
        governorate, city, status
      }`,
      { id: requestId }
    );

    if (!request) {
      return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    }

    const email = (request.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { error: "La demande n'a pas d'email valide." },
        { status: 400 }
      );
    }

    // Un compte existe déjà pour cet email ? On approuve sans recréer.
    const existing = await sanityWrite.fetch(
      `*[_type == "account" && email == $email][0]{ _id }`,
      { email }
    );

    if (existing) {
      await sanityWrite
        .patch(requestId)
        .set({
          status: "approved",
          decidedAt: new Date().toISOString(),
          note: "Un compte existait déjà pour cet email — aucun accès recréé.",
        })
        .commit();
      return NextResponse.json({ ok: true, alreadyExisted: true });
    }

    // 1) Compte (role nursery) avec mot de passe temporaire hashé.
    const tempPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const account = await sanityWrite.create({
      _type: "account",
      email,
      passwordHash,
      role: "nursery",
      displayName: request.contactName || request.nurseryName || email,
    });

    // 2) Pépinière rattachée au compte. Champs requis : owner, name,
    //    governorate. Le reste sera complété via "Ma pépinière".
    await sanityWrite.create({
      _type: "nursery",
      owner: { _type: "reference", _ref: account._id },
      name: request.nurseryName || "Pépinière",
      governorate: request.governorate || "tunis",
      city: request.city || "",
      phone: request.phone || "",
      delivery: false,
    });

    // 3) Marque la demande approuvée + stocke le mot de passe temporaire.
    await sanityWrite
      .patch(requestId)
      .set({
        status: "approved",
        decidedAt: new Date().toISOString(),
        tempPassword, // affiché une fois dans le dashboard admin
      })
      .commit();

    return NextResponse.json({ ok: true, tempPassword });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}