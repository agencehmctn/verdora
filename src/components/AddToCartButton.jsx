"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ShoppingBag, Check, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";

// Bouton « Ajouter au panier » pour une offre (plante + prix d'une pepiniere).
// Gere le cas mono-pepiniere : si le panier appartient a une autre pepiniere,
// on demande confirmation avant de le remplacer.
//
// L'article ajoute porte un `lineId` : une meme plante peut etre vendue en
// plusieurs tailles par la meme pepiniere, et chaque taille est une ligne
// distincte au panier, avec son prix. Sans lui, ajouter le pot 40 cm
// incrementait la quantite du pot 20 cm.
//
// Props :
//   nurseryId : id de la pepiniere (local ou Sanity)
//   nursery   : infos minimales { id, name, nameAr, whatsapp } a memoriser
//   offer     : { offerId, price, size, inStock, offerImageUrl, ... }
//   plant     : { id, name, image, imageUrl }
//   variant   : "full" (defaut, bouton large avec texte)
//               | "icon" (bouton rond icone seule, style Bloom)
export default function AddToCartButton({
  nurseryId,
  nursery,
  offer,
  plant,
  variant = "full",
}) {
  const t = useTranslations("Cart");
  const { cart, addItem, isLineInCart } = useCart();
  const [showConflict, setShowConflict] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // En stock par defaut si le champ est absent (offres Sanity sans inStock)
  const available = offer.inStock ?? true;
  const disabled = !available;
  const isIcon = variant === "icon";

  // Identite de la ligne : l'_id de l'offre Sanity quand il existe, sinon
  // plante + taille. Les accessoires passent par le second cas, leur
  // `plantId` synthetique (`acc-<id>`) suffit a les distinguer.
  const lineId =
    offer.offerId ||
    offer._id ||
    `${plant.id}::${String(offer.size ?? "").trim().toLowerCase()}`;

  // « Ajouter encore » ne vaut que pour CETTE offre : si le 20 cm est au
  // panier et qu'on regarde le 40 cm, c'est bien un nouvel article.
  const inCart = isLineInCart(lineId);

  const item = {
    lineId,
    plantId: plant.id,
    name: plant.name,
    price: offer.price,
    image: plant.image, // nom de fichier local eventuel
    // URL absolue (Sanity) prioritaire si presente, sinon image plante
    imageUrl: offer.offerImageUrl || plant.imageUrl || null,
    size: offer.size,
  };

  const handleAdd = () => {
    const conflict =
      cart.nurseryId && cart.nurseryId !== nurseryId && cart.items.length > 0;
    if (conflict) {
      setShowConflict(true);
      return;
    }
    addItem(nurseryId, item, { nursery });
    flashAdded();
  };

  const handleForce = () => {
    addItem(nurseryId, item, { force: true, nursery });
    setShowConflict(false);
    flashAdded();
  };

  const flashAdded = () => {
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  // Libelle : la taille leve l'ambiguite quand plusieurs offres coexistent.
  const actionLabel = [inCart ? t("addAnother") : t("add"), offer.size]
    .filter(Boolean)
    .join(" — ");

  // ─────────────────────────────────────────────────────────────
  // Rendu du bouton principal selon la variante.
  // ─────────────────────────────────────────────────────────────

  // Variante icone ronde (style Bloom : pastille ronde flechee/panier)
  if (isIcon) {
    if (disabled) {
      return (
        <button
          type="button"
          disabled
          aria-label={t("outOfStock")}
          title={t("outOfStock")}
          className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant/40 cursor-not-allowed"
        >
          <ShoppingBag size={17} />
        </button>
      );
    }

    return (
      <>
        <button
          type="button"
          onClick={handleAdd}
          aria-label={actionLabel}
          title={actionLabel}
          className={[
            "w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full transition-all duration-300 shadow-sm",
            justAdded
              ? "bg-green-600 text-white scale-105"
              : "bg-on-tertiary-container text-white hover:brightness-110 hover:scale-105 active:scale-95",
          ].join(" ")}
        >
          {justAdded ? (
            <Check size={18} strokeWidth={2.5} />
          ) : inCart ? (
            <Plus size={18} strokeWidth={2.5} />
          ) : (
            <ShoppingBag size={17} />
          )}
        </button>

        {showConflict && (
          <ConflictDialog
            t={t}
            onKeep={() => setShowConflict(false)}
            onReplace={handleForce}
          />
        )}
      </>
    );
  }

  // Variante pleine (defaut) — inchangee
  if (disabled) {
    return (
      <button
        type="button"
        disabled
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-surface-container-low text-on-surface-variant/50 text-sm rounded-full cursor-not-allowed"
      >
        {t("outOfStock")}
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleAdd}
        className={[
          "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm rounded-full transition-all",
          justAdded
            ? "bg-green-600 text-white"
            : inCart
            ? "bg-on-tertiary-container/10 text-on-tertiary-container hover:bg-on-tertiary-container hover:text-white"
            : "bg-on-tertiary-container text-white hover:brightness-110",
        ].join(" ")}
      >
        {justAdded ? (
          <>
            <Check size={16} />
            {t("added")}
          </>
        ) : (
          <>
            <ShoppingBag size={16} />
            {inCart ? t("addAnother") : t("add")}
          </>
        )}
      </button>

      {showConflict && (
        <ConflictDialog
          t={t}
          onKeep={() => setShowConflict(false)}
          onReplace={handleForce}
        />
      )}
    </>
  );
}

// Mini-dialogue de conflit (autre pepiniere), partage entre les variantes.
function ConflictDialog({ t, onKeep, onReplace }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-6"
      onClick={onKeep}
    >
      <div
        className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-headline-md text-lg text-primary mb-2">
          {t("conflictTitle")}
        </h3>
        <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
          {t("conflictText")}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onKeep}
            className="flex-1 px-4 py-2.5 border border-outline-variant text-on-surface-variant text-sm rounded-full hover:bg-surface-container-low transition-all"
          >
            {t("conflictKeep")}
          </button>
          <button
            type="button"
            onClick={onReplace}
            className="flex-1 px-4 py-2.5 bg-on-tertiary-container text-white text-sm rounded-full hover:brightness-110 transition-all"
          >
            {t("conflictReplace")}
          </button>
        </div>
      </div>
    </div>
  );
}