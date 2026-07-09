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
  Leaf,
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

/* Petit motif feuille decoratif, tres discret, pour le hero vert profond. */
function LeafPattern({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M100 20 C60 60, 40 120, 100 180 C160 120, 140 60, 100 20 Z"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.5"
      />
      <path
        d="M100 20 C100 80, 100 120, 100 180"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.5"
      />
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
  const offers = nursery.stock.map((s) => {
    const local = products.find((p) => p.id === s.plantId);
    const plant = local || {
      id: s.plantId,
      name: s.plantName,
      image: s.plantImage,
      imageUrl: s.plantImageUrl,
    };
    return {
      ...s,
      inStock: s.inStock ?? true,
      plant,
    };
  });

  // Accessoires de la pepiniere (pots, terreau...), venant de Sanity.
  const accessories = (nursery.accessories || []).map((a) => ({
    ...a,
    inStock: a.inStock ?? true,
  }));

  // Libelles lisibles pour les categories d'accessoires.
  const ACC_LABELS = {
    pot: "Pot",
    soil: "Terreau / Substrat",
    fertilizer: "Engrais",
    tool: "Outil",
    other: "Accessoire",
  };

  /* -- Puce d'etat de stock, toujours en haut a gauche (fixe, non-RTL) -- */
  const StockBadge = ({ inStock }) =>
    inStock ? (
      <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.1em] font-medium text-secondary bg-surface-container-lowest/95 backdrop-blur px-2 py-0.5 rounded-full shadow-sm">
        <Check size={10} strokeWidth={2.5} />
        {t("inStock")}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.1em] font-medium text-on-surface-variant/80 bg-surface-container-lowest/95 backdrop-blur px-2 py-0.5 rounded-full shadow-sm">
        <X size={10} strokeWidth={2.5} />
        {t("outOfStock")}
      </span>
    );

  return (
    <section className="pb-24 md:pb-32 bg-background">
      {/* ==========================================================
          HERO -- bande vert profond avec identite de la pepiniere.
      ========================================================== */}
      <div className="relative overflow-hidden bg-primary-container text-primary-fixed pt-24 sm:pt-28 md:pt-32 pb-32 sm:pb-40 md:pb-48">
        <LeafPattern className="pointer-events-none absolute -top-10 -end-10 w-72 h-72 text-primary-fixed/10 rotate-12" />
        <LeafPattern className="pointer-events-none absolute bottom-0 start-1/4 w-56 h-56 text-primary-fixed/[0.06] -rotate-6" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-primary/30" />

        <div className="relative px-4 sm:px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-primary-fixed/70 hover:text-primary-fixed transition-colors mb-8 sm:mb-10"
          >
            <ArrowLeft size={14} className="rtl:rotate-180" />
            {t("backToList")}
          </Link>

          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-tertiary-fixed-dim mb-4">
            <Leaf size={13} />
            {tGov(nursery.governorate)}
          </div>

          <h1 className="font-display-lg text-[1.9rem] sm:text-[2.4rem] md:text-[3.5rem] leading-[1.05] font-light text-primary-fixed max-w-3xl">
            {name}
          </h1>

          <div className="flex items-center gap-2 mt-4 text-primary-fixed/80">
            <MapPin size={15} />
            <span className="text-sm md:text-base">
              {city} &middot; {tGov(nursery.governorate)}
            </span>
          </div>
        </div>
      </div>

      {/* ==========================================================
          CORPS
      ========================================================== */}
      <div className="px-4 sm:px-6 md:px-margin-desktop max-w-container-max mx-auto -mt-24 sm:-mt-28 md:-mt-32 relative">
        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
          {/* Colonne gauche : carte identite flottante */}
          <div className="lg:col-span-1">
            <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 shadow-[0_24px_70px_-20px_rgba(5,25,14,0.28)] overflow-hidden lg:sticky lg:top-28">
              <div className="relative aspect-[4/3] bg-surface-container-low">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={nursery.imageUrl || `/images/${nursery.image}.webp`}
                  alt={name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/25 to-transparent" />
              </div>

              <div className="p-5 sm:p-6 md:p-7">
                <p className="text-on-surface-variant leading-relaxed mb-6 text-sm sm:text-base">
                  {isAr ? nursery.descriptionAr : nursery.description}
                </p>

                {/* Livraison */}
                <div className="flex items-start gap-3 p-4 bg-secondary-fixed/40 rounded-2xl mb-6 border border-secondary-fixed">
                  <div className="w-9 h-9 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0">
                    {nursery.delivery ? (
                      <Truck size={16} className="text-on-secondary-container" />
                    ) : (
                      <Store size={16} className="text-on-surface-variant" />
                    )}
                  </div>
                  <div className="text-sm text-on-surface-variant pt-0.5">
                    <span>
                      {isAr ? nursery.deliveryNoteAr : nursery.deliveryNote}
                    </span>
                    {nursery.delivery && nursery.deliveryPrice > 0 && (
                      <span className="block mt-1 font-medium text-primary">
                        {t("deliveryPrice")} : {nursery.deliveryPrice}{" "}
                        {t("currency")}
                      </span>
                    )}
                    {nursery.delivery && !nursery.deliveryPrice && (
                      <span className="block mt-1 font-medium text-on-secondary-container">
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
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#25D366] text-white text-sm font-medium rounded-full hover:brightness-105 hover:shadow-lg transition-all"
                  >
                    <WhatsAppIcon size={18} />
                    {t("contactWhatsApp")}
                  </a>
                  <a
                    href={`tel:${nursery.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 border border-outline-variant text-primary text-sm rounded-full hover:bg-surface-container-low hover:border-primary/40 transition-all"
                  >
                    <Phone size={16} />
                    {nursery.phone}
                  </a>
                  {(nursery.instagram || nursery.facebook) && (
                    <div className="flex items-center gap-3 pt-2 justify-center">
                      {nursery.instagram && (
                        <a
                          href={nursery.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Instagram"
                          className="w-11 h-11 flex items-center justify-center border border-outline-variant rounded-full text-primary hover:bg-primary hover:text-white hover:border-primary transition-all"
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
                          className="w-11 h-11 flex items-center justify-center border border-outline-variant rounded-full text-primary hover:bg-primary hover:text-white hover:border-primary transition-all"
                        >
                          <FaFacebook size={18} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Colonne droite : stock + accessoires */}
          <div className="lg:col-span-2 lg:pt-32">
            {/* -- Plantes -- */}
            <div className="flex items-baseline justify-between mb-5 sm:mb-6 gap-4">
              <h2 className="font-headline-lg text-xl sm:text-2xl md:text-[1.75rem] text-primary">
                {t("availablePlants", { count: offers.length })}
              </h2>
              <span className="hidden sm:block h-px flex-grow bg-outline-variant/50" />
            </div>

            {/* Grille de cartes verticales style Bloom, plus dense et responsive */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-4">
              {offers.map((offer) => (
                <div
                  key={offer.plantId}
                  className="group flex flex-col bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-2.5 sm:p-3 transition-all hover:shadow-[0_18px_40px_-18px_rgba(5,25,14,0.25)] hover:border-secondary-fixed-dim hover:-translate-y-0.5"
                >
                  {/* Photo en grand cadre clair arrondi */}
                  <Link
                    href={`/plant/${offer.plant.id}`}
                    className="relative block aspect-square rounded-lg overflow-hidden bg-surface-container-low mb-2.5"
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
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2 left-2">
                      <StockBadge inStock={offer.inStock} />
                    </span>
                  </Link>

                  {/* Nom */}
                  <Link
                    href={`/plant/${offer.plant.id}`}
                    className="font-headline-lg text-sm sm:text-base leading-snug text-primary hover:text-secondary transition-colors line-clamp-1 px-0.5"
                  >
                    {offer.plant.name}
                  </Link>
                  {offer.size && (
                    <span className="text-[11px] sm:text-xs text-on-surface-variant mb-1.5 px-0.5">
                      {offer.size}
                    </span>
                  )}

                  {/* Prix + bouton action rond (style Bloom) */}
                  <div className="mt-auto flex items-center justify-between gap-2 px-0.5 pt-1">
                    <span className="flex items-baseline gap-1">
                      <span className="font-display-lg text-lg sm:text-xl leading-none text-primary">
                        {offer.price}
                      </span>
                      <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.1em] text-on-surface-variant/70">
                        {t("currency")}
                      </span>
                    </span>
                    <div className="shrink-0">
                      <AddToCartButton
                        variant="icon"
                        nurseryId={nursery.id}
                        nursery={nurseryMini}
                        offer={offer}
                        plant={offer.plant}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* -- Accessoires -- */}
            {accessories.length > 0 && (
              <>
                <div className="flex items-baseline justify-between mb-5 sm:mb-6 mt-12 sm:mt-14 gap-4">
                  <h2 className="font-headline-lg text-xl sm:text-2xl md:text-[1.75rem] text-primary">
                    {t("accessories")}
                  </h2>
                  <span className="hidden sm:block h-px flex-grow bg-outline-variant/50" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-4">
                  {accessories.map((acc) => (
                    <div
                      key={acc.id}
                      className="group flex flex-col bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-2.5 sm:p-3 transition-all hover:shadow-[0_18px_40px_-18px_rgba(5,25,14,0.25)] hover:border-secondary-fixed-dim hover:-translate-y-0.5"
                    >
                      {/* Visuel */}
                      <div className="relative aspect-square rounded-lg overflow-hidden bg-surface-container-low mb-2.5 flex items-center justify-center text-on-surface-variant/40">
                        {acc.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={acc.imageUrl}
                            alt={acc.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <Package size={26} />
                        )}
                        <span className="absolute top-2 left-2">
                          <StockBadge inStock={acc.inStock} />
                        </span>
                      </div>

                      {/* Nom + categorie */}
                      <span className="font-headline-lg text-sm sm:text-base leading-snug text-primary line-clamp-1 px-0.5">
                        {acc.name}
                      </span>
                      <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.1em] text-on-surface-variant/70 mb-1.5 px-0.5">
                        {ACC_LABELS[acc.category] || acc.category}
                      </span>

                      {/* Prix + bouton action rond */}
                      <div className="mt-auto flex items-center justify-between gap-2 px-0.5 pt-1">
                        <span className="flex items-baseline gap-1">
                          <span className="font-display-lg text-lg sm:text-xl leading-none text-primary">
                            {acc.price}
                          </span>
                          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.1em] text-on-surface-variant/70">
                            {t("currency")}
                          </span>
                        </span>
                        <div className="shrink-0">
                          <AddToCartButton
                            variant="icon"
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