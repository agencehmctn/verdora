"use client";

// src/components/ShareButtons.jsx
// ─────────────────────────────────────────────────────────────
// Partage social — Facebook · Pinterest
// + copie du lien et partage natif (mobile).
//
// Trois variantes :
//   variant="rail"     → rail vertical fixe, centré à gauche, ≥ xl
//   variant="inline"   → barre horizontale dans le flux (mobile + desktop)
//   variant="compact"  → pastilles seules, sans libellé (lightbox produit)
//
// PARTI PRIS VISUEL (révision) : pastilles DISCRÈTES partout.
//   Les blobs pleins bleu/rouge de 44 px faisaient « widget collé » dans
//   une planche d'herbier. Au repos : contour hairline, fond transparent,
//   glyphe à la couleur de la marque (la reconnaissance passe par la
//   FORME + la teinte du trait, pas par un aplat). Le remplissage plein
//   ne survient qu'au survol, sur pointeur fin.
//
//   Le cercle visible descend à 28–36 px, mais la CIBLE TACTILE reste
//   ≥ 44 px grâce au pseudo-élément `after` (-inset-1.5 + gap accordé).
//   Ne pas retirer ce pseudo-élément en pensant « nettoyer » : c'est lui
//   qui tient l'accessibilité au doigt.
//
// ⚠️ Quatre pièges à ne pas réintroduire :
//   1. `link` DOIT suivre `url` (dépendance + setState inconditionnel) :
//      dans la lightbox, `url` change à chaque produit. Un `useState(url)`
//      seul fige la valeur du premier rendu et partage le produit précédent.
//   2. `noopener` dans la CHAÎNE DE FEATURES fait renvoyer `null` à
//      window.open même quand la popup s'ouvre → le repli se déclenchait
//      à tort et ouvrait un second onglet. On coupe `opener` à la main.
//   3. Pinterest va CHERCHER l'image côté serveur : `media` doit être
//      absolu et public. Relatif ou localhost → fenêtre sans visuel.
//   4. Facebook IGNORE `quote` : l'aperçu vient des og: de la page cible.
//      Idem pour le TITRE Pinterest, qui est relu depuis og:title — il
//      n'existe AUCUN paramètre `title` dans le pin builder. Le nom est
//      donc préfixé à la description (`d`) en repli, pour rester visible
//      tant que le crawler n'est pas passé (fiche neuve, cache froid).
//      Ne pas retirer ce préfixe en croyant à un doublon.
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { gsap } from "gsap";
import { useTranslations } from "next-intl";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://verdora.tn";

const absolute = (u) => {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  return `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`;
};

/* ── Image envoyée à Pinterest (`media=`) ───────────────────────
   Pinterest TÉLÉCHARGE cette URL côté serveur au moment du « Enregistrer ».
   Si le fichier est trop lourd ou dans un format qu'il digère mal (WebP),
   son fetch dépasse le délai de la passerelle : celle-ci renvoie alors du
   texte brut (« upstream request timeout ») là où le front attend du JSON,
   d'où la boîte « Un problème est survenu / Unexpected token 'u' ».

   ⚠️ Ne PAS passer `plant.imageUrl` brut : c'est l'ORIGINAL Sanity, souvent
   plusieurs Mo et parfois en .webp. On demande au CDN Sanity une version
   JPEG bornée en largeur — même logique que `shareImage()` dans
   lib/share-meta.js, mais côté client et sans recadrage (fit=max), pour ne
   pas décapiter la plante dans un pin vertical.

   `fit=max` : garde le ratio, plafonne la largeur. `fm=jpg` : format lisible
   par tous les crawlers. `q=80` : ~150–250 Ko au lieu de 3–6 Mo. */
const PIN_MEDIA_PARAMS = "w=1000&fit=max&fm=jpg&q=80";

const pinMedia = (u) => {
  if (!u) return "";

  // Asset Sanity : le CDN sait convertir et redimensionner à la volée.
  if (u.includes("cdn.sanity.io")) {
    return `${u.split("?")[0]}?${PIN_MEDIA_PARAMS}`;
  }

  // Photo LOCALE en .webp : aucune conversion possible ici, et Pinterest
  // échoue dessus une fois sur deux. Mieux vaut un pin au visuel de marque
  // qu'un pin vide ou une erreur de passerelle.
  // (Supprimer ces deux lignes le jour où /public/images passe en JPEG.)
  if (/\.webp($|\?)/i.test(u)) return `${SITE_URL}/og-image.png`;

  return u;
};

/* ── Glyphes de marque (lucide n'a pas Pinterest) ── */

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

/* ── Réseaux ───────────────────────────────────────────────── */

const NETWORKS = [
  {
    id: "facebook",
    name: "Facebook",
    Glyph: FacebookGlyph,
    color: "#1877F2",
    win: [640, 660],
    // `u` seul : tout le reste vient des og: de la page cible.
    build: ({ u }) => `https://www.facebook.com/sharer/sharer.php?u=${u}`,
  },
  {
    id: "pinterest",
    name: "Pinterest",
    Glyph: PinterestGlyph,
    color: "#E60023",
    // En dessous de ~950px, le pin builder masque le champ description.
    win: [1000, 760],
    // Pas de `title` : Pinterest n'en accepte pas. Le nom de la plante est
    // déjà en tête de `d` (voir `params()`), et le titre définitif du pin
    // provient de og:title une fois la page crawlée.
    build: ({ u, d, i }) =>
      `https://www.pinterest.com/pin/create/button/?url=${u}` +
      (i ? `&media=${i}` : "") +
      `&description=${d}`,
  },
];

const UTILITY_COLOR = "#0F2A1D";

/* ── Bulle ─────────────────────────────────────────────────────
   `brand=true`  → le glyphe porte la couleur du réseau au repos
   `brand=false` → glyphe neutre (boutons utilitaires)
   Dans les deux cas : fond transparent au repos, remplissage plein
   au survol seulement (donc jamais au doigt).                    */

function Bubble({
  color,
  label,
  href,
  onClick,
  size = "md",
  brand = true,
  tooltip = true,
  className = "",
  children,
}) {
  // Cercle VISIBLE. La cible tactile est étendue par `after` ci-dessous.
  const dim =
    size === "lg" ? "w-9 h-9" : size === "sm" ? "w-7 h-7" : "w-8 h-8";
  const Tag = href ? "a" : "button";

  const shell = [
    "group/bubble relative isolate flex items-center justify-center shrink-0 rounded-full",
    dim,
    "border border-outline-variant bg-transparent select-none",
    // Cible tactile ≥ 44px sans grossir le cercle.
    "after:content-[''] after:absolute after:-inset-1.5 after:rounded-full",
    "transition-[color,transform,border-color,box-shadow] duration-300 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-tertiary-container focus-visible:ring-offset-2",
    "motion-reduce:transition-none",
    // Le survol n'existe pas au doigt : réservé au pointeur fin.
    "[@media(hover:hover)]:hover:text-white [@media(hover:hover)]:hover:border-transparent",
    "[@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-md",
    className,
  ].join(" ");

  const fill = [
    "absolute inset-0 -z-10 rounded-full scale-0 opacity-0",
    "transition-transform duration-300 ease-out motion-reduce:transition-none",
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
      // Teinte de repos : marque pour les réseaux, neutre pour le reste.
      style={{ color: brand ? color : "var(--color-on-surface-variant)" }}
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

/* ── Composant principal ─────────────────────────────────────
   `title` → titre complet (« Nom · Verdora ») : partage natif, Reddit…
   `name`  → nom NU de la plante, préfixé à la description Pinterest.
             Si absent, on retombe sur `title`.                       */

export default function ShareButtons({
  variant = "inline",
  url = "",
  title = "",
  name = "",
  description = "",
  image = "",
  className = "",
}) {
  const t = useTranslations("Share");
  const [link, setLink] = useState(url);
  const [copied, setCopied] = useState(false);
  const [nativeReady, setNativeReady] = useState(false);
  const rootRef = useRef(null);

  // `url` change à chaque produit dans la lightbox : setState inconditionnel,
  // sinon les boutons restent sur la fiche précédente.
  useEffect(() => {
    setLink(url || window.location.href.split("#")[0]);
  }, [url]);

  // navigator.share n'existe pas au rendu serveur : jamais lu pendant
  // l'hydratation, sinon décalage client/serveur.
  useEffect(() => {
    setNativeReady(typeof navigator !== "undefined" && !!navigator.share);
  }, []);

  // Apparition en cascade
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el.querySelectorAll("[data-share-item]"),
      { opacity: 0, y: 8, scale: 0.92 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.45,
        stagger: 0.06,
        ease: "power3.out",
        delay: variant === "rail" ? 0.6 : 0.3,
      }
    );
  }, [variant]);

  const params = useCallback(() => {
    // Le titre du pin vient de og:title de la page cible : aucun paramètre
    // d'URL ne permet de le forcer. Tant que le crawler Pinterest n'est pas
    // passé, seule la description s'affiche — on y met donc le nom en tête.
    // Le test `startsWith` évite le doublon quand la description hero
    // commence déjà par le nom de la plante.
    const pinName = (name || title).trim();
    const pinBody = (description || title).trim();
    const pinDescription =
      pinName && pinBody && !pinBody.startsWith(pinName)
        ? `${pinName} — ${pinBody}`
        : pinBody || pinName;

    return {
      u: encodeURIComponent(absolute(link)),
      t: encodeURIComponent(title.slice(0, 300)),
      // Ce texte est ce que Pinterest indexe : jamais vide.
      d: encodeURIComponent(pinDescription.slice(0, 480)),
      // pinMedia() AVANT encodeURIComponent : voir le commentaire en tête.
      i: encodeURIComponent(pinMedia(absolute(image))),
    };
  }, [link, title, name, description, image]);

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

    // PAS de `noopener` ici : il ferait renvoyer null même en cas de succès.
    const popup = window.open(
      target,
      `share-${net.id}`,
      `width=${width},height=${height},left=${left},top=${top}`
    );

    if (popup) {
      popup.opener = null; // même protection, sans casser la valeur de retour
      popup.focus();
    } else {
      window.open(target, "_blank", "noopener,noreferrer"); // vraie popup bloquée
    }
  };

  const copyLink = async () => {
    if (!link) return;
    const value = absolute(link);
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = value;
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
      await navigator.share({ title, text: description, url: absolute(link) });
    } catch {
      /* annulé par l'utilisateur */
    }
  };

  // Le glyphe reste à ~44 % du cercle : en dessous il devient un point,
  // au-dessus la pastille paraît pleine même sans aplat.
  const glyph = (size) =>
    size === "lg" ? 15 : size === "sm" ? 12 : 13;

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
        <net.Glyph
          style={{ width: glyph(size), height: glyph(size) }}
        />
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
          className="[writing-mode:vertical-rl] rotate-180 font-label-sm text-[9px] uppercase tracking-[0.3em] text-on-surface-variant/70 select-none"
        >
          {t("label")}
        </span>
        <span data-share-item className="w-px h-7 bg-outline-variant" />

        {bubbles("lg")}

        <span data-share-item className="w-px h-7 bg-outline-variant" />

        <Bubble
          color={UTILITY_COLOR}
          label={copied ? t("copied") : t("copy")}
          onClick={copyLink}
          size="lg"
          brand={false}
        >
          {copied ? <Check size={14} /> : <Link2 size={14} />}
        </Bubble>

        <span aria-live="polite" className="sr-only">
          {copied ? t("copied") : ""}
        </span>
      </aside>
    );
  }

  /* ── Compact (lightbox produit) ──
     Pas de libellé ni de filet : le panneau est déjà dense, et la ligne
     doit tenir sous les CTA sans repousser le bouton d'ajout hors du pli
     sur iOS. gap-3 : les cibles tactiles étendues ne se chevauchent pas. */
  if (variant === "compact") {
    return (
      <div ref={rootRef} className={`flex items-center gap-3 ${className}`}>
        {bubbles("sm")}

        <Bubble
          color={UTILITY_COLOR}
          label={copied ? t("copied") : t("copy")}
          onClick={copyLink}
          size="sm"
          brand={false}
          tooltip={false}
        >
          {copied ? <Check size={12} /> : <Link2 size={12} />}
        </Bubble>

        {nativeReady && (
          <Bubble
            color={UTILITY_COLOR}
            label={t("native")}
            onClick={shareNative}
            size="sm"
            brand={false}
            tooltip={false}
          >
            <Share2 size={12} />
          </Bubble>
        )}

        <span aria-live="polite" className="sr-only">
          {copied ? t("copied") : ""}
        </span>
      </div>
    );
  }

  /* ── Barre inline (dans le flux) ──
     inline-flex : le parent peut la centrer avec justify-center.
     Sur mobile : libellé plus discret, filets masqués, gap-3 pour laisser
     respirer les cibles tactiles étendues. */
  return (
    <div
      ref={rootRef}
      className={`inline-flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}
    >
      <span className="font-label-sm text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.26em] text-on-surface-variant/80">
        {t("label")}
      </span>
      <span aria-hidden="true" className="hidden sm:block h-px w-5 bg-outline-variant" />

      <div className="flex items-center gap-3 sm:gap-2.5">
        {bubbles("md")}

        <span aria-hidden="true" className="hidden sm:block mx-0.5 h-4 w-px bg-outline-variant" />

        {/* Le partage natif couvre déjà la copie : on masque le bouton
            copier au doigt pour garder la barre sur une seule ligne. */}
        <Bubble
          color={UTILITY_COLOR}
          label={copied ? t("copied") : t("copy")}
          onClick={copyLink}
          brand={false}
          tooltip={false}
          className={nativeReady ? "hidden sm:flex" : ""}
        >
          {copied ? <Check size={13} /> : <Link2 size={13} />}
        </Bubble>

        {nativeReady && (
          <Bubble
            color={UTILITY_COLOR}
            label={t("native")}
            onClick={shareNative}
            brand={false}
            tooltip={false}
          >
            <Share2 size={13} />
          </Bubble>
        )}
      </div>

      {/* Confirmation textuelle : desktop seulement, l'icône ✓ suffit au doigt */}
      <span
        aria-live="polite"
        className={[
          "hidden sm:inline font-label-sm text-[9px] uppercase tracking-[0.16em] text-on-tertiary-container",
          "transition-opacity duration-300",
          copied ? "opacity-100" : "opacity-0",
        ].join(" ")}
      >
        {copied ? t("copied") : ""}
      </span>
    </div>
  );
}