// src/app/api/nursery/offers/update/route.js
// Modifier (stock, taille, prix) ou supprimer une offre. Sécurité :
// requireOfferOwnership remonte de l'offre à sa pépinière et vérifie
// la propriété.
//
//   action "delete"      → supprime l'offre
//   action "toggleStock" → bascule inStock true/false
//   action "edit"        → met à jour size / price / inStock (patch filtré)

import { NextResponse } from "next/server";
import { requireOfferOwnership } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

const ACTIONS = ["delete", "toggleStock", "edit"];

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { offerId, action, patch } = body;
  if (!offerId || !ACTIONS.includes(action)) {
    return NextResponse.json(
      { error: "offerId et action (delete|toggleStock|edit) requis." },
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
  if (action === "toggleStock") {
    const current = await sanityReadFresh.fetch(
      `*[_type == "offer" && _id == $id][0]{ inStock }`,
      { id: offerId }
    );
    const next = !(current?.inStock ?? true);
    await sanityWrite.patch(offerId).set({ inStock: next }).commit();
    return NextResponse.json({ ok: true, action: "toggled", inStock: next });
  }

  // edit : on ne recopie jamais le patch tel quel — chaque champ est
  // validé et borné avant écriture.
  const clean = {};

  if (typeof patch?.size === "string" && patch.size.trim()) {
    clean.size = patch.size.trim().slice(0, 80);
  }
  if (
    typeof patch?.price === "number" &&
    Number.isFinite(patch.price) &&
    patch.price >= 0
  ) {
    clean.price = patch.price;
  }
  if (typeof patch?.inStock === "boolean") {
    clean.inStock = patch.inStock;
  }

  if (Object.keys(clean).length === 0) {
    return NextResponse.json({ error: "Rien à modifier." }, { status: 400 });
  }

  await sanityWrite.patch(offerId).set(clean).commit();
  return NextResponse.json({ ok: true, action: "edited", ...clean });
}