// src/app/api/newsletter/broadcast/route.js
// Envoie une newsletter à TOUS les abonnés actifs. ADMIN ONLY.
// Body : { subject: string, html: string }

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";
import { resend, FROM_EMAIL } from "@/lib/resend";

const chunk = (arr, n) =>
  Array.from({ length: Math.ceil(arr.length / n) }, (_, i) =>
    arr.slice(i * n, i * n + n)
  );

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let subject, html;
  try {
    ({ subject, html } = await req.json());
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (!subject || !html) {
    return NextResponse.json(
      { error: "Sujet et contenu requis." },
      { status: 400 }
    );
  }

  try {
    const subscribers = await sanityReadFresh.fetch(
      `*[_type == "subscriber" && active == true].email`
    );

    if (!subscribers.length) {
      return NextResponse.json({ ok: true, sent: 0 });
    }

    let sent = 0;
    for (const group of chunk(subscribers, 100)) {
      const payload = group.map((to) => ({
        from: FROM_EMAIL,
        to,
        subject,
        html,
      }));
      await resend.batch.send(payload);
      sent += group.length;
    }

    return NextResponse.json({ ok: true, sent });
  } catch (err) {
    console.error("broadcast error:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}