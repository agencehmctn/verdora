"use client";

// src/app/[locale]/dashboard/collection/AdminPlantCreate.jsx
// Formulaire de création d'une nouvelle plante (admin).
// Toutes les infos (base + entretien + contenu éditorial FR) + photo,
// envoyées à la route admin (action "create").

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus, ImagePlus, Loader2, Check, X } from "lucide-react";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const emptyForm = {
  // ── Base ──
  name: "",
  category: "indoor",
  status: "published",
  origin: "",
  flowering: false,
  // ── Entretien ──
  lightLevel: "medium",
  lightLabelKey: "",
  wateringLevel: "medium",
  wateringLabelKey: "",
  careLevel: "easy",
  // ── Contenu éditorial FR ──
  heroDescription: "",
  storyTitle: "",
  storyParagraph1: "",
  storyParagraph2: "",
  quote: "",
  tip1Title: "",
  tip1Body: "",
  tip2Title: "",
  tip2Body: "",
  tip3Title: "",
  tip3Body: "",
};

const ORIGINS = [
  "west-africa", "central-america", "south-america", "south-africa",
  "cuba-florida", "southeast-asia", "madagascar", "arabian-peninsula",
  "brazil", "china", "australia", "mediterranean", "taiwan", "mexico",
  "east-africa", "tropical-worldwide", "tropical-africa",
];

export default function AdminPlantCreate() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    if (!ALLOWED.includes(f.type)) { setError("JPG, PNG ou WebP."); return; }
    if (f.size > MAX_BYTES) { setError("Max 1 Mo."); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const reset = () => {
    setForm(emptyForm);
    setFile(null);
    setPreview(null);
    setError("");
  };

  const save = async () => {
    setError("");
    if (!form.name.trim()) { setError("Le nom est requis."); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("action", "create");
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (file) fd.append("file", file);

      const res = await fetch("/api/admin/plants/update", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Échec."); return; }
      reset();
      setOpen(false);
      router.refresh();
    } catch {
      setError("Erreur serveur.");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-[11px] uppercase tracking-[0.14em] mb-6 hover:opacity-90 transition-opacity"
      >
        <Plus size={14} /> Nouvelle plante
      </button>
    );
  }

  return (
    <div className="border border-primary bg-surface-container-low p-6 mb-8">
      <h2 className="font-headline-md text-[1.2rem] font-light text-primary mb-5">
        Nouvelle plante
      </h2>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Photo */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-32 h-32 rounded-lg overflow-hidden border border-outline-variant flex items-center justify-center text-on-surface-variant hover:border-primary transition-colors"
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs">
                <ImagePlus size={22} /> Photo
              </span>
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={pickFile}
            className="hidden"
          />
          <p className="text-[10px] text-on-surface-variant mt-2 text-center">Max 1 Mo</p>
        </div>

        {/* Champs */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            value={form.name}
            onChange={set("name")}
            placeholder="Nom *"
            className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />

          <Field label="Catégorie">
            <select value={form.category} onChange={set("category")} className="input-select">
              <option value="indoor">Intérieur</option>
              <option value="outdoor">Extérieur</option>
            </select>
          </Field>

          <Field label="Statut">
            <select value={form.status} onChange={set("status")} className="input-select">
              <option value="published">Publié</option>
              <option value="pending">Retiré</option>
            </select>
          </Field>

          <Field label="Origine">
            <select value={form.origin} onChange={set("origin")} className="input-select">
              <option value="">— Origine —</option>
              {ORIGINS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </Field>

          <label className="flex items-center gap-2 text-sm text-on-surface-variant md:pt-6">
            <input type="checkbox" checked={form.flowering} onChange={set("flowering")} />
            Plante à fleurs
          </label>

          {/* Lumière : niveau + libellé */}
          <Field label="Lumière — niveau">
            <select value={form.lightLevel} onChange={set("lightLevel")} className="input-select">
              <option value="low">Faible</option>
              <option value="medium">Moyen</option>
              <option value="high">Élevé</option>
            </select>
          </Field>
          <Field label="Lumière — libellé">
            <select value={form.lightLabelKey} onChange={set("lightLabelKey")} className="input-select">
              <option value="">—</option>
              <option value="brightIndirect">Lumière vive indirecte</option>
              <option value="moderate">Modérée</option>
              <option value="fullSun">Plein soleil</option>
              <option value="dappledShade">Ombre tachetée</option>
              <option value="lowToBright">Faible à vive</option>
            </select>
          </Field>

          {/* Arrosage : niveau + libellé */}
          <Field label="Arrosage — niveau">
            <select value={form.wateringLevel} onChange={set("wateringLevel")} className="input-select">
              <option value="low">Faible</option>
              <option value="medium">Moyen</option>
              <option value="high">Élevé</option>
            </select>
          </Field>
          <Field label="Arrosage — libellé">
            <select value={form.wateringLabelKey} onChange={set("wateringLabelKey")} className="input-select">
              <option value="">—</option>
              <option value="weekly">Hebdomadaire</option>
              <option value="biWeekly">Bimensuel</option>
              <option value="mistingOnly">Brumisation uniquement</option>
              <option value="rarely">Rarement</option>
            </select>
          </Field>

          <Field label="Entretien">
            <select value={form.careLevel} onChange={set("careLevel")} className="input-select">
              <option value="easy">Facile</option>
              <option value="moderate">Modéré</option>
              <option value="expert">Expert</option>
            </select>
          </Field>

          {/* ── Contenu éditorial FR ── */}
          <div className="md:col-span-2 border-t border-outline-variant/50 pt-4 mt-2">
            <p className="text-[10px] uppercase tracking-wide text-on-surface-variant mb-3">
              Contenu éditorial (FR)
            </p>
          </div>

          <textarea
            value={form.heroDescription}
            onChange={set("heroDescription")}
            placeholder="Description héro"
            rows={2}
            className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
          />
          <input
            value={form.storyTitle}
            onChange={set("storyTitle")}
            placeholder="Titre de l'histoire"
            className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />
          <textarea
            value={form.storyParagraph1}
            onChange={set("storyParagraph1")}
            placeholder="Paragraphe 1"
            rows={2}
            className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
          />
          <textarea
            value={form.storyParagraph2}
            onChange={set("storyParagraph2")}
            placeholder="Paragraphe 2"
            rows={2}
            className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
          />
          <input
            value={form.quote}
            onChange={set("quote")}
            placeholder="Citation"
            className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
          />

          {[1, 2, 3].map((n) => (
            <div key={n} className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                value={form[`tip${n}Title`]}
                onChange={set(`tip${n}Title`)}
                placeholder={`Astuce ${n} — titre`}
                className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
              <textarea
                value={form[`tip${n}Body`]}
                onChange={set(`tip${n}Body`)}
                placeholder={`Astuce ${n} — texte`}
                rows={2}
                className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
              />
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-xs text-red-700 mt-4">{error}</p>}

      <div className="flex gap-2 mt-5">
        <button
          type="button"
          disabled={busy}
          onClick={save}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white text-[11px] uppercase tracking-wide disabled:opacity-50"
        >
          {busy ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Créer
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => { reset(); setOpen(false); }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-wide"
        >
          <X size={13} /> Annuler
        </button>
      </div>

      <style jsx>{`
        .input-select {
          width: 100%;
          border: 1px solid rgb(var(--outline-variant, 200 200 200));
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          background: white;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wide text-on-surface-variant">{label}</span>
      {children}
    </label>
  );
}