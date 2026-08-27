"use client";

// src/app/[locale]/dashboard/OrderNotifications.jsx
// Notifie en quasi temps réel l'arrivée de nouvelles commandes.
// Version SANS fichier son (bip généré via Web Audio, aucun asset requis).

import { useState, useEffect, useRef, useCallback } from "react";
import { ShoppingBag, X } from "lucide-react";

const POLL_MS = 60000; // 60 secondes : réduit fortement les invocations serveur

export default function OrderNotifications() {
  const [toasts, setToasts] = useState([]);
  const lastSeenRef = useRef(null);
  const initializedRef = useRef(false);

  const dismiss = (id) =>
    setToasts((prev) => prev.filter((t) => t._id !== id));

  // Bip court généré à la volée : pas besoin de fichier mp3.
  const playBeep = useCallback(() => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      /* audio bloqué avant interaction : on ignore */
    }
  }, []);

  const check = useCallback(async () => {
    try {
      const since = lastSeenRef.current;
      const url = since
        ? `/api/order/recent?since=${encodeURIComponent(since)}`
        : "/api/order/recent";
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return;
      const { orders } = await res.json();
      if (!orders?.length) return;

      if (!initializedRef.current) {
        lastSeenRef.current = orders[0]._createdAt;
        initializedRef.current = true;
        return;
      }

      const fresh = since
        ? orders
        : orders.filter((o) => o._createdAt > lastSeenRef.current);

      if (fresh.length) {
        lastSeenRef.current = fresh[0]._createdAt;
        setToasts((prev) => [...fresh, ...prev].slice(0, 4));
        playBeep();
        document.title = `(${fresh.length}) Nouvelle commande • Verdora`;
      }
    } catch {
      /* réseau : on réessaiera au prochain tick */
    }
  }, [playBeep]);

  useEffect(() => {
    let id = null;

    const startPolling = () => {
      if (id || document.hidden) return;
      check();
      id = setInterval(check, POLL_MS);
    };

    const stopPolling = () => {
      if (!id) return;
      clearInterval(id);
      id = null;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopPolling();
      else startPolling();
    };

    const onFocus = () => {
      if (!document.hidden) check();
    };

    startPolling();
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onFocus);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onFocus);
    };
  }, [check]);

  return (
    <div className="fixed bottom-6 end-6 z-50 flex flex-col gap-3 max-w-sm">
      {toasts.map((o) => (
        <div
          key={o._id}
          className="flex items-start gap-3 bg-white border border-outline-variant shadow-lg rounded-2xl p-4"
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <ShoppingBag size={18} className="text-primary" />
          </div>
          <div className="min-w-0 flex-grow">
            <p className="text-sm font-medium text-primary">Nouvelle commande</p>
            <p className="text-xs text-on-surface-variant truncate">
              {o.customerName} · {o.itemCount} article
              {o.itemCount > 1 ? "s" : ""} · {o.total} DT
            </p>
          </div>
          <button
            onClick={() => dismiss(o._id)}
            aria-label="Fermer"
            className="text-on-surface-variant/60 hover:text-primary shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}