"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Cookie, X } from "lucide-react";
import { gsap } from "gsap";
import { useCookieConsent } from "@/hooks/useCookieConsent";

/* Logo partagé Verdora (feuilles + check) */
function VerdoraIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path d="M24 18 C18 10, 8 8, 10 2 C10 2, 22 4, 26 16" fill="#6B7F5E" opacity="0.85" />
      <path d="M25 22 C30 14, 40 14, 38 8 C38 8, 28 10, 24 20" fill="#8A9E78" opacity="0.9" />
      <line x1="24" y1="38" x2="24" y2="20" stroke="#6B7F5E" strokeWidth="1.2" strokeLinecap="round" />
      <polyline points="6,8 24,38 42,8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

/* Interrupteur accessible */
function Toggle({ checked, disabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={[
        "relative w-11 h-6 rounded-full transition-colors duration-300 shrink-0",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        checked ? "bg-on-tertiary-container" : "bg-outline-variant/70",
      ].join(" ")}
    >
      <span
        className={[
          "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all duration-300",
          checked ? "start-[22px]" : "start-0.5",
        ].join(" ")}
      />
    </button>
  );
}

export default function CookieConsent() {
  const t = useTranslations("Cookies");
  const { ready, hasConsented, acceptAll, rejectAll, savePreferences } = useCookieConsent();

  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(false);

  const cardRef = useRef(null);

  const visible = ready && !hasConsented;

  // Animation d'entrée
  useEffect(() => {
    if (!visible || !cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 40, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out", delay: 0.4 }
    );
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-4 sm:pb-6 pointer-events-none">
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-label={t("title")}
        className="pointer-events-auto relative w-full max-w-2xl bg-white/95 backdrop-blur-xl rounded-2xl border border-black/5 shadow-[0_28px_70px_rgba(0,0,0,.18)] overflow-hidden"
      >
        {/* Filet supérieur dégradé (signature Verdora) */}
        <div className="h-px bg-gradient-to-r from-transparent via-on-tertiary-container/50 to-transparent" />

        {/* Feuillage fantôme en fond */}
        <VerdoraIcon className="pointer-events-none absolute -bottom-8 -end-4 h-40 w-auto text-primary/[0.05] rotate-6" />

        <div className="relative p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="w-11 h-11 rounded-full bg-on-tertiary-container/10 flex items-center justify-center shrink-0">
              <Cookie size={20} className="text-on-tertiary-container" />
            </span>

            <div className="min-w-0 flex-grow">
              <h2 className="font-display-lg text-headline-md text-primary tracking-tight leading-snug">
                {t("title")}
              </h2>
              <p className="font-body-md text-on-surface-variant leading-relaxed mt-2 max-w-prose">
                {t("description")}{" "}
                <a href="#" className="text-on-tertiary-container underline underline-offset-2 hover:opacity-80">
                  {t("policyLink")}
                </a>
              </p>
            </div>
          </div>

          {/* Panneau de préférences (repliable) */}
          {showDetails && (
            <div className="mt-6 space-y-1 border-t border-outline-variant/40 pt-5">
              <PrefRow
                title={t("necessaryTitle")}
                text={t("necessaryText")}
                checked
                disabled
                badge={t("always")}
              />
              <PrefRow
                title={t("analyticsTitle")}
                text={t("analyticsText")}
                checked={analytics}
                onChange={setAnalytics}
              />
              <PrefRow
                title={t("marketingTitle")}
                text={t("marketingText")}
                checked={marketing}
                onChange={setMarketing}
              />
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
            <button
              type="button"
              onClick={() => setShowDetails((v) => !v)}
              className="font-label-sm text-[11px] uppercase tracking-[0.14em] text-on-surface-variant hover:text-primary transition-colors self-start sm:self-auto"
            >
              {showDetails ? t("hideDetails") : t("customize")}
            </button>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={rejectAll}
                className="order-2 sm:order-1 px-5 py-2.5 rounded-lg font-label-sm text-[11px] uppercase tracking-[0.14em] text-on-surface-variant border border-outline-variant/70 hover:border-on-tertiary-container hover:text-on-tertiary-container transition-colors"
              >
                {t("rejectAll")}
              </button>

              {showDetails ? (
                <button
                  type="button"
                  onClick={() => savePreferences({ analytics, marketing })}
                  className="order-1 sm:order-2 px-6 py-2.5 rounded-lg font-label-sm text-[11px] uppercase tracking-[0.14em] bg-on-tertiary-container text-white hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  {t("savePreferences")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={acceptAll}
                  className="order-1 sm:order-2 px-6 py-2.5 rounded-lg font-label-sm text-[11px] uppercase tracking-[0.14em] bg-on-tertiary-container text-white hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  {t("acceptAll")}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PrefRow({ title, text, checked, disabled, onChange, badge }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-label-sm text-label-sm uppercase tracking-[0.12em] text-primary">{title}</h3>
          {badge && (
            <span className="bg-on-tertiary-container/10 text-on-tertiary-container px-2 py-0.5 rounded-full font-label-sm text-[9px] uppercase tracking-wider leading-none">
              {badge}
            </span>
          )}
        </div>
        <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mt-1">{text}</p>
      </div>
      <Toggle checked={checked} disabled={disabled} onChange={onChange} label={title} />
    </div>
  );
}