// src/app/api/nursery/update/route.js
// Une pépinière met à jour SES informations. Sécurité :
// requireNurseryOwnership garantit qu'elle ne modifie que la sienne
// (un admin peut modifier n'importe laquelle).

import { NextResponse } from "next/server";
import { requireNurseryOwnership } from "@/lib/authorize";
import { sanityWrite } from "@/lib/sanity";

// Liste blanche des champs modifiables (on n'accepte rien d'autre).
const ALLOWED = [
  "name",
  "nameAr",
  "governorate",
  "city",
  "cityAr",
  "description",
  "descriptionAr",
  "whatsapp",
  "phone",
  "delivery",
  "deliveryPrice",
  "deliveryNote",
  "deliveryNoteAr",
  "instagram",
  "facebook",
  "published",
];

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 });
  }

  const { nurseryId, fields } = body;
  if (!nurseryId || typeof fields !== "object") {
    return NextResponse.json(
      { error: "nurseryId et fields requis." },
      { status: 400 }
    );
  }

  // Sécurité : propriété de la pépinière.
  try {
    await requireNurseryOwnership(nurseryId);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: e.status || 403 });
  }

  // On ne garde que les champs autorisés.
  const patch = {};
  for (const key of ALLOWED) {
    if (key in fields) {
      let v = fields[key];
      if (key === "delivery" || key === "published") {
        v = !!v; // booléen
      } else if (key === "deliveryPrice") {
        // null (vide) ou nombre ≥ 0
        v = v === null || v === "" ? null : Number(v);
        if (Number.isNaN(v)) v = null;
      } else if (typeof v === "string") {
        v = v.trim();
      }
      patch[key] = v;
    }
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Aucun champ à mettre à jour." }, { status: 400 });
  }

  // Le nom est requis : on refuse de le vider.
  if ("name" in patch && !patch.name) {
    return NextResponse.json(
      { error: "Le nom de la pépinière ne peut pas être vide." },
      { status: 400 }
    );
  }

  // Garde-fou : on ne publie pas une fiche incomplète, même si l'appel
  // contourne le formulaire. On lit l'état actuel pour combler les champs
  // non fournis dans ce patch.
  if (patch.published === true) {
    const current = await sanityWrite.fetch(
      `*[_type == "nursery" && _id == $id][0]{ name, governorate, city, description, whatsapp }`,
      { id: nurseryId }
    );
    const merged = { ...current, ...patch };
    const required = ["name", "governorate", "city", "description", "whatsapp"];
    const missing = required.filter((k) => !String(merged[k] ?? "").trim());
    if (missing.length > 0) {
      return NextResponse.json(
        {
          error:
            "Champs requis manquants pour la publication : " +
            missing.join(", ") + ".",
        },
        { status: 400 }
      );
    }
  }

  await sanityWrite.patch(nurseryId).set(patch).commit();

  return NextResponse.json({ ok: true });
}