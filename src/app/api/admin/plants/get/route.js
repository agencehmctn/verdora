// src/app/api/admin/plants/get/route.js
// Admin : lire une plante complète (pour pré-remplir le formulaire d'édition).

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/authorize";
import { sanityReadFresh } from "@/lib/sanity";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    await requireAdmin();
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id requis." }, { status: 400 });
  }

  const plant = await sanityReadFresh.fetch(
    `*[_type == "plant" && _id == $id][0]{
      _id, name, nameAr, category, status, origin, flowering,
      light, watering, care,
      "imageUrl": image.asset->url,
      "content": { "fr": content.fr }
    }`,
    { id }
  );

  if (!plant) {
    return NextResponse.json({ error: "Plante introuvable." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, plant });
}