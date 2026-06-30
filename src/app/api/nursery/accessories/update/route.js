// src/app/api/nursery/accessories/update/route.js
// Modifier (stock) ou supprimer un accessoire. Sécurité :
// requireAccessoryOwnership remonte de l'accessoire à sa pépinière et
// vérifie la propriété.
//
//   action "delete"      → supprime l'accessoire
//   action "toggleStock" → bascule inStock true/false

import { NextResponse } from "next/server";
import { requireAccessoryOwnership } from "@/lib/authorize";
import { sanityWrite, sanityReadFresh } from "@/lib/sanity";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { accessoryId, action } = body;
  if (!accessoryId || !["delete", "toggleStock"].includes(action)) {
    return NextResponse.json(
      { error: "accessoryId et action (delete|toggleStock) requis." },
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
  const current = await sanityReadFresh.fetch(
    `*[_type == "accessory" && _id == $id][0]{ inStock }`,
    { id: accessoryId }
  );
  const next = !(current?.inStock ?? true);
  await sanityWrite.patch(accessoryId).set({ inStock: next }).commit();
  return NextResponse.json({ ok: true, action: "toggled", inStock: next });
}