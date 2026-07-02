// src/app/api/order/update/route.js
// PATCH -> change le statut d'une commande. { orderId, status }
// Statuts : "recue" | "livree" | "annulee"
// Droits :
//   • pépinière : peut modifier SES commandes (via owner._ref)
//   • admin     : peut tout modifier
// (La suppression admin passe par ta route /api/admin/delete-order existante.)

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh, sanityWrite } from "@/lib/sanity";

const VALID_STATUS = ["recue", "livree", "annulee"];

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { orderId, status } = await req.json();
  if (!orderId || !VALID_STATUS.includes(status)) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const { role, accountId } = session.user;

  // Une pépinière ne peut modifier que SES commandes.
  if (role !== "admin") {
    const myNursery = await sanityReadFresh.fetch(
      `*[_type == "nursery" && owner._ref == $accountId][0]._id`,
      { accountId }
    );
    const order = await sanityReadFresh.fetch(
      `*[_type == "order" && _id == $orderId][0]{ "n": nursery._ref }`,
      { orderId }
    );
    if (!myNursery || order?.n !== myNursery) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 403 });
    }
  }

  await sanityWrite.patch(orderId).set({ status }).commit();
  return NextResponse.json({ ok: true, status });
}