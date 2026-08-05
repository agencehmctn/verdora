// src/app/api/admin/plants/search/route.js
// Sélecteur de plantes pour la fusion (admin). Renvoie les plantes qui
// correspondent à la saisie, avec leur nombre d'offres — c'est ce chiffre
// qui dit laquelle des deux mérite d'être conservée.
//
// GET /api/admin/plants/search?q=monst&exclude=<id>&limit=12
//   q       : texte libre (nom FR, nom AR ou slug)
//   like    : nom complet d'une plante → suggère les doublons probables
//   exclude : id à retirer des résultats (la plante de départ)
//
// Les plantes déjà fusionnées (status "merged") sont exclues.

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";

export const dynamic = "force-dynamic";

// Mots trop courts ou trop génériques pour servir de clé de recherche.
const STOP = new Set(["de", "du", "la", "le", "les", "des", "plante", "et"]);

// « Monstera deliciosa » → « monstera » : le premier mot significatif
// suffit à ramener les variantes saisies par les pépinières.
function keyword(name = "") {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/[\s'’-]+/)
      .filter((w) => w.length > 2 && !STOP.has(w))[0] || ""
  );
}

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  }
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Réservé à l'administrateur." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const like = (searchParams.get("like") || "").trim();
  const exclude = searchParams.get("exclude") || "___none___";
  const limit = Math.min(Number(searchParams.get("limit")) || 12, 30);

  const term = q || keyword(like);
  if (!term) return NextResponse.json({ plants: [] });

  try {
    const plants = await sanityReadFresh.fetch(
      `*[_type == "plant"
         && _id != $exclude
         && status != "merged"
         && (name match $pattern || nameAr match $pattern || slug.current match $pattern)
       ] | order(status asc, name asc)[0...$limit]{
        _id,
        name,
        nameAr,
        status,
        category,
        "slug": slug.current,
        "imageUrl": image.asset->url,
        "offersCount": count(*[_type == "offer" && plant._ref == ^._id]),
        "createdBy": createdByNursery->name
      }`,
      { exclude, pattern: `${term}*`, limit }
    );

    return NextResponse.json({ plants: plants || [], term });
  } catch (err) {
    console.error("[plants/search]", err);
    return NextResponse.json({ error: "Recherche indisponible." }, { status: 500 });
  }
}