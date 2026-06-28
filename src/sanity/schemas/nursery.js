// sanity/schemas/nursery.js
// La pépinière. Reprend tes champs actuels de lib/nurseries.js,
// plus le lien de propriété (owner) et les réseaux sociaux.

export default {
  name: "nursery",
  title: "Pépinière",
  type: "document",
  groups: [
    { name: "identity", title: "Identité" },
    { name: "contact", title: "Contact & réseaux" },
    { name: "delivery", title: "Livraison" },
    { name: "access", title: "Accès" },
  ],
  fields: [
    // ── Le champ critique pour le contrôle d'accès ──
    {
      name: "owner",
      title: "Propriétaire (compte)",
      type: "reference",
      to: [{ type: "account" }],
      group: "access",
      description:
        "Le compte autorisé à modifier cette pépinière. Comparé à l'utilisateur connecté côté serveur.",
      validation: (Rule) => Rule.required(),
    },

    // ── Identité ──
    {
      name: "name",
      title: "Nom (FR)",
      type: "string",
      group: "identity",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "nameAr",
      title: "Nom (AR)",
      type: "string",
      group: "identity",
    },
    {
      name: "governorate",
      title: "Gouvernorat",
      type: "string",
      group: "identity",
      options: {
        list: [
          "tunis", "ariana", "ben-arous", "manouba", "nabeul", "zaghouan",
          "bizerte", "beja", "jendouba", "kef", "siliana", "sousse",
          "monastir", "mahdia", "sfax", "kairouan", "kasserine",
          "sidi-bouzid", "gabes", "medenine", "tataouine", "gafsa",
          "tozeur", "kebili",
        ].map((g) => ({ title: g, value: g })),
      },
      validation: (Rule) => Rule.required(),
    },
    { name: "city", title: "Ville (FR)", type: "string", group: "identity" },
    { name: "cityAr", title: "Ville (AR)", type: "string", group: "identity" },
    {
      name: "description",
      title: "Description (FR)",
      type: "text",
      rows: 3,
      group: "identity",
    },
    {
      name: "descriptionAr",
      title: "Description (AR)",
      type: "text",
      rows: 3,
      group: "identity",
    },
    {
      name: "image",
      title: "Photo de la pépinière",
      type: "image",
      group: "identity",
      options: { hotspot: true },
    },

    // ── Contact & réseaux ──
    {
      name: "whatsapp",
      title: "WhatsApp (format international sans +)",
      type: "string",
      group: "contact",
      description: "Ex : 21620000001",
      validation: (Rule) =>
        Rule.regex(/^\d{8,15}$/, {
          name: "whatsapp",
          invert: false,
        }).error("Chiffres uniquement, sans + ni espaces."),
    },
    { name: "phone", title: "Téléphone (affichage)", type: "string", group: "contact" },
    {
      name: "instagram",
      title: "Instagram (URL)",
      type: "url",
      group: "contact",
      description: "Laisse vide si la pépinière n'a pas de compte.",
    },
    {
      name: "facebook",
      title: "Facebook (URL)",
      type: "url",
      group: "contact",
      description: "Laisse vide si la pépinière n'a pas de compte.",
    },

    // ── Livraison ──
    {
      name: "delivery",
      title: "Propose la livraison ?",
      type: "boolean",
      group: "delivery",
      initialValue: false,
    },
    {
      name: "deliveryNote",
      title: "Détail livraison (FR)",
      type: "string",
      group: "delivery",
    },
    {
      name: "deliveryNoteAr",
      title: "Détail livraison (AR)",
      type: "string",
      group: "delivery",
    },

    // ── Réputation (pour plus tard) ──
    {
      name: "rating",
      title: "Note",
      type: "number",
      group: "identity",
      validation: (Rule) => Rule.min(0).max(5),
      readOnly: true,
    },
    {
      name: "reviews",
      title: "Nombre d'avis",
      type: "number",
      group: "identity",
      readOnly: true,
    },
  ],
  preview: {
    select: { title: "name", subtitle: "governorate", media: "image" },
  },
};
