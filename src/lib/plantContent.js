// lib/plantContent.js
const FIELDS = [
  "heroDescription", "storyTitle", "storyParagraph1", "storyParagraph2", "quote",
  "tip1Title", "tip1Body", "tip2Title", "tip2Body", "tip3Title", "tip3Body",
];

/**
 * Fusionne le contenu Sanity et le bloc PlantContent local.
 * Sanity gagne champ par champ ; le local comble les vides.
 *
 * @param sanityContent doc.content?.[locale] (ou undefined)
 * @param localContent  messages[locale].PlantContent[slug] (ou undefined)
 */
export function resolvePlantContent(sanityContent, localContent) {
  const out = {};
  for (const f of FIELDS) {
    out[f] = sanityContent?.[f]?.trim() || localContent?.[f] || null;
  }
  out.isComplete = FIELDS.every((f) => out[f]);
  out.source = sanityContent?.heroDescription ? "sanity" : localContent ? "local" : "vide";
  return out;
}