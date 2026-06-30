"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  Store,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { getNurseryById, buildOrderWhatsAppLink } from "@/lib/nurseries";

function WhatsAppIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.82 9.82 0 001.518 5.262l-.999 3.648 3.99-1.057zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.71.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}

export default function CartView() {
  const t = useTranslations("Cart");
  const locale = useLocale();
  const isAr = locale === "ar";

  const { cart, hydrated, setQty, removeItem, total, count, clear } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [errors, setErrors] = useState({});

  // La pépinière vient AVANT TOUT du panier (autonome, supporte Sanity).
  // Fallback sur le tableau local pour les anciens paniers locaux.
  const nursery =
    cart.nursery ||
    (cart.nurseryId ? getNurseryById(cart.nurseryId) : null);

  // Évite le flash "panier vide" pendant l'hydratation localStorage
  if (!hydrated) {
    return <div className="pt-40 pb-24" aria-hidden="true" />;
  }

  // ── Panier vide ──
  if (count === 0 || !nursery) {
    return (
      <section className="pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="px-6 md:px-margin-desktop max-w-2xl mx-auto text-center">
          <ShoppingBag size={40} className="mx-auto text-on-surface-variant/40 mb-6" />
          <h1 className="font-display-lg text-2xl text-primary mb-3">
            {t("emptyTitle")}
          </h1>
          <p className="text-on-surface-variant mb-8">{t("emptyText")}</p>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 px-7 py-3 bg-on-tertiary-container text-white text-[11px] uppercase tracking-[0.18em] rounded-full hover:brightness-110 transition-all"
          >
            {t("browseNurseries")}
          </Link>
        </div>
      </section>
    );
  }

  // ── Livraison ──
  const deliveryPrice = nursery.delivery ? Number(nursery.deliveryPrice || 0) : 0;
  const grandTotal = total + deliveryPrice;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = t("required");
    if (!form.phone.trim()) e.phone = t("required");
    if (!form.address.trim()) e.address = t("required");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleOrder = async (ev) => {
    // Si invalide, on bloque la navigation du lien.
    if (!validate()) {
      ev.preventDefault();
      return;
    }

    // On enregistre la commande côté serveur. Le lien WhatsApp s'ouvre
    // en parallèle (target="_blank"), donc le client n'est pas ralenti.
    try {
      await fetch("/api/order/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nurseryId: nursery.id,
          customerName: form.name,
          phone: form.phone,
          address: form.address,
          note: form.note,
          items: cart.items.map((i) => ({
            plantId: i.plantId,
            name: i.name,
            size: i.size,
            price: i.price,
            qty: i.qty,
          })),
          subtotal: total,
          deliveryPrice,
          total: grandTotal,
        }),
      });
    } catch {
      // En cas d'échec d'enregistrement, on laisse quand même partir
      // la commande WhatsApp : c'est elle qui compte pour le client.
    }

    // On vide le panier juste après.
    setTimeout(() => clear(), 400);
  };

  const orderLink = buildOrderWhatsAppLink(nursery, cart, form, { locale });
  const nurseryName = isAr ? nursery.nameAr : nursery.name;

  return (
    <section className="pt-28 pb-24 md:pt-32 md:pb-32">
      <div className="px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <Link
          href={`/marketplace/${nursery.id}`}
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors mb-8"
        >
          <ArrowLeft size={14} className="rtl:rotate-180" />
          {t("backToNursery")}
        </Link>

        <h1 className="font-display-lg text-[2rem] md:text-[2.6rem] font-light text-primary mb-2">
          {t("title")}
        </h1>
        <p className="inline-flex items-center gap-1.5 text-on-surface-variant mb-10">
          <Store size={15} />
          {t("from")} <span className="text-primary font-medium">{nurseryName}</span>
        </p>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Articles */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.plantId}
                className="flex gap-4 p-4 bg-white border border-outline-variant/40 rounded-2xl"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-low shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      item.imageUrl ||
                      (item.image
                        ? `/images/${item.image}.webp`
                        : "/images/lavender.webp")
                    }
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col min-w-0 flex-grow">
                  <span className="font-medium text-primary truncate">{item.name}</span>
                  <span className="text-xs text-on-surface-variant mb-auto">{item.size}</span>

                  <div className="flex items-center justify-between mt-2">
                    {/* Quantité */}
                    <div className="inline-flex items-center border border-outline-variant rounded-full">
                      <button
                        type="button"
                        aria-label={t("decrease")}
                        onClick={() => setQty(item.plantId, item.qty - 1)}
                        className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-sm">{item.qty}</span>
                      <button
                        type="button"
                        aria-label={t("increase")}
                        onClick={() => setQty(item.plantId, item.qty + 1)}
                        className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-display-lg text-base text-primary">
                        {item.price * item.qty} {t("currency")}
                      </span>
                      <button
                        type="button"
                        aria-label={t("remove")}
                        onClick={() => removeItem(item.plantId)}
                        className="text-on-surface-variant/60 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Récap + formulaire */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-outline-variant/40 rounded-2xl p-6 lg:sticky lg:top-28">
              <h2 className="font-headline-md text-lg text-primary mb-5">
                {t("orderTitle")}
              </h2>

              {/* Sous-total articles */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-on-surface-variant">
                  {t("subtotal", { count })}
                </span>
                <span className="text-primary">
                  {total} {t("currency")}
                </span>
              </div>

              {/* Livraison */}
              {nursery.delivery && (
                <div className="flex items-center justify-between mb-3">
                  <span className="text-on-surface-variant">{t("deliveryPrice")}</span>
                  <span className="text-primary">
                    {deliveryPrice > 0
                      ? `${deliveryPrice} ${t("currency")}`
                      : t("freeDelivery")}
                  </span>
                </div>
              )}

              {/* Total final */}
              <div className="flex items-center justify-between pb-5 mb-5 border-b border-outline-variant/40">
                <span className="text-on-surface-variant font-medium">
                  {t("totalLabel", { count })}
                </span>
                <span className="font-display-lg text-xl text-primary">
                  {grandTotal} {t("currency")}
                </span>
              </div>

              {/* Formulaire */}
              <div className="space-y-3 mb-5">
                <Field
                  label={t("name")}
                  value={form.name}
                  onChange={(v) => setForm({ ...form, name: v })}
                  error={errors.name}
                />
                <Field
                  label={t("phone")}
                  type="tel"
                  value={form.phone}
                  onChange={(v) => setForm({ ...form, phone: v })}
                  error={errors.phone}
                />
                <Field
                  label={t("address")}
                  value={form.address}
                  onChange={(v) => setForm({ ...form, address: v })}
                  error={errors.address}
                />
                <Field
                  label={t("note")}
                  optional={t("optional")}
                  value={form.note}
                  onChange={(v) => setForm({ ...form, note: v })}
                />
              </div>

              {/* Envoi WhatsApp */}
              <a
                href={orderLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOrder}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#25D366] text-white text-sm font-medium rounded-full hover:brightness-105 transition-all"
              >
                <WhatsAppIcon size={18} />
                {t("sendOrder")}
              </a>
              <p className="text-[11px] text-on-surface-variant/70 text-center mt-3 leading-relaxed">
                {t("orderHint")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Champ de formulaire réutilisable
function Field({ label, value, onChange, type = "text", error, optional }) {
  return (
    <label className="block">
      <span className="block text-xs text-on-surface-variant mb-1">
        {label}
        {optional && <span className="text-on-surface-variant/50"> · {optional}</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={[
          "w-full px-3.5 py-2.5 bg-surface-container-low rounded-lg text-sm text-primary outline-none border transition-colors",
          error ? "border-red-400" : "border-transparent focus:border-on-tertiary-container",
        ].join(" ")}
      />
      {error && <span className="block text-[11px] text-red-600 mt-1">{error}</span>}
    </label>
  );
}