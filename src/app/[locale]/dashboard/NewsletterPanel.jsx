"use client";

// src/app/[locale]/dashboard/NewsletterPanel.jsx
// Panneau newsletter pour le dashboard. Réservé aux admins.
// - Liste des abonnés (chargée depuis /api/newsletter/subscribers)
// - Suppression d'un abonné
// - Composition + envoi d'une newsletter à tous

import { useState, useEffect } from "react";

export default function NewsletterPanel() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null); // { type: "ok"|"err", msg }

  // --- Chargement de la liste ---
  const loadSubscribers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter/subscribers");
      const data = await res.json();
      setSubscribers(data.subscribers || []);
    } catch {
      setSubscribers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSubscribers();
  }, []);

  // --- Suppression ---
  const removeSubscriber = async (email) => {
    if (!confirm(`Supprimer ${email} de la liste ?`)) return;
    await fetch("/api/newsletter/subscribers", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setSubscribers((prev) => prev.filter((s) => s.email !== email));
  };

  // --- Envoi de la newsletter ---
  const sendNewsletter = async () => {
    setResult(null);
    if (!subject.trim() || !body.trim()) {
      setResult({ type: "err", msg: "Sujet et contenu requis." });
      return;
    }
    if (!confirm(`Envoyer à ${activeCount} abonné(s) actif(s) ?`)) return;

    setSending(true);
    try {
      // Le corps texte est enveloppé dans un HTML minimal.
     const html = `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#333;line-height:1.6;">
    <img src="https://verdora.tn/newsletter-header.png"
         alt="Verdora" width="560"
         style="display:block;width:100%;max-width:560px;height:auto;margin-bottom:24px;" />
    ${body
      .split("\n")
      .map((line) => `<p>${line || "&nbsp;"}</p>`)
      .join("")}
  </div>`;

      const res = await fetch("/api/newsletter/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, html }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Échec de l'envoi.");
      setResult({ type: "ok", msg: `Envoyé à ${data.sent} abonné(s).` });
      setSubject("");
      setBody("");
    } catch (err) {
      setResult({ type: "err", msg: err.message });
    } finally {
      setSending(false);
    }
  };

  const activeCount = subscribers.filter((s) => s.active).length;

  return (
    <section className="mt-12">
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="font-display-lg text-xl font-light text-primary">
          Newsletter
        </h2>
        <span className="text-sm text-on-surface-variant">
          {activeCount} abonné{activeCount > 1 ? "s" : ""} actif
          {activeCount > 1 ? "s" : ""}
        </span>
      </div>

      {/* --- Composition --- */}
      <div className="border border-outline-variant p-6 mb-8">
        <h3 className="text-sm font-medium text-primary mb-4">
          Composer un envoi
        </h3>

        <label className="block text-sm text-on-surface-variant mb-1.5">
          Sujet
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Nos nouveautés du mois 🌿"
          className="w-full border border-outline-variant px-4 py-3 mb-4 focus:outline-none focus:border-primary transition-colors"
        />

        <label className="block text-sm text-on-surface-variant mb-1.5">
          Message
        </label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
          placeholder="Écrivez votre message ici. Chaque ligne devient un paragraphe."
          className="w-full border border-outline-variant px-4 py-3 mb-4 focus:outline-none focus:border-primary transition-colors resize-y"
        />

        {result && (
          <p
            role="alert"
            className={`text-sm mb-4 ${
              result.type === "ok" ? "text-green-700" : "text-red-700"
            }`}
          >
            {result.msg}
          </p>
        )}

        <button
          onClick={sendNewsletter}
          disabled={sending}
          className="px-6 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition disabled:opacity-50"
        >
          {sending ? "Envoi en cours…" : `Envoyer à tous (${activeCount})`}
        </button>
      </div>

      {/* --- Liste des abonnés --- */}
      <h3 className="text-sm font-medium text-primary mb-3">
        Abonnés ({subscribers.length})
      </h3>

      {loading ? (
        <p className="text-sm text-on-surface-variant">Chargement…</p>
      ) : subscribers.length === 0 ? (
        <p className="text-sm text-on-surface-variant">
          Aucun abonné pour le moment.
        </p>
      ) : (
        <div className="border border-outline-variant divide-y divide-outline-variant">
          {subscribers.map((s) => (
            <div
              key={s._id}
              className="flex items-center justify-between px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm text-primary truncate">{s.email}</p>
                <p className="text-xs text-on-surface-variant">
                  {s.subscribedAt
                    ? new Date(s.subscribedAt).toLocaleDateString("fr-FR")
                    : "—"}
                  {s.source ? ` · ${s.source}` : ""}
                  {!s.active ? " · inactif" : ""}
                </p>
              </div>
              <button
                onClick={() => removeSubscriber(s.email)}
                className="text-xs text-red-700 hover:underline shrink-0 ml-4"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}