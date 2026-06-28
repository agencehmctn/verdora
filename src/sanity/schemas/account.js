// sanity/schemas/account.js
// L'identité applicative. Un document par personne qui se connecte
// (toi = admin, et chaque propriétaire de pépinière).
// Le mot de passe N'EST PAS stocké ici en clair : on stocke un HASH
// (voir passwordHash) calculé côté serveur avec bcrypt.

export default {
  name: "account",
  title: "Compte",
  type: "document",
  // On masque la création/suppression manuelle depuis le Studio si tu veux
  // tout passer par tes routes API. Pour l'instant on laisse éditable.
  fields: [
    {
      name: "email",
      title: "Email",
      type: "string",
      validation: (Rule) =>
        Rule.required()
          .email()
          .custom(async (email, ctx) => {
            // Unicité de l'email : empêche deux comptes avec le même email.
            if (!email) return true;
            const { getClient } = ctx;
            const client = getClient({ apiVersion: "2024-01-01" });
            const id = ctx.document?._id?.replace(/^drafts\./, "");
            const count = await client.fetch(
              `count(*[_type == "account" && email == $email && !(_id in [$id, "drafts." + $id])])`,
              { email, id }
            );
            return count === 0 || "Cet email est déjà utilisé.";
          }),
    },
    {
      name: "passwordHash",
      title: "Mot de passe (hash)",
      type: "string",
      // Lecture seule dans le Studio : il ne doit jamais être saisi à la main.
      // Il est écrit uniquement par la route serveur d'inscription.
      readOnly: true,
      hidden: true,
    },
    {
      name: "role",
      title: "Rôle",
      type: "string",
      options: {
        list: [
          { title: "Admin (toi, accès total)", value: "admin" },
          { title: "Pépinière", value: "nursery" },
        ],
        layout: "radio",
      },
      initialValue: "nursery",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "displayName",
      title: "Nom affiché",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
  ],
  preview: {
    select: { title: "displayName", subtitle: "email", role: "role" },
    prepare({ title, subtitle, role }) {
      return {
        title: `${title}${role === "admin" ? " ⭐" : ""}`,
        subtitle,
      };
    },
  },
};
