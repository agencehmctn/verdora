"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "verdora-cookie-consent";
const CONSENT_VERSION = 1;

/**
 * Gère le consentement cookies (nécessaires / analytics / marketing).
 * Persisté dans localStorage. Émet un event "verdora:consent" à chaque mise à jour
 * pour que d'autres scripts (analytics, pixels) puissent réagir.
 */
export function useCookieConsent() {
  const [consent, setConsent] = useState(null); // null = pas encore chargé
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.version === CONSENT_VERSION) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setConsent(parsed.prefs);
        }
      }
    } catch {
      // localStorage indisponible (mode privé) — on affichera la bannière.
    }
    setReady(true);
  }, []);

  const persist = useCallback((prefs) => {
    const payload = { version: CONSENT_VERSION, prefs, date: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* no-op */
    }
    setConsent(prefs);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("verdora:consent", { detail: prefs }));
    }
  }, []);

  const acceptAll = useCallback(
    () => persist({ necessary: true, analytics: true, marketing: true }),
    [persist]
  );
  const rejectAll = useCallback(
    () => persist({ necessary: true, analytics: false, marketing: false }),
    [persist]
  );
  const savePreferences = useCallback(
    (prefs) => persist({ ...prefs, necessary: true }),
    [persist]
  );
  const reopen = useCallback(() => setConsent(null), []);

  return {
    ready,
    consent,
    hasConsented: consent !== null,
    acceptAll,
    rejectAll,
    savePreferences,
    reopen,
  };
}