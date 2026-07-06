// src/lib/planting-calendar.js
// Fenêtres de plantation par zone climatique tunisienne.
// zones: "littoral" (côte, doux, influence maritime),
//        "interieur" (continental, gel hivernal possible),
//        "sud" (aride, chaud, hivers doux).
// action: "semis" | "plantation" | "recolte" | "taille"
// plantId (optionnel) : lie vers une plante Sanity → /plant/[id]

export const CLIMATE_ZONES = ["littoral", "interieur", "sud"];

// Gouvernorat → zone, pour auto-détecter depuis la sélection existante
export const GOV_TO_ZONE = {
  tunis: "littoral", ariana: "littoral", "ben-arous": "littoral",
  manouba: "littoral", nabeul: "littoral", bizerte: "littoral",
  sousse: "littoral", monastir: "littoral", mahdia: "littoral",
  sfax: "littoral", gabes: "littoral", medenine: "littoral",
  beja: "interieur", jendouba: "interieur", kef: "interieur",
  siliana: "interieur", zaghouan: "interieur", kairouan: "interieur",
  kasserine: "interieur", "sidi-bouzid": "interieur",
  gafsa: "sud", tozeur: "sud", kebili: "sud", tataouine: "sud",
};

// month: 1–12. Chaque item = une culture recommandée ce mois-là dans cette zone.
// Garde les clés (key) stables : elles servent aux traductions i18n.
export const PLANTING_CALENDAR = [
  // ── JANVIER ──
  { month: 1, zone: "littoral", key: "broad-beans", action: "plantation", plantId: null },
  { month: 1, zone: "littoral", key: "rosemary", action: "plantation", plantId: "romarin" },
  { month: 1, zone: "sud", key: "citrus", action: "plantation", plantId: null },
  { month: 1, zone: "interieur", key: "bare-root-trees", action: "plantation", plantId: null },

  // ── FÉVRIER ──
  { month: 2, zone: "littoral", key: "tomato-seedbed", action: "semis", plantId: null },
  { month: 2, zone: "littoral", key: "lavender", action: "plantation", plantId: "lavender" },
  { month: 2, zone: "sud", key: "date-palm", action: "plantation", plantId: null },
  { month: 2, zone: "interieur", key: "rose-pruning", action: "taille", plantId: null },

  // ── MARS ──
  { month: 3, zone: "littoral", key: "pepper", action: "semis", plantId: null },
  { month: 3, zone: "littoral", key: "geranium", action: "plantation", plantId: "geranium" },
  { month: 3, zone: "interieur", key: "potato", action: "plantation", plantId: null },
  { month: 3, zone: "sud", key: "bougainvillea", action: "plantation", plantId: "bougainvillea" },

  // ── AVRIL ──
  { month: 4, zone: "littoral", key: "tomato-transplant", action: "plantation", plantId: null },
  { month: 4, zone: "littoral", key: "hibiscus", action: "plantation", plantId: "hibiscus-rouge" },
  { month: 4, zone: "interieur", key: "zucchini", action: "semis", plantId: null },
  { month: 4, zone: "sud", key: "callistemon", action: "plantation", plantId: "callistemon-laevis" },

  // ── MAI ──
  { month: 5, zone: "littoral", key: "basil", action: "semis", plantId: null },
  { month: 5, zone: "littoral", key: "petunia", action: "plantation", plantId: "petunia" },
  { month: 5, zone: "interieur", key: "melon", action: "semis", plantId: null },
  { month: 5, zone: "sud", key: "plumeria", action: "plantation", plantId: "plumeria" },

  // ── JUIN ──
  { month: 6, zone: "littoral", key: "gazania", action: "plantation", plantId: "gazania" },
  { month: 6, zone: "interieur", key: "sunflower", action: "semis", plantId: null },
  { month: 6, zone: "sud", key: "duranta", action: "plantation", plantId: "duranta-repens" },
  { month: 6, zone: "littoral", key: "agapanthus", action: "plantation", plantId: "agapanthus" },

  // ── JUILLET ──
  { month: 7, zone: "littoral", key: "russelia", action: "plantation", plantId: "russelia-equisetiformis" },
  { month: 7, zone: "interieur", key: "leek", action: "semis", plantId: null },
  { month: 7, zone: "sud", key: "watering-focus", action: "taille", plantId: null },

  // ── AOÛT ──
  { month: 8, zone: "littoral", key: "autumn-tomato", action: "semis", plantId: null },
  { month: 8, zone: "interieur", key: "strawberry", action: "plantation", plantId: null },
  { month: 8, zone: "sud", key: "solanum", action: "plantation", plantId: "solanum-rantonnetii" },

  // ── SEPTEMBRE ──
  { month: 9, zone: "littoral", key: "lettuce", action: "semis", plantId: null },
  { month: 9, zone: "littoral", key: "vitex", action: "plantation", plantId: "vitex-purpurea" },
  { month: 9, zone: "interieur", key: "spinach", action: "semis", plantId: null },
  { month: 9, zone: "sud", key: "polygala", action: "plantation", plantId: "polygala" },

  // ── OCTOBRE ──
  { month: 10, zone: "littoral", key: "garlic", action: "plantation", plantId: null },
  { month: 10, zone: "littoral", key: "star-jasmine", action: "plantation", plantId: "rhyncospermum-jasminoides" },
  { month: 10, zone: "interieur", key: "spring-bulbs", action: "plantation", plantId: null },
  { month: 10, zone: "sud", key: "viburnum", action: "plantation", plantId: "viburnum-tinus" },

  // ── NOVEMBRE ──
  { month: 11, zone: "littoral", key: "olive-tree", action: "plantation", plantId: null },
  { month: 11, zone: "littoral", key: "ligustrum", action: "plantation", plantId: "ligustrum-japonicum" },
  { month: 11, zone: "interieur", key: "broad-beans", action: "plantation", plantId: null },
  { month: 11, zone: "sud", key: "dimorphotheca", action: "semis", plantId: "dimorphotheca" },

  // ── DÉCEMBRE ──
  { month: 12, zone: "littoral", key: "fruit-trees", action: "plantation", plantId: null },
  { month: 12, zone: "interieur", key: "winter-pruning", action: "taille", plantId: null },
  { month: 12, zone: "sud", key: "peas", action: "semis", plantId: null },
];

export function getZoneFromGov(gov) {
  return GOV_TO_ZONE[gov] || "littoral";
}

export function getCalendarFor(zone, month) {
  return PLANTING_CALENDAR.filter(
    (e) => e.zone === zone && (month == null || e.month === month)
  );
}