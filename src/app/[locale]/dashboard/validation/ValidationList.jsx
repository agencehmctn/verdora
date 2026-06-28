"use client";

// src/app/[locale]/dashboard/validation/ValidationList.jsx
// Liste interactive des plantes en attente. Boutons « Publier » et
// « Rejeter » qui appellent la route admin. La liste se met à jour
// localement après chaque action (la plante traitée disparaît).

import { useState } from "react";
import { Check, X, Leaf } from "lucide-react";

export default function ValidationList({ initialPlants }) {
  const [plants, setPlants] = useState(initialPlants);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const act = async (plantId, action) => {
    setError("");
    setBusyId(plantId);
    try {
      const res = await fetch("/api/admin/validate-plant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plantId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Action impossible.");
        return;
      }
      // Retire la plante traitée de la liste.
      setPlants((prev) => prev.filter((p) => p._id !== plantId));
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setBusyId(null);
    }
  };

  if (plants.length === 0) {
    return (
      <div className="border border-outline-variant bg-white p-10 text-center">
        <Leaf size={28} className="text-secondary mx-auto mb-3" aria-hidden="true" />
        <p className="text-on-surface-variant">
          Aucune plante en attente. Tout est à jour.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {plants.map((p) => (
        <div
          key={p._id}
          className="flex items-center justify-between gap-4 bg-white border border-outline-variant p-5"
        >
          <div className="min-w-0">
            <p className="font-medium text-primary truncate">{p.name}</p>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {p.category === "indoor"
                ? "Intérieur"
                : p.category === "outdoor"
                ? "Extérieur"
                : "Catégorie non définie"}
              {p.createdBy ? ` · proposée par ${p.createdBy}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={busyId === p._id}
              onClick={() => act(p._id, "publish")}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.12em] hover:opacity-90 transition disabled:opacity-50"
            >
              <Check size={14} aria-hidden="true" />
              Publier
            </button>
            <button
              type="button"
              disabled={busyId === p._id}
              onClick={() => act(p._id, "reject")}
              aria-label="Rejeter"
              className="inline-flex items-center justify-center w-9 h-9 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition disabled:opacity-50"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}