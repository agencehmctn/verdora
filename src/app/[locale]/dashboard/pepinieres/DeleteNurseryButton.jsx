"use client";

// src/app/[locale]/dashboard/pepinieres/DeleteNurseryButton.jsx
// Bouton de suppression d'une pépinière, avec confirmation en deux temps.
// Au 1er clic : demande confirmation. Au 2e : supprime via l'API.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";

export default function DeleteNurseryButton({ nurseryId, nurseryName }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const doDelete = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/delete-nursery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nurseryId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Suppression impossible.");
        setBusy(false);
        return;
      }
      // Recharge la liste (Server Component) pour refléter la suppression.
     // Recharge la liste (Server Component) pour refléter la suppression.
      setConfirming(false);
      setBusy(false);
      router.refresh();
    } catch {
      setError("Impossible de joindre le serveur.");
      setBusy(false);
    }
  };

  if (confirming) {
    return (
      <div className="mt-4 p-3 border border-red-300 bg-red-50">
        <p className="flex items-center gap-1.5 text-xs text-red-800 mb-3">
          <AlertTriangle size={13} />
          Supprimer « {nurseryName} » et ses offres ? Irréversible.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={doDelete}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-700 text-white text-[11px] uppercase tracking-[0.1em] hover:bg-red-800 transition disabled:opacity-50"
          >
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
            Confirmer
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(false)}
            className="px-3 py-1.5 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.1em] hover:bg-surface-container-low transition disabled:opacity-50"
          >
            Annuler
          </button>
        </div>
        {error && <p className="text-xs text-red-700 mt-2">{error}</p>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-on-surface-variant hover:text-red-700 transition"
    >
      <Trash2 size={13} />
      Supprimer
    </button>
  );
}