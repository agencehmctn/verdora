"use client";

// src/app/[locale]/dashboard/offres/OfferImageUpload.jsx
// Petit bouton d'upload de photo pour UNE offre. Compact, pour s'insérer
// dans la liste des offres. Entrée jusqu'à 5 Mo, compression locale avant
// l'envoi (voir @/lib/image).

import { useState, useRef } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { checkImageFile, compressImage } from "@/lib/image";

export default function OfferImageUpload({ offerId, currentUrl, onUploaded }) {
  const [preview, setPreview] = useState(currentUrl || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const onPick = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;

    setError("");

    const invalid = checkImageFile(picked);
    if (invalid) {
      // Messages courts : le composant est étroit.
      setError(invalid.includes("lourde") ? "Max 5 Mo." : "JPG, PNG ou WebP.");
      return;
    }

    setBusy(true);
    try {
      const file = await compressImage(picked);
      setPreview(URL.createObjectURL(file));

      const fd = new FormData();
      fd.append("file", file);
      fd.append("offerId", offerId);

      const res = await fetch("/api/nursery/offers/image", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Échec.");
        return;
      }
      setPreview(data.url);
      onUploaded?.(data.url);
    } catch {
      setError("Erreur serveur.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onPick}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        title="Ajouter une photo à cette offre (5 Mo max)"
        className="w-10 h-10 rounded-lg overflow-hidden border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition disabled:opacity-50 shrink-0"
      >
        {busy ? (
          <Loader2 size={15} className="animate-spin" />
        ) : preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="w-full h-full object-cover" />
        ) : (
          <ImagePlus size={15} />
        )}
      </button>
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}