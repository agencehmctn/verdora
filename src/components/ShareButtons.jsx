"use client";

// src/components/ShareButtons.jsx
// ─────────────────────────────────────────────────────────────
// Partage social — Facebook · Pinterest · Reddit
// + copie du lien et partage natif (mobile).
//
// Deux variantes :
//   variant="rail"    → rail vertical fixe, centré à gauche, ≥ xl
//   variant="inline"  → barre horizontale dans le flux (mobile + desktop)
//
// Mobile : cibles tactiles de 44px, pastilles déjà colorées (le survol
// n'existe pas au doigt et resterait "collé" après un tap), bouton de
// copie masqué quand le partage natif est disponible.
// Pointeur fin : pastilles discrètes qui se remplissent au survol.
//
// ⚠️ Facebook et Pinterest IGNORENT `quote` et `description`. Le titre
// et la description affichés viennent de og:title / og:description de
// la page. Seul Reddit respecte le paramètre `title`.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { gsap } from "gsap";
import { useTranslations } from "next-intl";

/* ── Glyphes de marque (lucide n'a ni Pinterest ni Reddit) ── */

const FacebookGlyph = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.51c-1.49 0-1.96.93-1.96 1.88v2.26h3.33l-.53 3.49h-2.8v8.44C19.61 23.08 24 18.09 24 12.07z" />
  </svg>
);

const PinterestGlyph = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.08 3.16 9.43 7.63 11.17-.11-.95-.2-2.4.04-3.44.22-.94 1.4-5.96 1.4-5.96s-.36-.72-.36-1.78c0-1.67.97-2.91 2.17-2.91 1.03 0 1.52.77 1.52 1.69 0 1.03-.66 2.57-1 4-.28 1.19.6 2.17 1.78 2.17 2.13 0 3.77-2.25 3.77-5.5 0-2.87-2.06-4.88-5.01-4.88-3.41 0-5.42 2.56-5.42 5.21 0 1.03.4 2.14.89 2.74a.36.36 0 0 1 .09.34l-.34 1.36c-.05.22-.17.27-.4.16-1.5-.7-2.43-2.89-2.43-4.65 0-3.79 2.75-7.27 7.93-7.27 4.16 0 7.4 2.97 7.4 6.94 0 4.13-2.61 7.46-6.23 7.46-1.21 0-2.36-.63-2.75-1.38l-.75 2.85c-.27 1.05-1 2.35-1.49 3.15C9.57 23.81 10.76 24 12 24c6.63 0 12-5.37 12-12S18.63 0 12 0z" />
  </svg>
);

const RedditGlyph = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.01 4.74c.69 0 1.25.56 1.25 1.25a1.25 1.25 0 0 1-2.5.06l-2.6-.55-.8 3.75c1.83.07 3.48.63 4.68 1.49.3-.31.73-.49 1.2-.49.97 0 1.76.79 1.76 1.75 0 .72-.44 1.34-1.01 1.62.03.17.04.35.04.52 0 2.7-3.13 4.87-6.99 4.87s-6.99-2.18-6.99-4.87c0-.18.01-.37.04-.54A1.75 1.75 0 0 1 4.03 12c0-.97.79-1.75 1.75-1.75.46 0 .9.2 1.21.49 1.21-.88 2.88-1.43 4.74-1.49l.89-4.18a.34.34 0 0 1 .14-.2.35.35 0 0 1 .24-.04l2.9.62c.22-.42.66-.71 1.11-.71zM9.25 12c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25 1.25-.56 1.25-1.25S9.94 12 9.25 12zm5.5 0c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25S16 14.94 16 13.25 15.44 12 14.75 12zm-5.47 3.99a.33.33 0 0 0-.23.09.33.33 0 0 0 0 .47c.84.84 2.48.91 2.96.91s2.11-.06 2.96-.91a.36.36 0 0 0 .03-.47.33.33 0 0 0-.46 0c-.55.53-1.69.73-2.52.73s-1.98-.2-2.51-.73a.33.33 0 0 0-.23-.09z" />
  </svg>
);

/* ── Réseaux ───────────────────────────────────────────────── */

const NETWORKS = [
  {
    id: "facebook",
    name: "Facebook",
    Glyph: FacebookGlyph,
    color: "#1877F2",
    win: [640, 660],
    build: ({ u, t }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${u}&quote=${t}`,
  },
  {
    id: "pinterest",
    name: "Pinterest",
    Glyph: PinterestGlyph,
    color: "#E60023",
    // En dessous de ~950px, le pin builder masque le champ description.
    win: [1000, 760],
    build: ({ u, d, i }) =>
      `https://www.pinterest.com/pin/create/button/?url=${u}&media=${i}&description=${d}`,
  },
  {
    id: "reddit",
    name: "Reddit",
    Glyph: RedditGlyph,
    color: "#FF4500",
    win: [880, 720],
    build: ({ u, t }) => `https://www.reddit.com/submit?url=${u}&title=${t}`,
  },
];

const UTILITY_COLOR = "#0F2A1D";

/* ── Bulle ─────────────────────────────────────────────────────
   solid=true  → pastille pleine au doigt, remplissage au survol au pointeur
   solid=false → pastille discrète partout (boutons utilitaires)          */

function Bubble({
  color,
  label,
  href,
  onClick,
  size = "md",
  solid = true,
  tooltip = true,
  className = "",
  children,
}) {
  // 44px au doigt (cible tactile WCAG), 40px au pointeur.
  const dim = size === "lg" ? "w-11 h-11" : "w-11 h-11 sm:w-10 sm:h-10";
  const Tag = href ? "a" : "button";

  const shell = [
    "group/bubble relative isolate flex items-center justify-center shrink-0 rounded-full",
    dim,
    "backdrop-blur-sm select-none",
    "transition-[color,transform,border-color,box-shadow] duration-300 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-tertiary-container focus-visible:ring-offset-2",
    "motion-reduce:transition-none",
    solid
      ? // Tactile : pastille déjà pleine, icône blanche.
        "border border-transparent text-white " +
        // Pointeur : contour discret, l'icône ne devient blanche qu'au survol.
        "[@media(hover:hover)]:border-outline-variant [@media(hover:hover)]:bg-background/70 " +
        "[@media(hover:hover)]:text-on-surface-variant [@media(hover:hover)]:hover:text-white " +
        "[@media(hover:hover)]:hover:border-transparent [@media(hover:hover)]:hover:-translate-y-0.5 " +
        "[@media(hover:hover)]:hover:shadow-lg"
      : // Utilitaires : toujours discrets, remplissage au survol seulement.
        "border border-outline-variant bg-background/70 text-on-surface-variant " +
        "[@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:border-transparent " +
        "[@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-lg",
    className,
  ].join(" ");

  const fill = [
    "absolute inset-0 -z-10 rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none",
    solid ? "scale-100 opacity-100" : "scale-0 opacity-0",
    // Au pointeur, le remplissage repart de zéro et n'apparaît qu'au survol.
    "[@media(hover:hover)]:scale-0 [@media(hover:hover)]:opacity-0",
    "[@media(hover:hover)]:group-hover/bubble:scale-100 [@media(hover:hover)]:group-hover/bubble:opacity-100",
    "[@media(hover:hover)]:group-focus-visible/bubble:scale-100 [@media(hover:hover)]:group-focus-visible/bubble:opacity-100",
  ].join(" ");

  return (
    <Tag
      data-share-item
      {...(href
        ? { href, target: "_blank", rel: "noopener noreferrer" }
        : { type: "button" })}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={shell}
    >
      <span aria-hidden="true" className={fill} style={{ backgroundColor: color }} />
      {children}

      {/* Étiquette au survol (rail uniquement) */}
      {tooltip && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-full ms-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-primary px-2.5 py-1 font-label-sm text-[9px] uppercase tracking-[0.16em] text-white opacity-0 scale-90 group-hover/bubble:opacity-100 group-hover/bubble:scale-100 transition-all duration-200"
        >
          {label}
        </span>
      )}
    </Tag>
  );
}

/* ── Composant principal ───────────────────────────────────── */

export default function ShareButtons({
  variant = "inline",
  url = "",
  title = "",
  description = "",
  image = "",
  className = "",
}) {
  const t = useTranslations("Share");
  const [link, setLink] = useState(url);
  const [copied, setCopied] = useState(false);
  const [nativeReady, setNativeReady] = useState(false);
  const rootRef = useRef(null);

  // Repli client si aucune URL canonique n'est fournie par le serveur.
  useEffect(() => {
    if (!url) setLink(window.location.href.split("#")[0]);
    setNativeReady(typeof navigator !== "undefined" && !!navigator.share);
  }, [url]);

  // Apparition en cascade
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el.querySelectorAll("[data-share-item]"),
      { opacity: 0, y: 10, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.5,
        stagger: 0.07,
        ease: "power3.out",
        delay: variant === "rail" ? 0.6 : 0.3,
      }
    );
  }, [variant]);

  const params = () => ({
    u: encodeURIComponent(link),
    t: encodeURIComponent(title.slice(0, 300)), // limite Reddit
    d: encodeURIComponent(description || title),
    i: encodeURIComponent(image),
  });

  const openShare = (e, net) => {
    if (!link) return;
    e.preventDefault();
    const target = net.build(params());

    // Sur mobile, une popup dimensionnée n'a aucun sens : nouvel onglet.
    if (window.matchMedia("(max-width: 767px)").matches) {
      window.open(target, "_blank", "noopener,noreferrer");
      return;
    }

    const [w, h] = net.win;
    const width = Math.min(w, window.screen.availWidth - 40);
    const height = Math.min(h, window.screen.availHeight - 80);
    const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
    const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2.4);
    const popup = window.open(
      target,
      `share-${net.id}`,
      `noopener,noreferrer,width=${width},height=${height},left=${left},top=${top}`
    );
    if (!popup) window.open(target, "_blank", "noopener,noreferrer");
  };

  const copyLink = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = link;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const shareNative = async () => {
    try {
      await navigator.share({ title, text: description, url: link });
    } catch {
      /* annulé par l'utilisateur */
    }
  };

  const bubbles = (size) =>
    NETWORKS.map((net) => (
      <Bubble
        key={net.id}
        color={net.color}
        label={t("on", { network: net.name })}
        href={link ? net.build(params()) : undefined}
        onClick={(e) => openShare(e, net)}
        size={size}
        tooltip={variant === "rail"}
      >
        <net.Glyph className="w-[15px] h-[15px]" />
      </Bubble>
    ));

  /* ── Rail vertical (desktop large) ── */
  if (variant === "rail") {
    return (
      <aside
        ref={rootRef}
        aria-label={t("label")}
        className={`hidden xl:flex fixed top-1/2 -translate-y-1/2 start-5 z-40 flex-col items-center gap-3 ${className}`}
      >
        <span
          data-share-item
          className="[writing-mode:vertical-rl] rotate-180 font-label-sm text-[10px] uppercase tracking-[0.32em] text-on-surface-variant/70 select-none"
        >
          {t("label")}
        </span>
        <span data-share-item className="w-px h-8 bg-outline-variant" />

        {bubbles("lg")}

        <span data-share-item className="w-px h-8 bg-outline-variant" />

        <Bubble
          color={UTILITY_COLOR}
          label={copied ? t("copied") : t("copy")}
          onClick={copyLink}
          size="lg"
          solid={false}
        >
          {copied ? <Check size={15} /> : <Link2 size={15} />}
        </Bubble>

        <span aria-live="polite" className="sr-only">
          {copied ? t("copied") : ""}
        </span>
      </aside>
    );
  }

  /* ── Barre inline (dans le flux) ──
     inline-flex : le parent peut la centrer avec justify-center. */
  return (
    <div
      ref={rootRef}
      className={`inline-flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}
    >
      <span className="font-label-sm text-[10px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-on-surface-variant">
        {t("label")}
      </span>
      <span aria-hidden="true" className="hidden sm:block h-px w-6 bg-outline-variant" />

      <div className="flex items-center gap-2">
        {bubbles("md")}

        <span aria-hidden="true" className="hidden sm:block mx-1 h-5 w-px bg-outline-variant" />

        {/* Le partage natif couvre déjà la copie : on masque le bouton
            copier au doigt pour garder la barre sur une seule ligne. */}
        <Bubble
          color={UTILITY_COLOR}
          label={copied ? t("copied") : t("copy")}
          onClick={copyLink}
          solid={false}
          tooltip={false}
          className={nativeReady ? "hidden sm:flex" : ""}
        >
          {copied ? <Check size={15} /> : <Link2 size={15} />}
        </Bubble>

        {nativeReady && (
          <Bubble
            color={UTILITY_COLOR}
            label={t("native")}
            onClick={shareNative}
            solid={false}
            tooltip={false}
          >
            <Share2 size={15} />
          </Bubble>
        )}
      </div>

      {/* Confirmation textuelle : desktop seulement, l'icône ✓ suffit au doigt */}
      <span
        aria-live="polite"
        className={[
          "hidden sm:inline font-label-sm text-[10px] uppercase tracking-[0.16em] text-on-tertiary-container",
          "transition-opacity duration-300",
          copied ? "opacity-100" : "opacity-0",
        ].join(" ")}
      >
        {copied ? t("copied") : ""}
      </span>
    </div>
  );
}