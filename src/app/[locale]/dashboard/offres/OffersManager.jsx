"use client";

// src/app/[locale]/dashboard/offres/OffersManager.jsx
// Gère l'affichage et les actions sur les offres ET les accessoires d'une
// pépinière.
//   - Liste des offres existantes (stock on/off, modifier, supprimer)
//   - Liste des accessoires (stock on/off, modifier, supprimer)
//   - Formulaire d'ajout (plante du catalogue / plante absente / accessoire)
// Tout passe par les routes API protégées ; les listes se mettent à jour
// localement après chaque action.

import { useState } from "react";
import { Trash2, Plus, Package, PackageX, Pencil } from "lucide-react";
import OfferImageUpload from "./OfferImageUpload";
import NewPlantForm from "./NewPlantForm";
import AccessoryForm from "./AccessoryForm";
import EditDialog from "./EditDialog";

export default function OffersManager({
  nurseryId,
  initialOffers,
  initialAccessories = [],
  plants,
}) {
  const [offers, setOffers] = useState(initialOffers);
  const [accessories, setAccessories] = useState(initialAccessories);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  // Élément en cours d'édition : { type: "offer" | "accessory", item }
  const [editing, setEditing] = useState(null);

  // Formulaire d'ajout d'offre (plante du catalogue)
  const [plantId, setPlantId] = useState("");
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");
  const [inStock, setInStock] = useState(true);
  const [adding, setAdding] = useState(false);

  // Mode d'ajout : "catalog" (plante existante), "new" (plante absente)
  // ou "accessory" (pot, terreau…).
  const [mode, setMode] = useState("catalog");

  const addOffer = async (e) => {
    e.preventDefault();
    setError("");
    if (!plantId || !size.trim() || price === "") {
      setError("Choisis une plante, une taille et un prix.");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/nursery/offers/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nurseryId,
          plantId,
          size: size.trim(),
          price: Number(price),
          inStock,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ajout impossible.");
        return;
      }
      // Ajoute la nouvelle offre en tête de liste.
      const plantName = plants.find((p) => p.id === plantId)?.name || "—";
      setOffers((prev) => [
        {
          _id: data.offerId,
          size: size.trim(),
          price: Number(price),
          inStock,
          plantId,
          plantName,
        },
        ...prev,
      ]);
      // Reset partiel (on garde la plante pour ajouter une autre taille vite).
      setSize("");
      setPrice("");
      setInStock(true);
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setAdding(false);
    }
  };

  // ── Actions sur une offre (plante) ──
  const act = async (offerId, action) => {
    setError("");
    setBusyId(offerId);
    try {
      const res = await fetch("/api/nursery/offers/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Action impossible.");
        return;
      }
      if (action === "delete") {
        setOffers((prev) => prev.filter((o) => o._id !== offerId));
      } else if (action === "toggleStock") {
        setOffers((prev) =>
          prev.map((o) =>
            o._id === offerId ? { ...o, inStock: data.inStock } : o
          )
        );
      }
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setBusyId(null);
    }
  };

  // ── Actions sur un accessoire ──
  const actAccessory = async (accessoryId, action) => {
    setError("");
    setBusyId(accessoryId);
    try {
      const res = await fetch("/api/nursery/accessories/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessoryId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Action impossible.");
        return;
      }
      if (action === "delete") {
        setAccessories((prev) => prev.filter((a) => a._id !== accessoryId));
      } else if (action === "toggleStock") {
        setAccessories((prev) =>
          prev.map((a) =>
            a._id === accessoryId ? { ...a, inStock: data.inStock } : a
          )
        );
      }
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setBusyId(null);
    }
  };

  // ── Enregistrement d'une modification (depuis la modale) ──
  const applyEdit = (updated) => {
    if (editing?.type === "accessory") {
      setAccessories((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
    } else {
      setOffers((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
    }
  };

  // Libellés lisibles pour les catégories d'accessoires.
  const ACC_LABELS = {
    pot: "Pot",
    soil: "Terreau / Substrat",
    fertilizer: "Engrais",
    tool: "Outil",
    other: "Accessoire",
  };

  const iconBtn =
    "inline-flex items-center justify-center w-8 h-8 border border-outline-variant text-on-surface-variant hover:bg-surface-container-low transition disabled:opacity-50";

  return (
    <div className="flex flex-col gap-10">
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {/* ── Offres existantes (plantes) ── */}
      <section>
        <h2 className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-4">
          Offres en ligne
        </h2>

        {offers.length === 0 ? (
          <p className="text-on-surface-variant text-sm border border-outline-variant bg-white p-6">
            Aucune offre pour l&apos;instant. Ajoute ta première ci-dessous.
          </p>
        ) : (
          <div className="border border-outline-variant bg-white divide-y divide-outline-variant/50">
            {offers.map((o) => (
              <div
                key={o._id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <OfferImageUpload
                    offerId={o._id}
                    currentUrl={o.offerImageUrl}
                    onUploaded={(url) =>
                      setOffers((prev) =>
                        prev.map((x) =>
                          x._id === o._id ? { ...x, offerImageUrl: url } : x
                        )
                      )
                    }
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-primary truncate">
                      {o.plantName}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      {o.size} · {o.price} DT
                      {o.pending && (
                        <span className="ml-2 text-[10px] uppercase tracking-wide text-amber-700">
                          · en validation
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === o._id}
                    onClick={() => act(o._id, "toggleStock")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] border transition disabled:opacity-50 ${
                      o.inStock
                        ? "border-on-tertiary-container/40 text-on-tertiary-container"
                        : "border-outline-variant text-on-surface-variant"
                    }`}
                  >
                    {o.inStock ? (
                      <>
                        <Package size={13} /> En stock
                      </>
                    ) : (
                      <>
                        <PackageX size={13} /> Épuisé
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === o._id}
                    onClick={() => setEditing({ type: "offer", item: o })}
                    aria-label="Modifier l'offre"
                    className={iconBtn}
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    type="button"
                    disabled={busyId === o._id}
                    onClick={() => act(o._id, "delete")}
                    aria-label="Supprimer l'offre"
                    className={iconBtn}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Accessoires en ligne ── */}
      <section>
        <h2 className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-4">
          Accessoires en ligne
        </h2>

        {accessories.length === 0 ? (
          <p className="text-on-surface-variant text-sm border border-outline-variant bg-white p-6">
            Aucun accessoire pour l&apos;instant. Ajoute pots, terreau, engrais…
            depuis le formulaire ci-dessous.
          </p>
        ) : (
          <div className="border border-outline-variant bg-white divide-y divide-outline-variant/50">
            {accessories.map((a) => (
              <div
                key={a._id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg overflow-hidden border border-outline-variant bg-surface-container-low shrink-0 flex items-center justify-center text-on-surface-variant/40">
                    {a.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.imageUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package size={15} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-primary truncate">{a.name}</p>
                    <p className="text-xs text-on-surface-variant">
                      {ACC_LABELS[a.category] || a.category} · {a.price} DT
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === a._id}
                    onClick={() => actAccessory(a._id, "toggleStock")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] border transition disabled:opacity-50 ${
                      a.inStock
                        ? "border-on-tertiary-container/40 text-on-tertiary-container"
                        : "border-outline-variant text-on-surface-variant"
                    }`}
                  >
                    {a.inStock ? (
                      <>
                        <Package size={13} /> En stock
                      </>
                    ) : (
                      <>
                        <PackageX size={13} /> Épuisé
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === a._id}
                    onClick={() => setEditing({ type: "accessory", item: a })}
                    aria-label="Modifier l'accessoire"
                    className={iconBtn}
                  >
                    <Pencil size={14} />
                  </button>

                  <button
                    type="button"
                    disabled={busyId === a._id}
                    onClick={() => actAccessory(a._id, "delete")}
                    aria-label="Supprimer l'accessoire"
                    className={iconBtn}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Ajouter une offre ou un accessoire ── */}
      <section>
        <h2 className="font-label-sm text-[11px] uppercase tracking-[0.16em] text-secondary mb-4">
          Ajouter
        </h2>

        {/* Bascule : plante du catalogue / plante absente / accessoire */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            onClick={() => setMode("catalog")}
            className={`px-4 py-2 text-[11px] uppercase tracking-[0.12em] border transition ${
              mode === "catalog"
                ? "bg-primary text-white border-primary"
                : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            Plante du catalogue
          </button>
          <button
            type="button"
            onClick={() => setMode("new")}
            className={`px-4 py-2 text-[11px] uppercase tracking-[0.12em] border transition ${
              mode === "new"
                ? "bg-primary text-white border-primary"
                : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            Plante absente
          </button>
          <button
            type="button"
            onClick={() => setMode("accessory")}
            className={`px-4 py-2 text-[11px] uppercase tracking-[0.12em] border transition ${
              mode === "accessory"
                ? "bg-primary text-white border-primary"
                : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            Accessoire
          </button>
        </div>

        {mode === "accessory" ? (
          <AccessoryForm
            nurseryId={nurseryId}
            onCreated={(accessory) => {
              setAccessories((prev) => [accessory, ...prev]);
            }}
          />
        ) : mode === "new" ? (
          <NewPlantForm
            nurseryId={nurseryId}
            onCreated={(offer) => {
              setOffers((prev) => [offer, ...prev]);
              setMode("catalog");
            }}
          />
        ) : (
          <form
            onSubmit={addOffer}
            className="border border-outline-variant bg-white p-6 flex flex-col gap-4"
          >
            <div>
              <label
                htmlFor="plant"
                className="block text-sm text-on-surface-variant mb-1.5"
              >
                Plante
              </label>
              <select
                id="plant"
                value={plantId}
                onChange={(e) => setPlantId(e.target.value)}
                className="w-full border border-outline-variant px-4 py-3 bg-white focus:outline-none focus:border-primary transition-colors"
              >
                <option value="">— Choisir une plante —</option>
                {plants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="size"
                  className="block text-sm text-on-surface-variant mb-1.5"
                >
                  Taille
                </label>
                <input
                  id="size"
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="Pot 20cm, Grand…"
                  className="w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label
                  htmlFor="price"
                  className="block text-sm text-on-surface-variant mb-1.5"
                >
                  Prix (DT)
                </label>
                <input
                  id="price"
                  type="number"
                  min="0"
                  step="0.5"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="35"
                  className="w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              Disponible en stock
            </label>

            <button
              type="submit"
              disabled={adding}
              className="mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.16em] hover:opacity-90 transition disabled:opacity-50"
            >
              {adding ? (
                "Ajout…"
              ) : (
                <>
                  <Plus size={15} /> Ajouter l&apos;offre
                </>
              )}
            </button>

            <p className="text-xs text-on-surface-variant/70">
              Astuce : pour plusieurs tailles d&apos;une même plante, ajoute une
              offre par taille (la plante reste sélectionnée).
            </p>
          </form>
        )}
      </section>

      {/* ── Modale de modification ── */}
      {editing && (
        <EditDialog
          item={editing.item}
          type={editing.type}
          onClose={() => setEditing(null)}
          onSaved={applyEdit}
        />
      )}
    </div>
  );
}