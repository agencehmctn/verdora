"use client";

// src/app/[locale]/dashboard/ma-pepiniere/NurseryForm.jsx
// Formulaire d'édition des informations d'une pépinière. Envoie les
// champs à la route protégée /api/nursery/update.
//
// Deux actions :
//   • Enregistrer -> sauvegarde les champs (la fiche reste en brouillon
//     tant qu'elle n'est pas publiée).
//   • Publier -> passe published à true : la fiche devient visible sur la
//     marketplace. Actif seulement si les champs essentiels sont remplis.

import { useState } from "react";
import { Check, Save } from "lucide-react";
import NurseryImageUpload from "./NurseryImageUpload";

// Les 24 gouvernorats tunisiens (clés i18n stables, comme dans ton projet).
const GOVERNORATES = [
  "tunis", "ariana", "ben-arous", "manouba",
  "nabeul", "zaghouan", "bizerte",
  "beja", "jendouba", "kef", "siliana",
  "sousse", "monastir", "mahdia", "sfax",
  "kairouan", "kasserine", "sidi-bouzid",
  "gabes", "medenine", "tataouine",
  "gafsa", "tozeur", "kebili",
];

const GOV_LABELS = {
  tunis: "Tunis", ariana: "Ariana", "ben-arous": "Ben Arous", manouba: "Manouba",
  nabeul: "Nabeul", zaghouan: "Zaghouan", bizerte: "Bizerte",
  beja: "Béja", jendouba: "Jendouba", kef: "Le Kef", siliana: "Siliana",
  sousse: "Sousse", monastir: "Monastir", mahdia: "Mahdia", sfax: "Sfax",
  kairouan: "Kairouan", kasserine: "Kasserine", "sidi-bouzid": "Sidi Bouzid",
  gabes: "Gabès", medenine: "Médenine", tataouine: "Tataouine",
  gafsa: "Gafsa", tozeur: "Tozeur", kebili: "Kébili",
};

export default function NurseryForm({ nursery }) {
  const [form, setForm] = useState({
    name: nursery.name || "",
    nameAr: nursery.nameAr || "",
    governorate: nursery.governorate || "",
    city: nursery.city || "",
    cityAr: nursery.cityAr || "",
    description: nursery.description || "",
    descriptionAr: nursery.descriptionAr || "",
    whatsapp: nursery.whatsapp || "",
    phone: nursery.phone || "",
    delivery: nursery.delivery ?? false,
    deliveryPrice: nursery.deliveryPrice ?? "",
    deliveryNote: nursery.deliveryNote || "",
    deliveryNoteAr: nursery.deliveryNoteAr || "",
    instagram: nursery.instagram || "",
    facebook: nursery.facebook || "",
    published: nursery.published ?? false,
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  // Envoie les champs au serveur. `extra` permet d'ajouter published: true
  // lors de la publication, sans dupliquer la logique fetch.
  const submitFields = async (extra = {}) => {
    const res = await fetch("/api/nursery/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nurseryId: nursery._id,
        fields: {
          ...form,
          deliveryPrice: form.deliveryPrice === "" ? null : Number(form.deliveryPrice),
          ...extra,
        },
      }),
    });
    const data = await res.json();
    return { res, data };
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) {
      setError("Le nom est obligatoire.");
      return;
    }
    setSaving(true);
    try {
      const { res, data } = await submitFields();
      if (!res.ok) {
        setError(data.error || "Enregistrement impossible.");
        return;
      }
      setSaved(true);
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setSaving(false);
    }
  };

  // ── Publication ──
  // Champs minimum requis avant qu'une fiche puisse être publiée.
  const requiredForPublish = ["name", "governorate", "city", "description", "whatsapp"];
  const missing = requiredForPublish.filter((k) => !String(form[k] ?? "").trim());
  const canPublish = missing.length === 0;

  const missingLabels = {
    name: "Nom (FR)",
    governorate: "Gouvernorat",
    city: "Ville (FR)",
    description: "Présentation (FR)",
    whatsapp: "WhatsApp",
  };

  const onPublish = async () => {
    setError("");
    if (!canPublish) {
      setError(
        "Complète d'abord ces champs avant de publier : " +
          missing.map((k) => missingLabels[k] || k).join(", ") + "."
      );
      return;
    }
    setSaving(true);
    try {
      // On enregistre les champs actuels ET on passe published à true.
      const { res, data } = await submitFields({ published: true });
      if (!res.ok) {
        setError(data.error || "Publication impossible.");
        return;
      }
      setForm((f) => ({ ...f, published: true }));
      setSaved(true);
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setSaving(false);
    }
  };

  const field =
    "w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors";
  const label = "block text-sm text-on-surface-variant mb-1.5";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <NurseryImageUpload
        nurseryId={nursery._id}
        currentImageUrl={nursery.imageUrl}
      />

      {/* Identité */}
      <fieldset className="flex flex-col gap-4">
        <legend className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-2">
          Identité
        </legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="name">Nom (FR)</label>
            <input id="name" className={field} value={form.name} onChange={set("name")} />
          </div>
          <div>
            <label className={label} htmlFor="nameAr">Nom (AR)</label>
            <input id="nameAr" dir="rtl" className={field} value={form.nameAr} onChange={set("nameAr")} />
          </div>
        </div>
        <div>
          <label className={label} htmlFor="governorate">Gouvernorat</label>
          <select id="governorate" className={field} value={form.governorate} onChange={set("governorate")}>
            <option value="">— Choisir —</option>
            {GOVERNORATES.map((g) => (
              <option key={g} value={g}>{GOV_LABELS[g]}</option>
            ))}
          </select>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="city">Ville (FR)</label>
            <input id="city" className={field} value={form.city} onChange={set("city")} />
          </div>
          <div>
            <label className={label} htmlFor="cityAr">Ville (AR)</label>
            <input id="cityAr" dir="rtl" className={field} value={form.cityAr} onChange={set("cityAr")} />
          </div>
        </div>
      </fieldset>

      {/* Description */}
      <fieldset className="flex flex-col gap-4">
        <legend className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-2">
          Description
        </legend>
        <div>
          <label className={label} htmlFor="description">Présentation (FR)</label>
          <textarea id="description" rows={3} className={field} value={form.description} onChange={set("description")} />
        </div>
        <div>
          <label className={label} htmlFor="descriptionAr">Présentation (AR)</label>
          <textarea id="descriptionAr" dir="rtl" rows={3} className={field} value={form.descriptionAr} onChange={set("descriptionAr")} />
        </div>
      </fieldset>

      {/* Contact */}
      <fieldset className="flex flex-col gap-4">
        <legend className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-2">
          Contact
        </legend>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="whatsapp">WhatsApp (format 216XXXXXXXX)</label>
            <input id="whatsapp" className={field} value={form.whatsapp} onChange={set("whatsapp")} placeholder="21620000000" />
          </div>
          <div>
            <label className={label} htmlFor="phone">Téléphone</label>
            <input id="phone" className={field} value={form.phone} onChange={set("phone")} placeholder="+216 20 000 000" />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="instagram">Instagram (lien)</label>
            <input id="instagram" className={field} value={form.instagram} onChange={set("instagram")} placeholder="https://instagram.com/..." />
          </div>
          <div>
            <label className={label} htmlFor="facebook">Facebook (lien)</label>
            <input id="facebook" className={field} value={form.facebook} onChange={set("facebook")} placeholder="https://facebook.com/..." />
          </div>
        </div>
      </fieldset>

      {/* Livraison */}
      <fieldset className="flex flex-col gap-4">
        <legend className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-2">
          Livraison
        </legend>
        <label className="flex items-center gap-2 text-sm text-on-surface-variant cursor-pointer">
          <input type="checkbox" checked={form.delivery} onChange={set("delivery")} className="w-4 h-4 accent-primary" />
          Je propose la livraison
        </label>

        {form.delivery && (
          <div>
            <label className={label} htmlFor="deliveryPrice">Prix de livraison (DT)</label>
            <input
              id="deliveryPrice"
              type="number"
              min="0"
              step="0.5"
              className={field}
              value={form.deliveryPrice}
              onChange={set("deliveryPrice")}
              placeholder="7"
            />
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="deliveryNote">Zone / note livraison (FR)</label>
            <input id="deliveryNote" className={field} value={form.deliveryNote} onChange={set("deliveryNote")} placeholder="Livraison Grand Tunis" />
          </div>
          <div>
            <label className={label} htmlFor="deliveryNoteAr">Zone / note (AR)</label>
            <input id="deliveryNoteAr" dir="rtl" className={field} value={form.deliveryNoteAr} onChange={set("deliveryNoteAr")} />
          </div>
        </div>
      </fieldset>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <div className="flex flex-col gap-6">
        {/* Enregistrer */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? "Enregistrement…" : <><Save size={15} /> Enregistrer</>}
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm text-on-tertiary-container">
              <Check size={16} /> Enregistré
            </span>
          )}
        </div>

        {/* Statut de publication */}
        <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-6">
          <div>
            <p className="text-sm text-primary font-medium">
              {form.published ? "Fiche publiée" : "Fiche non publiée"}
            </p>
            <p className="text-sm text-on-surface-variant">
              {form.published
                ? "Ta pépinière est visible sur la marketplace."
                : "Ta pépinière n'apparaît pas encore sur la marketplace. Clique sur Publier une fois tes informations complètes."}
            </p>
            {!form.published && !canPublish && (
              <p className="text-xs text-on-surface-variant mt-1.5">
                À compléter avant de publier :{" "}
                {missing.map((k) => missingLabels[k] || k).join(", ")}.
              </p>
            )}
          </div>

          {!form.published && (
            <button
              type="button"
              onClick={onPublish}
              disabled={saving || !canPublish}
              title={canPublish ? "" : "Complète les champs requis d'abord"}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-on-tertiary-container text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition disabled:opacity-50 whitespace-nowrap"
            >
              Publier
            </button>
          )}
        </div>
      </div>
    </form>
  );
}