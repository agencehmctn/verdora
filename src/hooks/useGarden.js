// src/hooks/useGarden.js
"use client";
import { useState, useEffect, useCallback } from "react";
import {
  getGarden,
  addToGarden,
  removeFromGarden,
  markWatered,
  setInterval as setEntryInterval,
} from "@/lib/garden-storage";

export function useGarden() {
  const [garden, setGarden] = useState([]);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => setGarden(getGarden()), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    setReady(true);
    const onChange = () => refresh();
    window.addEventListener("verdora-garden-change", onChange);
    window.addEventListener("storage", onChange); // autres onglets
    return () => {
      window.removeEventListener("verdora-garden-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

  return {
    garden,
    ready,
    count: garden.length,
    add: (payload) => setGarden(addToGarden(payload)),
    remove: (id) => setGarden(removeFromGarden(id)),
    water: (id) => setGarden(markWatered(id)),
    updateInterval: (id, days) => setGarden(setEntryInterval(id, days)),
  };
}