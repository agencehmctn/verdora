// src/app/api/admin/delete-nursery/route.js
// Admin : supprime une pépinière + ses offres + ses plantes PENDING.
// GARDE le compte (account) pour réassociation, et GARDE les plantes
// déjà publiées (elles font désormais partie du catalogue).
//
// Sécurité : requireAdmin.

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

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

  const { nurseryId } = body;
  if (!nurseryId) {
    return NextResponse.json({ error: "nurseryId requis." }, { status: 400 });
  }

  // La pépinière existe-t-elle ?
  const nursery = await sanityReadFresh.fetch(
    `*[_type == "nursery" && _id == $id][0]{ _id }`,
    { id: nurseryId }
  );
  if (!nursery) {
    return NextResponse.json({ error: "Pépinière introuvable." }, { status: 404 });
  }

  // 1) Récupère les IDs des offres de cette pépinière.
  const offerIds = await sanityReadFresh.fetch(
    `*[_type == "offer" && nursery._ref == $id]._id`,
    { id: nurseryId }
  );

  // 2) Récupère les plantes PENDING créées par cette pépinière.
  //    (Les published restent : elles font partie du catalogue.)
  const pendingPlantIds = await sanityReadFresh.fetch(
    `*[_type == "plant" && createdByNursery._ref == $id && status == "pending"]._id`,
    { id: nurseryId }
  );

  // 3) Suppression en transaction : offres, puis plantes pending, puis
  //    la pépinière. (Le compte n'est PAS touché.)
// Trouve TOUT ce qui référence encore la pépinière
  const referrers = await sanityReadFresh.fetch(
    `*[references($id)]{ _id, _type }`,
    { id: nurseryId }
  );

  const deleteIds = new Set([...offerIds, ...pendingPlantIds]);

  let tx = sanityWrite.transaction();

  // Détache les documents qu'on GARDE (plantes publiées, etc.)
// Détache TOUS les documents qu'on GARDE, quel que soit leur type
  for (const doc of referrers) {
    if (deleteIds.has(doc._id)) continue; // sera supprimé de toute façon
    tx = tx.patch(doc._id, (p) =>
      p.unset(["createdByNursery", "nursery"])
    );
  }

  // Supprime les offres, les plantes pending, puis la pépinière
  for (const id of offerIds) tx = tx.delete(id);
  for (const id of pendingPlantIds) tx = tx.delete(id);
  tx = tx.delete(nurseryId);

try {
  await tx.commit({ visibility: "async" });
} catch (e) {
  console.error("delete-nursery commit failed:", e);
  return NextResponse.json(
    { error: e.message || "Échec de la suppression." },
    { status: 500 }
  );
}

  return NextResponse.json({
    ok: true,
    deleted: {
      nursery: 1,
      offers: offerIds.length,
      pendingPlants: pendingPlantIds.length,
    },
  });
}