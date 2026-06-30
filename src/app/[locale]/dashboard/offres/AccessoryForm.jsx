"use client";

// src/app/[locale]/dashboard/offres/AccessoryForm.jsx
// Création d'un accessoire (pot, terreau, substrat…). Propre à la
// pépinière, sans catalogue ni validation admin. Nom + description +
// prix + photo + stock, en une fois.

import { useState, useRef } from "react";
import { Plus, ImagePlus, Loader2 } from "lucide-react";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function AccessoryForm({ nurseryId, onCreated }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [inStock, setInStock] = useState(true);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    if (!ALLOWED.includes(f.type)) {
      setError("Image : JPG, PNG ou WebP.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("Image trop lourde : 1 Mo max.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !category || price === "") {
      setError("Nom, catégorie et prix sont requis.");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("nurseryId", nurseryId);
      fd.append("name", name.trim());
      fd.append("category", category);
      fd.append("description", description.trim());
      fd.append("price", String(Number(price)));
      fd.append("inStock", inStock ? "true" : "false");
      if (file) fd.append("file", file);

      const res = await fetch("/api/nursery/accessories/create", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Création impossible.");
        return;
      }
      onCreated?.({
        _id: data.accessoryId,
        name: name.trim(),
        category,
        description: description.trim(),
        price: Number(price),
        inStock,
        imageUrl: data.imageUrl || preview,
      });
      setName(""); setCategory(""); setDescription(""); setPrice("");
      setInStock(true); setFile(null); setPreview(null);
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors";
  const label = "block text-sm text-on-surface-variant mb-1.5";

  return (
    <form onSubmit={submit} className="border border-outline-variant bg-white p-6 flex flex-col gap-4">
      {/* Photo */}
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-low border border-outline-variant shrink-0 flex items-center justify-center text-on-surface-variant/40">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImagePlus size={22} />
          )}
        </div>
        <div>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} className="hidden" />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-4 py-2 border border-outline-variant text-on-surface-variant text-sm hover:bg-surface-container-low transition"
          >
            Photo (1 Mo max)
          </button>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="ac-name">Nom de l&apos;accessoire</label>
        <input id="ac-name" className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Pot terre cuite 20cm" />
      </div>

      <div>
        <label className={label} htmlFor="ac-cat">Catégorie</label>
        <select id="ac-cat" className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">— Choisir —</option>
          <option value="pot">Pot</option>
          <option value="soil">Terreau / Substrat</option>
          <option value="fertilizer">Engrais</option>
          <option value="tool">Outil</option>
          <option value="other">Autre</option>
        </select>
      </div>

      <div>
        <label className={label} htmlFor="ac-desc">Description</label>
        <textarea
          id="ac-desc"
          rows={3}
          className={field}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Matière, dimensions, contenance…"
        />
      </div>

      <div>
        <label className={label} htmlFor="ac-price">Prix (DT)</label>
        <input id="ac-price" type="number" min="0" step="0.5" className={field} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="15" />
      </div>

      <label className="flex items-center gap-2 text-sm text-on-surface-variant cursor-pointer">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="w-4 h-4 accent-primary" />
        Disponible en stock
      </label>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition disabled:opacity-50"
      >
        {busy ? <><Loader2 size={15} className="animate-spin" /> Création…</> : <><Plus size={15} /> Créer l&apos;accessoire</>}
      </button>
    </form>
  );
}