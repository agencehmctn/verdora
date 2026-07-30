"use client";

// src/app/[locale]/dashboard/ma-pepiniere/NurseryImageUpload.jsx
// Bloc d'upload de l'image de la pépinière.
// L'utilisateur peut choisir jusqu'à 5 Mo : l'image est redimensionnée et
// ré-encodée dans le navigateur (voir @/lib/image) AVANT l'envoi, donc
// /api/nursery/image ne reçoit qu'un fichier léger.

import { useState, useRef } from "react";
import { ImagePlus, Check, Loader2 } from "lucide-react";
import { checkImageFile, compressImage } from "@/lib/image";

export default function NurseryImageUpload({ nurseryId, currentImageUrl }) {
  const [preview, setPreview] = useState(currentImageUrl || null);
  const [stage, setStage] = useState(null); // "compress" | "upload" | null
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const busy = stage !== null;

  const onPick = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = ""; // permet de re-choisir le même fichier ensuite
    if (!picked) return;

    setError("");
    setDone(false);

    // Contrôles côté client (type + 5 Mo max en entrée).
    const invalid = checkImageFile(picked);
    if (invalid) {
      setError(invalid);
      return;
    }

    try {
      // 1) Compression locale.
      setStage("compress");
      const file = await compressImage(picked);

      // Aperçu de l'image réellement envoyée.
      setPreview(URL.createObjectURL(file));

      // 2) Envoi.
      setStage("upload");
      const fd = new FormData();
      fd.append("file", file);
      fd.append("nurseryId", nurseryId);

      const res = await fetch("/api/nursery/image", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Échec de l'upload.");
        return;
      }
      setPreview(data.url);
      setDone(true);
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setStage(null);
    }
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-2">
        Photo de la pépinière
      </legend>

      <div className="flex items-center gap-5">
        {/* Aperçu */}
        <div className="w-28 h-28 rounded-xl overflow-hidden bg-surface-container-low border border-outline-variant shrink-0">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Aperçu" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-on-surface-variant/40">
              <ImagePlus size={26} />
            </div>
          )}
        </div>

        {/* Bouton */}
        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="hidden"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition disabled:opacity-50"
          >
            {stage === "compress" ? (
              <><Loader2 size={14} className="animate-spin" /> Optimisation…</>
            ) : stage === "upload" ? (
              <><Loader2 size={14} className="animate-spin" /> Envoi…</>
            ) : (
              <><ImagePlus size={14} /> Choisir une image</>
            )}
          </button>
          <p className="text-xs text-on-surface-variant/70">
            JPG, PNG ou WebP · 5 Mo maximum · compressée automatiquement
          </p>
          {done && (
            <span className="inline-flex items-center gap-1.5 text-sm text-on-tertiary-container">
              <Check size={15} /> Image enregistrée
            </span>
          )}
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}