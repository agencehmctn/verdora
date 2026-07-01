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
} from "lucide-react";
import { products } from "@/lib/collection";
import { buildWhatsAppLink } from "@/lib/nurseries";
import AddToCartButton from "@/components/AddToCartButton";
import { FaFacebook, FaInstagram } from "react-icons/fa";

function WhatsAppIcon({ size = 18 }) {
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

export default function NurseryDetail({ nursery }) {
  const t = useTranslations("Marketplace");
  const tGov = useTranslations("Governorates");
  const locale = useLocale();
  const isAr = locale === "ar";

  if (!nursery) {
    return (
      <div className="pt-40 pb-24 text-center">
        <p className="text-on-surface-variant mb-6">{t("notFound")}</p>
        <Link
          href="/marketplace"
          className="text-on-tertiary-container underline"
        >
          {t("backToList")}
        </Link>
      </div>
    );
  }

  const name = isAr ? nursery.nameAr : nursery.name;
  const city = isAr ? nursery.cityAr : nursery.city;

  // Infos minimales de la pépinière à mémoriser dans le panier (autonome).
  const nurseryMini = {
    id: nursery.id,
    name: nursery.name,
    nameAr: nursery.nameAr,
    whatsapp: nursery.whatsapp,
    delivery: nursery.delivery,
    deliveryPrice: nursery.deliveryPrice ?? 0,
  };

  // Joint chaque offre du stock à la fiche plante de la collection.
  const offers = nursery.stock.map((s) => {
    // On cherche la plante dans le catalogue local (pour ses infos
    // riches : image, lien fiche). Si absente (plante créée par une
    // pépinière), on construit un objet plant minimal depuis Sanity.
    const local = products.find((p) => p.id === s.plantId);
    const plant = local || {
      id: s.plantId,
      name: s.plantName,
      image: s.plantImage, // nom de fichier éventuel
      imageUrl: s.plantImageUrl, // URL Sanity éventuelle
    };
    return {
      ...s,
      // En stock par défaut si le champ est absent (offres Sanity)
      inStock: s.inStock ?? true,
      plant,
    };
  });

  // Accessoires de la pépinière (pots, terreau…), venant de Sanity.
  const accessories = (nursery.accessories || []).map((a) => ({
    ...a,
    inStock: a.inStock ?? true,
  }));

  // Libellés lisibles pour les catégories d'accessoires.
  const ACC_LABELS = {
    pot: "Pot",
    soil: "Terreau / Substrat",
    fertilizer: "Engrais",
    tool: "Outil",
    other: "Accessoire",
  };

  return (
    <section className="pt-28 pb-24 md:pt-32 md:pb-32">
      <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
        {/* Retour */}
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" />
          {t("backToList")}
        </Link>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Colonne gauche : identité + contact */}
          <div className="lg:col-span-1">
           <div className="relative w-56 h-56 rounded-md overflow-hidden bg-surface-container-low mb-6 me-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={nursery.imageUrl || `/images/${nursery.image}.webp`}
                alt={name}
                className="w-full h-full object-cover"
              />
            </div>

            <h1 className="font-display-lg text-[1.7rem] font-light text-primary mb-2">
              {name}
            </h1>

            <div className="flex items-center gap-3 mb-5 text-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} />
                {city} · {tGov(nursery.governorate)}
              </span>
            </div>

            <p className="text-on-surface-variant leading-relaxed mb-6">
              {isAr ? nursery.descriptionAr : nursery.description}
            </p>

            {/* Livraison */}
            <div className="flex items-start gap-2.5 p-4 bg-surface-container-low rounded-xl mb-6">
              {nursery.delivery ? (
                <Truck
                  size={18}
                  className="text-on-tertiary-container mt-0.5 shrink-0"
                />
              ) : (
                <Store
                  size={18}
                  className="text-on-surface-variant mt-0.5 shrink-0"
                />
              )}
              <div className="text-sm text-on-surface-variant">
                <span>
                  {isAr ? nursery.deliveryNoteAr : nursery.deliveryNote}
                </span>
                {nursery.delivery && nursery.deliveryPrice > 0 && (
                  <span className="block mt-1 font-medium text-primary">
                    {t("deliveryPrice")} : {nursery.deliveryPrice} {t("currency")}
                  </span>
                )}
                {nursery.delivery && !nursery.deliveryPrice && (
                  <span className="block mt-1 text-on-tertiary-container">
                    {t("freeDelivery")}
                  </span>
                )}
              </div>
            </div>

            {/* Contact */}
            <div className="flex flex-col gap-3">
              <a
                href={buildWhatsAppLink(nursery, { locale })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#25D366] text-white text-sm font-medium rounded-full hover:brightness-105 transition-all"
              >
                <WhatsAppIcon size={18} />
                {t("contactWhatsApp")}
              </a>
              <a
                href={`tel:${nursery.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 border border-outline-variant text-primary text-sm rounded-full hover:bg-surface-container-low transition-all"
              >
                <Phone size={16} />
                {nursery.phone}
              </a>
              {(nursery.instagram || nursery.facebook) && (
                <div className="flex items-center gap-3 pt-1">
                  {nursery.instagram && (
                    <a
                      href={nursery.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="w-11 h-11 flex items-center justify-center border border-outline-variant rounded-full text-primary hover:bg-primary hover:text-white transition-all"
                    >
                      <FaInstagram size={18} />
                    </a>
                  )}
                  {nursery.facebook && (
                    <a
                      href={nursery.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-11 h-11 flex items-center justify-center border border-outline-variant rounded-full text-primary hover:bg-primary hover:text-white transition-all"
                    >
                      <FaFacebook size={18} />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Colonne droite : stock + accessoires */}
          <div className="lg:col-span-2">
            {/* ── Plantes ── */}
            <h2 className="font-headline-lg text-xl text-primary mb-6">
              {t("availablePlants", { count: offers.length })}
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              {offers.map((offer) => (
                <div
                  key={offer.plantId}
                  className="flex flex-col p-4 bg-white border border-outline-variant/40 rounded-2xl"
                >
                  <div className="flex gap-4">
                    <Link
                      href={`/plant/${offer.plant.id}`}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-low shrink-0"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          offer.offerImageUrl ||
                          offer.plant.imageUrl ||
                          (offer.plant.image
                            ? `/images/${offer.plant.image}.webp`
                            : "/images/lavender.webp")
                        }
                        alt={offer.plant.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </Link>

                    <div className="flex flex-col min-w-0 flex-grow">
                      <Link
                        href={`/plant/${offer.plant.id}`}
                        className="font-medium text-primary hover:text-on-tertiary-container transition-colors truncate"
                      >
                        {offer.plant.name}
                      </Link>
                      <span className="text-xs text-on-surface-variant mb-2">
                        {offer.size}
                      </span>

                      <div className="flex items-center justify-between mt-auto">
                        <span className="font-display-lg text-lg text-primary">
                          {offer.price} {t("currency")}
                        </span>
                        {offer.inStock ? (
                          <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-green-700">
                            <Check size={13} />
                            {t("inStock")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-on-surface-variant/60">
                            <X size={13} />
                            {t("outOfStock")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Ajouter au panier */}
                  <div className="mt-4">
                    <AddToCartButton
                      nurseryId={nursery.id}
                      nursery={nurseryMini}
                      offer={offer}
                      plant={offer.plant}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* ── Accessoires ── */}
            {accessories.length > 0 && (
              <>
                <h2 className="font-headline-lg text-xl text-primary mb-6 mt-12">
                  {t("accessories")}
                </h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  {accessories.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex flex-col p-4 bg-white border border-outline-variant/40 rounded-2xl"
                    >
                      <div className="flex gap-4">
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-low shrink-0 flex items-center justify-center text-on-surface-variant/40">
                          {acc.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={acc.imageUrl}
                              alt={acc.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package size={24} />
                          )}
                        </div>

                        <div className="flex flex-col min-w-0 flex-grow">
                          <span className="font-medium text-primary truncate">
                            {acc.name}
                          </span>
                          <span className="text-[10px] uppercase tracking-wide text-on-surface-variant/70 mb-1">
                            {ACC_LABELS[acc.category] || acc.category}
                          </span>
                          {acc.description && (
                            <span className="text-xs text-on-surface-variant mb-1 line-clamp-2">
                              {acc.description}
                            </span>
                          )}

                          <div className="flex items-center justify-between mt-auto">
                            <span className="font-display-lg text-lg text-primary">
                              {acc.price} {t("currency")}
                            </span>
                            {acc.inStock ? (
                              <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-green-700">
                                <Check size={13} />
                                {t("inStock")}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-on-surface-variant/60">
                                <X size={13} />
                                {t("outOfStock")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Ajouter au panier (préfixe acc- pour éviter
                          toute collision de clé avec les plantes). */}
                      <div className="mt-4">
                        <AddToCartButton
                          nurseryId={nursery.id}
                          nursery={nurseryMini}
                          offer={{
                            plantId: `acc-${acc.id}`,
                            price: acc.price,
                            inStock: acc.inStock,
                            size: ACC_LABELS[acc.category] || acc.category,
                          }}
                          plant={{
                            id: `acc-${acc.id}`,
                            name: acc.name,
                            imageUrl: acc.imageUrl,
                          }}
                        />
                      </div>
                    </div>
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