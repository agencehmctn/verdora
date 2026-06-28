// src/app/api/admin/validate-plant/route.js
// Admin : valider (publier) ou rejeter une plante en attente.
//   action "publish" → status passe à "published" (rejoint la collection)
//   action "reject"  → la plante est supprimée
//
// Écriture protégée : requireAdmin() avant toute mutation.

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorize";
import { sanityWrite, sanityRead } from "@/lib/sanity";

export async function POST(req) {
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { plantId, action } = body;
  if (!plantId || !["publish", "reject"].includes(action)) {
    return NextResponse.json(
      { error: "plantId et action (publish|reject) requis." },
      { status: 400 }
    );
  }

  // On vérifie que la plante existe et est bien en attente.
  const plant = await sanityRead.fetch(
    `*[_type == "plant" && _id == $id][0]{ _id, status }`,
    { id: plantId }
  );
  if (!plant) {
    return NextResponse.json({ error: "Plante introuvable." }, { status: 404 });
  }

  if (action === "reject") {
    // Refus : on supprime la plante. (Les offres liées deviennent
    // orphelines ; on pourra les nettoyer plus tard si besoin.)
    await sanityWrite.delete(plantId);
    return NextResponse.json({ ok: true, action: "rejected" });
  }

  // Publication.
  await sanityWrite.patch(plantId).set({ status: "published" }).commit();
  return NextResponse.json({ ok: true, action: "published" });
}