// src/app/api/nursery/offers/update/route.js
// Modifier (stock) ou supprimer une offre. Sécurité : requireOfferOwnership
// remonte de l'offre à sa pépinière et vérifie la propriété.
//
//   action "delete"    → supprime l'offre
//   action "toggleStock" → bascule inStock true/false

import { NextResponse } from "next/server";
import { requireOfferOwnership } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { offerId, action } = body;
  if (!offerId || !["delete", "toggleStock"].includes(action)) {
    return NextResponse.json(
      { error: "offerId et action (delete|toggleStock) requis." },
      { status: 400 }
    );
  }

  // Sécurité : l'utilisateur possède-t-il cette offre ?
  try {
    await requireOfferOwnership(offerId);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  if (action === "delete") {
    await sanityWrite.delete(offerId);
    return NextResponse.json({ ok: true, action: "deleted" });
  }

  // toggleStock : on lit l'état actuel puis on l'inverse.
  const current = await sanityReadFresh.fetch(
    `*[_type == "offer" && _id == $id][0]{ inStock }`,
    { id: offerId }
  );
  const next = !(current?.inStock ?? true);
  await sanityWrite.patch(offerId).set({ inStock: next }).commit();
  return NextResponse.json({ ok: true, action: "toggled", inStock: next });
}