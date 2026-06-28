// src/app/api/nursery/offers/create/route.js
// Une pépinière crée une offre (plante du catalogue + taille + prix + stock).
// Sécurité : requireNurseryOwnership garantit qu'elle ne crée que pour
// SA pépinière. Un admin peut créer pour n'importe laquelle.

import { NextResponse } from "next/server";
import { requireNurseryOwnership } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { nurseryId, plantId, size, price, inStock } = body;

  // Validation des entrées.
  if (!nurseryId || !plantId || !size || price == null) {
    return NextResponse.json(
      { error: "Plante, taille et prix sont requis." },
      { status: 400 }
    );
  }
  const priceNum = Number(price);
  if (Number.isNaN(priceNum) || priceNum < 0) {
    return NextResponse.json({ error: "Prix invalide." }, { status: 400 });
  }

  // Sécurité : l'utilisateur possède-t-il cette pépinière ?
  try {
    await requireNurseryOwnership(nurseryId);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  // La plante existe-t-elle vraiment ?
  const plant = await sanityReadFresh.fetch(
    `*[_type == "plant" && _id == $id][0]{ _id }`,
    { id: plantId }
  );
  if (!plant) {
    return NextResponse.json({ error: "Plante introuvable." }, { status: 404 });
  }

  // Création de l'offre.
  const offer = await sanityWrite.create({
    _type: "offer",
    nursery: { _type: "reference", _ref: nurseryId },
    plant: { _type: "reference", _ref: plantId },
    size: String(size).trim(),
    price: priceNum,
    inStock: inStock !== false, // par défaut en stock
  });

  return NextResponse.json({ ok: true, offerId: offer._id }, { status: 201 });
}