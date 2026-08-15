"use client";

// src/components/NurseryDetail.jsx
//
// Fiche pépinière + lightbox produit.
//
// ⚠️ Quatre points de structure à ne pas défaire :
//   1. TOUS les hooks vivent avant le retour « pépinière introuvable ».
//      Avant, `useMemo(view)` était APRÈS ce retour : c'est un appel de
//      hook conditionnel, qui ne pardonne pas dès qu'une même instance
//      passe de `nursery` défini à `null` (navigation client).
//   2. L'élément ouvert dans la lightbox vit dans l'URL, et cette URL est
//      un CHEMIN RÉEL (/marketplace/:id/p/:plantId), pas un paramètre de
//      requête. La différence est tout le sujet : Facebook n'exécute pas
//      le JS, il crawle l'URL partagée et lit ses og:. Un `?p=` n'était
//      lu que par ce composant, donc l'aperçu retombait sur la pépinière.
//      Les routes /p/ et /a/ rendent ces og: côté serveur.
//   3. `initialItem` vient de ces routes : c'est ainsi que la lightbox
//      s'ouvre déjà sur le bon produit quand on arrive par un lien partagé.
//   4. Une offre s'identifie par `uid`, JAMAIS par `plantId`. Une même
//      plante peut légitimement apparaître plusieurs fois dans le stock
//      (pot 20 cm et pot 40 cm), et deux fiches fusionnées peuvent avoir
//      apporté chacune leur offre. `plantId` en clé React provoquait
//      « two children with the same key » et des cartes dupliquées.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  MapPin,
  Truck,
  Store,
  Phone,
  ArrowLeft,
  ArrowUpRight,
  Check,
  X,
  Package,
  Sprout,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { products } from "@/lib/collection";
import { buildWhatsAppLink } from "@/lib/nurseries";
import {
  pinDescription,
  productPath,
  // Convertit une source en JPEG 1200x630 via le CDN Sanity, ou renvoie
  // l'image de marque. Indispensable pour `media` : Pinterest telecharge
  // le fichier cote serveur et expire sur un WebP pleine resolution.
  shareImage as shareImageFor,
  // Variante PINTEREST : cadrage d'origine (fit=max, sans crop), JPEG
  // borne a 1200px. La carte 1200x630 est un format Facebook — dans le
  // pin builder elle sort petite et mal cadree.
  pinImage as pinImageFor,
  offerImgSources,
  accessoryImgSources,
} from "@/lib/share-meta";
import AddToCartButton from "@/components/AddToCartButton";
import ShareButtons from "@/components/ShareButtons";
import { FaFacebook, FaInstagram } from "react-icons/fa";

const ACC_KEYS = ["pot", "soil", "fertilizer", "tool", "other"];
const FALLBACK_IMG = "/images/lavender.webp";

/* Identité d'une offre. `offerId` (l'_id Sanity de l'offre) est la bonne
   valeur ; le repli ne sert qu'aux stocks locaux et aux projections qui
   ne l'exposent pas encore. Ce repli inclut l'index, donc il se décale si
   l'ordre du stock change : un lien `?o=` partagé peut alors rouvrir la
   mauvaise taille. Raison de plus pour exposer `"offerId": _id` dans la
   projection de getNurseryById. */
const offerUid = (s, i) =>
  s.offerId ||
  s._id ||
  `${s.plantId}::${(s.size || "").trim().toLowerCase()}::${i}`;

/* Retire le segment produit d'un chemin : /fr/marketplace/b1/p/42 →
   /fr/marketplace/b1. Sert à reconstruire l'URL quelle que soit la route
   d'arrivée (fiche pépinière ou lien de partage). */
const stripItemSegment = (pathname) =>
  pathname.replace(/\/(p|a)\/[^/]+\/?$/, "");

/* Styles critiques de la lightbox, poses en ligne A DESSEIN.
   Deux pannes possibles avec une feuille externe seule :
   1. globals.css pas encore recompile => l'overlay retombe en bloc
      normal et s'affiche en bas de page ;
   2. un header/footer a un z-index plus haut que le notre.
   Ces trois regles-la ne peuvent pas rater. Tout le reste
   (mise en page, couleurs, animations) vit dans globals.css. */
const LB_ROOT = {
  position: "fixed",
  inset: 0,
  zIndex: 2147483000,
  display: "flex",
  justifyContent: "center",
};
const LB_SCRIM = {
  position: "absolute",
  inset: 0,
  background: "rgba(5, 25, 14, 0.74)",
};
const LB_SHELL = {
  position: "relative",
  zIndex: 1,
  width: "100%",
  background: "#fff",
  overflow: "hidden",
};

function WhatsAppIcon({ size = 17 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.82 9.82 0 001.518 5.262l-.999 3.648 3.99-1.057zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.71.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}

/* Branche d'herbier : trait de dessin scientifique, jamais un aplat.
   Dessinee en `stroke` uniquement pour rester lisible a 7 % d'opacite. */
function BotanicalBranch({ className = "" }) {
  const nodes = [46, 92, 138, 184, 230];
  const leaf = "M0 0C20-15 48-12 62 2 48 16 20 18 0 0Z";
  return (
    <svg
      className={className}
      viewBox="0 0 260 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M130 318C130 248 126 168 130 96c3-50 6-76 8-92"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {nodes.map((y, i) => (
        <g key={y} opacity={1 - i * 0.13}>
          <g transform={`translate(130 ${y}) rotate(${-27 - i * 3})`}>
            <path d={leaf} stroke="currentColor" strokeWidth="1" />
            <path d="M0 0 62 2" stroke="currentColor" strokeWidth="0.6" />
          </g>
          <g transform={`translate(130 ${y + 22}) rotate(${207 + i * 3})`}>
            <path d={leaf} stroke="currentColor" strokeWidth="1" />
            <path d="M0 0 62 2" stroke="currentColor" strokeWidth="0.6" />
          </g>
        </g>
      ))}
    </svg>
  );
}

/* ══════════════════════════════════════════════
   LIGHTBOX — planche de specimen plein ecran
   ------------------------------------------------
   Monte dans <body> par portail : la fiche pepiniere
   cree deja des contextes d'empilement (isolation,
   sticky, z-index), un overlay rendu a l'interieur
   passerait sous le hero sur certains navigateurs.
   ══════════════════════════════════════════════ */
function ProductLightbox({
  view,
  total,
  index,
  onClose,
  onPrev,
  onNext,
  labels,
  isAr,
}) {
  const [zoom, setZoom] = useState(false);
  const closeRef = useRef(null);
  const touchX = useRef(null);

  // Nouvelle fiche => on repart du cadrage « photo entiere ».
  useEffect(() => setZoom(false), [view.key]);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  // Verrou de defilement : sans lui la page defile derriere l'overlay
  // des que le doigt sort du panneau.
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") return onClose();
      if (total < 2) return;
      // Les fleches suivent le sens de lecture, pas la geometrie.
      if (e.key === "ArrowRight") return isAr ? onPrev() : onNext();
      if (e.key === "ArrowLeft") return isAr ? onNext() : onPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext, total, isAr]);

  const onTouchStart = (e) => {
    touchX.current = e.changedTouches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current == null || total < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 55) return;
    const forward = isAr ? dx > 0 : dx < 0;
    forward ? onNext() : onPrev();
  };

  const pad = (n) => String(n).padStart(2, "0");

  return (
    /* dir explicite : la lightbox est montee dans <body>, hors de
       l'arbre de la page. Si le projet pose dir sur un wrapper et non
       sur <html>, les regles [dir="rtl"] ne l'atteindraient pas. */
    <div
      className="ndl"
      style={LB_ROOT}
      dir={isAr ? "rtl" : "ltr"}
      role="dialog"
      aria-modal="true"
      aria-label={view.name}
    >
      <button
        type="button"
        className="ndl__scrim"
        style={LB_SCRIM}
        aria-label={labels.close}
        onClick={onClose}
      />

      <div className="ndl__shell" style={LB_SHELL}>
        <button
          ref={closeRef}
          type="button"
          className="ndl__close"
          onClick={onClose}
          aria-label={labels.close}
        >
          <X size={16} strokeWidth={2.2} />
        </button>

        <div
          className={zoom ? "ndl__plate ndl__plate--zoom" : "ndl__plate"}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {view.img ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img className="ndl__img" src={view.img} alt={view.name} />
          ) : (
            <span className="ndl__noimg">
              <Package size={40} strokeWidth={1.2} />
            </span>
          )}

          <span
            className={view.inStock ? "ndl__stock" : "ndl__stock ndl__stock--out"}
          >
            {view.inStock ? (
              <Check size={9} strokeWidth={3} />
            ) : (
              <X size={9} strokeWidth={3} />
            )}
            {view.inStock ? labels.inStock : labels.outOfStock}
          </span>

          {view.img && (
            <button
              type="button"
              className="ndl__zoom"
              onClick={() => setZoom((z) => !z)}
              aria-pressed={zoom}
              aria-label={zoom ? labels.fitImage : labels.fillImage}
            >
              {zoom ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          )}

          {total > 1 && (
            <>
              <button
                type="button"
                className="ndl__nav ndl__nav--prev"
                onClick={onPrev}
                aria-label={labels.previous}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="ndl__nav ndl__nav--next"
                onClick={onNext}
                aria-label={labels.next}
              >
                <ChevronRight size={18} />
              </button>
              <span className="ndl__index" dir="ltr">
                {pad(index + 1)} <i>/</i> {pad(total)}
              </span>
            </>
          )}
        </div>

        <div className="ndl__panel">
          <div className="ndl__eyebrow">{view.eyebrow}</div>

          <h2 className="ndl__name">{view.name}</h2>

          {view.sub && <div className="ndl__sub">{view.sub}</div>}

          {view.desc && <p className="ndl__desc">{view.desc}</p>}

          <div className="ndl__price">
            <b>{view.price}</b>
            <span>{labels.currency}</span>
          </div>

          <div className="ndl__actions">
            {view.href ? (
              <Link href={view.href} className="ndl__link" onClick={onClose}>
                {labels.viewDetails}
                <ArrowUpRight size={13} />
              </Link>
            ) : (
              <span className="ndl__link ndl__link--mute">{view.eyebrow}</span>
            )}

            <span className="ndl__cart">
              <AddToCartButton
                variant="icon"
                nurseryId={view.nurseryId}
                nursery={view.nursery}
                offer={view.cartOffer}
                plant={view.cartPlant}
              />
            </span>
          </div>

          {/* ── Partage ──
              `key={view.key}` : remonte les pastilles à chaque produit, ce
              qui rejoue la cascade gsap et remet l'état « copié » à zéro.
              La clé est bâtie sur l'uid de l'offre, pas sur le plantId :
              passer du pot 20 cm au pot 40 cm doit remonter le bloc. */}
          <div className="ndl__share">
            <span className="ndl__share-label">{labels.share}</span>
            <ShareButtons
              key={view.key}
              variant="compact"
              url={view.shareUrl}
              title={view.shareTitle}
              description={view.shareDescription}
              image={view.shareImg}
              pinImage={view.pinImg}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NurseryDetail({ nursery, initialItem = null }) {
  const t = useTranslations("Marketplace");
  const tGov = useTranslations("Governorates");
  const locale = useLocale();
  const isAr = locale === "ar";

  // Repli si la cle n'existe pas encore dans les fichiers de messages :
  // la fiche ne doit pas tomber pour un libelle manquant.
  const tx = useCallback(
    (key, fr, ar) => (t.has?.(key) ? t(key) : isAr ? ar : fr),
    [t, isAr]
  );

  // { kind: "plant" | "acc", index } — l'element ouvert dans la lightbox.
  const [active, setActive] = useState(null);
  const [mounted, setMounted] = useState(false);
  const lastTrigger = useRef(null);
  const openedOnce = useRef(false);

  // Primitifs, pas l'objet : la prop est recreee a chaque rendu du parent
  // et ferait boucler l'effet d'ouverture.
  const initKind = initialItem?.kind || null;
  const initId = initialItem?.id != null ? String(initialItem.id) : null;

  useEffect(() => setMounted(true), []);

  /* ── Donnees derivees ──
     En useMemo AVANT tout retour conditionnel : ce sont des hooks. */

  // Joint chaque offre du stock a la fiche plante de la collection.
  const offers = useMemo(
    () =>
      (nursery?.stock || []).map((s, i) => {
        const local = products.find((p) => p.id === s.plantId);
        const plant = local || {
          id: s.plantId,
          name: s.plantName,
          image: s.plantImage,
          imageUrl: s.plantImageUrl,
        };
        return { ...s, uid: offerUid(s, i), inStock: s.inStock ?? true, plant };
      }),
    [nursery]
  );

  /* Plantes portées par PLUSIEURS offres — deux tailles, deux
     conditionnements, ou un doublon hérité d'une fusion de fiches. Elles
     seules ont besoin d'être départagées dans l'URL : pour toutes les
     autres, /p/:plantId reste sans ambiguïté et les liens déjà partagés
     restent intacts. */
  const ambiguous = useMemo(() => {
    const seen = new Map();
    for (const o of offers) seen.set(o.plantId, (seen.get(o.plantId) || 0) + 1);
    return new Set(
      [...seen].filter(([, n]) => n > 1).map(([plantId]) => plantId)
    );
  }, [offers]);

  const accessories = useMemo(
    () =>
      (nursery?.accessories || []).map((a) => ({
        ...a,
        inStock: a.inStock ?? true,
      })),
    [nursery]
  );

  // Infos minimales de la pepiniere a memoriser dans le panier (autonome).
  const nurseryMini = useMemo(
    () => ({
      id: nursery?.id,
      name: nursery?.name,
      nameAr: nursery?.nameAr,
      whatsapp: nursery?.whatsapp,
      delivery: nursery?.delivery,
      deliveryPrice: nursery?.deliveryPrice ?? 0,
    }),
    [nursery]
  );

  /* ── URL de l'element ouvert ──
     On écrit le CHEMIN de la route produit, pas un `?p=`. La barre
     d'adresse affiche donc en permanence l'URL qui sera partagée — celle
     dont le serveur sait rendre les og:.
     `?o=` ne s'ajoute que pour départager deux offres d'une même plante.
     Le serveur l'ignore : les og: restent ceux de la plante, c'est bien
     elle qu'on partage. Seul le client s'en sert pour rouvrir la bonne
     carte.
     replaceState et pas push : la lightbox n'est pas une navigation, on
     ne veut pas piéger le bouton « retour » dans la galerie. */
  const syncUrl = useCallback((kind, id, uid = null) => {
    if (typeof window === "undefined") return;
    const base = stripItemSegment(window.location.pathname);
    if (!id) {
      window.history.replaceState(null, "", base || "/");
      return;
    }
    const path = `${base}/${kind === "acc" ? "a" : "p"}/${encodeURIComponent(id)}`;
    window.history.replaceState(
      null,
      "",
      uid ? `${path}?o=${encodeURIComponent(uid)}` : path
    );
  }, []);

  const openAt = (kind, index) => (e) => {
    lastTrigger.current = e.currentTarget;
    setActive({ kind, index });
    const item = kind === "acc" ? accessories[index] : offers[index];
    const id = kind === "acc" ? item?.id : item?.plantId;
    if (!id) return;
    syncUrl(kind, id, kind === "plant" && ambiguous.has(id) ? item.uid : null);
  };

  const close = useCallback(() => {
    setActive(null);
    syncUrl(null, null);
    lastTrigger.current?.focus?.();
  }, [syncUrl]);

  /* ── Ouverture depuis un lien partagé ──
     Trois sources, dans cet ordre :
       1. `initialItem` — routes /p/:plantId et /a/:accId (cas normal) ;
       2. `?o=` — désigne l'offre exacte quand la plante en a plusieurs ;
       3. `?p=` / `?a=` — anciens liens déjà partagés sur Facebook et
          Pinterest. Ne pas retirer ce repli : ces URLs circulent encore.
     Lecture directe de window.location plutôt que useSearchParams, qui
     imposerait une frontière <Suspense> au build sur les pages statiques. */
  useEffect(() => {
    if (openedOnce.current) return;
    if (!offers.length && !accessories.length) return;
    openedOnce.current = true;

    const sp = new URLSearchParams(window.location.search);
    let kind = initKind;
    let id = initId;

    if (!id) {
      const p = sp.get("p");
      const a = sp.get("a");
      kind = p ? "plant" : a ? "acc" : null;
      id = p || a;
    }
    if (!id) return;

    const list = kind === "acc" ? accessories : offers;

    // L'offre exacte d'abord, la plante ensuite : sans `?o=`, on ouvre la
    // première offre de la plante, ce qui reste un comportement correct.
    const wantedUid = kind === "acc" ? null : sp.get("o");
    let i = -1;
    if (wantedUid) i = offers.findIndex((x) => String(x.uid) === wantedUid);
    if (i < 0) {
      i = list.findIndex(
        (x) => String(kind === "acc" ? x.id : x.plantId) === String(id)
      );
    }

    if (i >= 0) {
      setActive({ kind, index: i });
      // Aligne l'ancien `?p=` sur le chemin canonique : le lien recopié
      // depuis la barre d'adresse est alors le bon.
      const item = list[i];
      syncUrl(
        kind,
        id,
        kind === "plant" && ambiguous.has(item.plantId) ? item.uid : null
      );
    }
  }, [offers, accessories, ambiguous, initKind, initId, syncUrl]);

  // Libelle traduit d'une categorie d'accessoire ; on retombe sur la
  // valeur brute si Sanity envoie une categorie hors liste.
  const accLabel = useCallback(
    (category) =>
      ACC_KEYS.includes(category) ? t(`accessoryCategories.${category}`) : category,
    [t]
  );

  // Source d'image d'une offre — meme cascade dans la carte et la lightbox.
  const offerImg = (offer) =>
    offer.offerImageUrl ||
    offer.plant.imageUrl ||
    (offer.plant.image ? `/images/${offer.plant.image}.webp` : FALLBACK_IMG);

  const activeList = active?.kind === "acc" ? accessories : offers;
  const activeItem = active ? activeList[active.index] : null;

  // Modele de vue unique : la lightbox ne connait ni plante ni accessoire.
  const view = useMemo(() => {
    if (!active || !activeItem || !nursery) return null;

    const nurseryName = isAr ? nursery.nameAr : nursery.name;
    const city = isAr ? nursery.cityAr : nursery.city;
    const currency = t("currency");

    if (active.kind === "plant") {
      const o = activeItem;
      return {
        key: `p-${o.uid}`,
        name: o.plant.name,
        eyebrow: t("plantsTitle"),
        sub: o.size || null,
        desc: isAr ? o.plant.descriptionAr || null : o.plant.description || null,
        price: o.price,
        inStock: o.inStock,
        img: offerImg(o),
        // Image d'AFFICHAGE ci-dessus (format d'origine, le navigateur
        // lit le WebP). Image de PARTAGE ci-dessous : ne jamais fusionner
        // les deux, c'est ce qui faisait expirer le pin builder.
        shareImg: shareImageFor(offerImgSources(o)),
        pinImg: pinImageFor(offerImgSources(o)),
        href: `/plant/${o.plant.id}`,
        nurseryId: nursery.id,
        nursery: nurseryMini,
        cartOffer: o,
        cartPlant: o.plant,

        /* ── Partage ──
           Chemin de la route produit : c'est CE lien que Facebook va
           crawler, et il y trouvera les og: de la plante. Le titre part
           dans og:title côté serveur ET dans `title` ici, pour le partage
           natif mobile (navigator.share).
           La taille entre dans le titre quand la plante a plusieurs
           offres : « Monstera · 20 cm · Pépinière X » plutôt que deux
           partages rigoureusement identiques. */
        shareUrl: productPath(locale, nursery.id, "plant", o.plantId),
        shareTitle: [
          o.plant.name,
          ambiguous.has(o.plantId) && o.size ? o.size : null,
          nurseryName,
        ]
          .filter(Boolean)
          .join(" · "),
        shareDescription: pinDescription({
          name: o.plant.name,
          price: o.price,
          currency,
          category: t("plantsTitle"),
          nurseryName,
          city,
          locale,
        }),
      };
    }

    const a = activeItem;
    return {
      key: `a-${a.id}`,
      name: a.name,
      eyebrow: accLabel(a.category),
      sub: null,
      desc: a.description || null,
      price: a.price,
      inStock: a.inStock,
      img: a.imageUrl || null,
      shareImg: shareImageFor(accessoryImgSources(a, nursery)),
      pinImg: pinImageFor(accessoryImgSources(a, nursery)),
      href: null,
      nurseryId: nursery.id,
      nursery: nurseryMini,
      cartOffer: {
        plantId: `acc-${a.id}`,
        price: a.price,
        inStock: a.inStock,
        size: accLabel(a.category),
      },
      cartPlant: { id: `acc-${a.id}`, name: a.name, imageUrl: a.imageUrl },
      shareUrl: productPath(locale, nursery.id, "acc", a.id),
      shareTitle: `${a.name} · ${nurseryName}`,
      shareDescription: pinDescription({
        name: a.name,
        price: a.price,
        currency,
        category: accLabel(a.category),
        nurseryName,
        city,
        locale,
      }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, activeItem, isAr, locale, nursery, nurseryMini, accLabel, ambiguous, t]);

  const step = (dir) => () =>
    setActive((cur) => {
      if (!cur) return cur;
      const list = cur.kind === "acc" ? accessories : offers;
      const len = list.length;
      const index = (cur.index + dir + len) % len;
      // L'URL suit la navigation clavier / flèches, sinon on partage
      // toujours le premier produit ouvert.
      const item = list[index];
      const id = cur.kind === "acc" ? item?.id : item?.plantId;
      if (id) {
        syncUrl(
          cur.kind,
          id,
          cur.kind === "plant" && ambiguous.has(id) ? item.uid : null
        );
      }
      return { ...cur, index };
    });

  /* ── Retour « introuvable » — APRÈS tous les hooks ── */
  if (!nursery) {
    return (
      <div className="nd-404">
        <p className="nd-404__title">{t("notFound")}</p>
        <Link href="/marketplace" className="nd-404__link">
          <ArrowLeft size={13} />
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const name = isAr ? nursery.nameAr : nursery.name;
  const city = isAr ? nursery.cityAr : nursery.city;
  const description = isAr ? nursery.descriptionAr : nursery.description;
  const deliveryNote = isAr ? nursery.deliveryNoteAr : nursery.deliveryNote;

  const StockTag = ({ inStock }) => (
    <span className={inStock ? "nd-tag" : "nd-tag nd-tag--out"}>
      {inStock ? (
        <Check size={9} strokeWidth={3} />
      ) : (
        <X size={9} strokeWidth={3} />
      )}
      {t(inStock ? "inStock" : "outOfStock")}
    </span>
  );

  const monogram = (name || "?").trim().charAt(0).toUpperCase();
  const pad = (n) => String(n).padStart(2, "0");

  return (
    <section className="nd-canvas pb-24 md:pb-32">
      {/* ══════════════════════════════════════════
          HERO — bannière de titre, rien de plus.
          Les chiffres vivent dans la carte d'identité.
      ══════════════════════════════════════════ */}
      <div className="nd-hero">
        <BotanicalBranch className="nd-hero__branch nd-hero__branch--a" />
        <BotanicalBranch className="nd-hero__branch nd-hero__branch--b" />

        <div className="nd-hero__inner px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <Link href="/marketplace" className="nd-back">
            <ArrowLeft size={13} />
            {t("backToList")}
          </Link>

          <div className="nd-taxon">{tGov(nursery.governorate)}</div>

          <h1 className="nd-title">{name}</h1>

          <div className="nd-place">
            <MapPin size={14} />
            <span>
              {city} &middot; {tGov(nursery.governorate)}
            </span>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          CORPS
      ══════════════════════════════════════════ */}
      <div className="nd-body px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <div className="nd-grid">
          {/* ── Carte d'identite ── */}
          <aside className="nd-ident">
            <div className="nd-ident__plate">
              {nursery.imageUrl || nursery.image ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="nd-ident__img"
                    src={nursery.imageUrl || `/images/${nursery.image}.webp`}
                    alt={name}
                  />
                  <div className="nd-ident__scrim" />
                </>
              ) : (
                <div className="nd-ident__fallback">
                  <span className="nd-ident__mono">{monogram}</span>
                </div>
              )}
            </div>

            {/* Bandeau de chiffres */}
            <div className="nd-facts">
              <div className="nd-fact">
                <div className="nd-fact__value">{pad(offers.length)}</div>
                <div className="nd-fact__label">{t("statPlants")}</div>
              </div>
              {accessories.length > 0 && (
                <div className="nd-fact">
                  <div className="nd-fact__value">
                    {pad(accessories.length)}
                  </div>
                  <div className="nd-fact__label">{t("statAccessories")}</div>
                </div>
              )}
              <div className="nd-fact">
                <div className="nd-fact__value">
                  {t(nursery.delivery ? "deliveryYes" : "deliveryNo")}
                </div>
                <div className="nd-fact__label">{t("statDelivery")}</div>
              </div>
            </div>

            <div className="nd-ident__body">
              {description && <p className="nd-ident__desc">{description}</p>}

              <div className="nd-delivery">
                <span
                  className={
                    nursery.delivery
                      ? "nd-delivery__mark nd-delivery__mark--on"
                      : "nd-delivery__mark"
                  }
                >
                  {nursery.delivery ? <Truck size={15} /> : <Store size={15} />}
                </span>
                <div className="nd-delivery__text">
                  {deliveryNote}
                  {nursery.delivery && nursery.deliveryPrice > 0 && (
                    <span className="nd-delivery__price">
                      {t("deliveryPrice")}
                      {isAr ? ": " : " : "}
                      <b>
                        {nursery.deliveryPrice} {t("currency")}
                      </b>
                    </span>
                  )}
                  {nursery.delivery && !nursery.deliveryPrice && (
                    <span className="nd-delivery__free">
                      {t("freeDelivery")}
                    </span>
                  )}
                </div>
              </div>

              <div className="nd-actions">
                <a
                  href={buildWhatsAppLink(nursery, { locale })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nd-btn nd-btn--wa"
                >
                  <WhatsAppIcon size={17} />
                  {t("contactWhatsApp")}
                </a>

                {nursery.phone && (
                  <a
                    href={`tel:${String(nursery.phone).replace(/\s/g, "")}`}
                    className="nd-btn nd-btn--ghost"
                    dir="ltr"
                  >
                    <Phone size={14} />
                    {nursery.phone}
                  </a>
                )}

                {(nursery.instagram || nursery.facebook) && (
                  <div className="nd-social">
                    {nursery.instagram && (
                      <a
                        href={nursery.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="nd-social__link"
                      >
                        <FaInstagram size={17} />
                      </a>
                    )}
                    {nursery.facebook && (
                      <a
                        href={nursery.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Facebook"
                        className="nd-social__link"
                      >
                        <FaFacebook size={17} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* ── Partage de la pépinière ──
                  L'URL de la page, sans segment produit : ce lien-là parle
                  de la pépinière, pas d'un produit. */}
              <div className="nd-share">
                <ShareButtons
                  variant="inline"
                  url={`/${locale}/marketplace/${nursery.id}`}
                  title={`${name} · Verdora`}
                  description={[
                    name,
                    [city, tGov(nursery.governorate)].filter(Boolean).join(", "),
                    isAr ? "مشتل نباتات · Verdora" : "Pépinière en Tunisie · Verdora",
                  ].join(" | ")}
                  /* mode "logo" : un visuel de pepiniere est souvent carre
                     ou transparent — on remplit sur fond creme au lieu de
                     recadrer, sinon le logo est decapite dans le pin. */
                  image={shareImageFor([nursery.imageUrl], "logo")}
                  pinImage={pinImageFor([nursery.imageUrl], "logo")}
                />
              </div>
            </div>
          </aside>

          {/* ── Collection ── */}
          <div className="nd-main">
            <div className="nd-sec">
              <h2 className="nd-sec__title">{t("plantsTitle")}</h2>
              <span className="nd-sec__rule" />
              <span className="nd-sec__n">{pad(offers.length)}</span>
            </div>

            {offers.length === 0 ? (
              <div className="nd-empty">
                <span className="nd-empty__mark">
                  <Sprout size={22} strokeWidth={1.4} />
                </span>
                <p className="nd-empty__text">{t("emptyStock")}</p>
              </div>
            ) : (
              <div className="nd-collection">
                {offers.map((offer, i) => (
                  <article
                    key={offer.uid}
                    className={
                      offer.inStock ? "nd-item" : "nd-item nd-item--out"
                    }
                  >
                    <button
                      type="button"
                      className="nd-item__plate"
                      onClick={openAt("plant", i)}
                      aria-label={[
                        offer.plant.name,
                        offer.size,
                        tx("openPreview", "Agrandir la photo", "تكبير الصورة"),
                      ]
                        .filter(Boolean)
                        .join(" — ")}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="nd-item__img"
                        src={offerImg(offer)}
                        alt={offer.plant.name}
                      />
                      <StockTag inStock={offer.inStock} />
                      <span className="nd-item__loupe" aria-hidden="true">
                        <Maximize2 size={13} />
                      </span>
                    </button>

                    <div className="nd-item__body">
                      <button
                        type="button"
                        className="nd-item__name"
                        onClick={openAt("plant", i)}
                      >
                        {offer.plant.name}
                      </button>
                      {offer.size && (
                        <span className="nd-item__size">{offer.size}</span>
                      )}

                      <div className="nd-item__foot">
                        <span className="nd-item__price">
                          <b>{offer.price}</b>
                          <span>{t("currency")}</span>
                        </span>
                        <AddToCartButton
                          variant="icon"
                          nurseryId={nursery.id}
                          nursery={nurseryMini}
                          offer={offer}
                          plant={offer.plant}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* ── Accessoires ── */}
            {accessories.length > 0 && (
              <>
                <div className="nd-sec nd-sec--spaced">
                  <h2 className="nd-sec__title">{t("accessories")}</h2>
                  <span className="nd-sec__rule" />
                  <span className="nd-sec__n">{pad(accessories.length)}</span>
                </div>

                <div className="nd-collection">
                  {accessories.map((acc, i) => (
                    <article
                      key={acc.id}
                      className={
                        acc.inStock ? "nd-item" : "nd-item nd-item--out"
                      }
                    >
                      <button
                        type="button"
                        className="nd-item__plate"
                        onClick={openAt("acc", i)}
                        aria-label={`${acc.name} — ${tx(
                          "openPreview",
                          "Agrandir la photo",
                          "تكبير الصورة"
                        )}`}
                      >
                        {acc.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            className="nd-item__img"
                            src={acc.imageUrl}
                            alt={acc.name}
                          />
                        ) : (
                          <Package size={24} className="nd-item__icon" />
                        )}
                        <StockTag inStock={acc.inStock} />
                        <span className="nd-item__loupe" aria-hidden="true">
                          <Maximize2 size={13} />
                        </span>
                      </button>

                      <div className="nd-item__body">
                        <button
                          type="button"
                          className="nd-item__name"
                          onClick={openAt("acc", i)}
                        >
                          {acc.name}
                        </button>
                        <span className="nd-item__size">
                          {accLabel(acc.category)}
                        </span>

                        <div className="nd-item__foot">
                          <span className="nd-item__price">
                            <b>{acc.price}</b>
                            <span>{t("currency")}</span>
                          </span>
                          <AddToCartButton
                            variant="icon"
                            nurseryId={nursery.id}
                            nursery={nurseryMini}
                            offer={{
                              plantId: `acc-${acc.id}`,
                              price: acc.price,
                              inStock: acc.inStock,
                              size: accLabel(acc.category),
                            }}
                            plant={{
                              id: `acc-${acc.id}`,
                              name: acc.name,
                              imageUrl: acc.imageUrl,
                            }}
                          />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {mounted &&
        view &&
        createPortal(
          <ProductLightbox
            view={view}
            index={active.index}
            total={activeList.length}
            onClose={close}
            onPrev={step(-1)}
            onNext={step(1)}
            isAr={isAr}
            labels={{
              close: tx("close", "Fermer", "إغلاق"),
              previous: tx("previous", "Précédent", "السابق"),
              next: tx("next", "Suivant", "التالي"),
              fitImage: tx("fitImage", "Voir la photo entière", "عرض الصورة كاملة"),
              fillImage: tx("fillImage", "Remplir le cadre", "ملء الإطار"),
              share: tx("share", "Partager", "مشاركة"),
              viewDetails: tx(
                "viewDetails",
                "Voir la fiche complète",
                "عرض البطاقة الكاملة"
              ),
              inStock: t("inStock"),
              outOfStock: t("outOfStock"),
              currency: t("currency"),
            }}
          />,
          document.body
        )}
    </section>
  );
}