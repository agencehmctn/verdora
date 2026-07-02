// src/app/api/newsletter/subscribers/route.js
// GET  -> liste des abonnés (admin only)
// DELETE -> supprime un abonné par email (admin only)  { email }

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh, sanityWrite } from "@/lib/sanity";
import crypto from "crypto";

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

export async function DELETE(req) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email requis." }, { status: 400 });
  }

  const normalized = email.trim().toLowerCase();
  const hash = crypto
    .createHash("sha256")
    .update(normalized)
    .digest("hex")
    .slice(0, 32);

  await sanityWrite.delete(`subscriber.${hash}`);
  return NextResponse.json({ ok: true });
}