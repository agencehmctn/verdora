// src/app/api/account/change-password/route.js
// Change le mot de passe du compte connecté.
// Vérifie l'ancien mot de passe, puis écrit le nouveau hash bcrypt.

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite } from "@/lib/sanity";

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }

    const accountId = session.user.accountId;
    if (!accountId) {
      return NextResponse.json({ error: "Compte introuvable." }, { status: 400 });
    }

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Champs manquants." },
        { status: 400 }
      );
    }
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "Le nouveau mot de passe doit faire au moins 8 caractères." },
        { status: 400 }
      );
    }

    // Récupère le hash actuel.
    const account = await sanityWrite.fetch(
      `*[_type == "account" && _id == $id][0]{ _id, passwordHash }`,
      { id: accountId }
    );

    if (!account) {
      return NextResponse.json({ error: "Compte introuvable." }, { status: 404 });
    }

    // Vérifie l'ancien mot de passe.
    const ok = await bcrypt.compare(currentPassword, account.passwordHash || "");
    if (!ok) {
      return NextResponse.json(
        { error: "Mot de passe actuel incorrect." },
        { status: 400 }
      );
    }

    // Empêche de remettre le même mot de passe.
    const same = await bcrypt.compare(newPassword, account.passwordHash || "");
    if (same) {
      return NextResponse.json(
        { error: "Le nouveau mot de passe doit être différent de l'ancien." },
        { status: 400 }
      );
    }

    // Écrit le nouveau hash.
    const newHash = await bcrypt.hash(newPassword, 10);
    await sanityWrite.patch(account._id).set({ passwordHash: newHash }).commit();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}