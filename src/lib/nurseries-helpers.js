// src/lib/nurseries-helpers.js
// Helpers PURS (pas d'accès Sanity) — utilisables côté client ET serveur.
// Repris à l'identique de l'ancien lib/nurseries.js pour ne rien casser.

// Compte les offres en stock d'une pépinière (format { stock: [...] }).
export function countInStock(nursery) {
  if (!nursery?.stock) return 0;
  return nursery.stock.filter((s) => s.inStock).length;
}

// Filtre une LISTE déjà chargée par gouvernorat (côté client).
export function filterByGovernorate(list, gov) {
  if (!gov || gov === "all") return list;
  return list.filter((n) => n.governorate === gov);
}

// Lien WhatsApp avec message pré-rempli.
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

// Lien WhatsApp de COMMANDE : récap articles + infos client.
export function buildOrderWhatsAppLink(nursery, cart, customer, { locale = "fr" } = {}) {
  const total = cart.items.reduce((n, i) => n + i.price * i.qty, 0);

  if (locale === "ar") {
    const lines = [
      `السلام عليكم ${nursery.nameAr || nursery.name}،`,
      `نحب نعمل طلبية عبر المنصّة:`,
      ``,
      ...cart.items.map(
        (i) => `• ${i.name} (${i.size}) ×${i.qty} — ${i.price * i.qty} د.ت`
      ),
      ``,
      `المجموع: ${total} د.ت`,
      ``,
      `الاسم: ${customer.name}`,
      `الهاتف: ${customer.phone}`,
      `العنوان: ${customer.address}`,
      customer.note ? `ملاحظة: ${customer.note}` : null,
    ].filter(Boolean);
    return `https://wa.me/${nursery.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  const lines = [
    `Bonjour ${nursery.name},`,
    `Je souhaite passer commande via la marketplace :`,
    ``,
    ...cart.items.map(
      (i) => `• ${i.name} (${i.size}) ×${i.qty} — ${i.price * i.qty} DT`
    ),
    ``,
    `Total : ${total} DT`,
    ``,
    `Nom : ${customer.name}`,
    `Téléphone : ${customer.phone}`,
    `Adresse : ${customer.address}`,
    customer.note ? `Note : ${customer.note}` : null,
  ].filter(Boolean);
  return `https://wa.me/${nursery.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}