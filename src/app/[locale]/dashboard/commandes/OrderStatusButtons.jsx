"use client";

// src/app/[locale]/dashboard/commandes/OrderStatusButtons.jsx
// Boutons Livrer / Annuler pour une commande (côté pépinière).
// Met à jour le statut via /api/order/update puis rafraîchit la page.

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Check, X } from "lucide-react";

export default function OrderStatusButtons({ orderId, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const setStatus = async (next) => {
    setBusy(true);
    try {
      await fetch("/api/order/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: next }),
      });
      router.refresh(); // recharge les données serveur
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-outline-variant/50">
      {status !== "livree" && (
        <button
          onClick={() => setStatus("livree")}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs bg-primary text-white rounded-full hover:opacity-90 transition disabled:opacity-50"
        >
          <Check size={14} /> Marquer livrée
        </button>
      )}
      {status !== "annulee" && (
        <button
          onClick={() => setStatus("annulee")}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs border border-outline-variant text-on-surface-variant rounded-full hover:border-red-400 hover:text-red-600 transition disabled:opacity-50"
        >
          <X size={14} /> Annuler
        </button>
      )}
    </div>
  );
}