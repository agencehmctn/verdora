"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";

// Bouton « Ajouter au panier » pour une offre (plante + prix d'une pépinière).
// Gère le cas mono-pépinière : si le panier appartient à une autre pépinière,
// on demande confirmation avant de le remplacer.
//
// Props :
//   nurseryId : id de la pépinière (local ou Sanity)
//   nursery   : infos minimales { id, name, nameAr, whatsapp } à mémoriser
//   offer     : { price, size, inStock, offerImageUrl, ... }
//   plant     : { id, name, image, imageUrl }
export default function AddToCartButton({ nurseryId, nursery, offer, plant }) {
  const t = useTranslations("Cart");
  const { cart, addItem, isInCart } = useCart();
  const [showConflict, setShowConflict] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const inCart = isInCart(plant.id);
  // En stock par défaut si le champ est absent (offres Sanity sans inStock)
  const available = offer.inStock ?? true;
  const disabled = !available;

  const item = {
    plantId: plant.id,
    name: plant.name,
    price: offer.price,
    image: plant.image, // nom de fichier local éventuel
    // URL absolue (Sanity) prioritaire si présente, sinon image plante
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

      {/* Mini-dialogue de conflit (autre pépinière) */}
      {showConflict && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-6"
          onClick={() => setShowConflict(false)}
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
                onClick={() => setShowConflict(false)}
                className="flex-1 px-4 py-2.5 border border-outline-variant text-on-surface-variant text-sm rounded-full hover:bg-surface-container-low transition-all"
              >
                {t("conflictKeep")}
              </button>
              <button
                type="button"
                onClick={handleForce}
                className="flex-1 px-4 py-2.5 bg-on-tertiary-container text-white text-sm rounded-full hover:brightness-110 transition-all"
              >
                {t("conflictReplace")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}