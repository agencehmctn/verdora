// src/app/api/plants/search/route.js
// Recherche publique de plantes (plantes publiées uniquement).

import { NextResponse } from "next/server";
import { sanityReadFresh } from "@/lib/sanity";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ plants: [] });

  const plants = await sanityReadFresh.fetch(
    `*[_type == "plant" && status == "published" && name match $q] | order(name asc)[0...8]{
      "id": slug.current,
      name,
      category,
      "imageUrl": image.asset->url
    }`,
    { q: `*${q}*` }
  );

  // Cache CDN : une même recherche ne relance pas la fonction.
  return NextResponse.json(
    { plants },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}