// À placer à la racine du projet (à côté de package.json), puis :
//   node --env-file=.env.local reset-admin.mjs
import { createClient } from "@sanity/client";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline/promises";

const {
  NEXT_PUBLIC_SANITY_PROJECT_ID: projectId,
  NEXT_PUBLIC_SANITY_DATASET: dataset = "production",
  SANITY_WRITE_TOKEN: token,
} = process.env;

if (!projectId || !token) {
  console.error("NEXT_PUBLIC_SANITY_PROJECT_ID ou SANITY_WRITE_TOKEN manquant dans .env.local");
  process.exit(1);
}

const sanity = createClient({ projectId, dataset, token, apiVersion: "2024-01-01", useCdn: false });

const docs = await sanity.fetch(`*[_type == "account" && role == "admin"]{ email, displayName }`);
const admins = [...new Map(docs.map((d) => [d.email, d])).values()];

if (!admins.length) {
  console.log(`Aucun compte admin dans le dataset « ${dataset} ».`);
  process.exit(1);
}

console.log("Comptes admin :");
admins.forEach((a, i) => console.log(`  ${i + 1}. ${a.email} (${a.displayName ?? "sans nom"})`));

const rl = createInterface({ input: process.stdin, output: process.stdout });
const choice = admins.length === 1 ? 1 : Number(await rl.question("Numéro du compte : "));
const password = await rl.question("Nouveau mot de passe (8 caractères min, Entrée pour annuler) : ");
rl.close();

const admin = admins[choice - 1];
if (!admin || password.length < 8) {
  console.log("Annulé : rien n'a été modifié.");
  process.exit(0);
}

const passwordHash = await bcrypt.hash(password, 12);
// Met à jour aussi un éventuel brouillon du même compte.
const ids = await sanity.fetch(`*[_type == "account" && email == $email]._id`, { email: admin.email });
for (const id of ids) {
  await sanity.patch(id).set({ passwordHash }).commit();
}

console.log(`Mot de passe mis à jour pour ${admin.email}.`);
