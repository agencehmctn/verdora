// src/app/api/newsletter/subscribe/route.js
// Ajoute un abonné dans Sanity ET envoie l'email de bienvenue.
// Version DEBUG : log explicite du résultat Resend.

import { NextResponse } from "next/server";
import { sanityWrite } from "@/lib/sanity";
import { resend, FROM_EMAIL } from "@/lib/resend";
import { WelcomeEmail } from "@/emails/WelcomeEmail";
import crypto from "crypto";

const isValidEmail = (e) =>
  typeof e === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export async function POST(req) {
  let email;
  try {
    ({ email } = await req.json());
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Email invalide." }, { status: 400 });
  }

  const normalized = email.trim().toLowerCase();
  const hash = crypto
    .createHash("sha256")
    .update(normalized)
    .digest("hex")
    .slice(0, 32);
  const docId = `subscriber.${hash}`;

  try {
    const existing = await sanityWrite.getDocument(docId);

    await sanityWrite.createIfNotExists({
      _id: docId,
      _type: "subscriber",
      email: normalized,
      subscribedAt: new Date().toISOString(),
      source: "login",
      active: true,
    });

    if (!existing) {
      const { data, error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: normalized,
        subject: "Bienvenue chez Verdora 🌿",
        react: WelcomeEmail({ email: normalized }),
      });
      // Log explicite : tu verras exactement ce que Resend répond.
      console.log("Resend result:", { data, error });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("newsletter subscribe error:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}