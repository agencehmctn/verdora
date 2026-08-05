"use client";

// ─────────────────────────────────────────────────────────────
// Contexte Panier (démo) — mono-pépinière, persistant localStorage
//
// Règle clé : le panier ne contient des plantes que d'UNE SEULE
// pépinière. Ajouter une plante d'une autre pépinière demande
// d'abord à vider le panier (géré dans AddToCartButton).
//
// ⚠️ Identité d'une ligne : `lineId`, JAMAIS `plantId`.
//    Une même plante peut être vendue en plusieurs offres par la même
//    pépinière — pot 20 cm à 35 DT et pot 40 cm à 80 DT. Avec `plantId`
//    en clé, ajouter le 40 cm incrémentait la quantité du 20 cm : le
//    client commandait un grand sujet et payait le prix du petit.
//    `lineId` vaut l'_id de l'offre Sanity quand il existe, sinon
//    `plantId::taille`.
//
// Forme du state :
//   {
//     nurseryId: string|null,
//     nursery:   { id, name, nameAr, whatsapp } | null,  // infos minimales
//     items: [{ lineId, plantId, name, price, image, imageUrl, size, qty }]
//   }
//
// On stocke `nursery` directement dans le panier pour ne PAS dépendre
// d'une résolution locale (getNurseryById) : les pépinières peuvent
// venir de Sanity et avoir un id absent du tableau local.
// ─────────────────────────────────────────────────────────────

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "tn-plant-cart";

const emptyCart = { nurseryId: null, nursery: null, items: [] };

// Clé d'une ligne. Le repli reconstruit la même valeur que celle posée à
// l'ajout : les paniers déjà en localStorage, qui n'ont pas de `lineId`,
// restent donc utilisables sans être vidés.
const lineKey = (i) =>
  i?.lineId ||
  `${i?.plantId ?? ""}::${String(i?.size ?? "").trim().toLowerCase()}`;

/* Cible d'une suppression / d'un changement de quantité.
   On vise d'abord la ligne exacte. Si aucune ne correspond, on retombe
   sur le plantId — c'est ce qu'envoient les écrans écrits avant l'ajout
   du lineId, et leur intention était bien « retire cette plante ». */
const matcher = (items, key) => {
  const exact = items.some((i) => lineKey(i) === key);
  return exact ? (i) => lineKey(i) === key : (i) => i.plantId === key;
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(emptyCart);
  const [hydrated, setHydrated] = useState(false);

  // Charge depuis localStorage au montage (client only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) {
          // Normalise les anciens paniers : ni `nursery`, ni `lineId`.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setCart({
            nurseryId: parsed.nurseryId ?? null,
            nursery: parsed.nursery ?? null,
            items: parsed.items.map((i) => ({ ...i, lineId: lineKey(i) })),
          });
        }
      }
    } catch (e) {
      // localStorage indisponible ou JSON corrompu : on repart vide
      console.warn("Cart: lecture localStorage impossible", e);
    }
    setHydrated(true);
  }, []);

  // Persiste à chaque changement (après hydratation)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.warn("Cart: écriture localStorage impossible", e);
    }
  }, [cart, hydrated]);

  // Ajoute un article. `force` vide d'abord si autre pépinière.
  // `nursery` = infos minimales de la pépinière à mémoriser dans le panier.
  const addItem = useCallback(
    (nurseryId, item, { force = false, nursery = null } = {}) => {
      setCart((prev) => {
        const differentNursery =
          prev.nurseryId &&
          prev.nurseryId !== nurseryId &&
          prev.items.length > 0;

        // Conflit non résolu : on ne touche à rien, le composant gère le prompt
        if (differentNursery && !force) return prev;

        // Démarre un nouveau panier si forcé ou vide
        const base =
          differentNursery && force
            ? { nurseryId, nursery, items: [] }
            : prev;

        const key = lineKey(item);
        const line = { ...item, lineId: key };

        const existing = base.items.some((i) => lineKey(i) === key);
        const items = existing
          ? base.items.map((i) =>
              lineKey(i) === key ? { ...i, qty: i.qty + 1 } : i
            )
          : [...base.items, { ...line, qty: 1 }];

        return {
          nurseryId,
          // garde la nouvelle info pépinière, ou conserve l'existante
          nursery: nursery || prev.nursery,
          items,
        };
      });
    },
    []
  );

  // `key` : un lineId de préférence, un plantId accepté (cf. matcher).
  const removeItem = useCallback((key) => {
    setCart((prev) => {
      const hit = matcher(prev.items, key);
      const items = prev.items.filter((i) => !hit(i));
      return items.length ? { ...prev, items } : emptyCart;
    });
  }, []);

  const setQty = useCallback((key, qty) => {
    setCart((prev) => {
      const hit = matcher(prev.items, key);
      if (qty <= 0) {
        const items = prev.items.filter((i) => !hit(i));
        return items.length ? { ...prev, items } : emptyCart;
      }
      return {
        ...prev,
        items: prev.items.map((i) => (hit(i) ? { ...i, qty } : i)),
      };
    });
  }, []);

  const clear = useCallback(() => setCart(emptyCart), []);

  // Sélecteurs dérivés
  const count = cart.items.reduce((n, i) => n + i.qty, 0);
  const total = cart.items.reduce((n, i) => n + i.price * i.qty, 0);

  const value = {
    cart,
    hydrated,
    addItem,
    removeItem,
    setQty,
    clear,
    count,
    total,
    // Cette plante figure au panier, quelle que soit la taille.
    isInCart: (plantId) => cart.items.some((i) => i.plantId === plantId),
    // CETTE offre précise figure au panier.
    isLineInCart: (lineId) => cart.items.some((i) => lineKey(i) === lineId),
    lineQty: (lineId) =>
      cart.items.find((i) => lineKey(i) === lineId)?.qty ?? 0,
    lineKey,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans <CartProvider>");
  return ctx;
}