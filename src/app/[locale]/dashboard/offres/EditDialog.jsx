"use client";

// src/app/[locale]/dashboard/offres/EditDialog.jsx
// Modale d'édition partagée : offre (plante) ou accessoire.
// type = "offer" | "accessory". Renvoie l'objet mis à jour via onSaved.

import { useState, useEffect } from "react";
import { X, Loader2, Check } from "lucide-react";

const ACC_OPTIONS = [
  ["pot", "Pot"],
  ["soil", "Terreau / Substrat"],
  ["fertilizer", "Engrais"],
  ["tool", "Outil"],
  ["other", "Autre"],
];

export default function EditDialog({ item, type, onClose, onSaved }) {
  const isAcc = type === "accessory";

  const [name, setName] = useState(item.name || "");
  const [category, setCategory] = useState(item.category || "");
  const [description, setDescription] = useState(item.description || "");
  const [size, setSize] = useState(item.size || "");
  const [price, setPrice] = useState(String(item.price ?? ""));
  const [inStock, setInStock] = useState(!!item.inStock);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Échap pour fermer.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const save = async (e) => {
    e.preventDefault();
    setError("");

    if (price === "" || Number.isNaN(Number(price)) || Number(price) < 0) {
      setError("Prix invalide.");
      return;
    }
    if (isAcc && (!name.trim() || !category)) {
      setError("Nom et catégorie sont requis.");
      return;
    }
    if (!isAcc && !size.trim()) {
      setError("La taille est requise.");
      return;
    }

    const patch = isAcc
      ? {
          name: name.trim(),
          category,
          description: description.trim(),
          price: Number(price),
          inStock,
        }
      : { size: size.trim(), price: Number(price), inStock };

    setBusy(true);
    try {
      const res = await fetch(
        isAcc
          ? "/api/nursery/accessories/update"
          : "/api/nursery/offers/update",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isAcc
              ? { accessoryId: item._id, action: "edit", patch }
              : { offerId: item._id, action: "edit", patch }
          ),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Modification impossible.");
        return;
      }
      onSaved?.({ ...item, ...patch });
      onClose();
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "w-full border border-outline-variant px-4 py-3 bg-white focus:outline-none focus:border-primary transition-colors";
  const label = "block text-sm text-on-surface-variant mb-1.5";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <form
        onSubmit={save}
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md bg-white border border-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary">
            {isAcc ? "Modifier l'accessoire" : "Modifier l'offre"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Fermer"
            className="text-on-surface-variant hover:text-primary transition disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {!isAcc && (
          <p className="text-sm text-primary font-medium -mt-1">
            {item.plantName}
          </p>
        )}

        {isAcc ? (
          <>
            <div>
              <label className={label} htmlFor="ed-name">Nom</label>
              <input
                id="ed-name"
                className={field}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className={label} htmlFor="ed-cat">Catégorie</label>
              <select
                id="ed-cat"
                className={field}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">— Choisir —</option>
                {ACC_OPTIONS.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={label} htmlFor="ed-desc">Description</label>
              <textarea
                id="ed-desc"
                rows={3}
                className={field}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </>
        ) : (
          <div>
            <label className={label} htmlFor="ed-size">Taille</label>
            <input
              id="ed-size"
              className={field}
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="Pot 20cm"
            />
          </div>
        )}

        <div>
          <label className={label} htmlFor="ed-price">Prix (DT)</label>
          <input
            id="ed-price"
            type="number"
            min="0"
            step="0.5"
            className={field}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-on-surface-variant cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="w-4 h-4 accent-primary"
          />
          Disponible en stock
        </label>

        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

        <div className="flex gap-2 mt-1">
          <button
            type="submit"
            disabled={busy}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition disabled:opacity-50"
          >
            {busy ? (
              <><Loader2 size={15} className="animate-spin" /> Enregistrement…</>
            ) : (
              <><Check size={15} /> Enregistrer</>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="px-6 py-3 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.16em] hover:bg-surface-container-low transition disabled:opacity-50"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}