"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  MapPin,
  Truck,
  Store,
  Phone,
  ArrowLeft,
  Check,
  X,
  Package,
  Sprout,
} from "lucide-react";
import { products } from "@/lib/collection";
import { buildWhatsAppLink } from "@/lib/nurseries";
import AddToCartButton from "@/components/AddToCartButton";
import { FaFacebook, FaInstagram } from "react-icons/fa";

const ACC_KEYS = ["pot", "soil", "fertilizer", "tool", "other"];
const FALLBACK_IMG = "/images/lavender.webp";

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

export default function NurseryDetail({ nursery }) {
  const t = useTranslations("Marketplace");
  const tGov = useTranslations("Governorates");
  const locale = useLocale();
  const isAr = locale === "ar";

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

  // Infos minimales de la pepiniere a memoriser dans le panier (autonome).
  const nurseryMini = {
    id: nursery.id,
    name: nursery.name,
    nameAr: nursery.nameAr,
    whatsapp: nursery.whatsapp,
    delivery: nursery.delivery,
    deliveryPrice: nursery.deliveryPrice ?? 0,
  };

  // Joint chaque offre du stock a la fiche plante de la collection.
  const offers = (nursery.stock || []).map((s) => {
    const local = products.find((p) => p.id === s.plantId);
    const plant = local || {
      id: s.plantId,
      name: s.plantName,
      image: s.plantImage,
      imageUrl: s.plantImageUrl,
    };
    return { ...s, inStock: s.inStock ?? true, plant };
  });

  const accessories = (nursery.accessories || []).map((a) => ({
    ...a,
    inStock: a.inStock ?? true,
  }));

  // Libelle traduit d'une categorie d'accessoire ; on retombe sur la
  // valeur brute si Sanity envoie une categorie hors liste.
  const accLabel = (category) =>
    ACC_KEYS.includes(category)
      ? t(`accessoryCategories.${category}`)
      : category;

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
                {offers.map((offer) => (
                  <article
                    key={offer.plantId}
                    className={
                      offer.inStock ? "nd-item" : "nd-item nd-item--out"
                    }
                  >
                    <Link
                      href={`/plant/${offer.plant.id}`}
                      className="nd-item__plate"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="nd-item__img"
                        src={
                          offer.offerImageUrl ||
                          offer.plant.imageUrl ||
                          (offer.plant.image
                            ? `/images/${offer.plant.image}.webp`
                            : FALLBACK_IMG)
                        }
                        alt={offer.plant.name}
                      />
                      <StockTag inStock={offer.inStock} />
                    </Link>

                    <div className="nd-item__body">
                      <Link
                        href={`/plant/${offer.plant.id}`}
                        className="nd-item__name"
                      >
                        {offer.plant.name}
                      </Link>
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
                  {accessories.map((acc) => (
                    <article
                      key={acc.id}
                      className={
                        acc.inStock ? "nd-item" : "nd-item nd-item--out"
                      }
                    >
                      <div className="nd-item__plate">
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
                      </div>

                      <div className="nd-item__body">
                        <span className="nd-item__name">{acc.name}</span>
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
    </section>
  );
}