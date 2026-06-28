// scripts/create-admin.mjs
// Crée TON premier compte admin. À lancer une seule fois, en local.
//
// Pourquoi un script ? La route /api/admin/create-account exige déjà
// un admin connecté — donc le tout premier admin ne peut pas naître
// par cette route. Ce script contourne, en local, avec ton token.
//
// Usage :
//   node scripts/create-admin.mjs "ton@email.com" "MotDePasseFort" "Ton Nom"
//
// Prérequis : variables d'env disponibles (charge ton .env.local) :
//   NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, SANITY_WRITE_TOKEN

import { createClient } from "@sanity/client";
import bcrypt from "bcryptjs";

const [, , email, password, displayName] = process.argv;

if (!email || !password || !displayName) {
  console.error(
    'Usage : node scripts/create-admin.mjs "email" "motdepasse" "Nom"'
  );
  process.exit(1);
}
if (password.length < 8) {
  console.error("Mot de passe : 8 caractères minimum.");
  process.exit(1);
}

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2024-01-01",
  token: process.env.SANITY_WRITE_TOKEN,
  useCdn: false,
});

const cleanEmail = email.toLowerCase().trim();

const existing = await client.fetch(
  `count(*[_type == "account" && email == $email])`,
  { email: cleanEmail }
);
if (existing > 0) {
  console.error("Un compte avec cet email existe déjà.");
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);

const account = await client.create({
  _type: "account",
  email: cleanEmail,
  displayName,
  role: "admin",
  passwordHash,
});

console.log("✓ Admin créé :", account._id, cleanEmail);
