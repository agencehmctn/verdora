"use client";

// src/components/community/ShareModal.jsx
// Modal tout-en-un pour publier sur le mur, sans quitter la page.
// Textes externalisés via next-intl (namespace "Community").

import { useEffect, useRef, useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { X, Camera, Check, Loader2 } from "lucide-react";

const MAX_CAPTION = 280;
const MAX_DIMENSION = 1600; // px, côté le plus long
const TARGET_MAX_BYTES = 2 * 1024 * 1024; // 2 Mo

// Compresse et redimensionne une image dans le navigateur avant l'envoi.
// Les PNG (souvent transparents) sont laissés intacts pour préserver l'alpha.
async function compressImage(file) {
  if (file.type === "image/png") return file;

  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  for (const quality of [0.85, 0.75, 0.65, 0.55]) {
    const blob = await new Promise((r) =>
      canvas.toBlob(r, "image/jpeg", quality)
    );
    if (blob && blob.size <= TARGET_MAX_BYTES) {
      return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    }
  }

  const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.5));
  return blob
    ? new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" })
    : file;
}

export default function ShareModal({ open, onClose, plants = [], onPublished }) {
  const t = useTranslations("Community");
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated";

  const panelRef = useRef(null);
  const captionRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState("");
  const [plantId, setPlantId] = useState("");
  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      setError("");
      setDone(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const id = requestAnimationFrame(() => {
      if (isAuthed) captionRef.current?.focus();
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      cancelAnimationFrame(id);
    };
  }, [open, isAuthed, onClose]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  if (!open) return null;

  const onPickFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      setError(t("errorFormat"));
      return;
    }
    setError("");
    setCompressing(true);

    let finalFile = f;
    try {
      finalFile = await compressImage(f);
    } catch {
      finalFile = f; // si la compression échoue, on garde l'original
    }

    // filet de sécurité après compression
    if (finalFile.size > TARGET_MAX_BYTES) {
      setCompressing(false);
      setError(t("errorSize"));
      return;
    }

    setFile(finalFile);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(finalFile));
    setCompressing(false);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) return setError(t("errorPhoto"));
    if (caption.trim().length < 2) return setError(t("errorCaption"));

    setLoading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      body.append("caption", caption.trim());
      if (plantId) body.append("plantId", plantId);

      const res = await fetch("/api/community/create", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || t("errorGeneric"));

      setDone(true);
      onPublished?.();
      setFile(null);
      setPreview(null);
      setCaption("");
      setPlantId("");
    } catch (err) {
      setError(err.message || t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  };

  const onBackdrop = (e) => {
    if (!panelRef.current?.contains(e.target)) onClose();
  };

  return (
    <div
      onMouseDown={onBackdrop}
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-8 bg-primary/40 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t("modalTitle")}
    >
      <div
        ref={panelRef}
        className="relative w-full max-w-lg bg-surface-container-lowest border-t-2 border-on-tertiary-container shadow-[0_40px_100px_-30px_rgba(5,25,14,0.6)] my-auto"
      >
        {/* En-tête */}
        <div className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-outline-variant/40">
          <span className="inline-flex items-center gap-2.5 font-label-sm text-[11px] uppercase tracking-[0.24em] text-secondary">
            <Camera size={14} aria-hidden="true" />
            {t("modalTitle")}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="w-9 h-9 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 md:px-8 py-6">
          {/* CAS 1 — succès */}
          {done ? (
            <div className="text-center py-6">
              <span className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-full bg-tertiary-fixed text-on-tertiary-container">
                <Check size={26} aria-hidden="true" />
              </span>
              <h2 className="font-display-lg text-2xl font-light text-primary mb-2">
                {t("successTitle")}
              </h2>
              <p className="text-on-surface-variant text-sm mb-8 max-w-sm mx-auto">
                {t("successText")}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition"
              >
                {t("close")}
              </button>
            </div>

          ) : !isAuthed ? (
            /* CAS 2 — non connecté : login social dans le modal */
            <div className="py-4">
              <p className="font-body-md text-body-md text-on-surface-variant mb-6 text-center">
                {t("loginPrompt")}
              </p>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => signIn("google")}
                  className="flex items-center justify-center gap-3 px-5 py-3.5 border border-outline-variant bg-white text-primary font-label-sm text-[12px] uppercase tracking-[0.14em] hover:border-primary hover:shadow-md transition-all"
                >
                  <GoogleGlyph />
                  {t("continueGoogle")}
                </button>
                <button
                  type="button"
                  onClick={() => signIn("facebook")}
                  className="flex items-center justify-center gap-3 px-5 py-3.5 bg-[#1877F2] text-white font-label-sm text-[12px] uppercase tracking-[0.14em] hover:opacity-90 transition-opacity"
                >
                  <FacebookGlyph />
                  {t("continueFacebook")}
                </button>
              </div>
              <p className="text-on-surface-variant/70 text-[11px] text-center mt-5 leading-relaxed">
                {t("consentNote")}
              </p>
            </div>

          ) : (
            /* CAS 3 — connecté : formulaire */
            <form onSubmit={onSubmit} className="flex flex-col gap-5">
              {/* Zone photo */}
              <div>
                <label
                  htmlFor="community-photo"
                  className="group relative flex flex-col items-center justify-center gap-2 aspect-square max-h-64 w-full border border-dashed border-outline-variant hover:border-on-tertiary-container bg-background cursor-pointer transition-colors overflow-hidden"
                >
                  {compressing ? (
                    <>
                      <Loader2 size={28} className="text-on-surface-variant animate-spin" aria-hidden="true" />
                      <span className="font-label-sm text-[11px] uppercase tracking-[0.14em] text-on-surface-variant">
                        {t("publishing")}
                      </span>
                    </>
                  ) : preview ? (
                    <Image src={preview} alt="" fill className="object-cover" />
                  ) : (
                    <>
                      <Camera size={28} className="text-on-surface-variant group-hover:text-on-tertiary-container transition-colors" aria-hidden="true" />
                      <span className="font-label-sm text-[11px] uppercase tracking-[0.14em] text-on-surface-variant">
                        {t("choosePhoto")}
                      </span>
                    </>
                  )}
                </label>
                <input
                  id="community-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onPickFile}
                  className="sr-only"
                />
                <p className="mt-1.5 font-label-sm text-[10px] text-on-surface-variant/70">
                  {t("photoHint")}
                </p>
              </div>

              {/* Texte */}
              <div>
                <textarea
                  ref={captionRef}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value.slice(0, MAX_CAPTION))}
                  rows={3}
                  placeholder={t("captionPlaceholder")}
                  className="w-full border border-outline-variant px-4 py-3 bg-white focus:outline-none focus:border-primary transition-colors resize-none font-body-md text-body-sm"
                />
                <div className="flex justify-end mt-1">
                  <span className="font-label-sm text-[10px] tabular-nums text-on-surface-variant/70">
                    {caption.length} / {MAX_CAPTION}
                  </span>
                </div>
              </div>

              {/* Espèce liée (optionnel) */}
              {plants.length > 0 && (
                <div>
                  <label htmlFor="community-plant" className="block text-sm text-on-surface-variant mb-1.5">
                    {t("speciesLabel")} <span className="text-on-surface-variant/60">{t("optional")}</span>
                  </label>
                  <select
                    id="community-plant"
                    value={plantId}
                    onChange={(e) => setPlantId(e.target.value)}
                    className="w-full border border-outline-variant px-4 py-3 bg-white focus:outline-none focus:border-primary transition-colors font-body-md text-body-sm"
                  >
                    <option value="">{t("speciesNone")}</option>
                    {plants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || compressing}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition disabled:opacity-50"
              >
                {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
                {loading ? t("publishing") : t("publish")}
              </button>

              <p className="text-on-surface-variant/70 text-[11px] text-center leading-relaxed">
                {t("moderationNote")}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* Glyphes de marque — inline pour éviter une dépendance d'icônes. */
function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.1 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.9 6.1C12.2 13.7 17.6 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.6 7l7.1 5.5c4.2-3.9 6.6-9.6 6.6-16z" />
      <path fill="#FBBC05" d="M10.4 28.6c-.5-1.4-.7-2.9-.7-4.6s.3-3.2.7-4.6l-7.9-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.5 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.1 0 11.3-2 15-5.5l-7.1-5.5c-2 1.4-4.6 2.2-7.9 2.2-6.4 0-11.8-4.2-13.6-9.9l-7.9 6.1C6.4 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12c0-6.6-5.4-12-12-12S0 5.4 0 12c0 6 4.4 11 10.1 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.7.2 2.7.2v2.9h-1.5c-1.5 0-2 .9-2 1.9V12h3.3l-.5 3.5h-2.8v8.4C19.6 23 24 18 24 12z" />
    </svg>
  );
}