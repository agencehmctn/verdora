// src/app/api/order/recent/route.js
// Renvoie les commandes récentes selon le rôle.
//   • admin   -> toutes les commandes
//   • nursery -> commandes de SA pépinière (résolue via owner._ref)

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanityReadFresh } from "@/lib/sanity";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const since = searchParams.get("since");
  const { role, accountId } = session.user;

  let filter = `_type == "order"`;
  const params = {};

  if (role !== "admin") {
    // Pépinière liée à ce compte (champ owner -> reference account).
    const nurseryId = await sanityReadFresh.fetch(
      `*[_type == "nursery" && owner._ref == $accountId][0]._id`,
      { accountId }
    );

    if (!nurseryId) {
      return NextResponse.json({ orders: [], now: new Date().toISOString() });
    }

    filter += ` && nursery._ref == $nurseryId`;
    params.nurseryId = nurseryId;
  }

  if (since) {
    filter += ` && _createdAt > $since`;
    params.since = since;
  }

  const orders = await sanityReadFresh.fetch(
    `*[${filter}] | order(_createdAt desc)[0...20]{
      _id,
      _createdAt,
      customerName,
      phone,
      total,
      "itemCount": count(items)
    }`,
    params
  );

  return NextResponse.json({ orders, now: new Date().toISOString() });
}