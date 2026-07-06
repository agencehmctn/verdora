"use client";

// src/app/[locale]/login/page.jsx
// Entrée directe sur un écran de sélection : 3 parcours possibles.
//   • "login"      — admin / pépinière existante -> email + mot de passe
//   • "join"       — nouvelle pépinière -> demande d'adhésion
//   • "newsletter" — particulier -> abonnement
//
// On garde la logique d'origine (check-email, signIn credentials,
// /api/newsletter/subscribe) et on ajoute /api/nursery/join.

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import {
  ShieldCheck,
  Store,
  Sprout,
  Mail,
  ArrowRight,
  ArrowLeft,
  Check,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/dashboard";

  // "select" -> "login" | "join" | "newsletter"
  const [step, setStep] = useState("select");

  // Connexion
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountLabel, setAccountLabel] = useState("Administration");

  // États partagés
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Succès
  const [subscribed, setSubscribed] = useState(false);
  const [joinSent, setJoinSent] = useState(false);

  // Champs demande d'adhésion
  const [nurseryName, setNurseryName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  const resetToSelect = () => {
    setStep("select");
    setError("");
    setPassword("");
  };

  // --- Connexion : on vérifie l'email puis on tente la connexion ---------
  const onSubmitLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Vérifie que le compte existe et récupère son type.
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data?.type !== "dashboard" && data?.type !== "nursery") {
        setError(
          "Aucun compte pépinière ou administration pour cet email. Faites une demande d'adhésion."
        );
        setLoading(false);
        return;
      }

      setAccountLabel(
        data.type === "nursery" ? "Espace pépinière" : "Administration"
      );

      const signRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      setLoading(false);

      if (signRes?.error) {
        setError("Email ou mot de passe incorrect.");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Une erreur est survenue. Réessayez.");
      setLoading(false);
    }
  };

  // --- Demande d'adhésion pépinière --------------------------------------
  const onSubmitJoin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/nursery/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nurseryName,
          contactName,
          email,
          phone,
          governorate,
          city,
          message,
        }),
      });
      if (!res.ok) throw new Error();
      setJoinSent(true);
    } catch {
      setError("Impossible d'envoyer la demande pour le moment. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  // --- Abonnement newsletter ---------------------------------------------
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
    <main className="min-h-screen flex items-center justify-center px-6 py-28 bg-background">
      <div
        className={
          step === "select"
            ? "w-full max-w-4xl"
            : "w-full max-w-md"
        }
      >
        {/* ====================== ÉCRAN DE SÉLECTION ====================== */}
        {step === "select" && (
          <>
            <div className="text-center mb-12">
              <span className="inline-flex items-center gap-2 font-label-sm text-[11px] uppercase tracking-[0.2em] text-secondary mb-4">
                <Sprout size={14} aria-hidden="true" />
                Verdora
              </span>
              <h1 className="font-display-lg text-3xl md:text-4xl font-light text-primary mb-3">
                Comment souhaitez-vous continuer&nbsp;?
              </h1>
              <p className="text-on-surface-variant text-body-md max-w-lg mx-auto">
                Connectez-vous à votre espace, rejoignez le réseau de pépinières
                ou suivez nos nouveautés.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <PathCard
                icon={<ShieldCheck size={22} aria-hidden="true" />}
                eyebrow="Compte existant"
                title="Se connecter"
                text="Espace pépinière ou administration. Accédez à votre tableau de bord."
                cta="Connexion"
                onClick={() => {
                  setError("");
                  setStep("login");
                }}
              />
              <PathCard
                icon={<Store size={22} aria-hidden="true" />}
                eyebrow="Nouvelle pépinière"
                title="Rejoindre Verdora"
                text="Vous êtes une pépinière sans compte ? Envoyez une demande d'adhésion."
                cta="Faire une demande"
                featured
                onClick={() => {
                  setError("");
                  setJoinSent(false);
                  setStep("join");
                }}
              />
              <PathCard
                icon={<Mail size={22} aria-hidden="true" />}
                eyebrow="Particulier"
                title="Newsletter"
                text="Suivez les arrivages, les nouveautés et nos conseils par email."
                cta="S'abonner"
                onClick={() => {
                  setError("");
                  setSubscribed(false);
                  setStep("newsletter");
                }}
              />
            </div>
          </>
        )}

        {/* ====================== CONNEXION ====================== */}
        {step === "login" && (
          <Panel
            onBack={resetToSelect}
            eyebrow="Compte existant"
            title={accountLabel}
            subtitle="Espace pépinières et administration."
          >
            <form onSubmit={onSubmitLogin} className="flex flex-col gap-5">
              <Field
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={setEmail}
                required
              />
              <Field
                id="password"
                label="Mot de passe"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
                required
              />

              {error && <ErrorText>{error}</ErrorText>}

              <SubmitButton loading={loading} idle="Se connecter" busy="Connexion…" />
            </form>
          </Panel>
        )}

        {/* ====================== DEMANDE D'ADHÉSION ====================== */}
        {step === "join" && (
          <Panel
            onBack={resetToSelect}
            eyebrow="Nouvelle pépinière"
            title="Rejoindre Verdora"
            subtitle={
              joinSent
                ? undefined
                : "Envoyez votre demande. Notre équipe la traite sous quelques jours."
            }
          >
            {joinSent ? (
              <SuccessMessage
                title="Demande envoyée 🌿"
                text="Merci ! Votre demande est bien enregistrée. L'administration vous recontactera par email après examen."
                onBack={resetToSelect}
              />
            ) : (
              <form onSubmit={onSubmitJoin} className="flex flex-col gap-5">
                <Field
                  id="nurseryName"
                  label="Nom de la pépinière"
                  value={nurseryName}
                  onChange={setNurseryName}
                  required
                />
                <Field
                  id="contactName"
                  label="Nom du contact"
                  value={contactName}
                  onChange={setContactName}
                  required
                />
                <Field
                  id="join-email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={setEmail}
                  required
                />
                <Field
                  id="phone"
                  label="Téléphone"
                  type="tel"
                  value={phone}
                  onChange={setPhone}
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <Field
                    id="governorate"
                    label="Gouvernorat"
                    value={governorate}
                    onChange={setGovernorate}
                    required
                  />
                  <Field
                    id="city"
                    label="Ville"
                    value={city}
                    onChange={setCity}
                  />
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm text-on-surface-variant mb-1.5"
                  >
                    Message <span className="text-on-surface-variant/60">(optionnel)</span>
                  </label>
                  <textarea
                    id="message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full border border-outline-variant px-4 py-3 bg-white focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>

                {error && <ErrorText>{error}</ErrorText>}

                <SubmitButton
                  loading={loading}
                  idle="Envoyer la demande"
                  busy="Envoi…"
                />
              </form>
            )}
          </Panel>
        )}

        {/* ====================== NEWSLETTER ====================== */}
        {step === "newsletter" && (
          <Panel
            onBack={resetToSelect}
            eyebrow="Particulier"
            title="Newsletter"
            subtitle={
              subscribed
                ? undefined
                : "Les arrivages, les nouveautés et nos conseils, directement dans votre boîte mail."
            }
          >
            {subscribed ? (
              <SuccessMessage
                title="Merci ! 🌱"
                text="Vous êtes bien abonné. À très vite dans votre boîte mail."
                onBack={resetToSelect}
              />
            ) : (
              <form onSubmit={onSubscribe} className="flex flex-col gap-5">
                <Field
                  id="newsletter-email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={setEmail}
                  required
                />

                {error && <ErrorText>{error}</ErrorText>}

                <SubmitButton loading={loading} idle="S'abonner" busy="Abonnement…" />
              </form>
            )}
          </Panel>
        )}
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Sous-composants présentation                                        */
/* ------------------------------------------------------------------ */

// Carte de choix sur l'écran d'entrée.
function PathCard({ icon, eyebrow, title, text, cta, onClick, featured = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group text-left p-7 flex flex-col h-full border transition-all duration-300",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        featured
          ? "bg-primary text-white border-primary hover:shadow-xl hover:-translate-y-0.5"
          : "bg-white border-outline-variant hover:border-primary hover:shadow-lg hover:-translate-y-0.5",
      ].join(" ")}
    >
      <span
        className={[
          "w-12 h-12 flex items-center justify-center rounded-full mb-5",
          featured ? "bg-white/15 text-white" : "bg-surface-container-low text-primary",
        ].join(" ")}
      >
        {icon}
      </span>

      <span
        className={[
          "font-label-sm text-[11px] uppercase tracking-[0.18em] mb-2",
          featured ? "text-white/70" : "text-secondary",
        ].join(" ")}
      >
        {eyebrow}
      </span>

      <h2
        className={[
          "font-headline-md text-[1.3rem] font-light mb-2",
          featured ? "text-white" : "text-primary",
        ].join(" ")}
      >
        {title}
      </h2>

      <p
        className={[
          "font-body-md text-body-sm leading-relaxed mb-6",
          featured ? "text-white/80" : "text-on-surface-variant",
        ].join(" ")}
      >
        {text}
      </p>

      <span
        className={[
          "mt-auto inline-flex items-center gap-1.5 font-label-sm text-[11px] uppercase tracking-[0.16em] transition-all group-hover:gap-2.5",
          featured ? "text-white" : "text-primary",
        ].join(" ")}
      >
        {cta}
        <ArrowRight size={14} aria-hidden="true" />
      </span>
    </button>
  );
}

// Encadré d'un formulaire, avec en-tête et bouton retour.
function Panel({ onBack, eyebrow, title, subtitle, children }) {
  return (
    <div className="bg-white border border-outline-variant p-8 md:p-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
      >
        <ArrowLeft size={14} className="rtl:rotate-180" aria-hidden="true" />
        Retour
      </button>

      <span className="block font-label-sm text-[11px] uppercase tracking-[0.2em] text-secondary mb-2">
        {eyebrow}
      </span>
      <h1 className="font-display-lg text-2xl font-light text-primary mb-2">
        {title}
      </h1>
      {subtitle && (
        <p className="text-on-surface-variant text-sm mb-8">{subtitle}</p>
      )}
      {!subtitle && <div className="mb-8" />}

      {children}
    </div>
  );
}

// Champ de saisie unifié.
function Field({ id, label, type = "text", value, onChange, required, autoComplete }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-on-surface-variant mb-1.5">
        {label}
        {required && <span className="text-secondary"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-outline-variant px-4 py-3 bg-white focus:outline-none focus:border-primary transition-colors"
      />
    </div>
  );
}

function SubmitButton({ loading, idle, busy }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-2 px-6 py-3.5 bg-primary text-white font-label-sm text-[11px] uppercase tracking-[0.18em] hover:opacity-90 transition disabled:opacity-50"
    >
      {loading ? busy : idle}
    </button>
  );
}

function ErrorText({ children }) {
  return (
    <p role="alert" className="text-sm text-red-700">
      {children}
    </p>
  );
}

function SuccessMessage({ title, text, onBack }) {
  return (
    <div className="text-center py-4">
      <span className="w-14 h-14 mx-auto mb-5 flex items-center justify-center rounded-full bg-surface-container-low text-primary">
        <Check size={26} aria-hidden="true" />
      </span>
      <h2 className="font-display-lg text-2xl font-light text-primary mb-3">
        {title}
      </h2>
      <p className="text-on-surface-variant text-sm mb-8">{text}</p>
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-on-surface-variant hover:text-primary transition-colors"
      >
        ← Retour à l&apos;accueil de connexion
      </button>
    </div>
  );
}