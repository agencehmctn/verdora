"use client";

// src/app/[locale]/login/page.jsx
// Connexion en deux étapes :
//   Étape 1 — l'utilisateur saisit son email.
//   On interroge /api/auth/check-email pour savoir de quel type de
//   compte il s'agit.
//     • "dashboard" | "nursery"  -> on affiche le champ mot de passe.
//     • "passenger" (ou inconnu) -> écran newsletter + message de bienvenue.

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";

  // "email" -> "password" -> ou "newsletter"
  const [step, setStep] = useState("email");
  const [accountType, setAccountType] = useState(null); // "dashboard" | "nursery"

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [subscribed, setSubscribed] = useState(false);

  // --- Étape 1 : vérification de l'email ---------------------------------
  const onCheckEmail = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      // data.type attendu : "dashboard" | "nursery" | "passenger" | null
      if (data?.type === "dashboard" || data?.type === "nursery") {
        setAccountType(data.type);
        setStep("password");
      } else {
        // Passager ou email inconnu -> écran newsletter.
        setStep("newsletter");
      }
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  // --- Étape 2a : connexion (dashboard / pépinière) ----------------------
  const onSubmitPassword = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Email ou mot de passe incorrect.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  };

  // --- Étape 2b : abonnement newsletter (passager) -----------------------
  const onSubscribe = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setSubscribed(true);
    } catch {
      setError("Impossible de vous abonner pour le moment. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="w-full max-w-sm">
        {/* ---------------- ÉTAPE EMAIL ---------------- */}
        {step === "email" && (
          <>
            <h1 className="font-display-lg text-2xl font-light text-primary mb-2">
              Connexion
            </h1>
            <p className="text-on-surface-variant text-sm mb-8">
              Espace pépinières et administration.
            </p>

            <form onSubmit={onCheckEmail} className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm text-on-surface-variant mb-1.5"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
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
                {loading ? "Vérification…" : "Continuer"}
              </button>
            </form>
          </>
        )}

        {/* ---------------- ÉTAPE MOT DE PASSE ---------------- */}
        {step === "password" && (
          <>
            <h1 className="font-display-lg text-2xl font-light text-primary mb-2">
              {accountType === "nursery" ? "Espace pépinière" : "Administration"}
            </h1>
            <p className="text-on-surface-variant text-sm mb-8">{email}</p>

            <form onSubmit={onSubmitPassword} className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm text-on-surface-variant mb-1.5"
                >
                  Mot de passe
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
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
                {loading ? "Connexion…" : "Se connecter"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setPassword("");
                  setError("");
                }}
                className="text-sm text-on-surface-variant hover:text-primary transition-colors"
              >
                ← Changer d'email
              </button>
            </form>
          </>
        )}

        {/* ---------------- ÉTAPE NEWSLETTER (passager) ---------------- */}
        {step === "newsletter" && (
          <>
            {!subscribed ? (
              <>
                <h1 className="font-display-lg text-2xl font-light text-primary mb-2">
                  Bienvenue 🌿
                </h1>
                <p className="text-on-surface-variant text-sm mb-8">
                  Cet espace est réservé aux pépinières et à l'administration.
                  Abonnez-vous à notre newsletter pour suivre les nouveautés,
                  les arrivages et nos conseils.
                </p>

                <form onSubmit={onSubscribe} className="flex flex-col gap-4">
                  <div>
                    <label
                      htmlFor="newsletter-email"
                      className="block text-sm text-on-surface-variant mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-outline-variant px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                    />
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
                    {loading ? "Abonnement…" : "S'abonner"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setError("");
                    }}
                    className="text-sm text-on-surface-variant hover:text-primary transition-colors"
                  >
                    ← Retour
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center">
                <h1 className="font-display-lg text-2xl font-light text-primary mb-3">
                  Merci ! 🌱
                </h1>
                <p className="text-on-surface-variant text-sm">
                  Vous êtes bien abonné. À très vite dans votre boîte mail.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}