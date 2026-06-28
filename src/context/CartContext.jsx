"use client";

// ─────────────────────────────────────────────────────────────
// Contexte Panier (démo) — mono-pépinière, persistant localStorage
//
// Règle clé : le panier ne contient des plantes que d'UNE SEULE
// pépinière. Ajouter une plante d'une autre pépinière demande
// d'abord à vider le panier (géré dans le composant ProductCard).
//
// Forme du state :
//   { nurseryId: string|null, items: [{ plantId, name, price, image, size, qty }] }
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

const emptyCart = { nurseryId: null, items: [] };

export function CartProvider({ children }) {
  const [cart, setCart] = useState(emptyCart);
  const [hydrated, setHydrated] = useState(false);

  // Charge depuis localStorage au montage (client only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) setCart(parsed);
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
  const addItem = useCallback((nurseryId, item, { force = false } = {}) => {
    setCart((prev) => {
      const differentNursery =
        prev.nurseryId && prev.nurseryId !== nurseryId && prev.items.length > 0;

      // Conflit non résolu : on ne touche à rien, le composant gère le prompt
      if (differentNursery && !force) return prev;

      // Démarre un nouveau panier si forcé ou vide
      const base =
        differentNursery && force ? { nurseryId, items: [] } : prev;

      const existing = base.items.find((i) => i.plantId === item.plantId);
      const items = existing
        ? base.items.map((i) =>
            i.plantId === item.plantId ? { ...i, qty: i.qty + 1 } : i
          )
        : [...base.items, { ...item, qty: 1 }];

      return { nurseryId, items };
    });
  }, []);

  const removeItem = useCallback((plantId) => {
    setCart((prev) => {
      const items = prev.items.filter((i) => i.plantId !== plantId);
      return items.length ? { ...prev, items } : emptyCart;
    });
  }, []);

  const setQty = useCallback((plantId, qty) => {
    setCart((prev) => {
      if (qty <= 0) {
        const items = prev.items.filter((i) => i.plantId !== plantId);
        return items.length ? { ...prev, items } : emptyCart;
      }
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.plantId === plantId ? { ...i, qty } : i
        ),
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
    isInCart: (plantId) => cart.items.some((i) => i.plantId === plantId),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans <CartProvider>");
  return ctx;
}
