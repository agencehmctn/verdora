// ─────────────────────────────────────────────────────────────
// Données fictives — Marketplace pépinières tunisiennes (DÉMO)
// Remplace ces entrées par de vraies pépinières au fur et à mesure
// que tu les contactes. Le format est volontairement simple.


// ── Helpers ──────────────────────────────────────────────────

export function getNurseryById(id) {
  return nurseries.find((n) => n.id === id) || null;
}

// Gouvernorats qui ont au moins une pépinière (pour le filtre).
export function getActiveGovernorates() {
  return [...new Set(nurseries.map((n) => n.governorate))];
}

export function getNurseriesByGovernorate(gov) {
  if (!gov || gov === "all") return nurseries;
  return nurseries.filter((n) => n.governorate === gov);
}

// Construit un lien WhatsApp avec message pré-rempli.
export function buildWhatsAppLink(nursery, { plantName, locale = "fr" } = {}) {
  const greetingFr = plantName
    ? `Bonjour, je vous contacte via la marketplace. Je suis intéressé(e) par : ${plantName}. Est-ce disponible ?`
    : `Bonjour, je vous contacte via la marketplace concernant vos plantes.`;
  const greetingAr = plantName
    ? `السلام عليكم، نتواصل معكم عبر المنصة. مهتم بـ: ${plantName}. هل هو متوفر؟`
    : `السلام عليكم، نتواصل معكم عبر المنصة بخصوص نباتاتكم.`;
  const text = encodeURIComponent(locale === "ar" ? greetingAr : greetingFr);
  return `https://wa.me/${nursery.whatsapp}?text=${text}`;
}

// Compte les offres en stock d'une pépinière.
export function countInStock(nursery) {
  return nursery.stock.filter((s) => s.inStock).length;
}

// Construit un lien WhatsApp de COMMANDE : récap articles + infos client.
// `cart` = { items: [{ name, price, size, qty }] }, total calculé ici.
// `customer` = { name, phone, address, note }
export function buildOrderWhatsAppLink(nursery, cart, customer, { locale = "fr" } = {}) {
  const subtotal = cart.items.reduce((n, i) => n + i.price * i.qty, 0);
  const deliveryPrice = nursery.delivery ? Number(nursery.deliveryPrice || 0) : 0;
  const grandTotal = subtotal + deliveryPrice;

  if (locale === "ar") {
    const deliveryLine = nursery.delivery
      ? deliveryPrice > 0
        ? `التوصيل: ${deliveryPrice} د.ت`
        : `التوصيل: مجاني`
      : null;

    const lines = [
      `السلام عليكم ${nursery.nameAr || nursery.name}،`,
      `نحب نعمل طلبية عبر المنصّة:`,
      ``,
      ...cart.items.map(
        (i) => `• ${i.name} (${i.size}) ×${i.qty} — ${i.price * i.qty} د.ت`
      ),
      ``,
      `المجموع الفرعي: ${subtotal} د.ت`,
      deliveryLine,
      `الإجمالي: ${grandTotal} د.ت`,
      ``,
      `الاسم: ${customer.name}`,
      `الهاتف: ${customer.phone}`,
      `العنوان: ${customer.address}`,
      customer.note ? `ملاحظة: ${customer.note}` : null,
    ].filter(Boolean);
    return `https://wa.me/${nursery.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  const deliveryLine = nursery.delivery
    ? deliveryPrice > 0
      ? `Livraison : ${deliveryPrice} DT`
      : `Livraison : Gratuite`
    : null;

  const lines = [
    `Bonjour ${nursery.name},`,
    `Je souhaite passer commande via la marketplace :`,
    ``,
    ...cart.items.map(
      (i) => `• ${i.name} (${i.size}) ×${i.qty} — ${i.price * i.qty} DT`
    ),
    ``,
    `Sous-total : ${subtotal} DT`,
    deliveryLine,
    `Total : ${grandTotal} DT`,
    ``,
    `Nom : ${customer.name}`,
    `Téléphone : ${customer.phone}`,
    `Adresse : ${customer.address}`,
    customer.note ? `Note : ${customer.note}` : null,
  ].filter(Boolean);
  return `https://wa.me/${nursery.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}
