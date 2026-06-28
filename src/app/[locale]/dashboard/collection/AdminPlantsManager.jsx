"use client";

// src/app/[locale]/dashboard/collection/AdminPlantsManager.jsx
// Liste éditable des plantes (admin) : modifier (nom, catégorie, statut,
// photo), basculer publié/retiré, supprimer. Tout via la route admin.

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Check, X, Eye, EyeOff, ImagePlus, Loader2 } from "lucide-react";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

function PlantRow({ plant }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(plant.name);
  const [category, setCategory] = useState(plant.category || "");
  const [status, setStatus] = useState(plant.status);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(plant.imageUrl || null);
  const fileRef = useRef(null);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    if (!ALLOWED.includes(f.type)) { setError("JPG, PNG ou WebP."); return; }
    if (f.size > MAX_BYTES) { setError("Max 1 Mo."); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const save = async () => {
    setError("");
    if (!name.trim()) { setError("Le nom est requis."); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("action", "update");
      fd.append("plantId", plant._id);
      fd.append("name", name.trim());
      fd.append("category", category);
      fd.append("status", status);
      if (file) fd.append("file", file);

      const res = await fetch("/api/admin/plants/update", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Échec."); return; }
      setEditing(false);
      router.refresh();
    } catch {
      setError("Erreur serveur.");
    } finally {
      setBusy(false);
    }
  };

  const quickToggleStatus = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("action", "update");
      fd.append("plantId", plant._id);
      fd.append("status", plant.status === "published" ? "pending" : "published");
      const res = await fetch("/api/admin/plants/update", { method: "POST", body: fd });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("action", "delete");
      fd.append("plantId", plant._id);
      const res = await fetch("/api/admin/plants/update", { method: "POST", body: fd });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <div className="px-5 py-4 bg-surface-container-low border-l-2 border-primary">
        <div className="flex items-start gap-4">
          {/* Photo */}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-16 h-16 rounded-lg overflow-hidden border border-outline-variant flex items-center justify-center shrink-0 text-on-surface-variant"
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="w-full h-full object-cover" />
            ) : <ImagePlus size={18} />}
          </button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} className="hidden" />

          <div className="flex-1 flex flex-col gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="Nom"
            />
            <div className="flex gap-2">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                <option value="">— Catégorie —</option>
                <option value="indoor">Intérieur</option>
                <option value="outdoor">Extérieur</option>
              </select>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                <option value="published">Publié</option>
                <option value="pending">Retiré</option>
              </select>
            </div>
            {error && <p className="text-xs text-red-700">{error}</p>}
          </div>

          <div className="flex gap-2 shrink-0">
            <button type="button" disabled={busy} onClick={save} className="inline-flex items-center gap-1 px-3 py-2 bg-primary text-white text-[11px] uppercase tracking-wide disabled:opacity-50">
              {busy ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Enregistrer
            </button>
            <button type="button" disabled={busy} onClick={() => { setEditing(false); setError(""); }} className="inline-flex items-center justify-center w-8 h-8 border border-outline-variant text-on-surface-variant">
              <X size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-11 h-11 rounded-lg overflow-hidden bg-surface-container-low border border-outline-variant shrink-0">
          {(plant.imageUrl || plant.image) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={plant.imageUrl || `/images/${plant.image}.webp`}
              alt=""
              className="w-full h-full object-cover"
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-primary truncate">{plant.name}</p>
          <p className="text-xs text-on-surface-variant">
            {plant.category === "indoor" ? "Intérieur" : plant.category === "outdoor" ? "Extérieur" : "—"}
            {plant.status === "pending" && <span className="ml-2 text-amber-700">· retiré</span>}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button type="button" disabled={busy} onClick={quickToggleStatus} title={plant.status === "published" ? "Retirer du public" : "Publier"} className="inline-flex items-center justify-center w-9 h-9 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low disabled:opacity-50">
          {plant.status === "published" ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
        <button type="button" onClick={() => setEditing(true)} title="Modifier" className="inline-flex items-center justify-center w-9 h-9 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low">
          <Pencil size={14} />
        </button>
        <ConfirmDelete onConfirm={remove} busy={busy} />
      </div>
    </div>
  );
}

// Bouton suppression avec confirmation en deux temps.
function ConfirmDelete({ onConfirm, busy }) {
  const [confirm, setConfirm] = useState(false);
  if (confirm) {
    return (
      <div className="flex items-center gap-1">
        <button type="button" disabled={busy} onClick={onConfirm} className="px-2 py-2 bg-red-700 text-white text-[10px] uppercase">
          {busy ? <Loader2 size={12} className="animate-spin" /> : "Sûr ?"}
        </button>
        <button type="button" onClick={() => setConfirm(false)} className="px-2 py-2 border border-outline-variant text-[10px] uppercase">Non</button>
      </div>
    );
  }
  return (
    <button type="button" onClick={() => setConfirm(true)} title="Supprimer" className="inline-flex items-center justify-center w-9 h-9 border border-outline-variant text-on-surface-variant hover:text-red-700 hover:border-red-300">
      <Trash2 size={14} />
    </button>
  );
}

export default function AdminPlantsManager({ plants }) {
  if (!plants || plants.length === 0) {
    return <p className="text-on-surface-variant py-12">Aucune plante.</p>;
  }
  return (
    <div className="border border-outline-variant bg-white divide-y divide-outline-variant/50">
      {plants.map((p) => (
        <PlantRow key={p._id} plant={p} />
      ))}
    </div>
  );
}