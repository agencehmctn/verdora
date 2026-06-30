// src/app/api/order/create/route.js
import { NextResponse } from "next/server";
import { sanityWrite } from "@/lib/sanity";

export async function POST(req) {
  try {
    const { nurseryId, customerName, phone, address, note, items, total } =
      await req.json();

    // Validation basique.
    if (!nurseryId || !customerName?.trim() || !phone?.trim() || !items?.length) {
      return NextResponse.json({ error: "Champs manquants." }, { status: 400 });
    }

    // On nettoie les items pour ne garder que ce qu'on stocke (évite
    // d'enregistrer des champs parasites venus du panier).
    const cleanItems = items.map((i) => ({
      _key: String(i.plantId ?? Math.random().toString(36).slice(2)),
      plantId: i.plantId ?? "",
      name: i.name ?? "",
      size: i.size ?? "",
      price: Number(i.price) || 0,
      qty: Number(i.qty) || 0,
    }));

    const order = await sanityWrite.create({
      _type: "order",
      nursery: { _type: "reference", _ref: nurseryId },
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address?.trim() || "",
      note: note?.trim() || "",
      items: cleanItems,
      total: Number(total) || 0,
      status: "nouvelle",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, id: order._id });
  } catch (err) {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}