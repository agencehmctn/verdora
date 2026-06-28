// sanity/schemas/offer.js
// Le lien commercial : telle pépinière vend telle plante à tel prix.
// Pas de champ de validation : prix/stock sont publiés directement
// (ton choix). Seule la création d'une plante inédite passe par
// la validation via plant.status.

export default {
  name: "offer",
  title: "Offre",
  type: "document",
  fields: [
    {
      name: "nursery",
      title: "Pépinière",
      type: "reference",
      to: [{ type: "nursery" }],
      validation: (Rule) => Rule.required(),
    },
    {
      name: "plant",
      title: "Plante",
      type: "reference",
      to: [{ type: "plant" }],
      validation: (Rule) => Rule.required(),
    },
    {
      name: "price",
      title: "Prix (TND)",
      type: "number",
      validation: (Rule) => Rule.required().min(0),
    },
    {
      name: "size",
      title: "Format / taille",
      type: "string",
      description: 'Ex : "Pot Ø18", "Suspension", "Bonsaï"',
    },
    {
      name: "inStock",
      title: "En stock",
      type: "boolean",
      initialValue: true,
    },
  ],
  preview: {
    select: {
      plantName: "plant.name",
      nurseryName: "nursery.name",
      price: "price",
      inStock: "inStock",
    },
    prepare({ plantName, nurseryName, price, inStock }) {
      return {
        title: `${plantName || "?"} — ${price} TND`,
        subtitle: `${nurseryName || "?"} · ${inStock ? "en stock" : "épuisé"}`,
      };
    },
  },
};
