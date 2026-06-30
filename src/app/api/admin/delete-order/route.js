// src/app/api/admin/delete-order/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityWrite } from "@/lib/sanity";

export async function POST(req) {
  const session = await getServerSession(authOptions);

  // Seul l'admin peut supprimer une commande.
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Non autorisé." }, { status: 403 });
  }

  try {
    const { orderId } = await req.json();
    if (!orderId) {
      return NextResponse.json({ error: "ID manquant." }, { status: 400 });
    }
    await sanityWrite.delete(orderId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Suppression impossible." }, { status: 500 });
  }
}