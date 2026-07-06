"use client";

// src/app/[locale]/dashboard/ma-pepiniere/ChangePasswordForm.jsx
// Formulaire de changement de mot de passe pour le compte connecté.

import { useState } from "react";
import { Lock, Eye, EyeOff, Check } from "lucide-react";

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("Le nouveau mot de passe doit faire au moins 8 caractères.");
      return;
    }
    if (newPassword !== confirm) {
      setError("La confirmation ne correspond pas au nouveau mot de passe.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || "Impossible de changer le mot de passe.");
        setLoading(false);
        return;
      }

      setDone(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirm("");
    } catch {
      setError("Erreur réseau. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-12 pt-10 border-t border-outline-variant/40">
      <h2 className="font-headline-md text-[1.3rem] font-light text-primary mb-1 flex items-center gap-2">
        <Lock size={18} aria-hidden="true" className="text-secondary" />
        Mot de passe
      </h2>
      <p className="text-on-surface-variant text-sm mb-6">
        Modifie ton mot de passe à tout moment.
      </p>

      {done ? (
        <div className="flex items-start gap-3 bg-surface-container-low p-4">
          <span className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check size={16} aria-hidden="true" />
          </span>
          <div>
            <p className="text-primary font-medium text-sm">
              Mot de passe mis à jour.
            </p>
            <button
              type="button"
              onClick={() => setDone(false)}
              className="text-sm text-on-surface-variant hover:text-primary transition-colors mt-1"
            >
              Changer à nouveau
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-5 max-w-md">
          <PasswordField
            id="currentPassword"
            label="Mot de passe actuel"
            value={currentPassword}
            onChange={setCurrentPassword}
            show={show}
            autoComplete="current-password"
          />
          <PasswordField
            id="newPassword"
            label="Nouveau mot de passe"
            value={newPassword}
            onChange={setNewPassword}
            show={show}
            autoComplete="new-password"
            hint="8 caractères minimum."
          />
          <PasswordField
            id="confirm"
            label="Confirmer le nouveau mot de passe"
            value={confirm}
            onChange={setConfirm}
            show={show}
            autoComplete="new-password"
          />

          <label className="inline-flex items-center gap-2 text-sm text-on-surface-variant cursor-pointer select-none">
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
              {show ? "Masquer" : "Afficher"} les mots de passe
            </button>
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="self-start mt-1 px-6 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Mise à jour…" : "Mettre à jour"}
          </button>
        </form>
      )}
    </section>
  );
}

function PasswordField({ id, label, value, onChange, show, autoComplete, hint }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-on-surface-variant mb-1.5">
        {label}
      </label>
      <input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-outline-variant px-4 py-3 bg-white focus:outline-none focus:border-primary transition-colors"
      />
      {hint && (
        <p className="text-[11px] text-on-surface-variant/70 mt-1">{hint}</p>
      )}
    </div>
  );
}