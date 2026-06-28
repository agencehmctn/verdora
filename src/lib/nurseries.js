// ─────────────────────────────────────────────────────────────
// Données fictives — Marketplace pépinières tunisiennes (DÉMO)
// Remplace ces entrées par de vraies pépinières au fur et à mesure
// que tu les contactes. Le format est volontairement simple.
// ─────────────────────────────────────────────────────────────

// Les 24 gouvernorats tunisiens (clés stables pour l'i18n).
// On n'affiche au départ que ceux où il y a au moins une pépinière,
// mais la liste complète sert au filtre et à l'extension future.
export const GOVERNORATES = [
  "tunis", "ariana", "ben-arous", "manouba",
  "nabeul", "zaghouan", "bizerte",
  "beja", "jendouba", "kef", "siliana",
  "sousse", "monastir", "mahdia", "sfax",
  "kairouan", "kasserine", "sidi-bouzid",
  "gabes", "medenine", "tataouine",
  "gafsa", "tozeur", "kebili",
];

// Chaque pépinière référence des plantes par leur `id` (celui de ta
// collection existante : "monstera-deliciosa", "lavender", etc.),
// avec un prix (TND), une disponibilité, et un éventuel format/taille.
//
// → "stock" est un tableau d'offres : { plantId, price, inStock, size }
//   Cela évite de dupliquer les fiches plantes : la fiche d'entretien
//   vient de ta collection, l'offre commerciale vient d'ici.

export const nurseries = [
  {
    id: "el-warda-nabeul",
    name: "Pépinière El Warda",
    nameAr: "مشتل الوردة",
    governorate: "nabeul",
    city: "Hammamet",
    cityAr: "الحمامات",
    rating: 4.7,
    reviews: 128,
    whatsapp: "21620000001", // format international sans +, pour wa.me
    phone: "+216 20 000 001",
    // dans chaque objet nursery, champs optionnels :
instagram: "https://www.instagram.com/elwarda.nabeul",
facebook: "https://www.facebook.com/elwarda.nabeul",
// (ou null / absent si la pépinière n'en a pas)
    delivery: true,
    deliveryNote: "Livraison Grand Tunis + Cap Bon",
    deliveryNoteAr: "توصيل تونس الكبرى والوطن القبلي",
    specialties: ["outdoor", "flowering"],
    description:
      "Pépinière familiale spécialisée dans les plantes méditerranéennes et le fleurissement de jardins. Trois générations d'horticulteurs au Cap Bon.",
    descriptionAr:
      "مشتل عائلي مختص في نباتات حوض المتوسط وتزيين الحدائق. ثلاثة أجيال من البستانيين في الوطن القبلي.",
    image: "lavender", // réutilise une image de ta collection en attendant
    stock: [
      { plantId: "lavender", price: 18, inStock: true, size: "Pot Ø18" },
      { plantId: "bougainvillea", price: 35, inStock: true, size: "Pot Ø22" },
      { plantId: "romarin", price: 12, inStock: true, size: "Pot Ø14" },
      { plantId: "agapanthus", price: 28, inStock: false, size: "Pot Ø20" },
      { plantId: "callistemon-laevis", price: 45, inStock: true, size: "Pot Ø24" },
    ],
  },
  {
    id: "jardin-vert-tunis",
    name: "Jardin Vert",
    nameAr: "الحديقة الخضراء",
    governorate: "tunis",
    city: "La Marsa",
    cityAr: "المرسى",
    rating: 4.5,
    reviews: 94,
    whatsapp: "21622999664",
    phone: "+216 22 999 66 4",
    delivery: true,
    deliveryNote: "Livraison Tunis sous 48h",
    deliveryNoteAr: "توصيل داخل تونس خلال 48 ساعة",
    specialties: ["indoor"],
    description:
      "Boutique-pépinière dédiée aux plantes d'intérieur et à la décoration végétale. Conseil personnalisé en magasin.",
    descriptionAr:
      "محل ومشتل مختص في نباتات الزينة الداخلية والتنسيق النباتي. استشارة شخصية في المحل.",
    image: "monstera-deliciosa",
    stock: [
      { plantId: "monstera-deliciosa", price: 55, inStock: true, size: "Pot Ø20" },
      { plantId: "pothos", price: 22, inStock: true, size: "Suspension" },
      { plantId: "zamioculcas", price: 38, inStock: true, size: "Pot Ø18" },
      { plantId: "snake-plant", price: 30, inStock: true, size: "Pot Ø16" },
      { plantId: "calathea", price: 42, inStock: false, size: "Pot Ø17" },
      { plantId: "ficus-ginseng", price: 60, inStock: true, size: "Bonsaï" },
    ],
  },
  {
    id: "nakhil-sfax",
    name: "Pépinière Ennakhil",
    nameAr: "مشتل النخيل",
    governorate: "sfax",
    city: "Sfax",
    cityAr: "صفاقس",
    rating: 4.3,
    reviews: 61,
    whatsapp: "21620000003",
    phone: "+216 20 000 003",
    delivery: false,
    deliveryNote: "Retrait sur place uniquement",
    deliveryNoteAr: "الاستلام من المشتل فقط",
    specialties: ["outdoor", "indoor"],
    description:
      "Grande pépinière du Sud spécialisée dans les arbres, palmiers et plantes résistantes à la chaleur.",
    descriptionAr:
      "مشتل كبير في الجنوب مختص في الأشجار والنخيل والنباتات المقاومة للحرارة.",
    image: "beaucarnea-recurvata",
    stock: [
      { plantId: "beaucarnea-recurvata", price: 75, inStock: true, size: "Pot Ø30" },
      { plantId: "aloe-vera", price: 15, inStock: true, size: "Pot Ø14" },
      { plantId: "euphorbia-milii", price: 20, inStock: true, size: "Pot Ø16" },
      { plantId: "portulacaria-afra", price: 25, inStock: true, size: "Pot Ø15" },
    ],
  },
  {
    id: "rivage-sousse",
    name: "Pépinière Rivage",
    nameAr: "مشتل الشاطئ",
    governorate: "sousse",
    city: "Sousse",
    cityAr: "سوسة",
    rating: 4.6,
    reviews: 73,
    whatsapp: "21620000004",
    phone: "+216 20 000 004",
    delivery: true,
    deliveryNote: "Livraison Sahel (Sousse, Monastir, Mahdia)",
    deliveryNoteAr: "توصيل الساحل (سوسة، المنستير، المهدية)",
    specialties: ["flowering", "indoor"],
    description:
      "Pépinière du Sahel orientée plantes fleuries et cadeaux végétaux. Compositions sur commande.",
    descriptionAr:
      "مشتل في الساحل يهتم بالنباتات المزهرة والهدايا النباتية. تنسيقات حسب الطلب.",
    image: "anthurium-rouge",
    stock: [
      { plantId: "anthurium-rouge", price: 40, inStock: true, size: "Pot Ø17" },
      { plantId: "kalanchoe", price: 14, inStock: true, size: "Pot Ø12" },
      { plantId: "hibiscus-rouge", price: 32, inStock: true, size: "Pot Ø20" },
      { plantId: "geranium", price: 10, inStock: true, size: "Pot Ø12" },
      { plantId: "spider-plant", price: 16, inStock: false, size: "Suspension" },
    ],
  },
  {
    id: "menzel-bizerte",
    name: "Pépinière El Menzel",
    nameAr: "مشتل المنزل",
    governorate: "bizerte",
    city: "Bizerte",
    cityAr: "بنزرت",
    rating: 4.4,
    reviews: 47,
    whatsapp: "21620000005",
    phone: "+216 20 000 005",
    delivery: true,
    deliveryNote: "Livraison Bizerte + Nord",
    deliveryNoteAr: "توصيل بنزرت والشمال",
    specialties: ["outdoor"],
    description:
      "Petite pépinière du Nord spécialisée dans les grimpantes, haies et plantes de jardin rustiques.",
    descriptionAr:
      "مشتل صغير في الشمال مختص في النباتات المتسلقة والأسيجة ونباتات الحدائق القوية.",
    image: "rhyncospermum-jasminoides",
    stock: [
      { plantId: "rhyncospermum-jasminoides", price: 38, inStock: true, size: "Pot Ø22" },
      { plantId: "passiflora-caerulea", price: 42, inStock: true, size: "Pot Ø20" },
      { plantId: "viburnum-tinus", price: 30, inStock: true, size: "Pot Ø18" },
      { plantId: "ligustrum-japonicum", price: 26, inStock: true, size: "Pot Ø18" },
    ],
  },
];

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
