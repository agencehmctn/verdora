// src/app/api/nursery/reset-password/route.js
// Admin uniquement : réinitialise le mot de passe d'une pépinière.
// Génère un nouveau mot de passe temporaire, écrit son hash sur le
// compte (account) et renvoie le mot de passe en clair à l'admin
// pour qu'il le transmette (WhatsApp / téléphone).

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite } from "@/lib/sanity";

// Même format lisible que l'approbation : 3 blocs de 3 (ex : k7m-q4p-r2n).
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

    const { nurseryId } = await req.json();
    if (!nurseryId) {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }

    // Récupère le compte propriétaire de la pépinière.
    const nursery = await sanityWrite.fetch(
      `*[_type == "nursery" && _id == $id][0]{
        _id, name,
        "ownerId": owner._ref,
        "ownerEmail": owner->email
      }`,
      { id: nurseryId }
    );

    if (!nursery?.ownerId) {
      return NextResponse.json(
        { error: "Cette pépinière n'a pas de compte associé." },
        { status: 404 }
      );
    }

    // Génère + écrit le nouveau hash.
    const tempPassword = generateTempPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    await sanityWrite.patch(nursery.ownerId).set({ passwordHash }).commit();

    return NextResponse.json({
      ok: true,
      email: nursery.ownerEmail,
      tempPassword,
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}