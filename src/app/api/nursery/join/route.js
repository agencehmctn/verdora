// src/app/api/nursery/join/route.js
// Enregistre une demande d'adhésion pépinière dans Sanity.
// Nécessite un client Sanity avec token d'écriture (sanityWrite).

import { NextResponse } from "next/server";
import { sanityWrite } from "@/lib/sanity";

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      nurseryName = "",
      contactName = "",
      email = "",
      phone = "",
      governorate = "",
      city = "",
      message = "",
    } = body || {};

    // Validation minimale.
    if (!nurseryName.trim() || !email.trim() || !phone.trim()) {
      return NextResponse.json(
        { error: "Champs obligatoires manquants." },
        { status: 400 }
      );
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      return NextResponse.json({ error: "Email invalide." }, { status: 400 });
    }

    await sanityWrite.create({
      _type: "joinRequest",
      nurseryName: nurseryName.trim(),
      contactName: contactName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      governorate: governorate.trim(),
      city: city.trim(),
      message: message.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur." },
      { status: 500 }
    );
  }
}