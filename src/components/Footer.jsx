"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCookieConsent } from "@/hooks/useCookieConsent";

/* ─── Logo partagé avec la Navbar ──────────────────────────── */
function VerdoraIcon({ className = "" }) {
  return (
    <svg
      viewBox="0 0 48 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M24 18 C18 10, 8 8, 10 2 C10 2, 22 4, 26 16" fill="#6B7F5E" opacity="0.85" />
      <path d="M25 22 C30 14, 40 14, 38 8 C38 8, 28 10, 24 20" fill="#8A9E78" opacity="0.9" />
      <line x1="24" y1="38" x2="24" y2="20" stroke="#6B7F5E" strokeWidth="1.2" strokeLinecap="round" />
      <polyline
        points="6,8 24,38 42,8"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}
function TikTokIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-4 h-4"
      aria-hidden="true"
    >
      <path d="M16.6 5.82c-.9-.98-1.4-2.25-1.4-3.57h-3.03v13.9c0 1.55-1.26 2.8-2.8 2.8a2.8 2.8 0 0 1 0-5.6c.28 0 .55.04.8.12V10.5a5.9 5.9 0 0 0-.8-.06 5.85 5.85 0 1 0 5.85 5.85V9.68a8.94 8.94 0 0 0 5.24 1.68V8.34a5.6 5.6 0 0 1-3.86-2.52z" />
    </svg>
  );
}
/* Liens repris exactement de la Navbar */
const footerSections = [
  {
    titleKey: "explore",
    links: [
      { labelKey: "home", href: "/" },
      { labelKey: "marketplace", href: "/marketplace" },
      { labelKey: "assistant", href: "/assistant" },
      { labelKey: "collection", href: "/collection" },
    ],
  },
  {
    titleKey: "resources",
    links: [
      { labelKey: "care", href: "/care" },
      { labelKey: "calendar", href: "/calendrier" },
      { labelKey: "garden", href: "/jardin" },
      { labelKey: "favorites", href: "/favorites" },
    ],
  },
];

const socials = [
  { href: "https://www.instagram.com/verdora.plant", icon: InstagramIcon, label: "Instagram" },
  { href: "https://www.facebook.com/profile.php?id=61591510781985", icon: FacebookIcon, label: "Facebook" },
 { href: "https://www.tiktok.com/@verdora.tunisie", icon: TikTokIcon, label: "TikTok" },
];

const legalLinks = [
  { key: "privacy", href: "/confidentialite" },
  { key: "cookies", href: null }, // null = rouvre la bannière
];

/* ─── Badge "bientôt" ──────────────────────────────────────── */
function SoonBadge({ label }) {
  return (
    <span className="ms-2 inline-flex items-center align-middle bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-label-sm text-[9px] uppercase tracking-wider leading-none">
      {label}
    </span>
  );
}

export default function Footer() {
  const t = useTranslations("Footer");
  const { reopen } = useCookieConsent();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubscribe = async () => {
    const value = email.trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError(t("newsletterInvalid"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, source: "footer" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "error");
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      setError(
        err.message === "already_subscribed"
          ? t("newsletterAlready")
          : t("newsletterError")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="relative w-full mt-20 bg-surface-container-low overflow-hidden">
      {/* Filet supérieur dégradé (repris de la nav) */}
      <div className="h-px bg-gradient-to-r from-transparent via-on-tertiary-container/40 to-transparent" />

      {/* Feuillage fantôme — signature discrète en fond */}
      <VerdoraIcon
        className="pointer-events-none absolute -bottom-10 -end-6 h-56 w-auto text-primary/[0.04] rotate-6 hidden md:block"
      />

      <div className="relative max-w-container-max mx-auto px-6 md:px-margin-desktop py-16">
        {/* ─── Bandeau newsletter (signature du footer) ─────── */}
        <div className="mb-16 pb-16 border-b border-outline-variant/40 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="max-w-md">
            <p className="font-label-sm text-[11px] uppercase tracking-[0.2em] text-on-tertiary-container mb-3">
              {t("newsletterEyebrow")}
            </p>
            <h3 className="font-display-lg text-headline-md text-primary tracking-tight leading-snug">
              {t("newsletterTitle")}
            </h3>
            <p className="font-body-md text-on-surface-variant mt-2 leading-relaxed">
              {t("newsletterText")}
            </p>
          </div>

          <div className="lg:justify-self-end w-full lg:max-w-sm">
            {subscribed ? (
              <p
                role="status"
                className="font-body-md text-sm text-on-tertiary-container bg-on-tertiary-container/8 border border-on-tertiary-container/20 rounded-lg px-4 py-3.5"
              >
                {t("newsletterSuccess")}
              </p>
            ) : (
              <div>
                <div className="flex items-stretch gap-2 bg-white rounded-lg border border-outline-variant/60 focus-within:border-on-tertiary-container transition-colors p-1.5 shadow-[0_10px_30px_rgba(0,0,0,.05)]">
                  <input
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && onSubscribe()}
                    placeholder={t("newsletterPlaceholder")}
                    aria-label={t("newsletterPlaceholder")}
                    className="flex-grow bg-transparent border-none outline-none px-3 text-sm text-primary placeholder:text-on-surface-variant"
                  />
                  <button
                    type="button"
                    onClick={onSubscribe}
                    disabled={loading}
                    className="shrink-0 bg-on-tertiary-container text-white font-label-sm text-[11px] uppercase tracking-[0.14em] px-5 rounded-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
                  >
                    {loading ? "…" : t("newsletterCta")}
                  </button>
                </div>
                {error && (
                  <p role="alert" className="font-body-md text-sm text-red-700 mt-2 px-1">
                    {error}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ─── Colonnes principales ─────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter">
          {/* Brand column */}
          <div className="md:col-span-1 flex flex-col gap-6">
            <Link
              href="/"
              className="flex items-center gap-2 w-fit hover:opacity-75 transition-opacity"
            >
              <VerdoraIcon className="h-7 w-auto text-primary" />
              <span className="font-display-lg text-headline-md text-primary tracking-tight">
                Verdora
              </span>
            </Link>

            <p className="font-body-md text-on-surface-variant leading-relaxed max-w-[220px]">
              {t("tagline")}
            </p>

            {/* Social icons */}
            <div className="flex gap-3 mt-2">
              {socials.map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 flex items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:border-on-tertiary-container hover:text-on-tertiary-container hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          {footerSections.map((section) => (
            <div key={section.titleKey}>
              <h4 className="font-label-sm text-label-sm uppercase tracking-widest text-primary mb-8 flex items-center gap-2">
                <span className="h-px w-4 bg-on-tertiary-container/50" />
                {t(section.titleKey)}
              </h4>
              <ul className="space-y-4">
                {section.links.map(({ labelKey, href, soon }) =>
                  soon ? (
                    <li key={labelKey}>
                      <span className="font-body-md text-on-surface-variant/60 cursor-default inline-flex items-center">
                        {t(`links.${labelKey}`)}
                        <SoonBadge label={t("soon")} />
                      </span>
                    </li>
                  ) : (
                    <li key={labelKey}>
                      <Link
                        href={href}
                        className="group inline-flex items-center gap-2 font-body-md text-on-surface-variant hover:text-on-tertiary-container transition-colors duration-200"
                      >
                        <span className="h-px w-0 bg-on-tertiary-container group-hover:w-3 transition-all duration-300" />
                        {t(`links.${labelKey}`)}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-outline-variant/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="font-body-md text-on-surface-variant text-sm">
            {t("rights")}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {legalLinks.map(({ key, href }) =>
              href === null ? (
                <button
                  key={key}
                  type="button"
                  onClick={reopen}
                  className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors text-[10px]"
                >
                  {t(`legal.${key}`)}
                </button>
              ) : (
                <Link
                  key={key}
                  href={href}
                  className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant hover:text-primary transition-colors text-[10px]"
                >
                  {t(`legal.${key}`)}
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}