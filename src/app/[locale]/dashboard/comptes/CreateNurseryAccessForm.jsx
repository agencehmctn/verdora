"use client";

// src/app/[locale]/dashboard/comptes/CreateNurseryAccessForm.jsx
// Formulaire de création d'un accès pépinière (email + mot de passe +
// nom de la pépinière). Appelle la route API protégée admin.
//
// Après succès, affiche un récap clair que tu transmets à la pépinière :
// son email, son mot de passe, et l'URL de connexion.

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, Copy, Check } from "lucide-react";

export default function CreateNurseryAccessForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nurseryName, setNurseryName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null); // récap après succès
  const [copied, setCopied] = useState(false);

  // Génère un mot de passe simple et lisible (l'admin peut le remplacer).
  const generatePassword = () => {
    const chars = "abcdefghjkmnpqrstuvwxyz23456789";
    let p = "";
    for (let i = 0; i < 10; i++)
      p += chars[Math.floor(Math.random() * chars.length)];
    setPassword(p + "A1");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/create-nursery-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, nurseryName }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
        return;
      }

      // Succès : on garde le récap (avec le mot de passe en clair, à
      // transmettre à la pépinière — c'est la seule fois où il est visible).
      setCreated({ email, password, nurseryName });
      setEmail("");
      setPassword("");
      setNurseryName("");
    } catch {
      setError("Impossible de joindre le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const copyRecap = async () => {
    const text =
      `Accès Verdora — ${created.nurseryName}\n` +
      `Connexion : ${window.location.origin}/login\n` +
      `Email : ${created.email}\n` +
      `Mot de passe : ${created.password}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-background pt-28 pb-24 px-6 md:px-margin-desktop">
      <div className="max-w-lg mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
          Retour au tableau de bord
        </Link>

        <h1 className="font-display-lg text-[1.8rem] font-light text-primary mb-2">
          Créer un accès pépinière
        </h1>
        <p className="text-on-surface-variant text-body-md mb-10">
          La pépinière complétera ses informations (gouvernorat, ville,
          description…) elle-même après connexion.
        </p>

        {/* Récap après création réussie */}
        {created ? (
          <div className="border border-primary bg-white p-7">
            <div className="flex items-center gap-2 text-on-tertiary-container mb-5">
              <Check size={18} aria-hidden="true" />
              <span className="font-label-sm text-[11px] uppercase tracking-[0.16em]">
                Accès créé
              </span>
            </div>

            <p className="text-on-surface-variant text-sm mb-5">
              Transmets ces identifiants à la pépinière. Le mot de passe
              n&apos;est visible qu&apos;ici, maintenant.
            </p>

            <dl className="text-sm space-y-2 mb-6">
              <div className="flex justify-between gap-4">
                <dt className="text-on-surface-variant">Pépinière</dt>
                <dd className="text-primary font-medium">{created.nurseryName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-on-surface-variant">Email</dt>
                <dd className="text-primary font-medium break-all">{created.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-on-surface-variant">Mot de passe</dt>
                <dd className="text-primary font-mono">{created.password}</dd>
              </div>
            </dl>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={copyRecap}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.14em] hover:opacity-90 transition"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copié" : "Copier les accès"}
              </button>
              <button
                type="button"
                onClick={() => setCreated(null)}
                className="px-5 py-2.5 border border-outline-variant text-on-surface-variant font-label-sm text-[11px] uppercase tracking-[0.14em] hover:bg-surface-container-low transition"
              >
                Créer un autre
              </button>
            </div>
          </div>
        ) : (
          /* Formulaire */
          <form onSubmit={onSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="nurseryName" className="block text-sm text-on-surface-variant mb-1.5">
                Nom de la pépinière
              </label>
              <input
                id="nurseryName"
                type="text"
                required
                value={nurseryName}
                onChange={(e) => setNurseryName(e.target.value)}
                placeholder="Pépinière El Warda"
                className="w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm text-on-surface-variant mb-1.5">
                Email de connexion
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@elwarda.tn"
                className="w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm text-on-surface-variant mb-1.5">
                Mot de passe (8 caractères min.)
              </label>
              <div className="flex gap-2">
                <input
                  id="password"
                  type="text"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 border border-outline-variant px-4 py-3 font-mono focus:outline-none focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={generatePassword}
                  className="px-4 py-3 border border-outline-variant text-on-surface-variant text-sm hover:bg-surface-container-low transition whitespace-nowrap"
                >
                  Générer
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 px-6 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Création…" : "Créer l'accès"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}