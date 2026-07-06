"use client";

// src/app/[locale]/dashboard/pepinieres/ResetPasswordButton.jsx
// Admin : réinitialise le mot de passe d'une pépinière et affiche
// le nouveau mot de passe temporaire à transmettre.

import { useState } from "react";
import { KeyRound, Loader2, Check, X } from "lucide-react";

export default function ResetPasswordButton({ nurseryId, nurseryName }) {
  const [step, setStep] = useState("idle"); // idle | confirm | loading | done
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { email, tempPassword }

  const doReset = async () => {
    setError("");
    setStep("loading");
    try {
      const res = await fetch("/api/nursery/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nurseryId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Réinitialisation impossible.");
        setStep("confirm");
        return;
      }
      setResult({ email: data.email, tempPassword: data.tempPassword });
      setStep("done");
    } catch {
      setError("Erreur réseau. Réessayez.");
      setStep("confirm");
    }
  };

  // Résultat : nouveaux identifiants affichés.
  if (step === "done" && result) {
    return (
      <div className="mt-4 pt-4 border-t border-outline-variant/50">
        <div className="bg-primary/5 border border-primary/20 p-3">
          <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-primary mb-2">
            <KeyRound size={13} aria-hidden="true" />
            Nouveau mot de passe — à transmettre
          </p>
          <dl className="text-sm space-y-1">
            <div className="flex gap-2">
              <dt className="text-on-surface-variant/70 w-20 shrink-0">Identifiant</dt>
              <dd className="text-primary font-medium break-all">{result.email}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-on-surface-variant/70 w-20 shrink-0">Mot de passe</dt>
              <dd className="text-primary font-mono font-medium">
                {result.tempPassword}
              </dd>
            </div>
          </dl>
          <p className="text-[11px] text-on-surface-variant/70 mt-2 leading-relaxed">
            L&apos;ancien mot de passe ne fonctionne plus. La pépinière pourra le
            changer depuis « Ma pépinière ».
          </p>
        </div>
      </div>
    );
  }

  // Confirmation.
  if (step === "confirm" || step === "loading") {
    return (
      <div className="mt-4 pt-4 border-t border-outline-variant/50">
        <p className="text-sm text-on-surface-variant mb-3">
          Réinitialiser le mot de passe de <strong>{nurseryName}</strong> ?
          L&apos;ancien sera invalidé.
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={doReset}
            disabled={step === "loading"}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition disabled:opacity-50"
          >
            {step === "loading" ? (
              <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            ) : (
              <Check size={13} aria-hidden="true" />
            )}
            Confirmer
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("idle");
              setError("");
            }}
            disabled={step === "loading"}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition disabled:opacity-50"
          >
            <X size={13} aria-hidden="true" />
            Annuler
          </button>
        </div>
        {error && <p role="alert" className="text-xs text-red-700 mt-2">{error}</p>}
      </div>
    );
  }

  // État initial.
  return (
    <div className="mt-4 pt-4 border-t border-outline-variant/50">
      <button
        type="button"
        onClick={() => setStep("confirm")}
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-on-surface-variant hover:text-primary transition-colors"
      >
        <KeyRound size={13} aria-hidden="true" />
        Réinitialiser le mot de passe
      </button>
    </div>
  );
}