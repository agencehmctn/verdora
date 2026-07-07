// src/app/api/newsletter/subscribers/route.js
// GET    -> liste des abonnés (admin only)
// POST   -> inscription publique + mail de bienvenue     { email, source? }
// DELETE -> supprime un abonné par email (admin only)    { email }

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh, sanityWrite } from "@/lib/sanity";
import { resend, FROM_EMAIL } from "@/lib/resend";
import { WelcomeEmail } from "@/emails/WelcomeEmail";
import { render } from "@react-email/render";
import crypto from "crypto";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function subscriberId(email) {
  const normalized = email.trim().toLowerCase();
  const hash = crypto
    .createHash("sha256")
    .update(normalized)
    .digest("hex")
    .slice(0, 32);
  return { normalized, id: `subscriber.${hash}` };
}

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return null;
  return session.user;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const subscribers = await sanityReadFresh.fetch(
    `*[_type == "subscriber"] | order(subscribedAt desc){
      _id, email, subscribedAt, source, active
    }`
  );

  return NextResponse.json({ subscribers });
}

export async function POST(req) {
  let email, source;
  try {
    ({ email, source } = await req.json());
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (!email || !EMAIL_RE.test(email.trim())) {
    return NextResponse.json({ error: "Email invalide." }, { status: 400 });
  }

  const { normalized, id } = subscriberId(email);

  const existing = await sanityWrite.getDocument(id);
  if (existing) {
    return NextResponse.json({ error: "already_subscribed" }, { status: 409 });
  }

  await sanityWrite.createIfNotExists({
    _id: id,
    _type: "subscriber",
    email: normalized,
    subscribedAt: new Date().toISOString(),
    source: source || "footer",
    active: true,
  });

  // Mail de bienvenue — non bloquant : si l'envoi échoue,
  // l'inscription reste valide.
  try {
    const html = await render(WelcomeEmail({ email: normalized }));
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: normalized,
      subject: "Bienvenue chez Verdora 🌿",
      html,
    });
    if (error) console.error("Resend welcome error:", error);
  } catch (err) {
    console.error("Welcome email failed:", err);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(req) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email requis." }, { status: 400 });
  }

  const { id } = subscriberId(email);

  await sanityWrite.delete(id);
  return NextResponse.json({ ok: true });
}