// src/app/api/community/moderate/route.js
// Modération d'un post communautaire — ADMIN uniquement.
// Passe un post en `published` (visible) ou `rejected` (archivé).
//
// Sécurité :
//  • Session obligatoire ET role === "admin". Même un compte nursery
//    ne peut pas modérer.
//  • On n'accepte que les statuts autorisés ; pas de suppression
//    définitive (rejected = archivé, cohérent avec ta règle « archive,
//    ne supprime pas »).

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite } from "@/lib/sanity";

const ALLOWED_STATUS = ["published", "rejected", "pending"];

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const { id, status, note } = body || {};

  if (!id || typeof id !== "string") {
    return NextResponse.json({ error: "Post manquant." }, { status: 400 });
  }
  if (!ALLOWED_STATUS.includes(status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  try {
    const patch = sanityWrite.patch(id).set({ status });

    // Note de modération conservée uniquement en cas de rejet.
    if (status === "rejected" && note) {
      patch.set({ moderationNote: String(note).slice(0, 300) });
    }

    await patch.commit();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Action impossible pour le moment." },
      { status: 500 }
    );
  }
}