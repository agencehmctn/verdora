"use client";

// src/app/[locale]/dashboard/offres/NewPlantForm.jsx
// Formulaire « Créer une plante absente du catalogue ». Crée plante
// (pending) + offre en une fois. La plante sera validée par l'admin
// avant d'apparaître au catalogue public, mais l'offre est vendable
// tout de suite sur la fiche de la pépinière.
//
// La photo est compressée dès la sélection (5 Mo max en entrée), donc
// `submit` envoie déjà un fichier optimisé.

import { useState, useRef } from "react";
import { Plus, ImagePlus, Loader2 } from "lucide-react";
import { checkImageFile, compressImage } from "@/lib/image";

export default function NewPlantForm({ nurseryId, onCreated }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");
  const [inStock, setInStock] = useState(true);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [compressing, setCompressing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const pickFile = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;

    setError("");

    const invalid = checkImageFile(picked);
    if (invalid) {
      setError(invalid);
      return;
    }

    setCompressing(true);
    try {
      const optimized = await compressImage(picked);
      setFile(optimized);
      setPreview(URL.createObjectURL(optimized));
    } catch {
      setError("Impossible de traiter cette image.");
    } finally {
      setCompressing(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !category || !size.trim() || price === "") {
      setError("Nom, catégorie, taille et prix sont requis.");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("nurseryId", nurseryId);
      fd.append("name", name.trim());
      fd.append("category", category);
      fd.append("size", size.trim());
      fd.append("price", String(Number(price)));
      fd.append("inStock", inStock ? "true" : "false");
      if (file) fd.append("file", file);

      const res = await fetch("/api/nursery/plants/create", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Création impossible.");
        return;
      }
      // Prévient le parent pour afficher la nouvelle offre dans la liste.
      onCreated?.({
        _id: data.offerId,
        size: size.trim(),
        price: Number(price),
        inStock,
        plantId: data.plantId,
        plantName: name.trim(),
        offerImageUrl: preview,
        pending: true,
      });
      // Reset.
      setName(""); setCategory(""); setSize(""); setPrice("");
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
      <p className="text-xs text-on-surface-variant/80 bg-surface-container-low p-3 -mt-1">
        Cette plante n&apos;est pas dans le catalogue. Elle sera vérifiée par
        l&apos;administrateur avant d&apos;apparaître publiquement, mais ton offre est
        active immédiatement sur ta fiche.
      </p>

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
        <div className="flex flex-col gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={pickFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={compressing || busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 border border-outline-variant text-on-surface-variant text-sm hover:bg-surface-container-low transition disabled:opacity-50"
          >
            {compressing ? (
              <><Loader2 size={14} className="animate-spin" /> Optimisation…</>
            ) : (
              <><ImagePlus size={14} /> Photo (5 Mo max)</>
            )}
          </button>
          <p className="text-xs text-on-surface-variant/70">
            JPG, PNG ou WebP · compressée automatiquement
          </p>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="np-name">Nom de la plante</label>
        <input id="np-name" className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Cactus Lune" />
      </div>

      <div>
        <label className={label} htmlFor="np-cat">Catégorie</label>
        <select id="np-cat" className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">— Choisir —</option>
          <option value="indoor">Intérieur</option>
          <option value="outdoor">Extérieur</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={label} htmlFor="np-size">Taille</label>
          <input id="np-size" className={field} value={size} onChange={(e) => setSize(e.target.value)} placeholder="Pot 20cm" />
        </div>
        <div>
          <label className={label} htmlFor="np-price">Prix (DT)</label>
          <input id="np-price" type="number" min="0" step="0.5" className={field} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="35" />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-on-surface-variant cursor-pointer">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="w-4 h-4 accent-primary" />
        Disponible en stock
      </label>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={busy || compressing}
        className="mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition disabled:opacity-50"
      >
        {busy ? <><Loader2 size={15} className="animate-spin" /> Création…</> : <><Plus size={15} /> Créer la plante et l&apos;offre</>}
      </button>
    </form>
  );
}