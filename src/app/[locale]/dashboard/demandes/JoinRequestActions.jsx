"use client";

// src/app/[locale]/dashboard/demandes/JoinRequestActions.jsx
// Boutons Approuver / Refuser d'une demande d'adhésion.
// Appelle /api/nursery/join/update puis rafraîchit la page.

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Check, X, Loader2 } from "lucide-react";

export default function JoinRequestActions({ requestId, status }) {
  const router = useRouter();
  const [loading, setLoading] = useState(null); // "approved" | "rejected" | null
  const [error, setError] = useState("");

  const decided = status === "approved" || status === "rejected";

  const updateStatus = async (next) => {
    setError("");
    setLoading(next);
    try {
      const res = await fetch("/api/nursery/join/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, status: next }),
      });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setError("Action impossible. Réessayez.");
      setLoading(null);
    }
  };

  if (decided) {
    return (
      <div className="mt-4 pt-4 border-t border-outline-variant/50">
        <button
          type="button"
          onClick={() => updateStatus("pending")}
          disabled={loading !== null}
          className="text-[11px] uppercase tracking-[0.14em] text-on-surface-variant hover:text-primary transition-colors disabled:opacity-50"
        >
          {loading ? "…" : "Remettre en attente"}
        </button>
        {error && <p role="alert" className="text-xs text-red-700 mt-2">{error}</p>}
      </div>
    );
  }

  return (
    <div className="mt-4 pt-4 border-t border-outline-variant/50">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => updateStatus("approved")}
          disabled={loading !== null}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition disabled:opacity-50"
        >
          {loading === "approved" ? (
            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
          ) : (
            <Check size={13} aria-hidden="true" />
          )}
          Approuver
        </button>

        <button
          type="button"
          onClick={() => updateStatus("rejected")}
          disabled={loading !== null}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition disabled:opacity-50"
        >
          {loading === "rejected" ? (
            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
          ) : (
            <X size={13} aria-hidden="true" />
          )}
          Refuser
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-red-700 mt-2">{error}</p>}
    </div>
  );
}