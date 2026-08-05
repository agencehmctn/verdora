"use client";

// src/app/[locale]/dashboard/collection/AdminPlantsManager.jsx
// Liste éditable des plantes (admin) : recherche, détection des doublons,
// fusion, modifier TOUS les champs (base + nom arabe + entretien + contenu
// éditorial FR + photo), basculer publié/retiré, supprimer. Tout via la
// route admin /api/admin/plants/update, sauf la fusion (/merge).
// Les origines viennent de ./origins.js (source unique, partagée avec le
// formulaire de création). withCurrentOrigin conserve une origine absente de
// la liste au lieu de la vider silencieusement.

import { useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Pencil, Trash2, Check, X, Eye, EyeOff, ImagePlus, Loader2, Search, Copy, Store,
} from "lucide-react";
import { withCurrentOrigin } from "./origins";
import MergePlantsDialog from "./MergePlantsDialog";

const MAX_BYTES = 1 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const LIGHT_LABELS = [
  ["brightIndirect", "Lumière vive indirecte"],
  ["moderate", "Modérée"],
  ["fullSun", "Plein soleil"],
  ["dappledShade", "Ombre tachetée"],
  ["lowToBright", "Faible à vive"],
];
const WATERING_LABELS = [
  ["weekly", "Hebdomadaire"],
  ["biWeekly", "Bimensuel"],
  ["mistingOnly", "Brumisation uniquement"],
  ["rarely", "Rarement"],
];

const FR_FIELDS = [
  "heroDescription", "storyTitle", "storyParagraph1", "storyParagraph2",
  "quote", "tip1Title", "tip1Body", "tip2Title", "tip2Body", "tip3Title", "tip3Body",
];

/* ── Détection des doublons ──────────────────────────────────────────
   Une pépinière ne saisit jamais le nom exactement comme toi : « Monstera
   Deliciosa », « monstera deliciosa », « Monstera deliciosa (grand pot) ».
   La signature retenue = les DEUX premiers mots significatifs, sans
   accents, triés. Ça rapproche ces trois-là sans confondre Monstera
   deliciosa et Monstera adansonii, qui sont deux plantes différentes. */
const STOP = new Set(["de", "du", "la", "le", "les", "des", "plante", "et", "a"]);

function dupKey(name = "") {
  const words = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w));
  if (!words.length) return "";
  return words.slice(0, 2).sort().join(" ");
}

function PlantRow({ plant, suspect }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Champs de base
  const [name, setName] = useState(plant.name);
  const [nameAr, setNameAr] = useState(plant.nameAr || "");
  const [category, setCategory] = useState(plant.category || "");
  const [status, setStatus] = useState(plant.status);
  const [origin, setOrigin] = useState("");
  const [flowering, setFlowering] = useState(false);

  // Entretien
  const [lightLevel, setLightLevel] = useState("");
  const [lightLabelKey, setLightLabelKey] = useState("");
  const [wateringLevel, setWateringLevel] = useState("");
  const [wateringLabelKey, setWateringLabelKey] = useState("");
  const [careLevel, setCareLevel] = useState("");

  // Contenu éditorial FR
  const [fr, setFr] = useState(() =>
    Object.fromEntries(FR_FIELDS.map((k) => [k, ""]))
  );

  // Photo
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(plant.imageUrl || null);
  const fileRef = useRef(null);

  // Liste d'origines augmentée de la valeur courante si elle est inconnue.
  const originOptions = useMemo(() => withCurrentOrigin(origin), [origin]);

  const setFrField = (key) => (e) =>
    setFr((prev) => ({ ...prev, [key]: e.target.value }));

  // Ouvre l'édition + charge la plante complète depuis l'API.
  const openEdit = async () => {
    setEditing(true);
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/plants/get?id=${encodeURIComponent(plant._id)}`);
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Chargement impossible."); return; }
      const p = data.plant || {};
      setName(p.name || "");
      setNameAr(p.nameAr || "");
      setCategory(p.category || "");
      setStatus(p.status || "pending");
      setOrigin(p.origin || "");
      setFlowering(!!p.flowering);
      setLightLevel(p.light?.level || "");
      setLightLabelKey(p.light?.labelKey || "");
      setWateringLevel(p.watering?.level || "");
      setWateringLabelKey(p.watering?.labelKey || "");
      setCareLevel(p.care?.level || "");
      const cfr = p.content?.fr || {};
      setFr(Object.fromEntries(FR_FIELDS.map((k) => [k, cfr[k] || ""])));
      if (p.imageUrl) setPreview(p.imageUrl);
    } catch {
      setError("Erreur serveur.");
    } finally {
      setLoading(false);
    }
  };

  const closeEdit = () => {
    setEditing(false);
    setError("");
    setFile(null);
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

  const save = async () => {
    setError("");
    if (!name.trim()) { setError("Le nom est requis."); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("action", "update");
      fd.append("plantId", plant._id);
      fd.append("name", name.trim());
      // Envoyé même vide : la route retire alors le champ du document.
      fd.append("nameAr", nameAr.trim());
      fd.append("category", category);
      fd.append("status", status);
      fd.append("origin", origin);
      fd.append("flowering", String(flowering));
      if (lightLevel) fd.append("lightLevel", lightLevel);
      fd.append("lightLabelKey", lightLabelKey);
      if (wateringLevel) fd.append("wateringLevel", wateringLevel);
      fd.append("wateringLabelKey", wateringLabelKey);
      if (careLevel) fd.append("careLevel", careLevel);
      FR_FIELDS.forEach((k) => fd.append(`content.fr.${k}`, fr[k]));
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

  // ── Mode édition complet ──
  if (editing) {
    return (
      <div className="px-5 py-5 bg-surface-container-low border-l-2 border-primary">
        {loading ? (
          <div className="flex items-center gap-2 text-on-surface-variant text-sm py-6">
            <Loader2 size={16} className="animate-spin" /> Chargement…
          </div>
        ) : (
          <>
            <div className="flex flex-col md:flex-row gap-5">
              {/* Photo */}
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-28 h-28 rounded-lg overflow-hidden border border-outline-variant flex items-center justify-center text-on-surface-variant hover:border-primary"
                >
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview} alt="" className="w-full h-full object-cover" />
                  ) : <ImagePlus size={20} />}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={pickFile}
                  className="hidden"
                />
              </div>

              {/* Champs de base */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wide text-on-surface-variant">
                    Nom commun (FR) *
                  </span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nom *"
                    className="w-full border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wide text-on-surface-variant">
                    Nom en arabe
                  </span>
                  <input
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="الاسم بالعربية"
                    dir="rtl"
                    lang="ar"
                    className="w-full border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </label>

                <p className="md:col-span-2 text-[10px] text-on-surface-variant -mt-1">
                  Vide = le site arabe affiche le nom français.
                </p>

                <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="">— Catégorie —</option>
                  <option value="indoor">Intérieur</option>
                  <option value="outdoor">Extérieur</option>
                  <option value="edible">Potager / Fruitier</option>
                </select>

                <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="published">Publié</option>
                  <option value="pending">Retiré</option>
                </select>

                <select value={origin} onChange={(e) => setOrigin(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="">— Origine —</option>
                  {originOptions.map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>

                <label className="flex items-center gap-2 text-sm text-on-surface-variant">
                  <input type="checkbox" checked={flowering} onChange={(e) => setFlowering(e.target.checked)} />
                  Plante à fleurs
                </label>

                {/* Entretien */}
                <select value={lightLevel} onChange={(e) => setLightLevel(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="">Lumière — niveau</option>
                  <option value="low">Faible</option>
                  <option value="medium">Moyen</option>
                  <option value="high">Élevé</option>
                </select>
                <select value={lightLabelKey} onChange={(e) => setLightLabelKey(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="">Lumière — libellé</option>
                  {LIGHT_LABELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>

                <select value={wateringLevel} onChange={(e) => setWateringLevel(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="">Arrosage — niveau</option>
                  <option value="low">Faible</option>
                  <option value="medium">Moyen</option>
                  <option value="high">Élevé</option>
                </select>
                <select value={wateringLabelKey} onChange={(e) => setWateringLabelKey(e.target.value)} className="border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="">Arrosage — libellé</option>
                  {WATERING_LABELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>

                <select value={careLevel} onChange={(e) => setCareLevel(e.target.value)} className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm bg-white">
                  <option value="">Entretien</option>
                  <option value="easy">Facile</option>
                  <option value="moderate">Modéré</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
            </div>

            {/* Contenu éditorial FR */}
            <div className="mt-5 border-t border-outline-variant/50 pt-4">
              <p className="text-[10px] uppercase tracking-wide text-on-surface-variant mb-3">
                Contenu éditorial (FR)
              </p>
              <div className="grid grid-cols-1 gap-3">
                <textarea
                  value={fr.heroDescription}
                  onChange={setFrField("heroDescription")}
                  placeholder="Description héro"
                  rows={2}
                  className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                />
                <input
                  value={fr.storyTitle}
                  onChange={setFrField("storyTitle")}
                  placeholder="Titre de l'histoire"
                  className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                <textarea
                  value={fr.storyParagraph1}
                  onChange={setFrField("storyParagraph1")}
                  placeholder="Paragraphe 1"
                  rows={2}
                  className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                />
                <textarea
                  value={fr.storyParagraph2}
                  onChange={setFrField("storyParagraph2")}
                  placeholder="Paragraphe 2"
                  rows={2}
                  className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                />
                <input
                  value={fr.quote}
                  onChange={setFrField("quote")}
                  placeholder="Citation"
                  className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />
                {[1, 2, 3].map((n) => (
                  <div key={n} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      value={fr[`tip${n}Title`]}
                      onChange={setFrField(`tip${n}Title`)}
                      placeholder={`Astuce ${n} — titre`}
                      className="border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    />
                    <textarea
                      value={fr[`tip${n}Body`]}
                      onChange={setFrField(`tip${n}Body`)}
                      placeholder={`Astuce ${n} — texte`}
                      rows={2}
                      className="md:col-span-2 border border-outline-variant px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="text-xs text-red-700 mt-3">{error}</p>}

            <div className="flex gap-2 mt-5">
              <button
                type="button"
                disabled={busy}
                onClick={save}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white text-[11px] uppercase tracking-wide disabled:opacity-50"
              >
                {busy ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Enregistrer
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={closeEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-wide"
              >
                <X size={13} /> Annuler
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ── Ligne compacte ──
  return (
    <div className={`flex items-center justify-between gap-4 px-5 py-4 ${suspect ? "border-l-2 border-amber-500" : ""}`}>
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
          <p className="font-medium text-primary truncate">
            {plant.name}
            {plant.nameAr && (
              <span
                dir="rtl"
                lang="ar"
                className="ms-2 font-normal text-on-surface-variant"
              >
                {plant.nameAr}
              </span>
            )}
          </p>
          <p className="text-xs text-on-surface-variant">
            {plant.category === "indoor" ? "Intérieur" : plant.category === "outdoor" ? "Extérieur" : plant.category === "edible" ? "Potager" : "—"}
            {plant.offersCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1">
                <Store size={11} /> {plant.offersCount}
              </span>
            )}
            {plant.createdBy && <span className="ml-2">· {plant.createdBy}</span>}
            {!plant.nameAr && <span className="ml-2 text-amber-700">· nom AR manquant</span>}
            {plant.status === "pending" && <span className="ml-2 text-amber-700">· retiré</span>}
            {suspect && <span className="ml-2 text-amber-700">· doublon probable</span>}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button type="button" disabled={busy} onClick={quickToggleStatus} title={plant.status === "published" ? "Retirer du public" : "Publier"} className="inline-flex items-center justify-center w-9 h-9 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low disabled:opacity-50">
          {plant.status === "published" ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
        <MergePlantsDialog compact source={plant} />
        <button type="button" onClick={openEdit} title="Modifier" className="inline-flex items-center justify-center w-9 h-9 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low">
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
  const [query, setQuery] = useState("");
  const [onlyDuplicates, setOnlyDuplicates] = useState(false);

  // Ids des plantes qui partagent leur signature avec au moins une autre.
  const suspects = useMemo(() => {
    const groups = new Map();
    for (const p of plants || []) {
      const key = dupKey(p.name);
      if (!key) continue;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p._id);
    }
    const ids = new Set();
    for (const list of groups.values()) {
      if (list.length > 1) list.forEach((id) => ids.add(id));
    }
    return ids;
  }, [plants]);

  const filtered = useMemo(() => {
    const base = onlyDuplicates
      ? (plants || []).filter((p) => suspects.has(p._id))
      : plants || [];

    const raw = query.trim();
    const q = raw.toLowerCase();
    if (!q) {
      // En vue doublons, on regroupe les fiches jumelles côte à côte.
      return onlyDuplicates
        ? [...base].sort((a, b) => dupKey(a.name).localeCompare(dupKey(b.name)))
        : base;
    }
    return base.filter((p) =>
      p.name?.toLowerCase().includes(q) ||
      p.nameAr?.includes(raw) ||
      p.slug?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
    );
  }, [plants, query, onlyDuplicates, suspects]);

  return (
    <div>
      {/* Barre de recherche */}
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une plante (nom FR ou AR, slug, catégorie)…"
          className="w-full pl-10 pr-4 py-3 border border-outline-variant bg-white text-sm focus:outline-none focus:border-primary"
        />
      </div>

      {/* Filtre doublons */}
      {suspects.size > 0 && (
        <button
          type="button"
          onClick={() => setOnlyDuplicates((v) => !v)}
          aria-pressed={onlyDuplicates}
          className={
            "inline-flex items-center gap-2 px-3 py-2 mb-5 text-[11px] uppercase tracking-[0.14em] border transition-colors " +
            (onlyDuplicates
              ? "bg-amber-600 text-white border-amber-600"
              : "border-amber-300 text-amber-700 hover:bg-amber-50")
          }
        >
          <Copy size={13} />
          {onlyDuplicates
            ? "Voir toute la collection"
            : `${suspects.size} doublon${suspects.size > 1 ? "s" : ""} probable${suspects.size > 1 ? "s" : ""}`}
        </button>
      )}

      {onlyDuplicates && (
        <p className="text-xs text-on-surface-variant mb-4 -mt-2">
          Fiches dont les deux premiers mots du nom se recoupent. À vérifier une
          par une : ce sont des candidates, pas une certitude.
        </p>
      )}

      {!filtered.length ? (
        <p className="text-on-surface-variant py-12">
          {query ? "Aucune plante ne correspond." : "Aucune plante."}
        </p>
      ) : (
        <div className="border border-outline-variant bg-white divide-y divide-outline-variant/50">
          {filtered.map((p) => (
            <PlantRow key={p._id} plant={p} suspect={suspects.has(p._id)} />
          ))}
        </div>
      )}
    </div>
  );
}