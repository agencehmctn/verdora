"use client";

// src/app/[locale]/dashboard/collection/MergePlantsDialog.jsx
// Fusion de deux plantes (admin). Utilisable depuis la Collection et
// depuis la file de validation : on part d'une plante (`source`), on
// cherche son doublon, on désigne celle qui reste, on lit le plan de
// fusion, on confirme.
//
// Rien n'est écrit avant la confirmation : chaque changement d'option
// relance un appel `preview` qui ne fait que décrire ce qui se passera.

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  GitMerge, Search, Loader2, ArrowRight, AlertTriangle, Check, X, Store,
} from "lucide-react";

const STATUS_LABEL = { published: "Publiée", pending: "En attente", merged: "Fusionnée" };

export default function MergePlantsDialog({ source, onMerged, compact = false }) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [other, setOther] = useState(null);
  const [keepId, setKeepId] = useState(null);

  const [fillGaps, setFillGaps] = useState(true);
  const [mode, setMode] = useState("archive");
  const [dedupeOffers, setDedupeOffers] = useState(false);

  const [plan, setPlan] = useState(null);
  const [planning, setPlanning] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setResults([]);
    setOther(null);
    setKeepId(null);
    setPlan(null);
    setConfirming(false);
    setError("");
    setDone(null);
  }, []);

  // Échap ferme le dialogue.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Suggestions dès l'ouverture, puis recherche à la frappe.
  useEffect(() => {
    if (!open || other) return;
    const term = query.trim();
    const url = term
      ? `/api/admin/plants/search?q=${encodeURIComponent(term)}&exclude=${encodeURIComponent(source._id)}`
      : `/api/admin/plants/search?like=${encodeURIComponent(source.name || "")}&exclude=${encodeURIComponent(source._id)}`;

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(url);
        const data = await res.json();
        if (!cancelled) setResults(data.plants || []);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, term ? 250 : 0);

    return () => { cancelled = true; clearTimeout(timer); };
  }, [open, query, other, source._id, source.name]);

  // Plan de fusion, recalculé à chaque changement d'option.
  useEffect(() => {
    if (!other || !keepId) { setPlan(null); return; }
    const dropId = keepId === source._id ? other._id : source._id;

    let cancelled = false;
    setPlanning(true);
    setError("");
    (async () => {
      try {
        const res = await fetch("/api/admin/plants/merge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keepId, dropId, preview: true, mode, fillGaps, dedupeOffers }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) { setError(data.error || "Plan indisponible."); setPlan(null); return; }
        setPlan(data.plan);
      } catch {
        if (!cancelled) setError("Serveur injoignable.");
      } finally {
        if (!cancelled) setPlanning(false);
      }
    })();

    return () => { cancelled = true; };
  }, [other, keepId, mode, fillGaps, dedupeOffers, source._id]);

  const pick = (p) => {
    setOther(p);
    setConfirming(false);
    // Par défaut on conserve la plante déjà publiée, sinon celle qui a le
    // plus d'offres. C'est modifiable juste après.
    const sourcePublished = source.status === "published";
    const otherPublished = p.status === "published";
    if (sourcePublished !== otherPublished) {
      setKeepId(sourcePublished ? source._id : p._id);
    } else {
      setKeepId((p.offersCount || 0) > (source.offersCount || 0) ? p._id : source._id);
    }
  };

  const merge = async () => {
    if (!plan) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/plants/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keepId: plan.keep._id,
          dropId: plan.drop._id,
          mode, fillGaps, dedupeOffers,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "La fusion a échoué."); return; }
      setDone(data);
      onMerged?.(data);
      router.refresh();
    } catch {
      setError("Serveur injoignable.");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Fusionner avec une autre plante"
        className={
          compact
            ? "inline-flex items-center justify-center w-9 h-9 border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary transition-colors"
            : "inline-flex items-center gap-2 px-4 py-2.5 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.14em] hover:border-primary hover:text-primary transition-colors"
        }
      >
        <GitMerge size={14} />
        {!compact && "Fusionner"}
      </button>
    );
  }

  const dropSide = plan?.drop;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fusionner deux plantes"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 py-10"
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      <div className="w-full max-w-2xl bg-white border border-outline-variant shadow-2xl">
        <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-outline-variant">
          <div>
            <h2 className="font-headline-md text-[1.15rem] font-light text-primary flex items-center gap-2">
              <GitMerge size={17} /> Fusionner deux plantes
            </h2>
            <p className="text-xs text-on-surface-variant mt-1">
              Les offres du doublon rejoignent la plante conservée. Aucune offre de
              pépinière n&apos;est perdue.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            className="shrink-0 inline-flex items-center justify-center w-8 h-8 border border-outline-variant text-on-surface-variant hover:text-primary"
            aria-label="Fermer"
          >
            <X size={15} />
          </button>
        </header>

        <div className="px-6 py-5">
          {done ? (
            <div className="flex flex-col gap-4">
              <p className="flex items-start gap-2 text-sm text-primary">
                <Check size={16} className="mt-0.5 shrink-0" />
                <span>
                  <strong>{done.keep.name}</strong> conservée
                  {done.moved > 0 && <> · {done.moved} offre{done.moved > 1 ? "s" : ""} déplacée{done.moved > 1 ? "s" : ""}</>}
                  {done.filled?.length > 0 && <> · {done.filled.length} champ{done.filled.length > 1 ? "s" : ""} complété{done.filled.length > 1 ? "s" : ""}</>}
                  {done.mode === "archive"
                    ? <> · <strong>{done.drop.name}</strong> archivée</>
                    : <> · <strong>{done.drop.name}</strong> supprimée</>}
                </span>
              </p>
              {done.conflicts?.length > 0 && (
                <p className="text-xs text-amber-700 border border-amber-200 bg-amber-50 p-3">
                  {done.conflicts.length} offre{done.conflicts.length > 1 ? "s" : ""} en double
                  (même pépinière, même taille) sur la plante conservée. À arbitrer dans
                  la fiche de la pépinière.
                </p>
              )}
              <button
                type="button"
                onClick={close}
                className="self-start px-4 py-2.5 bg-primary text-white text-[11px] uppercase tracking-[0.14em]"
              >
                Terminer
              </button>
            </div>
          ) : !other ? (
            <>
              <label className="block text-[10px] uppercase tracking-wide text-on-surface-variant mb-2">
                Chercher le doublon
              </label>
              <div className="relative mb-4">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Nom FR ou AR — suggestions pour « ${source.name} »`}
                  className="w-full pl-10 pr-4 py-3 border border-outline-variant text-sm focus:outline-none focus:border-primary"
                />
              </div>

              {searching ? (
                <p className="flex items-center gap-2 text-sm text-on-surface-variant py-6">
                  <Loader2 size={15} className="animate-spin" /> Recherche…
                </p>
              ) : results.length === 0 ? (
                <p className="text-sm text-on-surface-variant py-6">
                  Aucune plante ne correspond. Essaie un autre mot du nom.
                </p>
              ) : (
                <ul className="border border-outline-variant divide-y divide-outline-variant/50 max-h-80 overflow-y-auto">
                  {results.map((p) => (
                    <li key={p._id}>
                      <button
                        type="button"
                        onClick={() => pick(p)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-container-low transition-colors"
                      >
                        <span className="w-10 h-10 shrink-0 overflow-hidden rounded bg-surface-container-low border border-outline-variant">
                          {p.imageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.imageUrl} alt="" className="w-full h-full object-cover" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm text-primary truncate">
                            {p.name}
                            {p.nameAr && (
                              <span dir="rtl" lang="ar" className="ms-2 text-on-surface-variant">{p.nameAr}</span>
                            )}
                          </span>
                          <span className="block text-xs text-on-surface-variant">
                            {STATUS_LABEL[p.status] || p.status}
                            {" · "}
                            {p.offersCount} offre{p.offersCount > 1 ? "s" : ""}
                            {p.createdBy && ` · créée par ${p.createdBy}`}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <>
              {/* Choix de la plante conservée */}
              <p className="text-[10px] uppercase tracking-wide text-on-surface-variant mb-3">
                Laquelle reste au catalogue ?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {[source, other].map((p) => {
                  const selected = keepId === p._id;
                  return (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => { setKeepId(p._id); setConfirming(false); }}
                      aria-pressed={selected}
                      className={
                        "text-left p-4 border transition-colors " +
                        (selected
                          ? "border-primary bg-surface-container-low"
                          : "border-outline-variant hover:border-primary/60")
                      }
                    >
                      <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide mb-2">
                        <span className={selected ? "text-primary" : "text-on-surface-variant"}>
                          {selected ? "Conservée" : "Absorbée"}
                        </span>
                      </span>
                      <span className="block text-sm text-primary break-words">{p.name}</span>
                      {p.nameAr && (
                        <span dir="rtl" lang="ar" className="block text-sm text-on-surface-variant">{p.nameAr}</span>
                      )}
                      <span className="mt-2 flex items-center gap-1.5 text-xs text-on-surface-variant">
                        <Store size={12} />
                        {p.offersCount ?? "?"} offre{(p.offersCount ?? 0) > 1 ? "s" : ""}
                        {" · "}{STATUS_LABEL[p.status] || p.status}
                      </span>
                      {p.slug && (
                        <span className="mt-1 block text-[11px] text-on-surface-variant/70 truncate">
                          /plant/{p.slug}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Options */}
              <div className="flex flex-col gap-2.5 mb-5 text-sm text-on-surface-variant">
                <label className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1" checked={fillGaps} onChange={(e) => { setFillGaps(e.target.checked); setConfirming(false); }} />
                  <span>
                    Compléter les champs vides de la plante conservée depuis l&apos;autre
                    <span className="block text-xs text-on-surface-variant/70">
                      Nom arabe, origine, entretien, photo, textes — jamais d&apos;écrasement.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1" checked={dedupeOffers} onChange={(e) => { setDedupeOffers(e.target.checked); setConfirming(false); }} />
                  <span>
                    Supprimer les offres en double (même pépinière, même taille)
                    <span className="block text-xs text-on-surface-variant/70">
                      La moins chère est conservée. Sinon les deux offres restent.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1" checked={mode === "delete"} onChange={(e) => { setMode(e.target.checked ? "delete" : "archive"); setConfirming(false); }} />
                  <span>
                    Supprimer définitivement le doublon
                    <span className="block text-xs text-on-surface-variant/70">
                      Par défaut il est archivé (status « merged ») et reste traçable.
                    </span>
                  </span>
                </label>
              </div>

              {/* Plan de fusion */}
              <div className="border border-outline-variant bg-surface-container-low p-4 mb-4">
                {planning ? (
                  <p className="flex items-center gap-2 text-sm text-on-surface-variant">
                    <Loader2 size={14} className="animate-spin" /> Calcul du plan…
                  </p>
                ) : plan ? (
                  <ul className="text-sm text-on-surface-variant flex flex-col gap-1.5">
                    <li className="flex items-center gap-2 text-primary">
                      <ArrowRight size={14} className="shrink-0" />
                      {plan.offersToMove} offre{plan.offersToMove > 1 ? "s" : ""} déplacée{plan.offersToMove > 1 ? "s" : ""} vers <strong>{plan.keep.name}</strong>
                    </li>
                    <li className="flex items-center gap-2">
                      <ArrowRight size={14} className="shrink-0" />
                      {plan.gaps.length} champ{plan.gaps.length > 1 ? "s" : ""} complété{plan.gaps.length > 1 ? "s" : ""}
                      {plan.gaps.length > 0 && (
                        <span className="text-xs text-on-surface-variant/70 truncate">
                          ({plan.gaps.slice(0, 4).join(", ")}{plan.gaps.length > 4 ? "…" : ""})
                        </span>
                      )}
                    </li>
                    <li className="flex items-center gap-2">
                      <ArrowRight size={14} className="shrink-0" />
                      <strong>{plan.drop.name}</strong> {plan.mode === "delete" ? "supprimée" : "archivée"}
                      {plan.drop.status === "published" && plan.mode === "delete" && (
                        <span className="text-amber-700 text-xs">— son URL publique deviendra 404</span>
                      )}
                    </li>
                    {plan.offersToDelete > 0 && (
                      <li className="flex items-center gap-2 text-red-700">
                        <AlertTriangle size={14} className="shrink-0" />
                        {plan.offersToDelete} offre{plan.offersToDelete > 1 ? "s" : ""} supprimée{plan.offersToDelete > 1 ? "s" : ""}
                      </li>
                    )}
                    {plan.conflicts.length > 0 && !dedupeOffers && (
                      <li className="flex items-start gap-2 text-amber-700">
                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                        <span>
                          {plan.conflicts.length} pépinière{plan.conflicts.length > 1 ? "s vendront" : " vendra"} deux fois la même taille :
                          {" "}
                          {plan.conflicts.map((c) => `${c.nurseryName} (${c.size})`).join(", ")}
                        </span>
                      </li>
                    )}
                    {plan.blockingRefs.length > 0 && mode === "delete" && (
                      <li className="flex items-start gap-2 text-red-700">
                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                        {plan.blockingRefs.length} autre{plan.blockingRefs.length > 1 ? "s documents référencent" : " document référence"} ce doublon : la suppression sera refusée, choisis l&apos;archivage.
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="text-sm text-on-surface-variant">Plan indisponible.</p>
                )}
              </div>

              {error && <p role="alert" className="text-xs text-red-700 mb-3">{error}</p>}

              <div className="flex flex-wrap gap-2">
                {confirming ? (
                  <button
                    type="button"
                    disabled={busy || !plan}
                    onClick={merge}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-red-700 text-white text-[11px] uppercase tracking-[0.14em] disabled:opacity-50"
                  >
                    {busy ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    Confirmer la fusion
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!plan || planning}
                    onClick={() => setConfirming(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white text-[11px] uppercase tracking-[0.14em] disabled:opacity-50"
                  >
                    <GitMerge size={13} /> Fusionner
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => { setOther(null); setPlan(null); setConfirming(false); setError(""); }}
                  className="px-4 py-2.5 border border-outline-variant text-on-surface-variant text-[11px] uppercase tracking-[0.14em]"
                >
                  Changer de plante
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}