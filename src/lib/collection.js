/**
 * collection.js — Botanica plant data
 *
 * Pour ajouter une plante  : copier un objet et modifier ses champs.
 * Pour supprimer une plante : retirer l'objet du tableau.
 * Pour modifier              : changer directement les valeurs.
 *
 * Champs disponibles :
 *   id          — identifiant unique (slug)
 *   name        — nom affiché
 *   category    — "indoor" | "outdoor"
 *   image       — URL de l'image
 *   badge       — "rare" | "bestseller" | "new" | null
 *   origin      — pays / région d'origine
 *   light       — { label: string, level: "low" | "medium" | "high" }
 *   watering    — { label: string, level: "low" | "medium" | "high" }
 *   care        — { label: string, level: "easy" | "moderate" | "expert" }
 */

/* ─── Filter config (used by FilterPanel) ─────────────────── */

export const categoryOptions = [
  { value: "all", label: "All" },
  { value: "indoor", label: "Indoor" },
  { value: "outdoor", label: "Outdoor" },
];

export const levelOptions = {
  light: [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ],
  watering: [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ],
  care: [
    { value: "easy", label: "Easy" },
    { value: "moderate", label: "Moderate" },
    { value: "expert", label: "Expert" },
  ],
};

export const filterGroups = [
  { key: "light", label: "Light" },
  { key: "watering", label: "Watering" },
  { key: "care", label: "Care" },
];

/* ─── Plants ──────────────────────────────────────────────── */

// `plants` est le nom canonique ; `products` est un alias pour page.jsx
export const plants = [
  {
    id: "fiddle-leaf-fig",
    name: "Fiddle Leaf Fig",
    alt: "Fiddle Leaf Fig plant",
    category: "indoor",
    image:
      "Fiddle Leaf Fig",
    badge: "rare",
    origin: "West Africa",
    light: { label: "Bright Indirect", level: "high" },
    watering: { label: "Weekly", level: "medium" },
    care: { label: "High Maintenance", level: "expert" },
  },
  {
    id: "monstera-deliciosa",
    name: "Monstera Deliciosa",
      alt: "Monstera Deliciosa plant",
    category: "indoor",
    image:
      "Monstera Deliciosa",
    badge: null,
    origin: "Central America",
    light: { label: "Moderate", level: "medium" },
    watering: { label: "Bi-Weekly", level: "low" },
    care: { label: "Beginner Friendly", level: "easy" },
  },
  {
    id: "birds-of-paradise",
    name: "Birds of Paradise",
    alt: "Birds of Paradise plant",
    category: "indoor",
    image:
      "Birds of Paradise",
    badge: "bestseller",
    origin: "South Africa",
    light: { label: "Full Sun", level: "high" },
    watering: { label: "Weekly", level: "medium" },
    care: { label: "Moderate", level: "moderate" },
  },
  
    {
    id: "ghost-orchid",
    name: "Ghost Orchid",
    alt: "Ghost Orchid plant",
    category: "indoor",
    image: "Ghost Orchid",
    badge: "rare",
    origin: "Cuba & Florida",
    light: { label: "Dappled Shade", level: "low" },
    watering: { label: "Misting Only", level: "medium" },
    care: { label: "Expert Required", level: "expert" },
  },
  
];

// Alias — page.jsx importe `products`, collection/page.jsx importe `plants`
export const products = plants;