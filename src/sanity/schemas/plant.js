// sanity/schemas/plant.js
// La fiche éditoriale — TON contenu. C'est ici que migrera tout
// ton bloc PlantContent des messages/*.json.
//
// Le champ `status` est le cœur de ta validation :
//   - "published" : visible dans /collection
//   - "pending"   : créée par une pépinière, invisible publiquement
//                   tant que toi (admin) ne l'as pas enrichie + publiée.

// Sous-objet réutilisable pour le contenu localisé d'une langue.
const localizedContent = (lang, title) => ({
  name: lang,
  title,
  type: "object",
  fields: [
    { name: "heroDescription", title: "Description héro", type: "text", rows: 3 },
    { name: "storyTitle", title: "Titre de l'histoire", type: "string" },
    { name: "storyParagraph1", title: "Paragraphe 1", type: "text", rows: 3 },
    { name: "storyParagraph2", title: "Paragraphe 2", type: "text", rows: 3 },
    { name: "quote", title: "Citation", type: "string" },
    { name: "tip1Title", title: "Conseil 1 — titre", type: "string" },
    { name: "tip1Body", title: "Conseil 1 — texte", type: "text", rows: 2 },
    { name: "tip2Title", title: "Conseil 2 — titre", type: "string" },
    { name: "tip2Body", title: "Conseil 2 — texte", type: "text", rows: 2 },
    { name: "tip3Title", title: "Conseil 3 — titre", type: "string" },
    { name: "tip3Body", title: "Conseil 3 — texte", type: "text", rows: 2 },
  ],
});

const levelObject = (name, title) => ({
  name,
  title,
  type: "object",
  fields: [
    {
      name: "level",
      title: "Niveau",
      type: "string",
      options: {
        list: [
          { title: "Bas / Facile", value: "low" },
          { title: "Moyen / Modéré", value: "medium" },
          { title: "Haut / Expert", value: "high" },
          { title: "easy", value: "easy" },
          { title: "moderate", value: "moderate" },
          { title: "expert", value: "expert" },
        ],
      },
    },
    {
      name: "labelKey",
      title: "Clé de libellé (i18n)",
      type: "string",
      description: "Ex : brightIndirect, weekly… (sert aux traductions Card)",
    },
  ],
});

export default {
  name: "plant",
  title: "Plante",
  type: "document",
  groups: [
    { name: "core", title: "Base" },
    { name: "care", title: "Entretien" },
    { name: "content", title: "Contenu éditorial" },
  ],
  fields: [
    {
      name: "status",
      title: "Statut",
      type: "string",
      group: "core",
      options: {
        list: [
          { title: "Publiée (visible dans la collection)", value: "published" },
          { title: "En attente (à valider)", value: "pending" },
        ],
        layout: "radio",
      },
      initialValue: "pending",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "slug",
      title: "Identifiant (slug)",
      type: "slug",
      group: "core",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
      description: "L'identifiant d'URL, ex : monstera-deliciosa",
    },
    {
      name: "createdByNursery",
      title: "Créée par la pépinière",
      type: "reference",
      to: [{ type: "nursery" }],
      group: "core",
      description:
        "Renseigné automatiquement si une pépinière a créé la plante. Vide pour tes plantes d'origine.",
      readOnly: true,
    },
    {
      name: "name",
      title: "Nom commun",
      type: "string",
      group: "core",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "category",
      title: "Catégorie",
      type: "string",
      group: "core",
      options: {
        list: [
          { title: "Intérieur", value: "indoor" },
          { title: "Extérieur", value: "outdoor" },
        ],
        layout: "radio",
      },
    },
    {
      name: "origin",
      title: "Origine (clé i18n)",
      type: "string",
      group: "core",
      description: "Ex : southeast-asia, south-africa…",
    },
    {
      name: "flowering",
      title: "Plante à fleurs ?",
      type: "boolean",
      group: "core",
      initialValue: false,
    },
    {
      name: "image",
      title: "Photo (upload)",
      type: "image",
      group: "core",
      options: { hotspot: true },
      description:
        "Pour les nouvelles plantes : upload direct. Les plantes migrées utilisent plutôt le champ ci-dessous.",
    },
    {
      name: "imageFileName",
      title: "Nom de fichier image (legacy /public/images)",
      type: "string",
      group: "core",
      description:
        'Nom du fichier dans public/images (ex. "Lavandula" pour /images/Lavandula.webp). ' +
        "Renseigné automatiquement pour les plantes migrées.",
    },

    // ── Entretien ──
    levelObject("light", "Lumière"),
    levelObject("watering", "Arrosage"),
    levelObject("care", "Entretien"),

    // ── Contenu éditorial multilingue (TON travail d'admin) ──
    {
      name: "content",
      title: "Contenu (FR / AR / EN)",
      type: "object",
      group: "content",
      fields: [
        localizedContent("fr", "Français"),
        localizedContent("ar", "العربية"),
        localizedContent("en", "English"),
      ],
    },
  ],
  preview: {
    select: { title: "name", status: "status", media: "image" },
    prepare({ title, status, media }) {
      return {
        title,
        subtitle: status === "pending" ? "⏳ À valider" : "✓ Publiée",
        media,
      };
    },
  },
};