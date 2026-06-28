// scripts/migrate-plants.mjs
// Migre ton catalogue (lib/collection.js + PlantContent des messages/*.json)
// vers des documents `plant` dans Sanity, en status "published".
//
// - slug = ton id actuel (URLs /plant/[id] préservées)
// - image = nom de fichier en texte (ex. "Lavandula" -> /images/Lavandula.webp)
// - content = { fr, ar, en } repris des PlantContent
// - métadonnées (category, origin, flowering, light/watering/care) de collection.js
//
// Idempotent : on utilise un _id déterministe ("plant.<slug>"). Relancer
// le script met à jour au lieu de créer des doublons (createOrReplace).
//
// Usage :
//   npx dotenv -e .env.local -- node scripts/migrate-plants.mjs
//
// Options :
//   --dry    n'écrit rien, affiche juste ce qui serait migré
//
// Prérequis env : NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET,
//                 SANITY_API_TOKEN (Editor)

import { createClient } from "@sanity/client";
import { readFile } from "node:fs/promises";
import path from "node:path";

const DRY = process.argv.includes("--dry");

// ── Chemins : adapte si ta structure diffère ──────────────────────────
const ROOT = process.cwd();
const COLLECTION_PATH = path.join(ROOT, "src", "lib", "collection.js");
const MESSAGES_DIR = path.join(ROOT, "src", "messages");
const LANGS = ["fr", "ar", "en"];

// ── Client Sanity ─────────────────────────────────────────────────────
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2024-01-01",
 token: process.env.SANITY_WRITE_TOKEN,
  useCdn: false,
});

// ── Charge la liste des plantes depuis collection.js ──────────────────
// collection.js est un module ES : on l'importe dynamiquement.
async function loadPlants() {
  // import() a besoin d'une URL de fichier sur Windows.
  const url = "file://" + COLLECTION_PATH.replace(/\\/g, "/");
  const mod = await import(url);
  if (!Array.isArray(mod.plants)) {
    throw new Error("Impossible de trouver l'export `plants` dans collection.js");
  }
  return mod.plants;
}

// ── Charge les PlantContent des 3 langues ─────────────────────────────
async function loadContent() {
  const byLang = {};
  for (const lang of LANGS) {
    const file = path.join(MESSAGES_DIR, `${lang}.json`);
    const raw = await readFile(file, "utf8");
    const json = JSON.parse(raw);
    byLang[lang] = json.PlantContent || {};
  }
  return byLang;
}

// Extrait le bloc de contenu d'une plante pour une langue donnée.
function pickContent(entry) {
  if (!entry) return undefined;
  return {
    heroDescription: entry.heroDescription || "",
    storyTitle: entry.storyTitle || "",
    storyParagraph1: entry.storyParagraph1 || "",
    storyParagraph2: entry.storyParagraph2 || "",
    quote: entry.quote || "",
    tip1Title: entry.tip1Title || "",
    tip1Body: entry.tip1Body || "",
    tip2Title: entry.tip2Title || "",
    tip2Body: entry.tip2Body || "",
    tip3Title: entry.tip3Title || "",
    tip3Body: entry.tip3Body || "",
  };
}

async function run() {
  const plants = await loadPlants();
  const content = await loadContent();

  console.log(
    `${plants.length} plantes dans collection.js · langues : ${LANGS.join(", ")}`
  );
  if (DRY) console.log("MODE --dry : aucune écriture.\n");

  let ok = 0;
  let missingContent = [];

  for (const p of plants) {
    const id = p.id;

    // Contenu éditorial par langue (peut manquer pour certaines plantes).
    const fr = pickContent(content.fr[id]);
    const ar = pickContent(content.ar[id]);
    const en = pickContent(content.en[id]);

    if (!content.fr[id] && !content.ar[id] && !content.en[id]) {
      missingContent.push(id);
    }

    const doc = {
      _id: `plant.${id}`,
      _type: "plant",
      status: "published",
      slug: { _type: "slug", current: id },
      name: p.name,
      category: p.category || null,
      origin: p.origin || null,
      flowering: !!p.flowering,
      // image gardée en texte (nom de fichier dans /public/images)
      imageFileName: p.image || null,
      light: p.light
        ? { level: p.light.level, labelKey: p.light.labelKey }
        : undefined,
      watering: p.watering
        ? { level: p.watering.level, labelKey: p.watering.labelKey }
        : undefined,
      care: p.care ? { level: p.care.level } : undefined,
      content: {
        ...(fr ? { fr } : {}),
        ...(ar ? { ar } : {}),
        ...(en ? { en } : {}),
      },
    };

    if (DRY) {
      console.log(
        `  • ${id.padEnd(28)} ${p.category || "?"} ${
          content.fr[id] ? "(contenu FR ✓)" : "(pas de contenu FR)"
        }`
      );
      ok++;
      continue;
    }

    await client.createOrReplace(doc);
    ok++;
    process.stdout.write(`  ✓ ${id}\n`);
  }

  console.log(`\nTerminé : ${ok}/${plants.length} plantes traitées.`);
  if (missingContent.length) {
    console.log(
      `\n⚠ Sans aucun contenu éditorial (${missingContent.length}) : ${missingContent.join(
        ", "
      )}`
    );
  }
}

run().catch((err) => {
  console.error("\nErreur de migration :", err.message);
  process.exit(1);
});
