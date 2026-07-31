// src/app/api/nursery/accessories/update/route.js
// Modifier (stock, nom, catégorie, description, prix) ou supprimer un
// accessoire. Sécurité : requireAccessoryOwnership remonte de l'accessoire
// à sa pépinière et vérifie la propriété.
//
//   action "delete"      → supprime l'accessoire
//   action "toggleStock" → bascule inStock true/false
//   action "edit"        → met à jour les champs éditables (patch filtré)

import { NextResponse } from "next/server";
import { requireAccessoryOwnership } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

const ACTIONS = ["delete", "toggleStock", "edit"];
// Doit rester aligné avec le <select> de AccessoryForm / EditDialog.
const ACC_CATEGORIES = ["pot", "soil", "fertilizer", "tool", "other"];

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { accessoryId, action, patch } = body;
  if (!accessoryId || !ACTIONS.includes(action)) {
    return NextResponse.json(
      { error: "accessoryId et action (delete|toggleStock|edit) requis." },
      { status: 400 }
    );
  }

  // Sécurité : l'utilisateur possède-t-il cet accessoire ?
  try {
    await requireAccessoryOwnership(accessoryId);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  if (action === "delete") {
    await sanityWrite.delete(accessoryId);
    return NextResponse.json({ ok: true, action: "deleted" });
  }

  // toggleStock : on lit l'état actuel puis on l'inverse.
  if (action === "toggleStock") {
    const current = await sanityReadFresh.fetch(
      `*[_type == "accessory" && _id == $id][0]{ inStock }`,
      { id: accessoryId }
    );
    const next = !(current?.inStock ?? true);
    await sanityWrite.patch(accessoryId).set({ inStock: next }).commit();
    return NextResponse.json({ ok: true, action: "toggled", inStock: next });
  }

  // edit : champs validés un par un, jamais le patch brut.
  const clean = {};

  if (typeof patch?.name === "string" && patch.name.trim()) {
    clean.name = patch.name.trim().slice(0, 120);
  }
  if (ACC_CATEGORIES.includes(patch?.category)) {
    clean.category = patch.category;
  }
  if (typeof patch?.description === "string") {
    clean.description = patch.description.trim().slice(0, 1000);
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

  await sanityWrite.patch(accessoryId).set(clean).commit();
  return NextResponse.json({ ok: true, action: "edited", ...clean });
}