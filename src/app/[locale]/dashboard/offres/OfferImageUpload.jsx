"use client";

// src/app/[locale]/dashboard/offres/OfferImageUpload.jsx
// Petit bouton d'upload de photo pour UNE offre. Compact, pour s'insérer
// dans la liste des offres. Contrôle 1 Mo + aperçu miniature.

import { useState, useRef } from "react";
import { ImagePlus, Loader2, Check } from "lucide-react";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function OfferImageUpload({ offerId, currentUrl, onUploaded }) {
  const [preview, setPreview] = useState(currentUrl || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (!ALLOWED.includes(file.type)) {
      setError("JPG, PNG ou WebP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Max 1 Mo.");
      return;
    }

    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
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
      setUploading(false);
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
        disabled={uploading}
        title="Ajouter une photo à cette offre"
        className="w-10 h-10 rounded-lg overflow-hidden border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition disabled:opacity-50 shrink-0"
      >
        {uploading ? (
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