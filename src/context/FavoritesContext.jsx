"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";

const FavoritesContext = createContext(null);

const STORAGE_KEY = "botanica_favorites";

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState({});
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage once on mount (client only)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setFavorites(JSON.parse(stored));
    } catch (_) {}
    setHydrated(true);
  }, []);

  // Persist to localStorage on every change (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (_) {}
  }, [favorites, hydrated]);

  const toggle = useCallback((id) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const isFavorite = useCallback((id) => !!favorites[id], [favorites]);

  const favoriteCount = Object.values(favorites).filter(Boolean).length;

  return (
    <FavoritesContext.Provider value={{ favorites, toggle, isFavorite, favoriteCount }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used inside FavoritesProvider");
  return ctx;
}